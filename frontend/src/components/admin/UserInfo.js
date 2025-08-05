import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './UserInfo.css';

const UserInfo = () => {
  const { user, isAdmin, isClient, hasPermission } = useAuth();

  if (!user) {
    return (
      <div className="user-info">
        <h3>No hay usuario autenticado</h3>
      </div>
    );
  }

  const permissions = [
    'view_products',
    'manage_products',
    'manage_orders',
    'manage_users',
    'make_purchase'
  ];

  // Función mejorada para formatear fecha
  const formatearFecha = (fecha) => {
    try {
      if (!fecha) return 'No especificada';
      
      // Si ya es un objeto Date
      if (fecha instanceof Date) {
        return fecha.toLocaleDateString('es-CO', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
      
      // Si es string, crear Date
      const fechaObj = new Date(fecha);
      if (isNaN(fechaObj.getTime())) {
        return 'Fecha inválida';
      }
      
      return fechaObj.toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formateando fecha:', error);
      return 'Error en fecha';
    }
  };

  // Función para manejar valores nulos/undefined
  const obtenerValor = (valor, defecto = 'No especificado') => {
    if (valor === null || valor === undefined || valor === '') {
      return defecto;
    }
    return valor;
  };

  return (
    <div className="user-info">
      <div className="user-info-header">
        <h2>Información del Usuario</h2>
        <div className="user-role-badge">
          {isAdmin() ? (
            <span className="badge admin">ADMINISTRADOR</span>
          ) : (
            <span className="badge client">CLIENTE</span>
          )}
        </div>
      </div>

      <div className="user-details">
        <div className="detail-group">
          <h3>Datos Personales</h3>
          <div className="detail-item">
            <strong>Email:</strong> {obtenerValor(user.email, 'No especificado')}
          </div>
          <div className="detail-item">
            <strong>Nombre:</strong> {obtenerValor(`${user.nombre || ''} ${user.apellido || ''}`.trim(), 'No especificado')}
          </div>
          <div className="detail-item">
            <strong>Teléfono:</strong> {obtenerValor(user.telefono, 'No especificado')}
          </div>
          <div className="detail-item">
            <strong>Dirección:</strong> {obtenerValor(user.direccion, 'No especificada')}
          </div>
        </div>

        <div className="detail-group">
          <h3>Información del Sistema</h3>
          <div className="detail-item">
            <strong>Rol:</strong> {obtenerValor(user.rol, 'No especificado')}
          </div>
          <div className="detail-item">
            <strong>Es Staff:</strong> {user.is_staff ? 'Sí' : 'No'}
          </div>
          <div className="detail-item">
            <strong>Es Superusuario:</strong> {user.is_superuser ? 'Sí' : 'No'}
          </div>
          <div className="detail-item">
            <strong>Activo:</strong> {user.is_active ? 'Sí' : 'No'}
          </div>
          <div className="detail-item">
            <strong>Fecha de creación:</strong> {formatearFecha(user.fecha_creacion)}
          </div>
        </div>

        <div className="detail-group">
          <h3>Permisos</h3>
          <div className="permissions-grid">
            {permissions.map(permission => (
              <div key={permission} className="permission-item">
                <span className="permission-name">
                  {permission.replace('_', ' ').toUpperCase()}
                </span>
                <span className={`permission-status ${hasPermission(permission) ? 'granted' : 'denied'}`}>
                  {hasPermission(permission) ? '✓ Permitido' : '✗ Denegado'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isAdmin() && (
        <div className="admin-actions">
          <h3>Acciones de Administrador</h3>
          <div className="action-buttons">
            <button className="btn btn-primary">Gestionar Productos</button>
            <button className="btn btn-primary">Ver Pedidos</button>
            <button className="btn btn-primary">Gestionar Usuarios</button>
            <button className="btn btn-secondary">Panel de Administración</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserInfo;
