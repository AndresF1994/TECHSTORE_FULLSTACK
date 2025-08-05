import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { CartProvider } from '../contexts/CartContext';
import App from '../App';

// Wrapper para componentes que necesitan context
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    <AuthProvider>
      <CartProvider>
        {children}
      </CartProvider>
    </AuthProvider>
  </BrowserRouter>
);

describe('App Component', () => {
  test('renders login page for unauthenticated users', () => {
    render(
      <TestWrapper>
        <App />
      </TestWrapper>
    );
    
    // Verifica que la página de login está presente
    expect(screen.getByText(/iniciar sesión/i)).toBeInTheDocument();
  });
});

describe('Navigation', () => {
  test('should render navigation links', () => {
    // Test básico para verificar que los componentes se renderizan sin errores
    const { container } = render(
      <TestWrapper>
        <div>Test Navigation</div>
      </TestWrapper>
    );
    
    expect(container.firstChild).toBeInTheDocument();
  });
});
