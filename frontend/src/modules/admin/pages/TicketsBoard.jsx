import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../../core/api';
import TicketDetailPanel from '../components/TicketDetailPanel';

const TicketsBoard = () => {
    const [reports, setReports] = useState([]);
    const [totalReports, setTotalReports] = useState(0);
    const [categories, setCategories] = useState([]);
    const [staff, setStaff] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // Filtering state
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedTicketId = searchParams.get('ticket');
    const [page, setPage] = useState(0);
    const getIdealPageSize = () => {
        const h = window.innerHeight;
        const w = window.innerWidth;
        if (h < 800 || w < 1280) return 5;
        return 10;
    };

    const [pageSize, setPageSize] = useState(getIdealPageSize);

    // Responsive pageSize: listen to window resize
    useEffect(() => {
        let debounceTimer;
        const handleResize = () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                const ideal = getIdealPageSize();
                setPageSize(prev => {
                    // Only auto-adjust if user hasn't manually picked a custom size (25, 50)
                    if (prev === 5 || prev === 10) return ideal;
                    return prev;
                });
            }, 200);
        };
        window.addEventListener('resize', handleResize);
        return () => {
            clearTimeout(debounceTimer);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    // Resizable split pane
    const [detailWidthPct, setDetailWidthPct] = useState(35); // percentage of container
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
            setDetailWidthPct(Math.min(60, Math.max(25, pct)));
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

    // Sort state
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState('desc');
    
    // Date filter state
    const [dateRange, setDateRange] = useState(''); // 'today', '7days', 'month', 'custom'
    const [customDateFrom, setCustomDateFrom] = useState('');
    const [customDateTo, setCustomDateTo] = useState('');

    // Local inputs for debounce
    const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
    const filterCategory = searchParams.get('category') || '';
    const filterResponsible = searchParams.get('responsible') || '';

    // Debounce search
    useEffect(() => {
        const handler = setTimeout(() => {
            const current = new URLSearchParams(searchParams);
            if (searchInput) current.set('search', searchInput);
            else current.delete('search');
            setSearchParams(current);
            setPage(0); // reset page on search
        }, 300);
        return () => clearTimeout(handler);
    }, [searchInput]); // eslint-disable-line react-hooks/exhaustive-deps

    // Fetch data whenever relevant state changes
    useEffect(() => {
        fetchData();
    }, [page, pageSize, sortBy, sortOrder, searchParams.toString(), dateRange, customDateFrom, customDateTo]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        // Load metadata once
        const loadMeta = async () => {
            try {
                const [catRes, staffRes] = await Promise.all([
                    api.get('/admin/categories'), // Use admin categories to get all
                    api.get('/admin/staff')
                ]);
                setCategories(catRes.data);
                setStaff(staffRes.data);
            } catch (err) {
                console.warn("Error cargando metadatos", err);
            }
        };
        loadMeta();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            let dFrom = '';
            let dTo = '';
            const today = new Date();
            if (dateRange === 'today') {
                dFrom = new Date(today.setHours(0,0,0,0)).toISOString();
            } else if (dateRange === '7days') {
                const last7 = new Date();
                last7.setDate(today.getDate() - 7);
                dFrom = last7.toISOString();
            } else if (dateRange === 'month') {
                const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
                dFrom = firstDay.toISOString();
            } else if (dateRange === 'custom') {
                dFrom = customDateFrom ? new Date(customDateFrom).toISOString() : '';
                dTo = customDateTo ? new Date(customDateTo).toISOString() : '';
            }

            const params = new URLSearchParams();
            params.append('skip', page * pageSize);
            params.append('limit', pageSize);
            params.append('sort_by', sortBy);
            params.append('sort_order', sortOrder);
            
            const searchVal = searchParams.get('search');
            if (searchVal) params.append('search', searchVal);
            if (filterCategory) params.append('category_id', filterCategory);
            if (filterResponsible) params.append('responsible_id', filterResponsible);
            if (dFrom) params.append('date_from', dFrom);
            if (dTo) params.append('date_to', dTo);

            const res = await api.get(`/reports/?${params.toString()}`);
            setReports(res.data.items || []);
            setTotalReports(res.data.total || 0);
        } catch (error) {
            console.error("Error cargando reportes:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateSearchParam = (key, value) => {
        const current = new URLSearchParams(searchParams);
        if (value) current.set(key, value);
        else current.delete(key);
        setPage(0);
        setSearchParams(current);
    };

    const resetFilters = () => {
        setSearchInput('');
        setSearchParams({});
        setDateRange('');
        setCustomDateFrom('');
        setCustomDateTo('');
        setPage(0);
    };

    const handleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(column);
            setSortOrder('desc');
        }
        setPage(0);
    };

    const handleSelectTicket = (id) => {
        const current = new URLSearchParams(searchParams);
        current.set('ticket', id);
        setSearchParams(current);
    };

    const handleClosePanel = () => {
        const current = new URLSearchParams(searchParams);
        current.delete('ticket');
        setSearchParams(current);
    };

    const exportToCSV = () => {
        if (!reports.length) return;
        
        const headers = ['Folio', 'Ciudadano', 'Tipo', 'Prioridad', 'Estado', 'Fecha Creacion'];
        const rows = reports.map(r => [
            r.report_code,
            `"${r.student_name || 'Anonimo'}"`,
            `"${r.title || r.category_name || 'General'}"`,
            r.priority_score || '0',
            r.status,
            new Date(r.created_at).toLocaleDateString()
        ]);
        
        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `tickets_export_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const SortIcon = ({ column }) => {
        if (sortBy !== column) return <span className="ml-1 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">↕</span>;
        return <span className="ml-1 text-primary">{sortOrder === 'asc' ? '↑' : '↓'}</span>;
    };

    const avatarColors = ['bg-emerald-100 text-emerald-700', 'bg-rose-100 text-rose-700', 'bg-indigo-100 text-indigo-700', 'bg-purple-100 text-purple-700'];
    const getAvatarColor = (name) => avatarColors[(name || '').length % avatarColors.length];
    const getInitials = (name) => (name || 'U').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    const getPriority = (report) => {
        const s = report.priority_score;
        if (s !== null && s !== undefined) {
            if (s > 7) return { label: 'High', dot: 'bg-red-500', cls: 'text-red-600 bg-white border-red-200' };
            if (s > 4) return { label: 'Medium', dot: 'bg-orange-500', cls: 'text-orange-600 bg-white border-orange-200' };
            return { label: 'Low', dot: 'bg-emerald-500', cls: 'text-emerald-600 bg-white border-emerald-200' };
        }
        if (report.status === 'PENDING') return { label: 'High', dot: 'bg-red-500', cls: 'text-red-600 bg-white border-red-200' };
        if (report.status === 'IN_PROCESS') return { label: 'Medium', dot: 'bg-orange-500', cls: 'text-orange-600 bg-white border-orange-200' };
        return { label: 'Low', dot: 'bg-emerald-500', cls: 'text-emerald-600 bg-white border-emerald-200' };
    };

    const statusConfig = {
        'PENDING': { label: 'Pendiente', cls: 'bg-red-50 text-red-700' },
        'IN_PROCESS': { label: 'En Proceso', cls: 'bg-orange-50 text-orange-700' },
        'RESOLVED': { label: 'Verificación', cls: 'bg-green-50 text-green-700' },
        'CLOSED': { label: 'Cerrado', cls: 'bg-gray-100 text-gray-600' }
    };

    const totalPages = Math.ceil(totalReports / pageSize);

    return (
        <div className="h-full flex flex-col pb-8">
            <div className="mb-4">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Panel Operativo de Casos</h1>
                        <p className="text-gray-500 text-sm">Gestión ciudadana de incidencias en CampusGuard</p>
                    </div>
                    <button 
                        onClick={exportToCSV}
                        className="bg-primary text-white px-4 py-2 rounded-lg font-bold hover:bg-primary-dark transition shadow-sm flex items-center justify-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Exportar CSV
                    </button>
                </div>

                {/* FILTROS */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Buscar (Asunto / Folio / Nombre)</label>
                        <input 
                            type="text" 
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Buscar en tiempo real..."
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none text-sm"
                        />
                    </div>
                    <div className="w-40">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Catálogo</label>
                        <select 
                            value={filterCategory}
                            onChange={(e) => updateSearchParam('category', e.target.value)}
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                        >
                            <option value="">Todas</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="w-40">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Responsable</label>
                        <select 
                            value={filterResponsible}
                            onChange={(e) => updateSearchParam('responsible', e.target.value)}
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                        >
                            <option value="">Todos</option>
                            {staff.map(s => (
                                <option key={s.id} value={s.id}>{s.user_name || `Staff #${s.id}`}</option>
                            ))}
                        </select>
                    </div>
                    <div className="w-48">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Fecha</label>
                        <select 
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value)}
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none text-sm"
                        >
                            <option value="">Cualquier fecha</option>
                            <option value="today">Hoy</option>
                            <option value="7days">Últimos 7 días</option>
                            <option value="month">Mes actual</option>
                            <option value="custom">Personalizado</option>
                        </select>
                    </div>
                    
                    {dateRange === 'custom' && (
                        <div className="flex gap-2 w-full md:w-auto">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Desde</label>
                                <input type="date" value={customDateFrom} onChange={(e) => setCustomDateFrom(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Hasta</label>
                                <input type="date" value={customDateTo} onChange={(e) => setCustomDateTo(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm" />
                            </div>
                        </div>
                    )}
                    
                    <button onClick={resetFilters} className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors h-[38px]">
                        Limpiar
                    </button>
                </div>
            </div>

            {isLoading && !reports.length ? (
                <div className="flex-1 flex justify-center items-center text-gray-500 py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mr-2"></div>
                    Cargando tablero...
                </div>
            ) : (
                <div className="flex-1 lg:min-h-0 flex flex-col lg:flex-row mt-2" ref={splitContainerRef}>
                    {/* MASTER LIST (TABLE) */}
                    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col transition-all duration-300 ${selectedTicketId ? 'hidden lg:flex' : 'w-full'}`} style={selectedTicketId ? { width: `${100 - detailWidthPct}%` } : undefined}>
                        {reports.length === 0 ? (
                        <div className="p-16 text-center">
                            <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                            <p className="text-sm font-bold text-gray-700">Sin reportes</p>
                            <p className="text-xs text-gray-500 mt-1">No hay resultados para estos filtros.</p>
                        </div>
                    ) : (
                        <div>
                            {/* MOBILE CARDS VIEW (<768px) */}
                            <div className="block md:hidden p-4 space-y-4 bg-gray-50 overflow-y-auto flex-1">
                                {reports.map(report => {
                                    const priority = getPriority(report);
                                    const sts = statusConfig[report.status] || statusConfig.PENDING;
                                    const isActive = selectedTicketId === String(report.id);
                                    return (
                                        <div key={report.id} onClick={() => handleSelectTicket(report.id)} className={`p-4 rounded-xl shadow-sm border active:scale-[0.98] transition-all cursor-pointer ${isActive ? 'bg-[#FDF3E7] border-primary ring-1 ring-primary' : 'bg-white border-gray-200'}`}>
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="font-mono text-sm font-bold text-orange-500">#{report.report_code}</span>
                                                <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${sts.cls}`}>
                                                    {sts.label}
                                                </span>
                                            </div>
                                            <h3 className="font-bold text-gray-900 mb-1">{report.title || report.category_name || 'General'}</h3>
                                            <div className="flex items-center gap-2 mb-3">
                                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 ${getAvatarColor(report.student_name)}`}>
                                                    {getInitials(report.student_name)}
                                                </div>
                                                <span className="text-xs text-gray-600">{report.student_name || 'Anónimo'}</span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs text-gray-500 border-t border-gray-100 pt-2">
                                                <span>{new Date(report.created_at).toLocaleDateString()}</span>
                                                <span className={`inline-flex items-center gap-1.5 font-bold ${priority.cls.split(' ')[0]}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                                                    {priority.label}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {/* DESKTOP TABLE VIEW (>=768px) */}
                            <div className="hidden md:flex flex-col flex-1 overflow-hidden">
                                <div className="flex-1 overflow-y-auto">
                                    <table className="w-full text-sm relative">
                                        <thead className="sticky top-0 bg-white shadow-[0_1px_0_0_#f3f4f6] z-10">
                                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                                <th onClick={() => handleSort('report_code')} className="text-left px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition group select-none">
                                                    <div className="flex items-center">Folio <SortIcon column="report_code" /></div>
                                                </th>
                                                <th className={`text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider ${selectedTicketId ? 'hidden xl:table-cell' : ''}`}>Ciudadano</th>
                                                <th className="text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Asunto</th>
                                                <th onClick={() => handleSort('priority_score')} className={`text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition group select-none ${selectedTicketId ? 'hidden xl:table-cell' : ''}`}>
                                                    <div className="flex items-center">Prioridad <SortIcon column="priority_score" /></div>
                                                </th>
                                                <th onClick={() => handleSort('status')} className="text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition group select-none">
                                                    <div className="flex items-center">Estado <SortIcon column="status" /></div>
                                                </th>
                                                <th onClick={() => handleSort('created_at')} className="text-left px-4 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition group select-none">
                                                    <div className="flex items-center">Fecha <SortIcon column="created_at" /></div>
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {reports.map((report) => {
                                                const priority = getPriority(report);
                                                const sts = statusConfig[report.status] || statusConfig.PENDING;
                                                const isActive = selectedTicketId === String(report.id);
                                                
                                                return (
                                                    <tr key={report.id} onClick={() => handleSelectTicket(report.id)} className={`transition-colors cursor-pointer ${isActive ? 'bg-[#FDF3E7] hover:bg-[#FDF3E7]' : 'hover:bg-gray-50'}`}>
                                                        <td className="px-6 py-4">
                                                            <span className="font-mono text-sm font-bold text-orange-500 whitespace-nowrap">#{report.report_code}</span>
                                                        </td>
                                                        <td className={`px-4 py-4 ${selectedTicketId ? 'hidden xl:table-cell' : ''}`}>
                                                            <div className="flex items-center gap-3">
                                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${getAvatarColor(report.student_name)}`}>
                                                                    {getInitials(report.student_name)}
                                                                </div>
                                                                <span className="font-bold text-gray-700 truncate max-w-[120px]">{report.student_name || 'Anónimo'}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-4">
                                                            <span className="font-medium text-gray-600 truncate max-w-[160px] inline-block">{report.title || report.category_name || 'General'}</span>
                                                        </td>
                                                        <td className={`px-4 py-4 ${selectedTicketId ? 'hidden xl:table-cell' : ''}`}>
                                                            <span className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold border ${priority.cls}`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                                                                {priority.label}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-4">
                                                        <span className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap ${sts.cls}`}>
                                                            {sts.label}
                                                        </span>
                                                    </td>
                                                        <td className="px-4 py-4">
                                                            <span className="text-sm text-gray-500 font-medium">
                                                                {new Date(report.created_at).toLocaleDateString()}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* PAGINATION FOOTER */}
                            <div className="px-4 md:px-8 py-4 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-50/50">
                                <div className="flex items-center gap-3 w-full md:w-auto justify-between">
                                    <span className="text-xs text-gray-500 font-medium whitespace-nowrap">
                                        Mostrando {page * pageSize + 1} - {Math.min((page + 1) * pageSize, totalReports)} de {totalReports}
                                    </span>
                                    <select 
                                        value={pageSize} 
                                        onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
                                        className="text-xs border-gray-200 rounded-md py-1 px-2 focus:ring-primary outline-none"
                                    >
                                        <option value={5}>5 por pág</option>
                                        <option value={10}>10 por pág</option>
                                        <option value={25}>25 por pág</option>
                                        <option value={50}>50 por pág</option>
                                    </select>
                                </div>
                                <div className="flex items-center gap-2 w-full md:w-auto justify-center">
                                    <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0} className="px-3 py-1.5 rounded border border-gray-200 text-xs font-bold text-gray-600 hover:bg-white disabled:opacity-30 transition-colors">
                                        Anterior
                                    </button>
                                    <span className="text-xs font-bold text-gray-600 px-3">{page + 1} / {totalPages || 1}</span>
                                    <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1} className="px-3 py-1.5 rounded border border-gray-200 text-xs font-bold text-gray-600 hover:bg-white disabled:opacity-30 transition-colors">
                                        Siguiente
                                    </button>
                                </div>
                            </div>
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

                    {/* DETAIL PANEL (SIDEBAR) */}
                    {selectedTicketId && (
                        <div className="w-full lg:block flex-shrink-0 animate-in slide-in-from-right lg:h-full" style={{ width: window.innerWidth >= 1024 ? `${detailWidthPct}%` : '100%' }}>
                            <TicketDetailPanel
                                reportId={selectedTicketId}
                                isOpen={!!selectedTicketId}
                                onClose={handleClosePanel}
                                onUpdated={fetchData}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default TicketsBoard;
