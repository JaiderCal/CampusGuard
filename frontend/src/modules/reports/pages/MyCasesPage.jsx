import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../../core/api';
import { useAuth } from '../../auth/hooks/useAuth';
import TicketDetailPanel from '../../admin/components/TicketDetailPanel';

const STATUS_CONFIG = {
    PENDING: { label: 'Pendiente', cls: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
    IN_PROCESS: { label: 'En Proceso', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
    PAUSED: { label: 'Pausado', cls: 'bg-orange-100 text-orange-800 border-orange-200' },
    ESCALATED: { label: 'Escalado', cls: 'bg-red-100 text-red-800 border-red-200' },
    RESOLVED: { label: 'Solucionado', cls: 'bg-green-100 text-green-800 border-green-200' },
    CLOSED: { label: 'Cerrado', cls: 'bg-gray-100 text-gray-800 border-gray-200' },
};

const PRIORITY_CONFIG = {
    High: { label: 'Alta', cls: 'text-red-600' },
    Medium: { label: 'Media', cls: 'text-orange-500' },
    Low: { label: 'Baja', cls: 'text-green-600' },
};

const MyCasesPage = () => {
    const { user } = useAuth();
    const [searchParams, setSearchParams] = useSearchParams();
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const selectedTicketId = searchParams.get('ticket') ? parseInt(searchParams.get('ticket')) : null;

    // Resizable split pane
    const [detailWidthPct, setDetailWidthPct] = useState(50); // percentage of container
    const splitContainerRef = useRef(null);
    const isDragging = useRef(false);

    const handleMouseDown = useCallback((e) => {
        e.preventDefault();
        isDragging.current = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    }, []);

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!isDragging.current || !splitContainerRef.current) return;
            const rect = splitContainerRef.current.getBoundingClientRect();
            const offsetX = e.clientX - rect.left;
            const pct = 100 - (offsetX / rect.width) * 100;
            setDetailWidthPct(Math.min(70, Math.max(30, pct)));
        };
        const handleMouseUp = () => {
            if (isDragging.current) {
                isDragging.current = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        };
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    useEffect(() => { fetchMyReports(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchMyReports = async () => {
        setIsLoading(true);
        try {
            const res = await api.get('/reports/?mine_only=true&limit=100');
            setReports(res.data.items || res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const selectTicket = (id) => {
        setSearchParams({ ticket: id });
    };

    const closePanel = () => {
        setSearchParams({});
    };

    const filteredReports = reports.filter(r => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.toLowerCase();
        return (
            r.title?.toLowerCase().includes(term) ||
            r.report_code?.toLowerCase().includes(term) ||
            r.description?.toLowerCase().includes(term)
        );
    });

    return (
        <div className="h-full flex flex-col">
            {/* Top Banner (Orange Gradient, Admin Aesthetic) */}
            <div className="bg-gradient-to-r from-[#943F00] to-[#E57200] rounded-3xl p-8 lg:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between shadow-md gap-6 mb-6 shrink-0">
                <div className="z-10 w-full">
                    <h1 className="text-3xl lg:text-4xl font-bold text-white mb-3 font-serif">
                        Hola, {user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : 'Estudiante'}
                    </h1>
                    <p className="text-white/90 text-sm md:text-base max-w-2xl leading-relaxed">
                        Bienvenido a tu panel ciudadano de CampusGuard. Tu participación construye un mejor campus.
                    </p>
                </div>

                {/* Decorative background shield vector */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-20 transform translate-x-1/4 select-none pointer-events-none">
                    <svg width="250" height="250" viewBox="0 0 24 24" fill="currentColor" className="text-white">
                        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
                    </svg>
                </div>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-5 shrink-0">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Mis Reportes</h1>
                    <p className="text-sm text-gray-500">Seguimiento de tus incidencias reportadas</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        <input
                            type="text"
                            placeholder="Buscar reportes..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none w-64 transition-all"
                        />
                    </div>
                    <div className="bg-primary/10 text-primary text-xs font-bold px-3 py-2 rounded-lg">
                        {reports.length} {reports.length === 1 ? 'reporte' : 'reportes'}
                    </div>
                </div>
            </div>

            {/* Content: Grid + Side Panel */}
            <div className="flex-1 min-h-0 flex gap-4" ref={splitContainerRef}>
                {/* MASTER: Card Grid */}
                <div
                    className={`transition-all duration-300 overflow-y-auto pr-1 ${selectedTicketId ? 'hidden lg:block' : 'w-full'}`}
                    style={selectedTicketId && window.innerWidth >= 1024 ? { width: `${100 - detailWidthPct}%` } : undefined}
                >
                    {isLoading ? (
                        <div className="flex justify-center items-center py-20 text-gray-400">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mr-3"></div>
                            Cargando tus reportes...
                        </div>
                    ) : filteredReports.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                            <svg className="mx-auto h-14 w-14 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <h3 className="text-sm font-bold text-gray-700">Sin reportes</h3>
                            <p className="text-xs text-gray-400 mt-1">Aún no has reportado ninguna falla.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {filteredReports.map(report => {
                                const sts = STATUS_CONFIG[report.status] || STATUS_CONFIG.PENDING;
                                const isSelected = selectedTicketId === report.id;
                                return (
                                    <div
                                        key={report.id}
                                        onClick={() => selectTicket(report.id)}
                                        className={`bg-white rounded-2xl border p-5 cursor-pointer transition-all duration-200 hover:shadow-md group ${isSelected
                                                ? 'border-primary shadow-lg shadow-primary/10 ring-2 ring-primary/20'
                                                : 'border-gray-100 hover:border-gray-200'
                                            }`}
                                    >
                                        {/* Card Header */}
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-xs font-mono font-bold text-primary">{report.report_code}</span>
                                            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${sts.cls}`}>
                                                {sts.label}
                                            </span>
                                        </div>

                                        {/* Title */}
                                        <h3 className="text-sm font-bold text-gray-900 mb-1.5 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                                            {report.title}
                                        </h3>

                                        {/* Description */}
                                        <p className="text-xs text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                                            {report.description}
                                        </p>

                                        {/* Footer */}
                                        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                                            <span className="text-[10px] text-gray-400">
                                                {new Date(report.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </span>
                                            <span className="text-xs font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                                Ver detalles
                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* RESIZE HANDLE */}
                {selectedTicketId && (
                    <div
                        onMouseDown={handleMouseDown}
                        className="hidden lg:flex items-center justify-center w-2 cursor-col-resize group hover:bg-primary/10 rounded transition-colors flex-shrink-0 self-stretch"
                    >
                        <div className="w-0.5 h-8 bg-gray-300 rounded-full group-hover:bg-primary group-hover:h-12 transition-all" />
                    </div>
                )}

                {/* DETAIL: Side Panel */}
                {selectedTicketId && (
                    <div className="w-full lg:block flex-shrink-0 animate-in slide-in-from-right lg:h-full" style={{ width: window.innerWidth >= 1024 ? `${detailWidthPct}%` : '100%' }}>
                        <TicketDetailPanel
                            reportId={selectedTicketId}
                            isOpen={!!selectedTicketId}
                            onClose={closePanel}
                            onUpdated={fetchMyReports}
                            readOnly={true}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyCasesPage;
