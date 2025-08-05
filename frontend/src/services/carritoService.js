import apiClient from './api';
import { ENDPOINTS } from '../config/api';

export const carritoService = {
  // Obtener carrito del usuario
  getCarrito: async () => {
    try {
      const response = await apiClient.get(ENDPOINTS.CARRITO);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al obtener el carrito' 
      };
    }
  },

  // Agregar producto al carrito
  agregarAlCarrito: async (productoId, cantidad = 1) => {
    try {
      const response = await apiClient.post(ENDPOINTS.CARRITO_ITEMS, {
        producto: productoId,
        cantidad: cantidad
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al agregar al carrito' 
      };
    }
  },

  // Actualizar cantidad de un item del carrito
  actualizarCantidad: async (itemId, cantidad) => {
    try {
      const response = await apiClient.patch(`${ENDPOINTS.CARRITO_ITEMS}${itemId}/`, {
        cantidad: cantidad
      });
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al actualizar cantidad' 
      };
    }
  },

  // Eliminar item del carrito
  eliminarDelCarrito: async (itemId) => {
    try {
      await apiClient.delete(`${ENDPOINTS.CARRITO_ITEMS}${itemId}/`);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al eliminar del carrito' 
      };
    }
  },

  // Vaciar carrito
  vaciarCarrito: async () => {
    try {
      await apiClient.delete(ENDPOINTS.CARRITO);
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al vaciar el carrito' 
      };
    }
  },

  // Obtener resumen del carrito (total, cantidad de items)
  getResumenCarrito: async () => {
    try {
      const response = await apiClient.get(`${ENDPOINTS.CARRITO}resumen/`);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Error al obtener resumen del carrito' 
      };
    }
  },
};
