from django.test import TestCase
from productos.models import Categoria, Producto
from decimal import Decimal

class ProductoModelTest(TestCase):
    def setUp(self):
        self.categoria = Categoria.objects.create(
            nombre='Tecnología',
            descripcion='Productos tecnológicos'
        )
        
        self.producto_data = {
            'nombre': 'Test Producto',
            'descripcion': 'Descripción de prueba',
            'precio': Decimal('99.99'),
            'stock': 10,
            'categoria': self.categoria
        }
    
    def test_crear_categoria(self):
        """Test crear categoría"""
        categoria = Categoria.objects.create(
            nombre='Accesorios',
            descripcion='Accesorios varios'
        )
        self.assertEqual(categoria.nombre, 'Accesorios')
        self.assertEqual(str(categoria), 'Accesorios')
    
    def test_crear_producto(self):
        """Test crear producto"""
        producto = Producto.objects.create(**self.producto_data)
        self.assertEqual(producto.nombre, 'Test Producto')
        self.assertEqual(producto.precio, Decimal('99.99'))
        self.assertEqual(producto.stock, 10)
        self.assertTrue(producto.disponible)
        self.assertEqual(producto.categoria, self.categoria)
    
    def test_str_representation_producto(self):
        """Test representación string del producto"""
        producto = Producto.objects.create(**self.producto_data)
        self.assertEqual(str(producto), 'Test Producto')
    
    def test_relacion_categoria_producto(self):
        """Test relación entre categoría y producto"""
        producto = Producto.objects.create(**self.producto_data)
        self.assertIn(producto, self.categoria.productos.all())
