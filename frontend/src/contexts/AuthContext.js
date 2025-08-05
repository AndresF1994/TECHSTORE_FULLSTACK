import React, { createContext, useContext, useReducer, useEffect } from 'react';
import apiClient from '../services/api';
import { ENDPOINTS } from '../config/api';

const AuthContext = createContext();

// Estado inicial
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,
};

// Reducer para manejar el estado
const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Verificar si hay token al cargar la app
  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('access_token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        try {
          const userData = JSON.parse(user);
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: { user: userData }
          });
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    initAuth();
  }, []);

  // Función de login
  const login = async (credentials) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await apiClient.post(ENDPOINTS.LOGIN, credentials);
      
      // Manejar respuesta estándar de JWT (solo tokens)
      const { access, refresh } = response.data;

      // Obtener datos del usuario después del login
      const userResponse = await apiClient.get(ENDPOINTS.PERFIL, {
        headers: { Authorization: `Bearer ${access}` }
      });

      const user = userResponse.data;

      // Guardar tokens y datos del usuario
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user', JSON.stringify(user));

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user }
      });

      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.message || 
                          'Error al iniciar sesión';
      
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: errorMessage
      });

      return { success: false, error: errorMessage };
    }
  };

  // Función de registro
  const register = async (userData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await apiClient.post(ENDPOINTS.REGISTER, userData);
      
      // Manejar respuesta del backend que tiene estructura diferente
      const { tokens, usuario } = response.data;
      const { access, refresh } = tokens;

      // Guardar tokens y datos del usuario
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user', JSON.stringify(usuario));

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user: usuario }
      });

      return { success: true };
    } catch (error) {
      let errorMessage = 'Error al registrarse';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Si hay detalles de validación específicos, mostrarlos
        if (errorData.details && typeof errorData.details === 'object') {
          const fieldErrors = [];
          Object.keys(errorData.details).forEach(field => {
            if (Array.isArray(errorData.details[field])) {
              fieldErrors.push(`${field}: ${errorData.details[field].join(', ')}`);
            } else {
              fieldErrors.push(`${field}: ${errorData.details[field]}`);
            }
          });
          errorMessage = fieldErrors.join('. ');
        } else if (typeof errorData === 'object' && !errorData.detail && !errorData.error && !errorData.message) {
          // Es un error de validación con campos específicos
          const fieldErrors = [];
          Object.keys(errorData).forEach(field => {
            if (field !== 'details') { // Evitar procesar 'details' dos veces
              if (Array.isArray(errorData[field])) {
                fieldErrors.push(`${field}: ${errorData[field].join(', ')}`);
              } else {
                fieldErrors.push(`${field}: ${errorData[field]}`);
              }
            }
          });
          errorMessage = fieldErrors.length > 0 ? fieldErrors.join('. ') : errorMessage;
        } else {
          // Es un error con mensaje directo
          errorMessage = errorData.detail || 
                        errorData.error || 
                        errorData.message || 
                        errorMessage;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: errorMessage
      });

      return { success: false, error: errorMessage };
    }
  };

  // Función de logout
  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        await apiClient.post(ENDPOINTS.LOGOUT, { refresh: refreshToken });
      }
    } catch (error) {
      console.error('Error al hacer logout:', error);
    } finally {
      // Limpiar localStorage siempre
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      
      dispatch({ type: 'LOGOUT' });
    }
  };

  // Funciones de utilidad para permisos
  const isAdmin = () => {
    return state.user && (
      state.user.rol === 'administrador' || 
      state.user.is_staff === true || 
      state.user.is_superuser === true
    );
  };

  const isClient = () => {
    return state.user && state.user.rol === 'cliente';
  };

  const hasPermission = (permission) => {
    if (!state.user) return false;
    
    // Los administradores tienen todos los permisos
    if (isAdmin()) return true;
    
    // Aquí puedes agregar lógica específica para permisos
    switch (permission) {
      case 'view_products':
        return true; // Todos pueden ver productos
      case 'manage_products':
      case 'manage_orders':
      case 'manage_users':
        return isAdmin();
      case 'make_purchase':
        return state.isAuthenticated;
      default:
        return false;
    }
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    clearError: () => dispatch({ type: 'CLEAR_ERROR' }),
    // Funciones de permisos
    isAdmin,
    isClient,
    hasPermission,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
    return context;
};
