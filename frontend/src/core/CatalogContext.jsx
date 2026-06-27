import { createContext, useState, useEffect, useContext } from 'react';
import api from './api';
import { AuthContext } from '../modules/auth/context/AuthContext';

export const CatalogContext = createContext(null);

export const CatalogProvider = ({ children }) => {
    const { isAuthenticated } = useContext(AuthContext);
    
    const [catalogs, setCatalogs] = useState({
        categories: [],
        subcategories: [],
        campuses: [],
        floors: [],
        spaces: [],
        areas: []
    });
    
    const [isLoading, setIsLoading] = useState(false);

    const fetchCatalogs = async () => {
        try {
            setIsLoading(true);
            const res = await api.get('/reports/catalog-tree');
            setCatalogs(res.data);
        } catch (error) {
            console.error("Error cargando catálogos globales:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Recargar los catálogos si el usuario se autentica
    useEffect(() => {
        if (isAuthenticated) {
            fetchCatalogs();
        }
    }, [isAuthenticated]);

    return (
        <CatalogContext.Provider value={{ ...catalogs, isLoading, refreshCatalogs: fetchCatalogs }}>
            {children}
        </CatalogContext.Provider>
    );
};
