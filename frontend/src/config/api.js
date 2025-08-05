// Configuración de la API
export const API_BASE_URL = 'http://localhost:8000/api';

// Endpoints principales
export const ENDPOINTS = {
  // Autenticación
  LOGIN: '/usuario/login/',
  REGISTER: '/usuario/registro/',
  REFRESH_TOKEN: '/usuario/refresh/',
  LOGOUT: '/usuario/logout/',
  
  // Productos
  PRODUCTOS: '/productos/',
  CATEGORIAS: '/productos/categorias/',
  
  // Carrito
  CARRITO: '/carrito/',
  CARRITO_ITEMS: '/carrito/items/',
  
  // Pedidos
  PEDIDOS: '/pedidos/pedidos/',
  MIS_PEDIDOS: '/pedidos/pedidos/mis_pedidos/',
  PEDIDO_DETALLE: (id) => `/pedidos/pedidos/${id}/`,
  ACTUALIZAR_ESTADO_PEDIDO: (id) => `/pedidos/pedidos/${id}/actualizar_estado/`,
  CANCELAR_PEDIDO: (id) => `/pedidos/pedidos/${id}/cancelar/`,
  ESTADISTICAS_PEDIDOS: '/pedidos/pedidos/estadisticas/',
  HISTORIAL_ESTADOS: '/pedidos/historial-estados/',
  
  // Usuario
  PERFIL: '/usuario/perfil/',
};

// Configuración de Axios
export const API_CONFIG = {
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
};
