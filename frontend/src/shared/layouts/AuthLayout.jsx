import { Outlet } from 'react-router-dom';

const AuthLayout = () => {
    return (
        <div className="min-h-screen bg-[#FFF9F0] grid grid-cols-1 lg:grid-cols-2 overflow-hidden selection:bg-primary/20">
            {/* Background Grain/Texture (Subtle) */}
            <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-50 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>

            {/* Left - Branding / High Fidelity Vision */}
            <div className="hidden lg:flex flex-col justify-between p-16 xl:p-24 relative">
                {/* Soft Gradients */}
                <div className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] bg-orange-100/40 rounded-full blur-[120px] -z-10"></div>

                <div className="z-10">
                    <p className="text-primary font-bold uppercase tracking-[0.2em] text-xs mb-10">Excelencia Institucional</p>
                    <h1 className="text-7xl xl:text-8xl font-black text-on-surface tracking-tighter leading-[0.9] mb-8">
                        Campus<br />
                        <span className="font-serif italic text-primary font-normal">Guard.</span>
                    </h1>
                    <p className="text-lg xl:text-xl text-on-surface-variant font-medium max-w-md leading-relaxed opacity-80">
                        Gestión inteligente de incidencias y seguridad universitaria.
                        Donde la innovación se encuentra con la protección.
                    </p>
                </div>

                <div className="z-10 flex items-center gap-6 mt-12 bg-white/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/60 shadow-xl shadow-orange-900/5 w-fit">
                    <div className="flex -space-x-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-gray-200 overflow-hidden ring-1 ring-orange-100">
                                <img src={`https://i.pravatar.cc/100?u=${i + 10}`} alt="User" />
                            </div>
                        ))}
                    </div>
                    <div>
                        <p className="text-sm font-bold text-on-surface">El sistema de CIDE</p>
                        <p className="text-[10px] uppercase font-bold tracking-wider text-primary opacity-70">La excelencia en soluciones</p>
                    </div>
                </div>

                <div className="mt-8 text-primary/80 text-xs font-bold tracking-widest uppercase">
                    2026 CAMPUSGUARD CiRM
                </div>
            </div>

            {/* Right - Interactive Card */}
            <div className="flex items-center justify-center p-6 relative">
                {/* Decorative blob behind card */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-white/20 blur-3xl -z-10 rounded-full"></div>

                <div className="w-full max-w-[480px] bg-[#FEFBF6]/95 backdrop-blur-xl rounded-[3rem] shadow-2xl shadow-orange-900/10 border border-white p-10 xl:p-14 transition-all hover:shadow-primary/5">
                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z" /></svg>
                        </div>
                        <span className="text-lg font-bold text-primary tracking-tight">CampusGuard CiRM</span>
                    </div>

                    <Outlet />

                    <div className="mt-8 pt-8 border-t border-gray-100 flex items-center justify-center">
                        <div className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest">
                            Copyright (c) 2026 CampusGuard CiRM
                        </div>
                    </div>
                    <div className="mt-1 flex items-center justify-center">
                        <div className="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest">
                            By <span className="text-primary">NiggiesIT</span> Solutions
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
