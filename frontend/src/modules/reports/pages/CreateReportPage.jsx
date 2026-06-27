import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../core/api';
import { useAuth } from '../../auth/hooks/useAuth';
import { CatalogContext } from '../../../core/CatalogContext';
import { useNotification } from '../../../core/NotificationContext';

const CreateReportPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    
    // Importamos el estado global
    const { categories, subcategories, campuses, floors, spaces, isLoading } = useContext(CatalogContext);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Step 1: Generales
    const [title, setTitle] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [subcategoryId, setSubcategoryId] = useState('');
    const [description, setDescription] = useState('');
    
    // Step 2: Ubicación
    const [campusId, setCampusId] = useState('');
    const [floorId, setFloorId] = useState('');
    const [spaceId, setSpaceId] = useState('');
    const [textLocation, setTextLocation] = useState('');
    
    // Step 3: Evidencia (Archivos)
    const [selectedFile, setSelectedFile] = useState(null);
    
    // Control de Wizard falso (solo mostrar modal o alerta de éxito al final)
    const [successReport, setSuccessReport] = useState(null);

    // Derived states for cascade dropdowns
    const filteredSubcategories = subcategories ? subcategories.filter(s => s.category_id === parseInt(categoryId)) : [];
    const filteredFloors = floors ? floors.filter(f => f.campus_id === parseInt(campusId)) : [];
    const filteredSpaces = spaces ? spaces.filter(s => s.floor_id === parseInt(floorId)) : [];

    // Auto-generación de título
    useEffect(() => {
        if (categoryId && subcategoryId && campusId && spaceId) {
            const cat = categories.find(c => c.id === parseInt(categoryId))?.name || '';
            const sub = subcategories.find(s => s.id === parseInt(subcategoryId))?.name || '';
            const cam = campuses.find(c => c.id === parseInt(campusId))?.name || '';
            const spc = spaces.find(s => s.id === parseInt(spaceId))?.name || '';
            
            setTitle(`${cat} - ${sub} en ${cam} ${spc}`);
        } else {
            setTitle(''); // Limpiar si no están todos
        }
    }, [categoryId, subcategoryId, campusId, spaceId, categories, subcategories, campuses, spaces]);

    // Reset dependents when parent changes
    useEffect(() => { setSubcategoryId(''); }, [categoryId]);
    useEffect(() => { setFloorId(''); setSpaceId(''); }, [campusId]);
    useEffect(() => { setSpaceId(''); }, [floorId]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const missingFields = [];
        if (!categoryId) missingFields.push('Categoría');
        if (!subcategoryId) missingFields.push('Subcategoría');
        if (!description) missingFields.push('Descripción');
        if (!campusId) missingFields.push('Sede (Campus)');
        if (!floorId) missingFields.push('Piso / Edificio');
        if (!spaceId) missingFields.push('Espacio / Salón');

        if (missingFields.length > 0) {
            const fieldText = missingFields.length === 1 ? 'te falta el campo' : 'te faltan los campos';
            showNotification('warning', `Para continuar, ${fieldText}: ${missingFields.join(', ')}`);
            return;
        }

        try {
            setIsSubmitting(true);
            
            // Get text values from catalogs to save as snapshot in Location
            const cam = campuses.find(c => c.id === parseInt(campusId))?.name || '';
            const flr = floors.find(f => f.id === parseInt(floorId))?.name || '';
            const spc = spaces.find(s => s.id === parseInt(spaceId))?.name || '';
            const subName = subcategories.find(s => s.id === parseInt(subcategoryId))?.name || '';
            
            // 1. Crear el Reporte Base
            const payload = {
                title,
                description,
                category_id: parseInt(categoryId),
                subcategory_name: subName,
                location: {
                    building: cam,
                    floor: flr,
                    room_or_zone: spc,
                    text_description: textLocation || "Sin descripción específica"
                }
            };
            
            const res = await api.post('/reports/', payload);
            const reportId = res.data.id;
            
            // 2. Subir imagen si hay alguna
            if (selectedFile) {
                const formData = new FormData();
                formData.append('file', selectedFile);
                
                // Petición especial porque enviamos FormData
                await api.post(`/reports/${reportId}/evidence`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }
            
            showNotification('ticket', `El ticket #${res.data.report_code} ha sido creado correctamente`);
            setSuccessReport(res.data);
            
        } catch (error) {
            showNotification('error', "Error enviando reporte: " + (error.response?.data?.detail || error.message));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (successReport) {
        return (
            <div className="flex items-center justify-center p-12 bg-emerald-50/50 rounded-3xl border border-emerald-100 mt-8 mx-auto max-w-2xl text-center">
                <div>
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 mb-6">
                        <svg className="h-10 w-10 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-800 mb-2">¡Reporte Enviado!</h2>
                    <p className="text-base text-gray-500 mb-8">Hemos generado tu ticket número <strong className="text-gray-800">{successReport.report_code}</strong>.</p>
                    <button 
                        onClick={() => navigate('/')}
                        className="bg-[#E57200] hover:bg-[#D66A00] text-white font-bold py-3.5 px-8 rounded-2xl shadow-md shadow-[#E57200]/20 transition-all active:scale-[0.98]"
                    >
                        Volver a Inicio
                    </button>
                </div>
            </div>
        );
    }

    // Shared input style
    const inputBase = "w-full px-4 py-3.5 bg-gray-50/50 border-none rounded-2xl focus:ring-2 focus:ring-[#E57200]/20 focus:bg-white transition-all text-gray-800 placeholder:text-gray-300 font-medium outline-none";
    const selectBase = "w-full px-4 py-3.5 bg-gray-50/50 border-none rounded-2xl focus:ring-2 focus:ring-[#E57200]/20 focus:bg-white transition-all text-gray-800 font-medium outline-none appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
    const labelBase = "block text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] mb-2 px-1";

    return (
        <div className="max-w-4xl mx-auto pb-12">
            {/* Header */}
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Generar Nuevo Reporte</h1>
                <p className="text-gray-400 mt-2 font-medium">Describe detalladamente el incidente que presenciaste para que soporte técnico pueda atenderlo con prontitud.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                
                {/* SECCIÓN 1: GENERALES */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-full bg-[#E57200]/10 flex items-center justify-center">
                            <span className="text-sm font-black text-[#E57200]">1</span>
                        </div>
                        <h2 className="text-lg font-bold text-gray-800">Detalles de la Falla</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className={labelBase}>Categoría del Incidente *</label>
                            <div className="relative">
                                <select 
                                    value={categoryId}
                                    onChange={e => setCategoryId(e.target.value)}
                                    className={selectBase}
                                    required
                                >
                                    <option value="" disabled>-- Selecciona el tipo de daño --</option>
                                    {isLoading ? <option>Cargando...</option> : categories?.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-gray-300">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className={labelBase}>Subcategoría *</label>
                            <div className="relative">
                                <select 
                                    value={subcategoryId}
                                    onChange={e => setSubcategoryId(e.target.value)}
                                    className={selectBase}
                                    required
                                    disabled={!categoryId || filteredSubcategories.length === 0}
                                >
                                    <option value="" disabled>-- Selecciona subcategoría --</option>
                                    {filteredSubcategories.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-gray-300">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        <div className="md:col-span-2">
                            <label className={labelBase}>Título del Reporte (Auto-generado)</label>
                            <input 
                                type="text" 
                                value={title}
                                readOnly
                                placeholder="Completa todas las opciones para generar el título"
                                className={`${inputBase} bg-gray-100/50 text-gray-400 cursor-not-allowed`}
                                required
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className={labelBase}>Descripción de lo que ocurre *</label>
                            <textarea 
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                rows="4"
                                placeholder="Me percaté de que la lámpara del pasillo frente a la biblioteca está haciendo ruido y luz parpadeante..."
                                className={`${inputBase} resize-none`}
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* SECCIÓN 2: UBICACIÓN */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-full bg-[#E57200]/10 flex items-center justify-center">
                            <span className="text-sm font-black text-[#E57200]">2</span>
                        </div>
                        <h2 className="text-lg font-bold text-gray-800">Ubicación Exacta</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div>
                            <label className={labelBase}>Sede (Campus) *</label>
                            <div className="relative">
                                <select 
                                    value={campusId}
                                    onChange={e => setCampusId(e.target.value)}
                                    className={selectBase}
                                    required
                                >
                                    <option value="" disabled>-- Selecciona Sede --</option>
                                    {campuses?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-gray-300">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className={labelBase}>Piso / Edificio *</label>
                            <div className="relative">
                                <select 
                                    value={floorId}
                                    onChange={e => setFloorId(e.target.value)}
                                    className={selectBase}
                                    required
                                    disabled={!campusId || filteredFloors.length === 0}
                                >
                                    <option value="" disabled>-- Selecciona Piso --</option>
                                    {filteredFloors.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-gray-300">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className={labelBase}>Espacio / Salón *</label>
                            <div className="relative">
                                <select 
                                    value={spaceId}
                                    onChange={e => setSpaceId(e.target.value)}
                                    className={selectBase}
                                    required
                                    disabled={!floorId || filteredSpaces.length === 0}
                                >
                                    <option value="" disabled>-- Selecciona Espacio --</option>
                                    {filteredSpaces.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-gray-300">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </div>
                        </div>
                        <div className="md:col-span-3">
                            <label className={labelBase}>Referencias de ubicación (Opcional)</label>
                            <input 
                                type="text" 
                                value={textLocation}
                                onChange={e => setTextLocation(e.target.value)}
                                placeholder="Al final del pasillo, a mano derecha junto al extintor rojo"
                                className={inputBase}
                            />
                        </div>
                    </div>
                </div>

                {/* SECCIÓN 3: EVIDENCIA */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-full bg-[#E57200]/10 flex items-center justify-center">
                            <span className="text-sm font-black text-[#E57200]">3</span>
                        </div>
                        <h2 className="text-lg font-bold text-gray-800">Fotografía de Respaldo</h2>
                    </div>
                    
                    <div className="flex items-center justify-center w-full">
                        <label className={`flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${selectedFile ? 'border-emerald-300 bg-emerald-50/30' : 'border-gray-200 bg-gray-50/30 hover:bg-gray-50 hover:border-gray-300'}`}>
                            <div className="flex flex-col items-center justify-center py-6">
                                {selectedFile ? (
                                    <svg className="w-10 h-10 mb-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                ) : (
                                    <svg className="w-10 h-10 mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                                )}
                                <p className="mb-1 text-sm text-gray-500 font-medium">
                                    {selectedFile ? 'Imagen Cargada' : 'Haz clic para buscar o arrastra una imagen'}
                                </p>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{selectedFile ? selectedFile.name : 'PNG, JPG, JPEG (Max. 5MB)'}</p>
                            </div>
                            <input type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                        </label>
                    </div>
                </div>

                {/* Submit */}
                <div className="pt-2 pb-12 flex justify-end">
                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="bg-[#E57200] hover:bg-[#D66A00] text-white font-bold text-base px-8 py-4 rounded-2xl shadow-lg shadow-[#E57200]/20 disabled:opacity-50 transition-all active:scale-[0.98] flex items-center gap-3 group"
                    >
                        {isSubmitting ? 'Procesando Envío...' : 'Enviar Reporte de Falla'}
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateReportPage;
