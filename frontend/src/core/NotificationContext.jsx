import React, { createContext, useContext, useState, useCallback } from 'react';
import Toast from '../shared/components/Toast';

const NotificationContext = createContext();

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification debe ser usado dentro de un NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showNotification = useCallback((type, message) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
    setToasts((prevToasts) => [...prevToasts, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
  }, []);

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      
      {/* Toast Container */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] md:top-4 md:right-4 md:left-auto md:translate-x-0 md:w-96 z-50 pointer-events-none flex flex-col gap-2">
        {toasts.map((toast) => (
          <Toast 
            key={toast.id} 
            id={toast.id} 
            type={toast.type} 
            message={toast.message} 
            onClose={removeToast} 
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
