from django.contrib import admin
from .models import carrito, ItemCarrito

# Register your models here.
class ItemCarritoInline(admin.TabularInline):
    model = ItemCarrito
    extra = 0 # cantidad de formularios extra que se mostrarán en el admin

@admin.register(carrito) #registra el modelo del carrito

class CarritoAdmin(admin.ModelAdmin):
    inlines = [ItemCarritoInline]
    list_display = ['id', 'usuario', 'creado_en', 'activo', 'actualizado_en']  # campos que quieras mostrar
    list_filter = ['creado_en', 'activo']  # filtros opcionales

@admin.register(ItemCarrito)  # registra el modelo del item del carrito

class ItemCarritoAdmin(admin.ModelAdmin):
    list_display = ['carrito', 'producto', 'cantidad']