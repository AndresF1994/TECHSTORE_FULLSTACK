import React from 'react';
import { useCart } from '../../contexts/CartContext';
import './CartIcon.css';

const CartIcon = ({ onClick }) => {
  const { itemCount } = useCart();

  return (
    <div className="cart-icon" onClick={onClick}>
      <span className="cart-symbol">🛒</span>
      {itemCount > 0 && (
        <span className="cart-badge">{itemCount}</span>
      )}
    </div>
  );
};

export default CartIcon;
