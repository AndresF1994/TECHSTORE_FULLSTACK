import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Home from './components/home/Home';
import UserInfo from './components/admin/UserInfo';
import TestPedidos from './components/admin/TestPedidos';
import ProductosCatalogo from './components/productos/ProductosCatalogo';
import Cart from './components/cart/Cart';
import Navigation from './components/common/Navigation';
import Loading from './components/common/Loading';
import './App.css';

// Componente temporal para páginas que aún no se han creado
const ComingSoon = ({ title }) => (
  <div style={{ 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    justifyContent: 'center', 
    minHeight: '50vh',
    textAlign: 'center'
  }}>
    <h2>{title}</h2>
    <p>Esta página estará disponible pronto...</p>
  </div>
);

// Componente para rutas protegidas
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loading message="Verificando autenticación..." />;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

// Componente principal de la aplicación
const AppContent = () => {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return <Loading message="Cargando aplicación..." />;
  }

  return (
    <div className="App">
      {isAuthenticated && <Navigation />}
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Rutas protegidas */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/productos" 
          element={
            <ProtectedRoute>
              <ProductosCatalogo />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/carrito" 
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/perfil" 
          element={
            <ProtectedRoute>
              <UserInfo />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute>
              <UserInfo />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/test-pedidos" 
          element={
            <ProtectedRoute>
              <TestPedidos />
            </ProtectedRoute>
          } 
        />
        
        {/* Ruta por defecto */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
