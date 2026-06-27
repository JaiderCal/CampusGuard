import { Navigate } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/useAuth';
import TechDashboard from '../../modules/reports/pages/TechDashboard';

/**
 * Componente inteligente que detecta el rol del usuario y renderiza 
 * el dashboard correspondiente:
 *  - role_id 1 (ADMIN): Redirige a /admin
 *  - role_id 2 (TECHNICIAN): Ve TechDashboard con sus tickets asignados
 *  - Otros (STUDENT/CITIZEN): Ve DashboardPage con sus propios reportes
 */
const SmartHome = () => {
    const { user } = useAuth();

    // Redirigir administradores a su panel
    if (user?.role_id === 1) {
        return <Navigate to="/admin" replace />;
    }

    // Los técnicos ven su bandeja de trabajo
    if (user?.role_id === 2) {
        return <TechDashboard />;
    }

    // Estudiantes ven el dashboard general (Mis Reportes)
    return <Navigate to="/mis-casos" replace />;
};

export default SmartHome;
