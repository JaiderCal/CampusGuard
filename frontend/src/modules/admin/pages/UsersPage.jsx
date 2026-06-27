import { useState, useEffect } from 'react';
import api from '../../../core/api';
import { useAuth } from '../../auth/hooks/useAuth';
import { useNotification } from '../../../core/NotificationContext';

const UsersPage = () => {
    const { user: currentUser } = useAuth();
    const { showNotification } = useNotification();
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    const [form, setForm] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        role_id: '',
        is_active: true
    });

    useEffect(() => {
        fetchUsers();
        fetchRoles();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            if (filterRole) params.append('role_id', filterRole);
            if (filterStatus) params.append('is_active', filterStatus === 'active' ? 'true' : 'false');

            const res = await api.get(`/admin/users?${params.toString()}`);
            setUsers(res.data || []);
        } catch (error) {
            console.error("Error cargando usuarios:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchRoles = async () => {
        try {
            const res = await api.get('/admin/roles');
            setRoles(res.data || []);
        } catch (error) {
            console.error("Error cargando roles:", error);
        }
    };

    const handleCreate = () => {
        setEditingUser(null);
        setForm({
            first_name: '',
            last_name: '',
            email: '',
            password: '',
            role_id: '',
            is_active: true
        });
        setShowModal(true);
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setForm({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            email: user.email || '',
            password: '',
            role_id: user.role_id ? user.role_id.toString() : '',
            is_active: user.is_active
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const payload = { ...form };
            if (!payload.password) delete payload.password;
            payload.role_id = parseInt(payload.role_id);

            if (editingUser) {
                await api.put(`/admin/users/${editingUser.id}`, payload);
                showNotification('success', `Usuario "${editingUser.first_name} ${editingUser.last_name}" actualizado correctamente`);
            } else {
                await api.post('/admin/users', payload);
                showNotification('success', 'Usuario creado correctamente');
            }

            setShowModal(false);
            fetchUsers();
        } catch (error) {
            showNotification('error', error.response?.data?.detail || `Error ${editingUser ? 'actualizando' : 'creando'} usuario.`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const toggleStatus = async (user) => {
        // Prevent deactivating current user
        if (currentUser && user.id === currentUser.id) {
            showNotification('warning', "No puedes desactivar tu propio usuario.");
            return;
        }
        
        try {
            await api.patch(`/admin/users/${user.id}`, {
                is_active: !user.is_active
            });
            fetchUsers();
            showNotification('success', `Usuario "${user.first_name} ${user.last_name}" ${user.is_active ? 'desactivado' : 'activado'} correctamente`);
        } catch (error) {
            showNotification('error', "Error actualizando estado del usuario.");
        }
    };

    const handleDelete = async (user) => {
        // Prevent deleting current user
        if (currentUser && user.id === currentUser.id) {
            showNotification('warning', "No puedes eliminar tu propio usuario.");
            return;
        }

        if (!confirm(`¿Estás seguro de eliminar a ${user.first_name} ${user.last_name}? Esta acción no se puede deshacer.`)) {
            return;
        }

        try {
            await api.delete(`/admin/users/${user.id}`);
            fetchUsers();
            showNotification('success', `Usuario "${user.first_name} ${user.last_name}" eliminado correctamente`);
        } catch (error) {
            showNotification('error', "Error eliminando usuario.");
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = !searchTerm || 
            user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesRole = !filterRole || user.role_id?.toString() === filterRole;
        const matchesStatus = !filterStatus || 
            (filterStatus === 'active' && user.is_active) ||
            (filterStatus === 'inactive' && !user.is_active);

        return matchesSearch && matchesRole && matchesStatus;
    });

    const getRoleName = (roleId) => {
        const role = roles.find(r => r.id === roleId);
        return role?.name || `Rol ID: ${roleId}`;
    };

    const getRoleBadgeColor = (roleId) => {
        const role = roles.find(r => r.id === roleId);
        if (role?.name === 'Admin') return 'bg-purple-100 text-purple-800';
        if (role?.name === 'Staff') return 'bg-blue-100 text-blue-800';
        return 'bg-gray-100 text-gray-800';
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Administración de Usuarios</h1>
                    <p className="text-gray-500 text-sm mt-1">Gestiona las cuentas de usuario del sistema</p>
                </div>
                <button
                    onClick={handleCreate}
                    className="bg-primary text-white px-5 py-2 rounded-lg font-bold hover:bg-primary-dark transition shadow-sm"
                >
                    + Nuevo Usuario
                </button>
            </div>

            {/* FILTROS */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Buscar</label>
                    <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Nombre, email..."
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-sm"
                    />
                </div>
                <div className="w-40">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Rol</label>
                    <select 
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                    >
                        <option value="">Todos</option>
                        {roles.map(r => (
                            <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                    </select>
                </div>
                <div className="w-40">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Estado</label>
                    <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                    >
                        <option value="">Todos</option>
                        <option value="active">Activos</option>
                        <option value="inactive">Inactivos</option>
                    </select>
                </div>
                <button 
                    onClick={() => {
                        setSearchTerm('');
                        setFilterRole('');
                        setFilterStatus('');
                    }} 
                    className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors h-[38px]"
                >
                    Limpiar
                </button>
            </div>

            {isLoading ? (
                <div className="text-center py-10 text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                    Cargando usuarios...
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <p className="text-gray-400 text-lg mb-2">No se encontraron usuarios</p>
                    <p className="text-gray-400 text-sm">Intenta ajustar los filtros o crea un nuevo usuario.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Usuario</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Contacto</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Rol</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm mr-3">
                                                    {user.first_name?.[0]}{user.last_name?.[0]}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {user.first_name} {user.last_name}
                                                    </div>
                                                    <div className="text-xs text-gray-400">ID: {user.id}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-700">{user.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getRoleBadgeColor(user.role_id)}`}>
                                                {getRoleName(user.role_id)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button 
                                                onClick={() => toggleStatus(user)}
                                                disabled={currentUser && user.id === currentUser.id}
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition ${
                                                    currentUser && user.id === currentUser.id
                                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                        : user.is_active 
                                                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                                                            : 'bg-red-100 text-red-800 hover:bg-red-200'
                                                }`}
                                            >
                                                {user.is_active ? 'Activo' : 'Inactivo'}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(user)}
                                                    className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                                >
                                                    Editar
                                                </button>
                                                <span className="text-gray-300">|</span>
                                                <button
                                                    onClick={() => handleDelete(user)}
                                                    disabled={currentUser && user.id === currentUser.id}
                                                    className={`font-medium text-sm ${
                                                        currentUser && user.id === currentUser.id
                                                            ? 'text-gray-300 cursor-not-allowed'
                                                            : 'text-red-600 hover:text-red-800'
                                                    }`}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* MODAL DE CREACIÓN/EDICIÓN */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={() => setShowModal(false)}>
                    <div className="fixed inset-0 bg-gray-900 opacity-75"></div>
                    <div 
                        onClick={(e) => e.stopPropagation()}
                        className="relative z-10 bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                    >
                        <h2 className="text-xl font-bold text-gray-800 mb-6">
                            {editingUser ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                                    <input
                                        type="text"
                                        value={form.first_name}
                                        onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                                    <input
                                        type="text"
                                        value={form.last_name}
                                        onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                                        required
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Contraseña {editingUser && '(Dejar en blanco para mantener la actual)'}
                                </label>
                                <input
                                    type="password"
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    required={!editingUser}
                                    placeholder={editingUser ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                                <select
                                    value={form.role_id}
                                    onChange={(e) => setForm({ ...form, role_id: e.target.value })}
                                    required
                                    disabled={editingUser && currentUser && editingUser.id === currentUser.id}
                                    className={`w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary ${
                                        editingUser && currentUser && editingUser.id === currentUser.id 
                                            ? 'bg-gray-100 cursor-not-allowed' 
                                            : 'bg-white'
                                    }`}
                                >
                                    <option value="">Seleccionar rol...</option>
                                    {roles.map(r => (
                                        <option key={r.id} value={r.id}>{r.name}</option>
                                    ))}
                                </select>
                                {editingUser && currentUser && editingUser.id === currentUser.id && (
                                    <p className="text-xs text-gray-500 mt-1">No puedes cambiar tu propio rol</p>
                                )}
                            </div>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={form.is_active}
                                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                    disabled={editingUser && currentUser && editingUser.id === currentUser.id}
                                    className={`h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded ${
                                        editingUser && currentUser && editingUser.id === currentUser.id 
                                            ? 'cursor-not-allowed' 
                                            : ''
                                    }`}
                                />
                                <label htmlFor="is_active" className="ml-2 block text-sm text-gray-700">
                                    Usuario activo
                                </label>
                                {editingUser && currentUser && editingUser.id === currentUser.id && (
                                    <p className="text-xs text-gray-500 ml-2">No puedes desactivar tu propio usuario</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="bg-primary text-white px-6 py-2 rounded-lg font-bold hover:bg-primary-dark transition disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Guardando...' : (editingUser ? 'Actualizar Usuario' : 'Crear Usuario')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UsersPage;
