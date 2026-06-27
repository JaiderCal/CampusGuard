import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useNotification } from '../../../core/NotificationContext';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const { showNotification } = useNotification();

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!email.trim() || !password.trim()) {
            showNotification('warning', 'Por favor, rellena todos los campos antes de continuar.');
            return;
        }

        setIsLoading(true);
        try {
            const result = await login(email, password);
            if (result && result.success === false) {
                showNotification('error', result.message || 'Usuario o contraseña incorrectos. Por favor, inténtalo de nuevo');
            } else {
                showNotification('success', '¡Bienvenido de nuevo! Iniciando sesión...');
                navigate('/');
            }
        } catch (err) {
            showNotification('error', 'Ocurrió un error inesperado al conectar con el servidor.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-4xl font-bold text-on-surface tracking-tight mb-2">Inicio de Sesión</h2>
            <p className="text-on-surface-variant font-medium opacity-60 mb-10">Ingresa tus credenciales institucionales para continuar.</p>

            <form onSubmit={handleLogin} className="space-y-6" noValidate>

                <div>
                    <label className="block text-[10px] font-black text-on-surface-variant/50 uppercase tracking-[0.15em] mb-2 px-1">Correo Académico</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-on-surface-variant/30 group-focus-within:text-primary transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" /></svg>
                        </div>
                        <input 
                            type="email" 
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="block w-full pl-12 pr-4 py-4 bg-on-surface-variant/[0.03] border-none rounded-2xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-on-surface placeholder:text-on-surface-variant/20 font-medium outline-none"
                            placeholder="nombre@universidad.edu"
                        />
                    </div>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2 px-1">
                        <label className="block text-[10px] font-black text-on-surface-variant/50 uppercase tracking-[0.15em]">Contraseña</label>
                        <button type="button" className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-primary-dark transition-colors">¿Olvidaste tu Contraseña?</button>
                    </div>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-on-surface-variant/30 group-focus-within:text-primary transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2-2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        </div>
                        <input 
                            type="password" 
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block w-full pl-12 pr-12 py-4 bg-on-surface-variant/[0.03] border-none rounded-2xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-on-surface placeholder:text-on-surface-variant/20 font-medium tracking-widest outline-none"
                            placeholder="••••••••••••"
                        />
                    </div>
                </div>


                <div className="space-y-4 pt-2">
                    <button 
                        disabled={isLoading}
                        className="w-full bg-primary hover:bg-primary-dark text-white p-5 rounded-2xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 group active:scale-[0.98] disabled:opacity-50"
                    >
                        {isLoading ? 'Ingresando...' : 'Ingresar'}
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </button>

                    <p className="text-center text-xs font-bold text-on-surface-variant/40">
                        ¿Aún no tienes cuenta? 
                        <button 
                            type="button"
                            onClick={() => navigate('/register')}
                            className="ml-2 text-primary hover:text-primary-dark hover:underline transition-all"
                        >
                            Regístrate aquí
                        </button>
                    </p>
                </div>
            </form>
        </div>
    );
};

export default LoginPage;
