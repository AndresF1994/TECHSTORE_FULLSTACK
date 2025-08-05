from django.contrib import admin
from .models import Pedido, DetallePedido, HistorialEstadoPedido

class DetallePedidoInline(admin.TabularInline):
    model = DetallePedido
    extra = 0
    readonly_fields = ('precio_total', 'nombre_producto', 'descripcion_producto')

class HistorialEstadoPedidoInline(admin.TabularInline):
    model = HistorialEstadoPedido
    extra = 0
    readonly_fields = ('fecha_cambio',)

@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ('numero_pedido', 'usuario', 'estado', 'total', 'metodo_pago', 'fecha_creacion')
    list_filter = ('estado', 'metodo_pago', 'fecha_creacion')
    search_fields = ('numero_pedido', 'usuario__email', 'usuario__nombre', 'usuario__apellido')
    readonly_fields = ('numero_pedido', 'fecha_creacion', 'fecha_actualizacion')
    ordering = ('-fecha_creacion',)
    
    fieldsets = (
        ('Información del Pedido', {
            'fields': ('numero_pedido', 'usuario', 'estado')
        }),
        ('Información de Entrega', {
            'fields': ('direccion_envio', 'telefono_contacto', 'notas_especiales')
        }),
        ('Información de Pago', {
            'fields': ('metodo_pago', 'subtotal', 'impuestos', 'costo_envio', 'descuentos', 'total')
        }),
        ('Fechas', {
            'fields': ('fecha_creacion', 'fecha_actualizacion', 'fecha_confirmacion', 'fecha_envio', 'fecha_entrega')
        }),
    )
    
    inlines = [DetallePedidoInline, HistorialEstadoPedidoInline]

@admin.register(DetallePedido)
class DetallePedidoAdmin(admin.ModelAdmin):
    list_display = ('pedido', 'producto', 'cantidad', 'precio_unitario', 'precio_total')
    list_filter = ('pedido__estado', 'pedido__fecha_creacion')
    search_fields = ('pedido__numero_pedido', 'producto__nombre')

@admin.register(HistorialEstadoPedido)
class HistorialEstadoPedidoAdmin(admin.ModelAdmin):
    list_display = ('pedido', 'estado_anterior', 'estado_nuevo', 'fecha_cambio', 'cambiado_por')
    list_filter = ('estado_nuevo', 'fecha_cambio')
    search_fields = ('pedido__numero_pedido', 'comentario')
    readonly_fields = ('fecha_cambio',)
