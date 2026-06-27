import { useState, useEffect } from 'react';
import api from '../../../core/api';
import { useNotification } from '../../../core/NotificationContext';

const StaffPage = () => {
    const [profiles, setProfiles] = useState([]);
    const [users, setUsers] = useState([]);
    const [areas, setAreas] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ user_id: '', technical_area_id: '', position: '', is_available: true });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingProfileId, setEditingProfileId] = useState(null);
    const { showNotification } = useNotification();

    const closeModal = () => {
        setShowModal(false);
        setEditingProfileId(null);
        setForm({ user_id: '', technical_area_id: '', position: '', is_available: true });
    };

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        setIsLoading(true);
        try {
            const [staffRes, usersRes, areasRes] = await Promise.all([
                api.get('/admin/staff'),
                api.get('/admin/users'),
                api.get('/admin/areas')
            ]);
            setProfiles(staffRes.data);
            setUsers(usersRes.data);
            setAreas(areasRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editingProfileId) {
                await api.patch(`/admin/staff/${editingProfileId}`, {
                    technical_area_id: parseInt(form.technical_area_id),
                    position: form.position
                });
                showNotification('success', 'Perfil técnico actualizado exitosamente.');
            } else {
                await api.post('/admin/staff', {
                    ...form,
                    user_id: parseInt(form.user_id),
                    technical_area_id: parseInt(form.technical_area_id)
                });
                showNotification('success', 'Perfil técnico creado exitosamente.');
            }
            closeModal();
            fetchAll();
        } catch (error) {
            showNotification('error', error.response?.data?.detail || `Error ${editingProfileId ? 'actualizando' : 'creando'} perfil técnico.`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditClick = (profile) => {
        setEditingProfileId(profile.id);
        setForm({
            user_id: profile.user_id,
            technical_area_id: profile.technical_area_id,
            position: profile.position,
            is_available: profile.is_available
        });
        setShowModal(true);
    };

    const toggleActive = async (profile) => {
        try {
            await api.patch(`/admin/staff/${profile.id}`, {
                is_active: !profile.is_active
            });
            showNotification('success', `Estado actualizado a ${!profile.is_active ? 'Activo' : 'Inactivo'}.`);
            fetchAll();
        } catch (error) {
            showNotification('error', "Error actualizando estado.");
        }
    };

    // Filtrar usuarios que ya no tienen perfil técnico
    const availableUsers = users.filter(u => !profiles.some(p => p.user_id === u.id));

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Perfiles de Personal Técnico</h1>
                    <p className="text-gray-500 text-sm mt-1">Asigna usuarios como técnicos y vincúlalos a áreas de mantenimiento.</p>
                </div>
                <button
                    onClick={() => { closeModal(); setShowModal(true); }}
                    className="bg-primary text-white px-5 py-2 rounded-lg font-bold hover:bg-primary-dark transition shadow-sm"
                >
                    + Nuevo Perfil
                </button>
            </div>

            {isLoading ? (
                <div className="text-center py-10 text-gray-500">Cargando perfiles...</div>
            ) : profiles.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <p className="text-gray-400 text-lg mb-2">No hay técnicos registrados aún.</p>
                    <p className="text-gray-400 text-sm">Presiona "Nuevo Perfil" para vincular un usuario como técnico.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Técnico</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Área Técnica</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Cargo</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Disponible</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {profiles.map(p => (
                                <tr key={p.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-semibold text-gray-900">{p.user_name || `User ID: ${p.user_id}`}</div>
                                        <div className="text-xs text-gray-400">{p.user_email || ''}</div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{p.area_name || `Área ID: ${p.technical_area_id}`}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{p.position}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            p.is_available 
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {p.is_available ? 'Disponible' : 'Ocupado'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                            p.is_active 
                                                ? 'bg-orange-100 text-primary-dark'
                                                : 'bg-gray-100 text-gray-500'
                                        }`}>
                                            {p.is_active ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center text-sm font-medium">
                                        <div className="flex justify-center items-center gap-3">
                                            <button 
                                                onClick={() => handleEditClick(p)}
                                                className="text-primary hover:text-primary-dark transition"
                                                title="Editar Perfil"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
                                                </svg>
                                            </button>
                                            <button 
                                                onClick={() => toggleActive(p)}
                                                className={`${p.is_active ? 'text-red-500 hover:text-red-700' : 'text-green-500 hover:text-green-700'} transition`}
                                                title={p.is_active ? "Desactivar" : "Activar"}
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* MODAL DE CREACIÓN / EDICIÓN */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={closeModal}>
                    <div className="fixed inset-0 bg-gray-900 opacity-75"></div>
                    <div 
                        onClick={(e) => e.stopPropagation()}
                        className="relative z-10 bg-white rounded-xl shadow-2xl p-8 w-full max-w-lg"
                    >
                        <h2 className="text-xl font-bold text-gray-800 mb-6">{editingProfileId ? 'Editar Técnico' : 'Registrar Nuevo Técnico'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Selector de Usuario */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Usuario del Sistema</label>
                                <select
                                    value={form.user_id}
                                    onChange={(e) => setForm({ ...form, user_id: e.target.value })}
                                    required
                                    disabled={!!editingProfileId}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary bg-white disabled:bg-gray-100 disabled:text-gray-500"
                                >
                                    {editingProfileId ? (
                                        <option value={form.user_id}>Usuario actual (No editable)</option>
                                    ) : (
                                        <option value="">Seleccionar usuario...</option>
                                    )}
                                    {!editingProfileId && availableUsers.map(u => (
                                        <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.email})</option>
                                    ))}
                                </select>
                            </div>

                            {/* Selector de Área */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Área Técnica</label>
                                <select
                                    value={form.technical_area_id}
                                    onChange={(e) => setForm({ ...form, technical_area_id: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary bg-white"
                                >
                                    <option value="">Seleccionar área...</option>
                                    {areas.filter(a => a.is_active).map(a => (
                                        <option key={a.id} value={a.id}>{a.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Cargo / Posición */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Cargo / Especialidad</label>
                                <input
                                    type="text"
                                    value={form.position}
                                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                                    required
                                    placeholder="Ej: Electricista, Plomero, Técnico de Redes..."
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary focus:border-primary"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="bg-primary text-white px-6 py-2 rounded-lg font-bold hover:bg-primary-dark transition disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Guardando...' : (editingProfileId ? 'Guardar Cambios' : 'Registrar Técnico')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffPage;
