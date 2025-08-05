import apiClient from './api';
import { ENDPOINTS } from '../config/api';

class PedidosService {
  // Obtener todos los pedidos (administradores) o mis pedidos (clientes)
  async obtenerPedidos(filtros = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filtros.estado) params.append('estado', filtros.estado);
      if (filtros.metodo_pago) params.append('metodo_pago', filtros.metodo_pago);
      if (filtros.search) params.append('search', filtros.search);
      if (filtros.ordering) params.append('ordering', filtros.ordering);
      
      const queryString = params.toString();
      const url = queryString ? `${ENDPOINTS.PEDIDOS}?${queryString}` : ENDPOINTS.PEDIDOS;
      
      const response = await apiClient.get(url);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al obtener pedidos'
      };
    }
  }

  // Obtener mis pedidos (usuario autenticado)
  async obtenerMisPedidos(filtros = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filtros.estado) params.append('estado', filtros.estado);
      
      const queryString = params.toString();
      const url = queryString ? `${ENDPOINTS.MIS_PEDIDOS}?${queryString}` : ENDPOINTS.MIS_PEDIDOS;
      
      const response = await apiClient.get(url);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al obtener mis pedidos'
      };
    }
  }

  // Obtener detalle de un pedido
  async obtenerPedido(id) {
    try {
      const response = await apiClient.get(ENDPOINTS.PEDIDO_DETALLE(id));
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al obtener el pedido'
      };
    }
  }

  // Crear un nuevo pedido
  async crearPedido(datosDelPedido) {
    try {
      const response = await apiClient.post(ENDPOINTS.PEDIDOS, datosDelPedido);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      let errorMessage = 'Error al crear el pedido';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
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
          const fieldErrors = [];
          Object.keys(errorData).forEach(field => {
            if (field !== 'details') {
              if (Array.isArray(errorData[field])) {
                fieldErrors.push(`${field}: ${errorData[field].join(', ')}`);
              } else {
                fieldErrors.push(`${field}: ${errorData[field]}`);
              }
            }
          });
          errorMessage = fieldErrors.length > 0 ? fieldErrors.join('. ') : errorMessage;
        } else {
          errorMessage = errorData.detail || 
                        errorData.error || 
                        errorData.message || 
                        errorMessage;
        }
      }
      
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  // Actualizar estado de un pedido (solo administradores)
  async actualizarEstadoPedido(id, nuevoEstado, comentario = '') {
    try {
      const response = await apiClient.patch(ENDPOINTS.ACTUALIZAR_ESTADO_PEDIDO(id), {
        estado: nuevoEstado,
        comentario: comentario
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Error al actualizar el estado del pedido'
      };
    }
  }

  // Cancelar un pedido
  async cancelarPedido(id, motivo = '') {
    try {
      const response = await apiClient.post(ENDPOINTS.CANCELAR_PEDIDO(id), {
        motivo: motivo
      });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Error al cancelar el pedido'
      };
    }
  }

  // Obtener estadísticas de pedidos (solo administradores)
  async obtenerEstadisticas() {
    try {
      const response = await apiClient.get(ENDPOINTS.ESTADISTICAS_PEDIDOS);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || 'Error al obtener estadísticas'
      };
    }
  }

  // Obtener historial de estados de un pedido
  async obtenerHistorialEstados(pedidoId) {
    try {
      const response = await apiClient.get(`${ENDPOINTS.HISTORIAL_ESTADOS}?pedido=${pedidoId}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || 'Error al obtener historial de estados'
      };
    }
  }

  // Métodos de utilidad
  getEstadoColor(estado) {
    const colores = {
      'pendiente': '#ffc107',
      'confirmado': '#17a2b8',
      'procesando': '#fd7e14',
      'enviado': '#007bff',
      'entregado': '#28a745',
      'cancelado': '#dc3545'
    };
    return colores[estado] || '#6c757d';
  }

  getEstadoTexto(estado) {
    const textos = {
      'pendiente': 'Pendiente',
      'confirmado': 'Confirmado',
      'procesando': 'Procesando',
      'enviado': 'Enviado',
      'entregado': 'Entregado',
      'cancelado': 'Cancelado'
    };
    return textos[estado] || estado;
  }

  getMetodoPagoTexto(metodo) {
    const textos = {
      'efectivo': 'Efectivo',
      'tarjeta': 'Tarjeta de Crédito/Débito',
      'transferencia': 'Transferencia Bancaria',
      'paypal': 'PayPal'
    };
    return textos[metodo] || metodo;
  }

  formatearPrecio(precio) {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP'
    }).format(precio);
  }

  formatearFecha(fecha) {
    return new Date(fecha).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

const pedidosService = new PedidosService();
export default pedidosService;
