import { useState, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/useAuth';

const MainLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isPanelExpanded, setIsPanelExpanded] = useState(true);
    const [isCatalogExpanded, setIsCatalogExpanded] = useState(true);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => localStorage.getItem('sidebarCollapsed') === 'true');
    const [hoveredMenu, setHoveredMenu] = useState(null);
    const [floatingPos, setFloatingPos] = useState({ top: 0, left: 0 });
    const hoverTimeoutRef = useRef(null);
    const panelBtnRef = useRef(null);

    const handleMenuEnter = (menuId) => {
        clearTimeout(hoverTimeoutRef.current);
        if (panelBtnRef.current) {
            const rect = panelBtnRef.current.getBoundingClientRect();
            setFloatingPos({ top: rect.top, left: rect.right + 8 });
        }
        setHoveredMenu(menuId);
    };
    const handleMenuLeave = () => {
        hoverTimeoutRef.current = setTimeout(() => setHoveredMenu(null), 150);
    };

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const isActive = (path) => location.pathname === path;


    // Sidebar active item style
    const activeItemStyle = "bg-[#FDF3E7] text-gray-900 font-semibold shadow-sm";
    const inactiveItemStyle = "text-gray-600 hover:bg-[#FDF3E7]/50 hover:text-gray-900 transition-colors";

    return (
        <div className="h-screen flex bg-[#F8F9FB]">
            {/* Sidebar Overlay for Mobile */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                ></div>
            )}

            {/* Sidebar */}
            <aside className={`bg-[#fbf9f4] border-r border-gray-200 flex-shrink-0 flex flex-col fixed md:relative z-50 h-full overflow-hidden md:overflow-visible transition-all duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} ${isSidebarCollapsed ? 'md:w-[72px]' : 'md:w-[280px]'} w-[280px]`}>
                {/* Header */}
                <div className={`flex items-center transition-all duration-300 ${isSidebarCollapsed ? 'px-3 py-6 justify-center' : 'px-6 py-8 gap-3'}`}>
                    <div className="w-11 h-11 rounded-xl bg-[#E57200] shadow-lg shadow-[#E57200]/30 flex items-center justify-center shrink-0">
                        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </div>
                    <div className={`overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                        <h2 className="text-xl font-extrabold tracking-tight text-gray-900 leading-tight whitespace-nowrap">CampusGuard</h2>
                        <p className="text-[#E57200] text-[10px] font-bold uppercase tracking-wide leading-tight mt-0.5 whitespace-nowrap">Seguridad y Mejora<br />Para Todos</p>
                    </div>
                </div>

                {/* Navigation Menu */}
                <nav className={`flex-1 py-2 space-y-1.5 overflow-y-auto transition-all duration-300 ${isSidebarCollapsed ? 'px-2' : 'px-4'}`}>
                    {/* Toggle Sidebar - Desktop only */}
                    <button
                        onClick={() => { const next = !isSidebarCollapsed; setIsSidebarCollapsed(next); localStorage.setItem('sidebarCollapsed', next); }}
                        className={`hidden md:flex items-center gap-3 px-4 py-2.5 rounded-2xl w-full text-gray-400 hover:bg-[#FDF3E7] hover:text-[#E57200] transition-all group ${isSidebarCollapsed ? 'justify-center' : ''}`}
                        title={isSidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
                    >
                        <svg className={`w-5 h-5 shrink-0 transition-transform duration-300 ${isSidebarCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                        </svg>
                        <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ${isSidebarCollapsed ? 'w-auto opacity-100 md:w-0 md:opacity-0 md:overflow-hidden' : 'w-auto opacity-100'}`}>Colapsar menú</span>
                    </button>

                    <div className={`hidden md:block border-b border-gray-200/60 ${isSidebarCollapsed ? 'mx-2' : 'mx-2'} mb-1`}></div>

                    {/* Inicio */}
                    {(user?.role_id === 1 || user?.role_id === 2) && (
                        <Link
                            to="/"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${isActive('/') ? activeItemStyle : inactiveItemStyle}`}
                            title="Inicio"
                        >
                            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ${isSidebarCollapsed ? 'w-auto opacity-100 md:w-0 md:opacity-0 md:overflow-hidden' : 'w-auto opacity-100'}`}>Inicio</span>
                        </Link>
                    )}

                    {/* Mis Reportes (Ciudadano) */}
                    {user?.role_id !== 1 && user?.role_id !== 2 && (
                        <Link
                            to="/mis-casos"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${isActive('/mis-casos') ? activeItemStyle : inactiveItemStyle}`}
                            title="Mis Reportes"
                        >
                            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ${isSidebarCollapsed ? 'w-auto opacity-100 md:w-0 md:opacity-0 md:overflow-hidden' : 'w-auto opacity-100'}`}>Mis Reportes</span>
                        </Link>
                    )}

                    {/* Tablero de reportes (Admin/Staff) */}
                    {(user?.role_id === 1 || user?.role_id === 2) && (
                        <Link
                            to="/admin/tickets"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${isActive('/admin/tickets') ? activeItemStyle : inactiveItemStyle}`}
                            title="Tablero de reportes"
                        >
                            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 ${isSidebarCollapsed ? 'w-auto opacity-100 md:w-0 md:opacity-0 md:overflow-hidden' : 'w-auto opacity-100'}`}>Tablero de reportes</span>
                        </Link>
                    )}

                    {/* Panel de administración */}
                    {user?.role_id === 1 && (
                        <div className="pt-2"
                            ref={panelBtnRef}
                            onMouseEnter={() => isSidebarCollapsed && handleMenuEnter('admin')}
                            onMouseLeave={() => isSidebarCollapsed && handleMenuLeave()}
                        >
                            <button
                                onClick={() => { if (!isSidebarCollapsed) { setIsPanelExpanded(!isPanelExpanded); } }}
                                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl ${inactiveItemStyle}`}
                                title="Panel de administración"
                            >
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                    <span className={`text-sm font-medium text-left whitespace-nowrap transition-all duration-300 ${isSidebarCollapsed ? 'w-auto opacity-100 md:w-0 md:opacity-0 md:overflow-hidden' : 'w-auto opacity-100'}`}>Panel de administración</span>
                                </div>
                                <svg className={`w-4 h-4 shrink-0 transition-transform ${isPanelExpanded && !isSidebarCollapsed ? 'rotate-180' : ''} ${isSidebarCollapsed ? 'hidden' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </button>

                            {/* Floating submenu (collapsed hover) */}
                            {isSidebarCollapsed && hoveredMenu === 'admin' && (
                                <div
                                    className="fixed bg-white rounded-2xl shadow-xl border border-gray-100 py-3 px-2 min-w-[200px] z-[9999] space-y-1"
                                    style={{ top: floatingPos.top, left: floatingPos.left }}
                                    onMouseEnter={() => handleMenuEnter('admin')}
                                    onMouseLeave={handleMenuLeave}
                                >
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-3 pb-2">Administración</p>
                                    <Link to="/admin/areas" className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${isActive('/admin/areas') ? activeItemStyle : inactiveItemStyle}`}>
                                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                        Áreas técnicas
                                    </Link>
                                    <Link to="/admin/categories" className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${isActive('/admin/categories') ? activeItemStyle : inactiveItemStyle}`}>
                                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                                        Categorías
                                    </Link>
                                    <Link to="/admin/staff" className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${isActive('/admin/staff') ? activeItemStyle : inactiveItemStyle}`}>
                                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                        Staff
                                    </Link>
                                    <div className="border-t border-gray-100 my-1"></div>
                                    <Link to="/admin/users" className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${isActive('/admin/users') ? activeItemStyle : inactiveItemStyle}`}>
                                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                        Usuarios
                                    </Link>
                                </div>
                            )}

                            {/* Inline submenu (expanded) */}
                            {isPanelExpanded && !isSidebarCollapsed && (
                                <div className="ml-5 mt-1 space-y-1.5 border-l border-gray-200/60 pl-3">
                                    {/* Gestión de catálogos */}
                                    <div>
                                        <button
                                            onClick={() => setIsCatalogExpanded(!isCatalogExpanded)}
                                            className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl ${inactiveItemStyle}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                                                <span className="text-sm font-medium">Gestión de catálogos</span>
                                            </div>
                                            <svg className={`w-4 h-4 shrink-0 transition-transform ${isCatalogExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                        </button>

                                        {/* Submenu Catálogos */}
                                        {isCatalogExpanded && (
                                            <div className="ml-5 mt-1 space-y-1 pl-3">
                                                <Link to="/admin/areas" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-3 px-4 py-2 rounded-xl ${isActive('/admin/areas') ? activeItemStyle : inactiveItemStyle}`}>
                                                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                                    <span className="text-sm font-medium">Áreas técnicas</span>
                                                </Link>
                                                <Link to="/admin/categories" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-3 px-4 py-2 rounded-xl ${isActive('/admin/categories') ? activeItemStyle : inactiveItemStyle}`}>
                                                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                                                    <span className="text-sm font-medium">Categorías</span>
                                                </Link>
                                                <Link to="/admin/staff" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-3 px-4 py-2 rounded-xl ${isActive('/admin/staff') ? activeItemStyle : inactiveItemStyle}`}>
                                                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                                    <span className="text-sm font-medium">Staff</span>
                                                </Link>
                                            </div>
                                        )}
                                    </div>

                                    {/* Administración de usuarios */}
                                    <Link to="/admin/users" onClick={() => setIsMobileMenuOpen(false)} className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl ${isActive('/admin/users') ? activeItemStyle : inactiveItemStyle}`}>
                                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                                        <span className="text-sm font-medium">Administración de usuarios</span>
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </nav>

                {/* Footer Actions */}
                <div className={`flex flex-col gap-4 transition-all duration-300 ${isSidebarCollapsed ? 'p-3' : 'p-6'}`}>
                    <Link
                        to="/reportar"
                        className={`w-full bg-[#E57200] hover:bg-[#D66A00] text-white rounded-full font-bold shadow-md shadow-[#E57200]/30 transition-all flex items-center justify-center gap-2 ${isSidebarCollapsed ? 'py-3 px-0' : 'py-3.5'}`}
                        title="Nuevo Reporte"
                    >
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                        <span className={`transition-all duration-300 ${isSidebarCollapsed ? 'w-auto opacity-100 md:w-0 md:opacity-0 md:overflow-hidden' : 'w-auto opacity-100'}`}>Nuevo Reporte</span>
                    </Link>

                    <button
                        onClick={handleLogout}
                        className="w-full text-center py-2.5 font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-2"
                        title="Cerrar Sesión"
                    >
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        <span className={`transition-all duration-300 ${isSidebarCollapsed ? 'w-auto opacity-100 md:w-0 md:opacity-0 md:overflow-hidden' : 'w-auto opacity-100'}`}>Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            {/* Contenido Principal */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="bg-surface lg:bg-transparent shadow-sm lg:shadow-none px-4 py-3 flex justify-between items-center z-10 w-full mb-2">
                    <div className="flex items-center gap-3 md:hidden">
                        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-on-surface">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                    </div>

                    <div className="hidden lg:flex w-full items-center justify-end px-8 pt-4">
                        <Link
                            to="/"
                            className="flex bg-surface-variant rounded-full items-center pl-3 pr-1 py-1 gap-3 hover:bg-gray-100 transition-colors"
                        >
                            <span className="text-sm font-semibold text-on-surface">
                                {user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : 'Usuario'}
                            </span>
                            <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs shadow-sm">
                                {user?.first_name?.charAt(0)}
                            </div>
                        </Link>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto px-4 lg:px-10 pb-10">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
