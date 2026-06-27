import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../../../core/api';
import { useAuth } from '../../auth/hooks/useAuth';
import { CatalogContext } from '../../../core/CatalogContext';

const AdminDashboard = () => {
    const { user } = useAuth();
    const { categories, areas } = useContext(CatalogContext);
    
    const [reports, setReports] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [chartFilter, setChartFilter] = useState('category'); // 'category' or 'area'

    useEffect(() => {
        const fetchReports = async () => {
            try {
                // Fetch up to 1000 reports for admin statistics
                const res = await api.get('/reports/?limit=1000');
                setReports(res.data.items || []);
            } catch (error) {
                console.error("Error fetching reports for dashboard:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchReports();
    }, []);

    // Process data for Status Chart
    const statusCounts = reports.reduce((acc, report) => {
        acc[report.status] = (acc[report.status] || 0) + 1;
        return acc;
    }, {});

    const pendingCount = statusCounts['PENDING'] || 0;
    const activeCount = (statusCounts['IN_PROCESS'] || 0) + pendingCount + (statusCounts['ESCALATED'] || 0);
    const resolvedCount = statusCounts['RESOLVED'] || 0;

    const statusData = [
        { name: 'Pendientes', value: pendingCount, fill: '#64748b' },
        { name: 'En Proceso', value: statusCounts['IN_PROCESS'] || 0, fill: '#f59e0b' },
        { name: 'Pausados', value: statusCounts['PAUSED'] || 0, fill: '#f97316' },
        { name: 'Escalados', value: statusCounts['ESCALATED'] || 0, fill: '#ef4444' },
        { name: 'Resueltos', value: resolvedCount, fill: '#10b981' },
        { name: 'Cerrados', value: statusCounts['CLOSED'] || 0, fill: '#94a3b8' },
    ];

    // Helper functions to get real names from CatalogContext
    const getCategoryName = (categoryId) => {
        const cat = categories.find(c => c.id === categoryId);
        return cat ? cat.name : 'General';
    };

    const getAreaName = (categoryId) => {
        const cat = categories.find(c => c.id === categoryId);
        if (!cat) return 'Área Desconocida';
        const area = areas.find(a => a.id === cat.technical_area_id);
        return area ? area.name : 'Área General';
    };

    // Process data for Pie Chart based on selected filter
    const pieCounts = reports.reduce((acc, report) => {
        const label = chartFilter === 'category' 
            ? getCategoryName(report.category_id)
            : getAreaName(report.category_id);
            
        acc[label] = (acc[label] || 0) + 1;
        return acc;
    }, {});

    const pieData = Object.keys(pieCounts).map(label => ({
        name: label,
        value: pieCounts[label]
    })).sort((a, b) => b.value - a.value).slice(0, 5); // Top 5

    const COLORS = ['#D76615', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#64748b'];

    return (
        <div className="space-y-6">
            {/* Top Banner (Orange Gradient) */}
            <div className="bg-gradient-to-r from-[#943F00] to-[#E57200] rounded-3xl p-8 lg:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between shadow-md gap-6">
                <div className="z-10 w-full md:w-2/3">
                    <h1 className="text-3xl lg:text-4xl font-bold text-white mb-3 font-serif">
                        Hola, {user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : 'Super Admin'}
                    </h1>
                    <p className="text-white/90 text-sm md:text-base max-w-2xl leading-relaxed">
                        Bienvenido al panel central de curaduría institucional. Tienes <span className="font-bold">{pendingCount} reportes nuevos</span> que requieren tu atención inmediata.
                    </p>
                </div>
                
                {/* Action Button */}
                <div className="z-10 w-full md:w-1/3 flex md:justify-end">
                    <Link 
                        to="/admin/tickets" 
                        className="bg-white/10 hover:bg-white text-white hover:text-[#D76615] px-6 py-3 rounded-xl font-bold shadow-sm transition-colors border border-white/20 flex items-center gap-2 group backdrop-blur-sm"
                    >
                        <span>Tablero de Casos</span>
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Link>
                </div>

                {/* Decorative background shield vector */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-20 transform translate-x-1/4 select-none pointer-events-none">
                     <svg width="250" height="250" viewBox="0 0 24 24" fill="currentColor" className="text-white">
                        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                     </svg>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1 */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-gray-500">Reportes Activos</span>
                        <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
                            <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                    </div>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-black text-gray-800">{activeCount}</span>
                        <span className="text-xs font-semibold text-gray-400 mb-1">En seguimiento</span>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-gray-500">Casos Resueltos</span>
                        <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                            <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-black text-gray-800">{resolvedCount}</span>
                        <span className="text-xs font-semibold text-gray-400 mb-1">Este mes</span>
                    </div>
                </div>

                {/* Card 3 */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-gray-500">Tiempo Promedio</span>
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <div className="flex items-end gap-2">
                        <span className="text-4xl font-black text-gray-800">2<span className="text-2xl">h</span></span>
                        <span className="text-xs font-semibold text-gray-400 mb-1">Respuesta rápida</span>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Status Chart */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                    <h3 className="text-sm font-bold text-gray-600 mb-6 uppercase tracking-wider">Estado de los Reportes</h3>
                    <div className="h-72">
                        {isLoading ? (
                            <div className="h-full flex items-center justify-center text-gray-400">Cargando...</div>
                        ) : reports.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-gray-400 text-sm">Sin datos</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={statusData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.03)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                                    <Bar dataKey="value" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Category/Area Chart */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold text-gray-600 uppercase tracking-wider">Flujo Principal (Top 5)</h3>
                        <div className="flex bg-gray-100 rounded-lg p-1">
                            <button 
                                onClick={() => setChartFilter('area')}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${chartFilter === 'area' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Áreas
                            </button>
                            <button 
                                onClick={() => setChartFilter('category')}
                                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${chartFilter === 'category' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                Categorías
                            </button>
                        </div>
                    </div>
                    <div className="flex-1 h-72">
                        {isLoading ? (
                            <div className="h-full flex items-center justify-center text-gray-400">Cargando...</div>
                        ) : pieData.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-gray-400 text-sm">Sin datos</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }} />
                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
