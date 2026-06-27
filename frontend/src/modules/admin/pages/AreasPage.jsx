import { useState, useEffect } from 'react';
import api from '../../../core/api';
import { useNotification } from '../../../core/NotificationContext';

const AreasPage = () => {
    const { showNotification } = useNotification();
    const [areas, setAreas] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // Form state
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');

    useEffect(() => {
        fetchAreas();
    }, []);

    const fetchAreas = async () => {
        try {
            setIsLoading(true);
            const response = await api.get('/admin/areas');
            setAreas(response.data);
        } catch (err) {
            console.error("Error al obtener áreas:", err);
            showNotification('error', "No se pudieron cargar las áreas técnicas.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        
        if (!name.trim()) {
            showNotification('warning', 'Para continuar, te falta el campo: Nombre del Área');
            return;
        }

        try {
            setIsSaving(true);
            await api.post('/admin/areas', { name, description, is_active: true });
            
            // Refrescar lista limpia y limpiar form
            setName('');
            setDescription('');
            showNotification('success', 'Área técnica creada exitosamente');
            fetchAreas();
        } catch (err) {
            showNotification('error', err.response?.data?.detail || "Error al crear el área.");
        } finally {
            setIsSaving(false);
        }
    };

    const toggleStatus = async (area) => {
        try {
            await api.patch(`/admin/areas/${area.id}`, { 
                name: area.name, 
                description: area.description, 
                is_active: !area.is_active 
            });
            fetchAreas(); // Refrescar para ver el cambio
            showNotification('success', 'Estado del área actualizado correctamente');
        } catch (err) {
            showNotification('error', "Error al cambiar estado: " + (err.response?.data?.detail || ""));
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 h-full flex flex-col">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Gestión de Áreas Técnicas</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
                
                {/* Panel de Creación */}
                <div className="lg:col-span-1 bg-[#FDF3E7]/30 p-6 rounded-lg border border-[#FDF3E7] h-fit">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">Nueva Área</h2>
                    <form onSubmit={handleCreate} className="space-y-4" noValidate>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Área</label>
                            <input 
                                type="text" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej. Eléctrico, Sistemas..."
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción (Opcional)</label>
                            <textarea 
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                rows="3"
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={isSaving}
                            className="w-full bg-primary text-white font-bold py-2 rounded hover:bg-primary-dark disabled:opacity-50 transition-colors mt-4 shadow-sm"
                        >
                            {isSaving ? 'Guardando...' : 'Crear Área'}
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
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {areas.length === 0 ? (
                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No hay áreas registradas.</td></tr>
                                ) : areas.map(area => (
                                    <tr key={area.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{area.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{area.name}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">{area.description || '-'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <button 
                                                onClick={() => toggleStatus(area)}
                                                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                                                    area.is_active ? 'bg-green-100 text-green-800 hover:bg-red-100 hover:text-red-800' : 'bg-red-100 text-red-800 hover:bg-green-100 hover:text-green-800'
                                                }`}
                                                title="Hacer clic para cambiar estado"
                                            >
                                                {area.is_active ? 'Activo' : 'Inactivo'}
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

export default AreasPage;
