import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../../core/api';

const RegisterPage = () => {
  const navigate = useNavigate();
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        await api.post('/auth/register', {
            first_name: firstName,
            last_name: lastName,
            email: email,
            password: password,
            role_id: 3 // CITIZEN
        });
        
        // Go back to login after successful registration
        navigate('/login', { state: { message: "Registro exitoso. Ahora puedes iniciar sesión." } });
    } catch (err) {
        setError(err.response?.data?.detail || "Error al registrar la cuenta.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-on-surface">Crear una cuenta</h2>
        <p className="text-sm text-on-surface-variant mt-1">Únete a CampusGuard CiRM como estudiante</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center font-medium">
            {error}
          </div>
        )}
        
        <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5 border-none">Nombre(s)</label>
              <input 
                type="text" 
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required 
                placeholder="Juan"
                className="block w-full px-3 py-3 border-none bg-surface-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-on-surface" 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5 border-none">Apellidos</label>
              <input 
                type="text" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required 
                placeholder="Pérez"
                className="block w-full px-3 py-3 border-none bg-surface-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-on-surface" 
              />
            </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-on-surface mb-1.5 border-none">Correo electrónico</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
            placeholder="nombre@universidad.edu"
            className="block w-full px-3 py-3 border-none bg-surface-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-on-surface" 
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-on-surface mb-1.5">Contraseña</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
            placeholder="••••••••••••"
            className="block w-full px-3 py-3 border-none bg-surface-variant rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-colors text-on-surface" 
          />
        </div>

        <button 
          type="submit" 
          disabled={isLoading}
          className="w-full m3-button flex items-center justify-center gap-2 py-3 mt-4"
        >
          {isLoading ? 'Creando cuenta...' : 'Registrar'}
        </button>
      </form>

      <div className="pt-4 text-center border-t border-gray-100">
         <p className="text-sm text-on-surface-variant">
           ¿Ya tienes cuenta? <Link to="/login" className="font-semibold text-primary hover:text-primary-dark">Inicia sesión</Link>
         </p>
      </div>
    </div>
  );
};

export default RegisterPage;
