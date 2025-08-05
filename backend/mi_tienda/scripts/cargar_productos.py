import os 
import sys
import django
from django.core.files import File

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(BASE_DIR)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mi_tienda.settings')
django.setup()

from productos.models import Producto, Categoria

def cargar_productos():
    productos = [
        {
            'nombre': 'Mouse inalámbrico Logitech',
            'descripcion': 'Mouse ergonómico con tecnología inalámbrica y batería de larga duración.',
            'precio': 85000,
            'stock': 20,
            'categoria': 'Tecnologia',
            'imagen': 'mouse.png',
        },
        {
            'nombre': 'Auriculares Bluetooth JBL',
            'descripcion': 'Auriculares con sonido envolvente y micrófono incorporado.',
            'precio': 120000,
            'stock': 15,
            'categoria': 'Accesorios',
            'imagen': 'auriculares.png',
        },
        {
            'nombre': 'Lámpara LED de escritorio',
            'descripcion': 'Lámpara con luz regulable y puerto USB para cargar dispositivos.',
            'precio': 45000,
            'stock': 30,
            'categoria': 'Hogar',
            'imagen': 'lampara_led.png',
        },
        {
            'nombre': 'Juguete educativo para niños',
            'descripcion': 'Juego interactivo que estimula el aprendizaje en niños pequeños.',
            'precio': 70000,
            'stock': 25,
            'categoria': 'Juguetes',
            'imagen': None,  # No hay imagen disponible
        },
        {
            'nombre': 'Balón de fútbol Nike',
            'descripcion': 'Balón oficial de fútbol, ideal para entrenamientos y partidos.',
            'precio': 90000,
            'stock': 10,
            'categoria': 'Deportes',
            'imagen': None,  # No hay imagen disponible
        },
    ]

    for produc in productos:
        try:
            categoria = Categoria.objects.get(nombre=produc['categoria'])
            producto, creado = Producto.objects.get_or_create(
                nombre=produc['nombre'],
                defaults={
                    'descripcion': produc['descripcion'],
                    'precio': produc['precio'],
                    'stock': produc['stock'],
                    'disponible': True,
                    'categoria': categoria,
                }
            )
            if creado:
                print(f'Producto "{produc["nombre"]}" creado.')
            else:
                print(f'Producto "{produc["nombre"]}" ya existe.')

            #asignar imagen para cada producto
            if produc.get('imagen'):
                ruta_imagen = os.path.join(BASE_DIR, 'media', 'imagenes_productos', produc['imagen'])
                
                if os.path.exists(ruta_imagen):
                    try:
                        with open(ruta_imagen, 'rb') as f:
                            producto.imagen.save(produc['imagen'], File(f), save=True)
                            print(f"Imagen cargada: {produc['imagen']}")
                    except Exception as e:
                        print(f"Error al cargar imagen {produc['imagen']}: {str(e)}")
                else:
                    print(f"Archivo de imagen no encontrado: {produc['imagen']}")
            else:
                print(f"No hay imagen definida para: {produc['nombre']}")

        except Categoria.DoesNotExist:
            print(f'La categoría "{produc["categoria"]}" no existe.')
        except Exception as e:
            print(f'Error al procesar producto "{produc["nombre"]}": {str(e)}')

if __name__ == '__main__':
    cargar_productos()
    print("Carga de productos completada.")