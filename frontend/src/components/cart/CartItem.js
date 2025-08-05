import React, { useState } from 'react';
import { useCart } from '../../contexts/CartContext';

const CartItem = ({ item }) => {
  const { updateQuantity, removeItem } = useCart();
  const [quantity, setQuantity] = useState(item.cantidad);

  const handleQuantityChange = (newQuantity) => {
    const qty = Math.max(0, parseInt(newQuantity) || 0);
    setQuantity(qty);
    updateQuantity(item.id, qty);
  };

  const increment = () => {
    handleQuantityChange(quantity + 1);
  };

  const decrement = () => {
    handleQuantityChange(quantity - 1);
  };

  const handleRemove = () => {
    removeItem(item.id);
  };

  const subtotal = item.precio * quantity;

  return (
    <div className="cart-item">
      <div className="item-info">
        <div className="item-image">
          {item.imagen ? (
            <img 
              src={item.imagen} 
              alt={item.nombre}
              onError={(e) => {
                e.target.src = '/placeholder-product.png';
              }}
            />
          ) : (
            <div className="image-placeholder">
              <span>📦</span>
            </div>
          )}
        </div>
        <div className="item-details">
          <h4 className="item-name">{item.nombre}</h4>
          <p className="item-description">{item.descripcion}</p>
          {item.categoria && (
            <span className="item-category">{item.categoria.nombre}</span>
          )}
        </div>
      </div>

      <div className="item-price">
        <span className="price">${item.precio?.toLocaleString('es-CO')}</span>
      </div>

      <div className="item-quantity">
        <div className="quantity-controls">
          <button 
            className="quantity-btn" 
            onClick={decrement}
            disabled={quantity <= 0}
          >
            -
          </button>
          <input
            type="number"
            value={quantity}
            onChange={(e) => handleQuantityChange(e.target.value)}
            className="quantity-input"
            min="0"
          />
          <button 
            className="quantity-btn" 
            onClick={increment}
          >
            +
          </button>
        </div>
      </div>

      <div className="item-subtotal">
        <span className="subtotal">${subtotal.toLocaleString('es-CO')}</span>
      </div>

      <div className="item-actions">
        <button 
          className="btn btn-danger remove-btn"
          onClick={handleRemove}
          title="Eliminar del carrito"
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default CartItem;
