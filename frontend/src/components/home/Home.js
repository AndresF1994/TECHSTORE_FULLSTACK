import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import productosService from '../../services/productos';
import './Home.css';

const Home = () => {
  const { user, isAdmin } = useAuth();
  const { addItem, isInCart, getItemQuantity } = useCart();
  const [productosDestacados, setProductosDestacados] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  const cargarDatosIniciales = async () => {
    try {
      setLoading(true);
      
      // Cargar productos destacados (los más recientes)
      const productosResponse = await productosService.obtenerProductos({
        ordering: '-fecha_creacion',
        disponible: true
      });
      
      if (productosResponse.success) {
        setProductosDestacados(productosResponse.data.slice(0, 6)); // Solo los primeros 6
      }

      // Cargar categorías
      const categoriasResponse = await productosService.obtenerCategorias();
      if (categoriasResponse.success) {
        setCategorias(categoriasResponse.data.slice(0, 4)); // Solo las primeras 4
      }
    } catch (error) {
      console.error('Error cargando datos iniciales:', error);
    } finally {
      setLoading(false);
    }
  };

  const agregarAlCarrito = (producto) => {
    if (!productosService.estaDisponible(producto)) {
      alert('Este producto no está disponible');
      return;
    }

    try {
      addItem({
        id: producto.id,
        nombre: producto.nombre,
        descripcion: producto.descripcion,
        precio: producto.precio,
        imagen: productosService.obtenerUrlImagen(producto.imagen),
        categoria: {
          id: producto.categoria,
          nombre: producto.categoria_nombre
        },
        stock: producto.stock
      });

      const cantidadEnCarrito = getItemQuantity(producto.id) + 1;
      alert(`"${producto.nombre}" agregado al carrito (${cantidadEnCarrito} unidades)`);
    } catch (error) {
      console.error('Error al agregar producto al carrito:', error);
      alert('Error al agregar el producto al carrito');
    }
  };

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Bienvenido a <span className="brand">TechStore</span></h1>
            <p className="hero-subtitle">
              Tu tienda de tecnología favorita. Encuentra los mejores productos 
              tech al mejor precio.
            </p>
            <div className="hero-stats">
              <div className="stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">Productos</span>
              </div>
              <div className="stat">
                <span className="stat-number">50+</span>
                <span className="stat-label">Marcas</span>
              </div>
              <div className="stat">
                <span className="stat-number">1000+</span>
                <span className="stat-label">Clientes Felices</span>
              </div>
            </div>
            <div className="hero-actions">
              <Link to="/productos" className="btn btn-primary btn-large">
                Ver Productos
              </Link>
              {!user && (
                <Link to="/register" className="btn btn-outline btn-large">
                  Registrarse
                </Link>
              )}
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-tech-icon">
              <span>💻</span>
              <span>📱</span>
              <span>🎧</span>
              <span>⌚</span>
            </div>
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="features">
        <div className="container">
          <h2>¿Por qué elegir TechStore?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h3>Envío Rápido</h3>
              <p>Entrega en 24-48 horas a nivel nacional. Envío gratis en compras superiores a $100,000</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Compra Segura</h3>
              <p>Transacciones 100% seguras con encriptación SSL y múltiples métodos de pago</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛠️</div>
              <h3>Garantía Total</h3>
              <p>Todos nuestros productos cuentan con garantía oficial y soporte técnico especializado</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Mejores Precios</h3>
              <p>Precios competitivos y ofertas exclusivas para nuestros clientes registrados</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categorías Populares */}
      <section className="categories">
        <div className="container">
          <h2>Categorías Populares</h2>
          {loading ? (
            <div className="loading-categories">Cargando categorías...</div>
          ) : (
            <div className="categories-grid">
              {categorias.map(categoria => (
                <Link 
                  key={categoria.id} 
                  to={`/productos?categoria=${categoria.id}`}
                  className="category-card"
                >
                  <div className="category-icon">
                    {getCategoryIcon(categoria.nombre)}
                  </div>
                  <h3>{categoria.nombre}</h3>
                  <p>{categoria.descripcion || `Descubre nuestra selección de ${categoria.nombre.toLowerCase()}`}</p>
                  <span className="category-link">Ver productos →</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Productos Destacados */}
      <section className="featured-products">
        <div className="container">
          <div className="section-header">
            <h2>Productos Destacados</h2>
            <Link to="/productos" className="view-all-link">
              Ver todos los productos →
            </Link>
          </div>
          
          {loading ? (
            <div className="loading-products">Cargando productos...</div>
          ) : (
            <div className="products-grid">
              {productosDestacados.map(producto => (
                <div key={producto.id} className="product-card">
                  <div className="product-image">
                    <img
                      src={productosService.obtenerUrlImagen(producto.imagen)}
                      alt={producto.nombre}
                      onError={(e) => {
                        e.target.src = '/images/no-image.svg';
                      }}
                    />
                    {!productosService.estaDisponible(producto) && (
                      <div className="product-badge unavailable">Agotado</div>
                    )}
                    {producto.descuento && (
                      <div className="product-badge discount">-{producto.descuento}%</div>
                    )}
                  </div>

                  <div className="product-info">
                    <div className="product-category">
                      {producto.categoria_nombre}
                    </div>
                    <h3 className="product-name">{producto.nombre}</h3>
                    <p className="product-description">
                      {producto.descripcion?.substring(0, 80)}
                      {producto.descripcion?.length > 80 && '...'}
                    </p>
                    <div className="product-price">
                      {productosService.formatearPrecio(producto.precio)}
                    </div>
                    <button
                      className={`btn-add-cart ${isInCart(producto.id) ? 'in-cart' : ''}`}
                      onClick={() => agregarAlCarrito(producto)}
                      disabled={!productosService.estaDisponible(producto)}
                    >
                      {!productosService.estaDisponible(producto) 
                        ? 'No Disponible'
                        : isInCart(producto.id)
                          ? `En carrito (${getItemQuantity(producto.id)})`
                          : 'Agregar al Carrito'
                      }
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter">
        <div className="container">
          <div className="newsletter-content">
            <h2>¡Mantente al día!</h2>
            <p>Suscríbete a nuestro newsletter y recibe ofertas exclusivas y novedades tech</p>
            <div className="newsletter-form">
              <input 
                type="email" 
                placeholder="Tu correo electrónico"
                className="newsletter-input"
              />
              <button className="btn btn-primary">Suscribirse</button>
            </div>
            <p className="newsletter-disclaimer">
              * No spam, solo ofertas increíbles y novedades tech
            </p>
          </div>
        </div>
      </section>

      {/* Admin Quick Actions */}
      {isAdmin() && (
        <section className="admin-quick-actions">
          <div className="container">
            <h2>Acciones Rápidas - Administrador</h2>
            <div className="admin-actions-grid">
              <Link to="/admin" className="admin-action-card">
                <div className="action-icon">👤</div>
                <h3>Gestionar Usuarios</h3>
                <p>Ver y administrar cuentas de usuario</p>
              </Link>
              <Link to="/test-pedidos" className="admin-action-card">
                <div className="action-icon">📦</div>
                <h3>Gestionar Pedidos</h3>
                <p>Ver y procesar pedidos de clientes</p>
              </Link>
              <Link to="/productos" className="admin-action-card">
                <div className="action-icon">🛍️</div>
                <h3>Gestionar Productos</h3>
                <p>Agregar, editar y eliminar productos</p>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

// Función auxiliar para obtener iconos de categorías
const getCategoryIcon = (nombreCategoria) => {
  const iconos = {
    'Smartphones': '📱',
    'Laptops': '💻',
    'Auriculares': '🎧',
    'Tablets': '📱',
    'Accesorios': '🔌',
    'Smartwatch': '⌚',
    'Gaming': '🎮',
    'Audio': '🔊',
    'Componentes': '🖥️',
    'Cables': '🔌',
    'default': '💻'
  };
  
  return iconos[nombreCategoria] || iconos.default;
};

export default Home;
