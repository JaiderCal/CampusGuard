import { useState, useEffect } from 'react';
import api from '../../../core/api';
import { useNotification } from '../../../core/NotificationContext';
import { useAuth } from '../../auth/hooks/useAuth';
import Modal from '../../../shared/components/Modal';

const STATUS_LABELS = {
    PENDING: { label: 'Pendiente', cls: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
    IN_PROCESS: { label: 'En Proceso', cls: 'bg-blue-100 text-blue-800', icon: '🔧' },
    PAUSED: { label: 'Pausado', cls: 'bg-orange-100 text-orange-800', icon: '⏸️' },
    ESCALATED: { label: 'Escalado', cls: 'bg-red-100 text-red-800', icon: '🔺' },
    RESOLVED: { label: 'Resuelto', cls: 'bg-green-100 text-green-800', icon: '✅' },
    CLOSED: { label: 'Cerrado', cls: 'bg-gray-100 text-gray-800', icon: '🔒' },
};

const TicketDetailPanel = ({ reportId, isOpen, onClose, onUpdated, readOnly = false }) => {
    const { showNotification } = useNotification();
    const { user } = useAuth();
    const isAdmin = user?.role_id === 1;
    const [report, setReport] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);

    // Comments
    const [commentText, setCommentText] = useState("");
    const [isInternal, setIsInternal] = useState(false);

    // Resolve Modal
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [resolutionText, setResolutionText] = useState("");

    // Staff Assignment
    const [staffProfiles, setStaffProfiles] = useState([]);
    const [selectedStaffId, setSelectedStaffId] = useState("");

    useEffect(() => {
        if (isOpen && reportId) {
            fetchReportDetail();
            fetchStaffProfiles();
        } else {
            setReport(null);
            setCommentText("");
            setResolutionText("");
            setSelectedStaffId("");
        }
    }, [isOpen, reportId]); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchReportDetail = async () => {
        setIsLoading(true);
        try {
            const res = await api.get(`/reports/${reportId}`);
            setReport(res.data);
        } catch (error) {
            console.error(error);
            showNotification("error", "Error cargando detalles del boleto");
            onClose();
        } finally {
            setIsLoading(false);
        }
    };

    const fetchStaffProfiles = async () => {
        try {
            const res = await api.get('/admin/staff');
            setStaffProfiles(res.data.filter(s => s.is_active && s.is_available));
        } catch (error) {
            console.error("No se pudieron cargar los técnicos:", error);
        }
    };

    const handleAssign = async () => {
        if (!selectedStaffId) return;
        setIsUpdating(true);
        try {
            await api.post(`/reports/${reportId}/assign`, { staff_profile_id: parseInt(selectedStaffId) });
            await fetchReportDetail();
            onUpdated();
            showNotification("success", "Técnico asignado correctamente");
            setSelectedStaffId("");
        } catch (error) {
            showNotification("error", "Error asignando técnico");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleStatusChange = async (newStatus) => {
        setIsUpdating(true);
        try {
            await api.patch(`/reports/${reportId}/status?new_status=${newStatus}`);
            await fetchReportDetail();
            onUpdated();
            showNotification("success", "Estado actualizado");
        } catch (error) {
            showNotification("error", "Error actualizando el estado");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleAddComment = async () => {
        if (!commentText.trim()) return;
        setIsUpdating(true);
        try {
            await api.post(`/reports/${reportId}/comments`, { comment: commentText.trim(), is_internal: isInternal });
            await fetchReportDetail();
            onUpdated();
            showNotification("success", "Comentario agregado");
            setCommentText("");
            setIsInternal(false);
        } catch (error) {
            showNotification("error", "Error agregando comentario");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleResolve = async () => {
        if (!resolutionText.trim()) {
            showNotification("warning", "Debe ingresar la bitácora de resolución");
            return;
        }
        setIsUpdating(true);
        try {
            await api.patch(`/reports/${reportId}/status?new_status=RESOLVED&comment=${encodeURIComponent(resolutionText)}`);
            await fetchReportDetail();
            onUpdated();
            showNotification("success", "Caso resuelto correctamente");
            setShowResolveModal(false);
            setResolutionText("");
        } catch (error) {
            showNotification("error", "Error cerrando el ticket");
        } finally {
            setIsUpdating(false);
        }
    };


    // Encontrar el técnico actualmente asignado (la asignación activa)
    const currentAssignment = report?.assignments?.find(a => a.is_active);
    const currentTechName = currentAssignment 
        ? currentAssignment.staff_name || staffProfiles.find(s => s.id === currentAssignment.staff_profile_id)?.user_name || `Staff #${currentAssignment.staff_profile_id}`
        : null;

    if (!isOpen) return null;

    return (
        <div className="lg:h-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col relative animate-in slide-in-from-right duration-300">
            {/* Header / Botón Cerrar */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                    Detalles del Caso
                </h2>
                <button 
                    onClick={onClose} 
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-200 transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>

            {isLoading ? (
                <div className="flex-1 flex justify-center items-center text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mr-2"></div>
                    Cargando...
                </div>
            ) : report ? (
                <div className="flex-1 overflow-y-auto p-5">
                    
                    {/* ENCABEZADO DEL CASO */}
                    <div className="mb-6">
                        <div className="flex justify-between items-start mb-2">
                            <span className="bg-orange-100 text-orange-800 text-xs font-mono font-bold px-2.5 py-1 rounded">
                                #{report.report_code}
                            </span>
                            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                                report.status === 'RESOLVED' ? 'bg-green-100 text-green-800' : 
                                report.status === 'CLOSED' ? 'bg-gray-100 text-gray-800' :
                                'bg-blue-100 text-blue-800'
                            }`}>
                                {report.status}
                            </span>
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 leading-tight mb-3">{report.title || report.category_name || 'Incidencia General'}</h2>
                        <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                            {report.description}
                        </p>
                    </div>

                    {/* CIUDADANO */}
                    <div className="mb-6 pb-6 border-b border-gray-100">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Reportado por</h3>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                                {(report.student_name || 'A')[0].toUpperCase()}
                            </div>
                            <div>
                                <p className="font-bold text-sm text-gray-900">{report.student_name || 'Anónimo'}</p>
                                <p className="text-xs text-gray-500">{new Date(report.created_at).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* TÉCNICO ASIGNADO */}
                    <div className="mb-6 pb-6 border-b border-gray-100">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                            Técnico Asignado
                        </h3>
                        {currentTechName ? (
                            <div className="flex items-center gap-2 text-sm font-bold text-indigo-700 bg-indigo-50 p-3 rounded-lg border border-indigo-100 inline-flex">
                                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                                {currentTechName}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500 italic bg-gray-50 p-3 rounded-lg border border-gray-100">Sin asignar</p>
                        )}
                    </div>

                    {/* UBICACIÓN */}
                    <div className="mb-6 pb-6 border-b border-gray-100">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
                            Ubicación
                        </h3>
                        {report.location ? (
                            <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <div><span className="text-gray-500 text-xs block mb-0.5">Sede</span> <span className="font-semibold text-gray-800">{report.location.building || '-'}</span></div>
                                <div><span className="text-gray-500 text-xs block mb-0.5">Piso/Nivel</span> <span className="font-semibold text-gray-800">{report.location.floor || '-'}</span></div>
                                <div><span className="text-gray-500 text-xs block mb-0.5">Espacio</span> <span className="font-semibold text-gray-800">{report.location.room_or_zone || '-'}</span></div>
                                <div className="col-span-2 mt-1"><span className="text-gray-500 text-xs block mb-0.5">Referencia</span> <span className="font-semibold text-gray-800 leading-snug block">{report.location.text_description}</span></div>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500">Sin datos de ubicación</p>
                        )}
                    </div>

                    {/* EVIDENCIAS */}
                    {report.evidences?.length > 0 && (
                        <div className="mb-8">
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Evidencia Fotográfica</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {report.evidences.map(ev => {
                                    const isExternal = ev.file_url && ev.file_url.startsWith('http');
                                    const imgUrl = isExternal ? ev.file_url : `http://localhost:8000${ev.file_url}`;
                                    
                                    return (
                                        <a key={ev.id} href={imgUrl} target="_blank" rel="noreferrer" className="block border border-gray-200 rounded-lg overflow-hidden hover:ring-2 hover:ring-primary transition-all">
                                            <img src={imgUrl} alt="Evidencia" className="w-full h-28 object-cover bg-gray-100" />
                                        </a>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ACCIONES ADMINISTRATIVAS */}
                    {!readOnly && (
                    <div className="mb-8">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Acciones Administrativas</h3>
                        
                        {report.status !== 'RESOLVED' && report.status !== 'CLOSED' ? (
                            <div className="space-y-4">
                                {/* Asignar Técnico */}
                                {isAdmin && (
                                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                                    <h4 className="text-[11px] font-bold text-blue-800 uppercase tracking-widest mb-2">Gestionar Asignación</h4>
                                    <div className="flex flex-col gap-2">
                                        <select value={selectedStaffId} onChange={(e) => setSelectedStaffId(e.target.value)} disabled={isUpdating} className="w-full text-sm px-3 py-2 border border-blue-200 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none">
                                            <option value="">Seleccionar técnico...</option>
                                            {staffProfiles.map(s => (<option key={s.id} value={s.id}>{s.user_name}</option>))}
                                        </select>
                                        <button disabled={!selectedStaffId || isUpdating} onClick={handleAssign} className="w-full bg-blue-600 text-white text-sm px-4 py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors disabled:opacity-50">
                                            {isUpdating && selectedStaffId ? 'Asignando...' : 'Asignar Técnico'}
                                        </button>
                                    </div>
                                </div>
                                )}

                                {/* Cambio de estado - Botones dinámicos */}
                                <div className="flex flex-wrap gap-2">
                                    {report.status === 'PENDING' && (
                                        <button disabled={isUpdating} onClick={() => handleStatusChange('IN_PROCESS')} className="flex-1 min-w-[120px] bg-white text-blue-700 font-bold text-xs py-2 px-3 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all">🔧 En Proceso</button>
                                    )}
                                    {(report.status === 'IN_PROCESS' || report.status === 'PENDING') && (
                                        <button disabled={isUpdating} onClick={() => handleStatusChange('PAUSED')} className="flex-1 min-w-[120px] bg-white text-orange-700 font-bold text-xs py-2 px-3 border border-orange-200 rounded-lg hover:bg-orange-50 transition-all">⏸️ Pausar</button>
                                    )}
                                    {report.status === 'PAUSED' && (
                                        <button disabled={isUpdating} onClick={() => handleStatusChange('IN_PROCESS')} className="flex-1 min-w-[120px] bg-white text-blue-700 font-bold text-xs py-2 px-3 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all">▶️ Reanudar</button>
                                    )}
                                    {report.status !== 'ESCALATED' && (
                                        <button disabled={isUpdating} onClick={() => handleStatusChange('ESCALATED')} className="flex-1 min-w-[120px] bg-white text-red-700 font-bold text-xs py-2 px-3 border border-red-200 rounded-lg hover:bg-red-50 transition-all">🔺 Escalar</button>
                                    )}
                                    {report.status === 'ESCALATED' && (
                                        <button disabled={isUpdating} onClick={() => handleStatusChange('IN_PROCESS')} className="flex-1 min-w-[120px] bg-white text-blue-700 font-bold text-xs py-2 px-3 border border-blue-200 rounded-lg hover:bg-blue-50 transition-all">🔧 Retomar</button>
                                    )}
                                </div>

                                {/* Resolver Caso */}
                                <button disabled={isUpdating} onClick={() => setShowResolveModal(true)} className="w-full bg-green-600 text-white font-bold text-sm py-2.5 px-4 rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Resolver Caso
                                </button>
                            </div>
                        ) : (
                            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 text-center text-sm text-gray-500 font-medium">
                                Este caso ya ha sido concluido y no admite más acciones.
                            </div>
                        )}
                    </div>
                    )}

                    {/* AGREGAR COMENTARIO */}
                    <div className="mb-8">
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Agregar Comentario</h3>
                        <textarea 
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Escribe un comentario o actualización..."
                            className="w-full text-sm p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none mb-2 bg-white resize-none"
                            rows="3"
                        />
                        <div className="flex items-center justify-between">
                            {!readOnly && (
                            <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer select-none">
                                <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} className="rounded border-gray-300 text-primary focus:ring-primary" />
                                <span className="flex items-center gap-1">🔒 Nota interna</span>
                            </label>
                            )}
                            {readOnly && <div />}
                            <button disabled={isUpdating || !commentText.trim()} onClick={handleAddComment} className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50">
                                Enviar
                            </button>
                        </div>
                    </div>
                    
                    {/* LÍNEA DE VIDA */}
                    <div>
                        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Línea de Vida</h3>
                        <div className="space-y-4">
                            {report.status_history?.filter(h => !readOnly || !h.is_internal).map((history) => {
                                const sts = STATUS_LABELS[history.new_status] || STATUS_LABELS.PENDING;
                                const isComment = history.previous_status === history.new_status;
                                return (
                                    <div key={history.id} className={`relative pl-5 border-l-2 pb-3 last:pb-0 last:border-transparent ${history.is_internal ? 'border-amber-300' : 'border-gray-200'}`}>
                                        <div className={`absolute w-3 h-3 rounded-full -left-[7px] top-1 ${history.is_internal ? 'bg-amber-400' : 'bg-primary'}`}></div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                                            {new Date(history.changed_at).toLocaleString()}
                                            {history.changed_by_user_name && <span className="ml-1 text-gray-500">— {history.changed_by_user_name}</span>}
                                        </p>
                                        {isComment ? (
                                            <div className="flex items-center gap-1.5 mb-1">
                                                <span className="text-xs font-bold text-gray-600">💬 Comentario</span>
                                                {history.is_internal && <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">🔒 INTERNO</span>}
                                            </div>
                                        ) : (
                                            <p className="text-sm font-bold text-gray-800 mb-1 flex items-center gap-1.5">
                                                <span>{sts.icon}</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${sts.cls}`}>{sts.label}</span>
                                                {history.is_internal && <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">🔒</span>}
                                            </p>
                                        )}
                                        {history.comment && (
                                            <p className={`text-xs text-gray-600 p-2 rounded inline-block shadow-sm ${history.is_internal ? 'bg-amber-50 border border-amber-100' : 'bg-white border border-gray-100'}`}>
                                                "{history.comment}"
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                </div>
            ) : null}

            {/* MODAL DE RESOLUCIÓN */}
            <Modal isOpen={showResolveModal} onClose={() => setShowResolveModal(false)} title="Resolver Caso" size="md">
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">Describe la intervención realizada y la resolución técnica del caso <strong>#{report?.report_code}</strong>.</p>
                    <textarea 
                        value={resolutionText}
                        onChange={(e) => setResolutionText(e.target.value)}
                        placeholder="Bitácora de resolución técnica..."
                        className="w-full text-sm p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none bg-white resize-none"
                        rows="6"
                        autoFocus
                    />
                    <div className="flex gap-3 justify-end pt-2">
                        <button onClick={() => setShowResolveModal(false)} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancelar</button>
                        <button disabled={isUpdating || !resolutionText.trim()} onClick={handleResolve} className="px-6 py-2 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2">
                            {isUpdating ? 'Procesando...' : '✅ Resolver y Cerrar'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default TicketDetailPanel;
