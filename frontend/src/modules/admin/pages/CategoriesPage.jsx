import { useState, useEffect } from 'react';
import api from '../../../core/api';
import { useNotification } from '../../../core/NotificationContext';

const CategoriesPage = () => {
    const { showNotification } = useNotification();
    const [categories, setCategories] = useState([]);
    const [areas, setAreas] = useState([]); // Needed for the dropdown
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // Form state
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [technicalAreaId, setTechnicalAreaId] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setIsLoading(true);
            // Ejecutar ambas peticiones en paralelo
            const [catResponse, areasResponse] = await Promise.all([
                api.get('/admin/categories'),
                api.get('/admin/areas')
            ]);
            setCategories(catResponse.data);
            setAreas(areasResponse.data); // Guardamos TODO el catálogo, incluso las inactivas
        } catch (err) {
            console.error("Error fetching data:", err);
            showNotification('error', "Error al cargar los datos del servidor.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        
        const missingFields = [];
        if (!name.trim()) missingFields.push('Nombre de Falla');
        if (!technicalAreaId) missingFields.push('Área Técnica Responsable');

        if (missingFields.length > 0) {
            const fieldText = missingFields.length === 1 ? 'te falta el campo' : 'te faltan los campos';
            showNotification('warning', `Para continuar, ${fieldText}: ${missingFields.join(', ')}`);
            return;
        }

        try {
            setIsSaving(true);
            await api.post('/admin/categories', { 
                name, 
                description, 
                technical_area_id: parseInt(technicalAreaId),
                is_active: true 
            });
            
            // Refrescar lista limpia y limpiar form
            setName('');
            setDescription('');
            setTechnicalAreaId('');
            showNotification('success', 'Categoría creada exitosamente');
            fetchData();
        } catch (err) {
            showNotification('error', err.response?.data?.detail || "Error al crear la categoría.");
        } finally {
            setIsSaving(false);
        }
    };

    const getAreaName = (id) => {
        const area = areas.find(a => a.id === id);
        return area ? area.name : `ID: ${id}`;
    };

    const toggleStatus = async (cat) => {
        try {
            await api.patch(`/admin/categories/${cat.id}`, { 
                name: cat.name, 
                description: cat.description, 
                technical_area_id: cat.technical_area_id,
                is_active: !cat.is_active 
            });
            fetchData(); // Refrescar para ver el cambio
            showNotification('success', 'Estado de la categoría actualizado correctamente');
        } catch (err) {
            showNotification('error', "Error al cambiar estado: " + (err.response?.data?.detail || ""));
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 h-full flex flex-col">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Gestión de Categorías de Incidente</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
                
                {/* Panel de Creación */}
                <div className="lg:col-span-1 bg-[#FDF3E7]/30 p-6 rounded-lg border border-[#FDF3E7] h-fit">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">Nueva Categoría</h2>
                    <form onSubmit={handleCreate} className="space-y-4" noValidate>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de Falla</label>
                            <input 
                                type="text" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej. Fuga de agua, Pizarrón roto..."
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Área Técnica Responsable</label>
                            <select
                                value={technicalAreaId}
                                onChange={(e) => setTechnicalAreaId(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary bg-white"
                                required
                            >
                                <option value="" disabled>-- Selecciona un área --</option>
                                {areas.filter(a => a.is_active).map(area => (
                                    <option key={area.id} value={area.id}>{area.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                            <textarea 
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-primary focus:border-primary"
                                rows="2"
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={isSaving || areas.length === 0}
                            className="w-full bg-primary text-white font-bold py-2 rounded hover:bg-primary-dark disabled:opacity-50 transition-colors mt-4 shadow-sm"
                        >
                            {isSaving ? 'Guardando...' : 'Crear Categoría'}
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
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoría</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Área Vinculada</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {categories.length === 0 ? (
                                    <tr><td colSpan="4" className="px-6 py-8 text-center text-gray-500">No hay categorías registradas.</td></tr>
                                ) : categories.map(cat => (
                                    <tr key={cat.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cat.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{cat.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-primary font-semibold">
                                            {getAreaName(cat.technical_area_id)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <button 
                                                onClick={() => toggleStatus(cat)}
                                                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full cursor-pointer transition-colors ${
                                                    cat.is_active ? 'bg-green-100 text-green-800 hover:bg-red-100 hover:text-red-800' : 'bg-red-100 text-red-800 hover:bg-green-100 hover:text-green-800'
                                                }`}
                                                title="Hacer clic para cambiar estado"
                                            >
                                                {cat.is_active ? 'Activa' : 'Inactiva'}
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

export default CategoriesPage;
