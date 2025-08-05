import React, { useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';

const CartSummary = () => {
  const { total, itemCount, items, clearCart } = useCart();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  // Calcular impuestos (IVA del 19%)
  const taxRate = 0.19;
  const subtotal = total;
  const taxes = subtotal * taxRate;
  const finalTotal = subtotal + taxes;

  // Envío gratuito para compras mayores a $100,000
  const freeShippingThreshold = 100000;
  const shippingCost = subtotal >= freeShippingThreshold ? 0 : 15000;
  const grandTotal = finalTotal + shippingCost;

  const handleCheckout = async () => {
    if (items.length === 0) {
      alert('Tu carrito está vacío');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Aquí integraremos con el backend de pedidos
      console.log('Procesando pedido:', {
        items,
        subtotal,
        taxes,
        shippingCost,
        total: grandTotal,
        user: user.id
      });

      // Simular procesamiento
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Por ahora, solo mostrar confirmación
      alert('¡Pedido procesado exitosamente!');
      clearCart();
      
    } catch (error) {
      console.error('Error procesando pedido:', error);
      alert('Error al procesar el pedido. Por favor intenta de nuevo.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="cart-summary">
      <h3>Resumen del Pedido</h3>
      
      <div className="summary-details">
        <div className="summary-line">
          <span>Subtotal ({itemCount} artículos):</span>
          <span>${subtotal.toLocaleString('es-CO')}</span>
        </div>
        
        <div className="summary-line">
          <span>IVA (19%):</span>
          <span>${taxes.toLocaleString('es-CO')}</span>
        </div>
        
        <div className="summary-line">
          <span>Envío:</span>
          <span>
            {shippingCost === 0 ? (
              <span className="free-shipping">¡GRATIS!</span>
            ) : (
              `$${shippingCost.toLocaleString('es-CO')}`
            )}
          </span>
        </div>
        
        {subtotal < freeShippingThreshold && (
          <div className="shipping-notice">
            <small>
              Compra ${(freeShippingThreshold - subtotal).toLocaleString('es-CO')} más 
              para obtener envío gratuito
            </small>
          </div>
        )}
        
        <div className="summary-divider"></div>
        
        <div className="summary-line total-line">
          <span><strong>Total:</strong></span>
          <span><strong>${grandTotal.toLocaleString('es-CO')}</strong></span>
        </div>
      </div>

      <div className="checkout-section">
        <button 
          className={`btn btn-primary checkout-btn ${isProcessing ? 'processing' : ''}`}
          onClick={handleCheckout}
          disabled={isProcessing || items.length === 0}
        >
          {isProcessing ? (
            <>
              <span className="spinner"></span>
              Procesando...
            </>
          ) : (
            'Proceder al Pago'
          )}
        </button>
        
        <button 
          className="btn btn-outline continue-shopping-btn"
          onClick={() => window.location.href = '/productos'}
        >
          Continuar Comprando
        </button>
      </div>

      <div className="payment-methods">
        <p><small>Métodos de pago aceptados:</small></p>
        <div className="payment-icons">
          <span>💳</span>
          <span>🏦</span>
          <span>📱</span>
        </div>
      </div>
    </div>
  );
};

export default CartSummary;
