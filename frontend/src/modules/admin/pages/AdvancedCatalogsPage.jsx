import { useState, useEffect, useContext } from 'react';
import api from '../../../core/api';
import { CatalogContext } from '../../../core/CatalogContext';
import { useNotification } from '../../../core/NotificationContext';

const AdvancedCatalogsPage = () => {
    const { showNotification } = useNotification();
    const { refreshCatalogs, categories, campuses, floors } = useContext(CatalogContext);
    
    const [activeTab, setActiveTab] = useState('subcategories'); // subcategories, campuses, floors, spaces
    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Form states
    const [name, setName] = useState('');
    const [parentId, setParentId] = useState(''); // Category ID for Subcategory, Campus ID for Floor, Floor ID for Space

    const TABS = [
        { id: 'subcategories', label: 'Subcategorías' },
        { id: 'campuses', label: 'Sedes (Campus)' },
        { id: 'floors', label: 'Pisos / Edificios' },
        { id: 'spaces', label: 'Espacios / Salones' }
    ];

    useEffect(() => {
        fetchData();
        // Limpiar form al cambiar de tab
        setName('');
        setParentId('');
    }, [activeTab]);

    const fetchData = async () => {
        try {
            setIsLoading(true);
            const res = await api.get(`/admin/${activeTab}`);
            setData(res.data);
            
            // También actualizamos el contexto global de catálogos en background
            refreshCatalogs();
        } catch (err) {
            console.error("Error fetching data:", err);
            showNotification('error', "Error al cargar los datos.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        
        const missingFields = [];
        if (!name.trim()) missingFields.push('Nombre');
        
        if (activeTab === 'subcategories' && !parentId) missingFields.push('Categoría Padre');
        if (activeTab === 'floors' && !parentId) missingFields.push('Sede (Campus)');
        if (activeTab === 'spaces' && !parentId) missingFields.push('Piso / Edificio');

        if (missingFields.length > 0) {
            const fieldText = missingFields.length === 1 ? 'te falta el campo' : 'te faltan los campos';
            showNotification('warning', `Para continuar, ${fieldText}: ${missingFields.join(', ')}`);
            return;
        }

        let payload = { name, is_active: true };
        
        if (activeTab === 'subcategories') payload.category_id = parseInt(parentId);
        else if (activeTab === 'floors') payload.campus_id = parseInt(parentId);
        else if (activeTab === 'spaces') payload.floor_id = parseInt(parentId);

        try {
            setIsSaving(true);
            await api.post(`/admin/${activeTab}`, payload);
            
            setName('');
            setParentId('');
            showNotification('success', 'Registro creado exitosamente');
            fetchData();
        } catch (err) {
            showNotification('error', err.response?.data?.detail || "Error al crear el registro.");
        } finally {
            setIsSaving(false);
        }
    };

    const toggleStatus = async (item) => {
        try {
            await api.patch(`/admin/${activeTab}/${item.id}`, { 
                ...item,
                is_active: !item.is_active 
            });
            fetchData();
            showNotification('success', 'Estado actualizado correctamente');
        } catch (err) {
            showNotification('error', "Error al cambiar estado: " + (err.response?.data?.detail || ""));
        }
    };

    // Funciones auxiliares para mostrar nombres vinculados
    const getParentName = (item) => {
        if (activeTab === 'subcategories') {
            return categories.find(c => c.id === item.category_id)?.name || 'N/A';
        }
        if (activeTab === 'floors') {
            return campuses.find(c => c.id === item.campus_id)?.name || 'N/A';
        }
        if (activeTab === 'spaces') {
            return floors.find(f => f.id === item.floor_id)?.name || 'N/A';
        }
        return '-'; // Para campus, no hay padre
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 h-full flex flex-col">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Catálogos Avanzados</h1>
            
            {/* Navegación por pestañas */}
            <div className="flex border-b border-gray-200 mb-6 space-x-4">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`py-3 px-4 font-medium text-sm transition-colors border-b-2 ${
                            activeTab === tab.id 
                            ? 'border-primary text-primary-dark font-bold' 
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
                
                {/* Panel de Creación */}
                <div className="lg:col-span-1 bg-[#FDF3E7]/30 p-6 rounded-lg border border-[#FDF3E7] h-fit">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">
                        Nuevo Registro
                    </h2>
                    <form onSubmit={handleCreate} className="space-y-4" noValidate>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                            <input 
                                type="text" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej. Hardware, Sede Norte, Piso 1, Salón A1..."
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                required
                            />
                        </div>

                        {/* Dropdowns dependientes según la pestaña activa */}
                        {activeTab === 'subcategories' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Categoría Padre</label>
                                <select value={parentId} onChange={e => setParentId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded bg-white" required>
                                    <option value="" disabled>-- Selecciona --</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        )}
                        {activeTab === 'floors' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Sede (Campus)</label>
                                <select value={parentId} onChange={e => setParentId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded bg-white" required>
                                    <option value="" disabled>-- Selecciona --</option>
                                    {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        )}
                        {activeTab === 'spaces' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Piso / Edificio</label>
                                <select value={parentId} onChange={e => setParentId(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded bg-white" required>
                                    <option value="" disabled>-- Selecciona --</option>
                                    {floors.map(f => <option key={f.id} value={f.id}>{f.name} ({campuses.find(c=>c.id === f.campus_id)?.name})</option>)}
                                </select>
                            </div>
                        )}

                        <button 
                            type="submit" 
                            disabled={isSaving}
                            className="w-full bg-primary text-white font-bold py-2 rounded hover:bg-primary-dark disabled:opacity-50 transition-colors mt-4 shadow-sm"
                        >
                            {isSaving ? 'Guardando...' : 'Crear Registro'}
                        </button>
                    </form>
                </div>

                {/* Tabla de Datos */}
                <div className="lg:col-span-2 overflow-auto bg-white border border-gray-200 rounded-lg">
                    {isLoading ? (
                        <div className="p-8 text-center text-gray-500 animate-pulse">Cargando catálogo...</div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                                    {activeTab !== 'campuses' && (
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dependencia</th>
                                    )}
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {data.length === 0 ? (
                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No hay registros.</td></tr>
                                ) : data.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.name}</td>
                                        {activeTab !== 'campuses' && (
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-primary font-semibold">
                                                {getParentName(item)}
                                            </td>
                                        )}
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <button 
                                                onClick={() => toggleStatus(item)}
                                                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                                                    item.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}
                                            >
                                                {item.is_active ? 'Activo' : 'Inactivo'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdvancedCatalogsPage;
