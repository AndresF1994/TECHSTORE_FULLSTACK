import apiClient from './api';
import { ENDPOINTS } from '../config/api';

export const productosService = {
  // Obtener todos los productos
  getProductos: async (params = {}) => {
    try {
      const response = await apiClient.get(ENDPOINTS.PRODUCTOS, { params });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al obtener productos' 
      };
    }
  },

  // Obtener producto por ID
  getProducto: async (id) => {
    try {
      const response = await apiClient.get(`${ENDPOINTS.PRODUCTOS}${id}/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al obtener el producto' 
      };
    }
  },

  // Obtener categorías
  getCategorias: async () => {
    try {
      const response = await apiClient.get(ENDPOINTS.CATEGORIAS);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al obtener categorías' 
      };
    }
  },

  // Buscar productos
  buscarProductos: async (query) => {
    try {
      const response = await apiClient.get(ENDPOINTS.PRODUCTOS, {
        params: { search: query }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error en la búsqueda' 
      };
    }
  },

  // Filtrar productos por categoría
  getProductosPorCategoria: async (categoriaId) => {
    try {
      const response = await apiClient.get(ENDPOINTS.PRODUCTOS, {
        params: { categoria: categoriaId }
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al filtrar productos' 
      };
    }
  },
};
