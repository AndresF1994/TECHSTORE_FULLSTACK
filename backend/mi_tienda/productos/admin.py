from django.contrib import admin
from .models import Categoria, Producto

# Register your models here.
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('id','nombre', 'descripcion')
    search_fields = ('nombre',)

class ProductoAdmin(admin.ModelAdmin):
    list_display = ('id','nombre', 'categoria', 'precio', 'stock', 'disponible')
    search_fields = ('nombre', 'categoria__nombre','disponible')
    list_filter = ('nombre','categoria', 'disponible')

admin.site.register(Categoria, CategoriaAdmin)
admin.site.register(Producto, ProductoAdmin)
