import React from 'react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import CartItem from './CartItem';
import CartSummary from './CartSummary';
import './Cart.css';

const Cart = () => {
  const { items, total, itemCount, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <h2>Carrito de Compras</h2>
          <p>Debes iniciar sesión para ver tu carrito de compras.</p>
          <button className="btn btn-primary" onClick={() => window.location.href = '/login'}>
            Iniciar Sesión
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="cart-container">
        <div className="cart-empty">
          <h2>Tu carrito está vacío</h2>
          <p>¡Agrega algunos productos increíbles a tu carrito!</p>
          <button className="btn btn-primary" onClick={() => window.location.href = '/productos'}>
            Ver Productos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h2>Carrito de Compras</h2>
        <div className="cart-info">
          <span className="item-count">{itemCount} artículos</span>
          <button 
            className="btn btn-outline clear-cart-btn"
            onClick={clearCart}
            title="Vaciar carrito"
          >
            Vaciar Carrito
          </button>
        </div>
      </div>

      <div className="cart-content">
        <div className="cart-items">
          <div className="cart-items-header">
            <span>Producto</span>
            <span>Precio</span>
            <span>Cantidad</span>
            <span>Subtotal</span>
            <span>Acciones</span>
          </div>
          
          {items.map(item => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <div className="cart-sidebar">
          <CartSummary />
        </div>
      </div>
    </div>
  );
};

export default Cart;
