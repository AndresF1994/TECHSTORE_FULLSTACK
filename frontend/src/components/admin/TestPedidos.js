import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import pedidosService from '../../services/pedidos';
import './TestPedidos.css';

const TestPedidos = () => {
  const { user, isAdmin } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [estadisticas, setEstadisticas] = useState(null);

  const estados = [
    { value: '', label: 'Todos los estados' },
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'confirmado', label: 'Confirmado' },
    { value: 'procesando', label: 'Procesando' },
    { value: 'enviado', label: 'Enviado' },
    { value: 'entregado', label: 'Entregado' },
    { value: 'cancelado', label: 'Cancelado' }
  ];

  useEffect(() => {
    cargarPedidos();
    if (isAdmin()) {
      cargarEstadisticas();
    }
  }, [filtroEstado]);

  const cargarPedidos = async () => {
    setLoading(true);
    try {
      const filtros = filtroEstado ? { estado: filtroEstado } : {};
      const response = isAdmin() 
        ? await pedidosService.obtenerPedidos(filtros)
        : await pedidosService.obtenerMisPedidos(filtros);

      if (response.success) {
        setPedidos(response.data);
        setError('');
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError('Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response = await pedidosService.obtenerEstadisticas();
      if (response.success) {
        setEstadisticas(response.data);
      }
    } catch (err) {
      console.error('Error al cargar estadísticas:', err);
    }
  };

  const crearPedidoPrueba = async () => {
    const pedidoPrueba = {
      direccion_envio: 'Calle 123 # 45-67, Barrio Centro, Bogotá, Colombia',
      telefono_contacto: '3001234567',
      notas_especiales: 'Entregar en horario de oficina',
      metodo_pago: 'tarjeta',
      subtotal: 150000,
      impuestos: 28500,
      costo_envio: 5000,
      descuentos: 0,
      total: 183500,
      detalles: [
        {
          producto_id: 1,
          cantidad: 2,
          precio_unitario: 75000
        }
      ]
    };

    setLoading(true);
    try {
      const response = await pedidosService.crearPedido(pedidoPrueba);
      if (response.success) {
        alert('Pedido de prueba creado exitosamente');
        cargarPedidos();
      } else {
        alert(`Error: ${response.error}`);
      }
    } catch (err) {
      alert('Error al crear pedido de prueba');
    } finally {
      setLoading(false);
    }
  };

  const actualizarEstado = async (pedidoId, nuevoEstado) => {
    if (!isAdmin()) {
      alert('Solo los administradores pueden cambiar estados');
      return;
    }

    const comentario = prompt('Comentario (opcional):');
    const response = await pedidosService.actualizarEstadoPedido(pedidoId, nuevoEstado, comentario);
    
    if (response.success) {
      alert(`Estado actualizado a: ${nuevoEstado}`);
      cargarPedidos();
    } else {
      alert(`Error: ${response.error}`);
    }
  };

  const cancelarPedido = async (pedidoId) => {
    const motivo = prompt('Motivo de cancelación:');
    if (!motivo) return;

    const response = await pedidosService.cancelarPedido(pedidoId, motivo);
    
    if (response.success) {
      alert('Pedido cancelado exitosamente');
      cargarPedidos();
    } else {
      alert(`Error: ${response.error}`);
    }
  };

  return (
    <div className="test-pedidos">
      <div className="test-header">
        <h2>Pruebas del Sistema de Pedidos</h2>
        <p>Usuario: {user?.nombre} ({user?.rol})</p>
      </div>

      {/* Estadísticas para administradores */}
      {isAdmin() && estadisticas && (
        <div className="estadisticas-panel">
          <h3>Estadísticas</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <h4>Total Pedidos</h4>
              <p>{estadisticas.total_pedidos}</p>
            </div>
            <div className="stat-card">
              <h4>Ingresos Totales</h4>
              <p>{pedidosService.formatearPrecio(estadisticas.ingresos_totales)}</p>
            </div>
            <div className="stat-card">
              <h4>Pedidos Este Mes</h4>
              <p>{estadisticas.pedidos_mes_actual}</p>
            </div>
          </div>
          
          <div className="estados-stats">
            <h4>Pedidos por Estado:</h4>
            {Object.entries(estadisticas.pedidos_por_estado).map(([estado, cantidad]) => (
              <span key={estado} className="estado-badge" style={{
                backgroundColor: pedidosService.getEstadoColor(estado)
              }}>
                {pedidosService.getEstadoTexto(estado)}: {cantidad}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Controles */}
      <div className="controles">
        <div className="filtros">
          <label>Filtrar por estado:</label>
          <select 
            value={filtroEstado} 
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            {estados.map(estado => (
              <option key={estado.value} value={estado.value}>
                {estado.label}
              </option>
            ))}
          </select>
        </div>

        <div className="acciones">
          <button onClick={cargarPedidos} disabled={loading}>
            {loading ? 'Cargando...' : 'Recargar'}
          </button>
          <button onClick={crearPedidoPrueba} disabled={loading}>
            Crear Pedido de Prueba
          </button>
        </div>
      </div>

      {/* Mensajes de error */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Lista de pedidos */}
      <div className="pedidos-lista">
        <h3>{isAdmin() ? 'Todos los Pedidos' : 'Mis Pedidos'}</h3>
        
        {loading ? (
          <div className="loading">Cargando pedidos...</div>
        ) : pedidos.length === 0 ? (
          <div className="no-pedidos">No hay pedidos para mostrar</div>
        ) : (
          pedidos.map(pedido => (
            <div key={pedido.id} className="pedido-card">
              <div className="pedido-header">
                <h4>Pedido #{pedido.numero_pedido}</h4>
                <span 
                  className="estado-badge"
                  style={{ backgroundColor: pedidosService.getEstadoColor(pedido.estado) }}
                >
                  {pedido.estado_display}
                </span>
              </div>

              <div className="pedido-info">
                <p><strong>Usuario:</strong> {pedido.usuario.nombre} {pedido.usuario.apellido}</p>
                <p><strong>Email:</strong> {pedido.usuario.email}</p>
                <p><strong>Total:</strong> {pedidosService.formatearPrecio(pedido.total)}</p>
                <p><strong>Método de Pago:</strong> {pedido.metodo_pago_display}</p>
                <p><strong>Fecha:</strong> {pedidosService.formatearFecha(pedido.fecha_creacion)}</p>
                <p><strong>Dirección:</strong> {pedido.direccion_envio}</p>
                {pedido.notas_especiales && (
                  <p><strong>Notas:</strong> {pedido.notas_especiales}</p>
                )}
              </div>

              {/* Detalles del pedido */}
              {pedido.detalles && pedido.detalles.length > 0 && (
                <div className="pedido-detalles">
                  <h5>Productos:</h5>
                  {pedido.detalles.map(detalle => (
                    <div key={detalle.id} className="detalle-item">
                      <span>{detalle.cantidad}x {detalle.nombre_producto}</span>
                      <span>{pedidosService.formatearPrecio(detalle.precio_total)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Acciones para administradores */}
              {isAdmin() && pedido.estado !== 'cancelado' && pedido.estado !== 'entregado' && (
                <div className="pedido-acciones">
                  <h5>Acciones de Administrador:</h5>
                  <div className="action-buttons">
                    {pedido.estado === 'pendiente' && (
                      <button onClick={() => actualizarEstado(pedido.id, 'confirmado')}>
                        Confirmar
                      </button>
                    )}
                    {pedido.estado === 'confirmado' && (
                      <button onClick={() => actualizarEstado(pedido.id, 'procesando')}>
                        Procesar
                      </button>
                    )}
                    {pedido.estado === 'procesando' && (
                      <button onClick={() => actualizarEstado(pedido.id, 'enviado')}>
                        Enviar
                      </button>
                    )}
                    {pedido.estado === 'enviado' && (
                      <button onClick={() => actualizarEstado(pedido.id, 'entregado')}>
                        Marcar Entregado
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Botón de cancelar para todos */}
              {(pedido.estado === 'pendiente' || pedido.estado === 'confirmado') && (
                <div className="cancel-section">
                  <button 
                    className="cancel-button"
                    onClick={() => cancelarPedido(pedido.id)}
                  >
                    Cancelar Pedido
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TestPedidos;
