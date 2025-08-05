import os 
import sys
import django

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(BASE_DIR)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'mi_tienda.settings')
django.setup()

from productos.models import Categoria

def cargar_categorias():
    #lista de tuplas con nombre y descripción de categorías
    categorias = [
        ('Tecnologia','Productos relacionados con la tecnología y electronicos'),
        ('Accesorios','Accesorios para dispositivos electrónicos'),
        ('Hogar','Productos para el hogar y la decoración'),
        ('Juguetes','Juguetes y juegos para niños'),
        ('Deportes','Equipamiento y ropa deportiva'),
        ('Salud y Belleza','Productos de salud, belleza y cuidado personal'),
    ]

    for nombre, descripcion in categorias:
        categoria, creada = Categoria.objects.get_or_create(
            nombre=nombre, 
            defaults={'descripcion': descripcion}
            )
        
        if creada:
            print(f'Categoría "{nombre}" creada.')
        else:
            print(f'Categoría "{nombre}" ya existe.')
    
if __name__ == '__main__':
    cargar_categorias()
    print("Carga de categorías completada.")