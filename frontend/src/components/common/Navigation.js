import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import CartIcon from '../cart/CartIcon';
import './Navigation.css';

const Navigation = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleCartClick = () => {
    navigate('/carrito');
  };

  if (!user) return null;

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <Link to="/">TechStore</Link>
        </div>
        
        <div className="nav-links">
          <Link to="/" className="nav-link">Inicio</Link>
          <Link to="/productos" className="nav-link">Productos</Link>
          <Link to="/carrito" className="nav-link">Carrito</Link>
          <Link to="/perfil" className="nav-link">Mi Perfil</Link>
          {isAdmin() && (
            <>
              <Link to="/admin" className="nav-link admin-link">Panel Admin</Link>
              <Link to="/test-pedidos" className="nav-link admin-link">Test Pedidos</Link>
            </>
          )}
        </div>

        <div className="nav-user">
          <CartIcon onClick={handleCartClick} />
          <span className="user-greeting">
            Hola, {user.nombre}
            {isAdmin() && <span className="admin-badge">ADMIN</span>}
          </span>
          <button onClick={handleLogout} className="logout-btn">
            Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
