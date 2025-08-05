import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useSearchParams } from 'react-router-dom';
import productosService from '../../services/productos';
import './ProductosCatalogo.css';

const ProductosCatalogo = () => {
  const { user, isAdmin } = useAuth();
  const { addItem, isInCart, getItemQuantity } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filtros, setFiltros] = useState({
    categoria: '',
    search: '',
    ordering: '-fecha_creacion'
  });

  const opcionesOrdenamiento = [
    { value: '-fecha_creacion', label: 'Más recientes' },
    { value: 'fecha_creacion', label: 'Más antiguos' },
    { value: 'precio', label: 'Precio: menor a mayor' },
    { value: '-precio', label: 'Precio: mayor a menor' },
    { value: 'nombre', label: 'Nombre A-Z' },
    { value: '-nombre', label: 'Nombre Z-A' }
  ];

  useEffect(() => {
    // Inicializar filtros desde URL
    const categoriaParam = searchParams.get('categoria');
    const searchParam = searchParams.get('search');
    
    if (categoriaParam || searchParam) {
      setFiltros(prev => ({
        ...prev,
        categoria: categoriaParam || '',
        search: searchParam || ''
      }));
    }
    
    cargarDatos();
  }, []);

  useEffect(() => {
    cargarProductos();
  }, [filtros]);

  const cargarDatos = async () => {
    await Promise.all([
      cargarProductos(),
      cargarCategorias()
    ]);
  };

  const cargarProductos = async () => {
    setLoading(true);
    try {
      const response = await productosService.obtenerProductos(filtros);
      if (response.success) {
        setProductos(response.data);
        setError('');
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const cargarCategorias = async () => {
    try {
      const response = await productosService.obtenerCategorias();
      if (response.success) {
        setCategorias(response.data);
      }
    } catch (err) {
      console.error('Error al cargar categorías:', err);
    }
  };

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const limpiarFiltros = () => {
    setFiltros({
      categoria: '',
      search: '',
      ordering: '-fecha_creacion'
    });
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

      // Mostrar confirmación visual
      const cantidadEnCarrito = getItemQuantity(producto.id) + 1;
      alert(`"${producto.nombre}" agregado al carrito (${cantidadEnCarrito} unidades)`);
    } catch (error) {
      console.error('Error al agregar producto al carrito:', error);
      alert('Error al agregar el producto al carrito');
    }
  };

  return (
    <div className="productos-catalogo">
      <div className="catalogo-header">
        <h2>Catálogo de Productos</h2>
        <p>{productos.length} productos encontrados</p>
      </div>

      {/* Filtros y búsqueda */}
      <div className="filtros-panel">
        <div className="filtros-row">
          <div className="filtro-grupo">
            <label>Buscar:</label>
            <input
              type="text"
              placeholder="Buscar productos..."
              value={filtros.search}
              onChange={(e) => handleFiltroChange('search', e.target.value)}
            />
          </div>

          <div className="filtro-grupo">
            <label>Categoría:</label>
            <select
              value={filtros.categoria}
              onChange={(e) => handleFiltroChange('categoria', e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categorias.map(categoria => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="filtro-grupo">
            <label>Ordenar por:</label>
            <select
              value={filtros.ordering}
              onChange={(e) => handleFiltroChange('ordering', e.target.value)}
            >
              {opcionesOrdenamiento.map(opcion => (
                <option key={opcion.value} value={opcion.value}>
                  {opcion.label}
                </option>
              ))}
            </select>
          </div>

          <button onClick={limpiarFiltros} className="btn-limpiar">
            Limpiar Filtros
          </button>
        </div>
      </div>

      {/* Mensajes de error */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="loading">
          Cargando productos...
        </div>
      )}

      {/* Grid de productos */}
      <div className="productos-grid">
        {!loading && productos.length === 0 ? (
          <div className="no-productos">
            <h3>No se encontraron productos</h3>
            <p>Intenta cambiar los filtros de búsqueda</p>
          </div>
        ) : (
          productos.map(producto => (
            <div key={producto.id} className="producto-card">
              <div className="producto-imagen">
                <img
                  src={productosService.obtenerUrlImagen(producto.imagen)}
                  alt={producto.nombre}
                  onError={(e) => {
                    e.target.src = '/images/no-image.svg';
                  }}
                />
                {!productosService.estaDisponible(producto) && (
                  <div className="producto-agotado">Agotado</div>
                )}
              </div>

              <div className="producto-info">
                <div className="producto-categoria">
                  {producto.categoria_nombre}
                </div>
                
                <h3 className="producto-nombre">{producto.nombre}</h3>
                
                <p className="producto-descripcion">
                  {producto.descripcion?.substring(0, 100)}
                  {producto.descripcion?.length > 100 && '...'}
                </p>

                <div className="producto-precio">
                  {productosService.formatearPrecio(producto.precio)}
                </div>

                <div className="producto-stock">
                  <span 
                    className="stock-badge"
                    style={{ 
                      backgroundColor: productosService.getEstadoStock(producto.stock).color 
                    }}
                  >
                    {productosService.getEstadoStock(producto.stock).texto}
                  </span>
                  <span className="stock-cantidad">
                    Stock: {producto.stock}
                  </span>
                </div>

                <div className="producto-acciones">
                  <button
                    className={`btn-agregar-carrito ${isInCart(producto.id) ? 'in-cart' : ''}`}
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
                  
                  <button className="btn-ver-detalle">
                    Ver Detalle
                  </button>
                </div>

                {/* Información adicional para administradores */}
                {isAdmin() && (
                  <div className="admin-info">
                    <p><strong>ID:</strong> {producto.id}</p>
                    <p><strong>Disponible:</strong> {producto.disponible ? 'Sí' : 'No'}</p>
                    <p><strong>Creado:</strong> {new Date(producto.fecha_creacion).toLocaleDateString()}</p>
                    <div className="admin-acciones">
                      <button className="btn-editar">Editar</button>
                      <button className="btn-eliminar">Eliminar</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Información adicional */}
      <div className="catalogo-footer">
        <p>
          Mostrando {productos.length} productos
          {filtros.categoria && categorias.find(c => c.id == filtros.categoria) && 
            ` en la categoría "${categorias.find(c => c.id == filtros.categoria).nombre}"`
          }
          {filtros.search && ` que coinciden con "${filtros.search}"`}
        </p>
      </div>
    </div>
  );
};

export default ProductosCatalogo;
