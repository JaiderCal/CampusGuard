import { useState, useEffect } from 'react';
import api from '../../../core/api';
const DashboardPage = () => {
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchMyReports();
    }, []);

    const fetchMyReports = async () => {
        try {
            const res = await api.get('/reports/?mine_only=true');
            setReports(res.data.items || res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const scrollToReports = () => {
        document.getElementById('recent-reports')?.scrollIntoView({ behavior: 'smooth' });
    };

    const StatusBadge = ({ status }) => {
        const colors = {
            'PENDING': 'bg-surface-variant text-on-surface border-none', // M3 secondary
            'IN_PROCESS': 'bg-orange-100 text-primary border-none',
            'RESOLVED': 'bg-green-100/50 text-emerald-700 border-none',
            'CLOSED': 'bg-gray-100 text-gray-800 border-none'
        };
        const labels = {
            'PENDING': 'En Proceso',
            'IN_PROCESS': 'Trabajando',
            'RESOLVED': 'Solucionado',
            'CLOSED': 'Cerrado'
        };
        return (
            <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full ${colors[status] || colors['PENDING']}`}>
                {labels[status] || status}
            </span>
        );
    };

    return (
        <div className="space-y-6">
            <div id="recent-reports" className="flex justify-between items-end mt-2 mb-4 px-2">
                <h2 className="text-2xl font-bold text-on-surface">Reportes Recientes</h2>
                <button onClick={scrollToReports} className="text-primary font-bold text-sm hover:underline hidden sm:block">Refrescar historial</button>
            </div>

            {isLoading ? (
                <div className="text-center py-20 text-gray-500 animate-pulse">Cargando tu historial...</div>
            ) : reports.length === 0 ? (
                <div className="text-center py-20 bg-surface rounded-3xl border border-gray-100 shadow-sm">
                    <svg className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-bold text-on-surface">Sin reportes activos</h3>
                    <p className="mt-1 text-sm text-on-surface-variant">Aún no has reportado ninguna falla en el campus.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reports.map(report => (
                        <div key={report.id} className="m3-card p-6 flex flex-col sm:flex-row gap-6">
                            {/* Evidencia Real del Reporte */}
                            <div className="w-full sm:w-1/3 aspect-video sm:aspect-square bg-gray-100 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center">
                                {report.evidence_url ? (
                                    <img 
                                        src={report.evidence_url.startsWith('http') ? report.evidence_url : `http://localhost:8000${report.evidence_url}`} 
                                        alt="Evidencia" 
                                        className="w-full h-full object-cover" 
                                    />
                                ) : (
                                    <div className="flex flex-col items-center justify-center text-gray-400">
                                        <svg className="w-12 h-12 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-[10px] font-bold uppercase tracking-widest">Sin Foto</span>
                                    </div>
                                )}
                            </div>
                            
                            <div className="flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-2 gap-2">
                                    <div className="flex gap-2 items-center">
                                       <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant bg-surface-variant px-2 py-1 rounded-full">Reporte</span>
                                       <span className="text-xs text-gray-400">Hace {Math.max(1, Math.floor((new Date() - new Date(report.created_at)) / (1000 * 60 * 60)))} horas</span>
                                    </div>
                                    <StatusBadge status={report.status} />
                                </div>
                                <h3 className="text-lg font-bold text-on-surface mb-2 leading-tight">{report.title}</h3>
                                <p className="text-sm text-on-surface-variant line-clamp-2 mb-4">{report.description}</p>
                                
                                <div className="mt-auto flex justify-between items-center">
                                    <span className="text-xs font-mono text-gray-400 font-bold">{report.report_code}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
