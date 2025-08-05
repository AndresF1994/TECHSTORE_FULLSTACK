import apiClient from './api';
import { ENDPOINTS } from '../config/api';

class ProductosService {
  // Obtener todos los productos
  async obtenerProductos(filtros = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filtros.categoria) params.append('categoria', filtros.categoria);
      if (filtros.disponible !== undefined) params.append('disponible', filtros.disponible);
      if (filtros.search) params.append('search', filtros.search);
      if (filtros.ordering) params.append('ordering', filtros.ordering);
      
      const queryString = params.toString();
      const url = queryString ? `${ENDPOINTS.PRODUCTOS}?${queryString}` : ENDPOINTS.PRODUCTOS;
      
      const response = await apiClient.get(url);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al obtener productos'
      };
    }
  }

  // Obtener un producto específico
  async obtenerProducto(id) {
    try {
      const response = await apiClient.get(`${ENDPOINTS.PRODUCTOS}${id}/`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al obtener el producto'
      };
    }
  }

  // Obtener todas las categorías
  async obtenerCategorias() {
    try {
      const response = await apiClient.get(ENDPOINTS.CATEGORIAS);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al obtener categorías'
      };
    }
  }

  // Crear producto (solo administradores)
  async crearProducto(productoData) {
    try {
      const response = await apiClient.post(ENDPOINTS.PRODUCTOS, productoData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al crear producto'
      };
    }
  }

  // Actualizar producto (solo administradores)
  async actualizarProducto(id, productoData) {
    try {
      const response = await apiClient.put(`${ENDPOINTS.PRODUCTOS}${id}/`, productoData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al actualizar producto'
      };
    }
  }

  // Eliminar producto (solo administradores)
  async eliminarProducto(id) {
    try {
      await apiClient.delete(`${ENDPOINTS.PRODUCTOS}${id}/`);
      return {
        success: true
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al eliminar producto'
      };
    }
  }

  // Métodos de utilidad
  formatearPrecio(precio) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(precio);
  }

  obtenerUrlImagen(imagen) {
    if (!imagen) return '/images/no-image.svg'; // Imagen por defecto
    if (imagen.startsWith('http')) return imagen;
    return `http://localhost:8000${imagen}`;
  }

  calcularDescuento(precioOriginal, precioDescuento) {
    if (!precioDescuento || precioDescuento >= precioOriginal) return 0;
    return Math.round(((precioOriginal - precioDescuento) / precioOriginal) * 100);
  }

  estaDisponible(producto) {
    return producto.disponible && producto.stock > 0;
  }

  getEstadoStock(stock) {
    if (stock === 0) return { estado: 'agotado', color: '#dc3545', texto: 'Agotado' };
    if (stock <= 5) return { estado: 'poco', color: '#ffc107', texto: 'Pocas unidades' };
    return { estado: 'disponible', color: '#28a745', texto: 'Disponible' };
  }
}

const productosService = new ProductosService();
export default productosService;
