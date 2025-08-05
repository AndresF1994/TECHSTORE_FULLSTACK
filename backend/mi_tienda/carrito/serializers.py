from rest_framework import serializers
from .models import carrito,ItemCarrito
from productos.models import Producto

class itemCarritoSerializer(serializers.ModelSerializer):
    nombre_producto = serializers.CharField(source='producto.nombre', read_only=True)
    precio_producto = serializers.DecimalField(source='producto.precio', max_digits=10, decimal_places=2, read_only=True)
    subtotal = serializers.SerializerMethodField() # Calcula el subtotal del item

    class Meta:
        model = ItemCarrito
        fields = ['id', 'producto', 'nombre_producto', 'precio_producto', 'cantidad', 'subtotal']

    def get_subtotal(self, obj):
        return obj.subtotal() # Calcula el subtotal del item
    
    def validate_cantidad(self, value):
        if value <= 0:
            raise serializers.ValidationError("La cantidad debe ser mayor que cero.")
        return value
    
    def validate_producto(self,value):
        """validar que el producto exista y esté activo"""
        if not Producto.objects.filter(id=value.id, activo=True).exists():
            raise serializers.ValidationError("El producto no existe o no está activo.")
        return value
    
class carritoSerializer(serializers.ModelSerializer):
    items = itemCarritoSerializer(many=True, read_only=True)
    total = serializers.SerializerMethodField() # Calcula el total del carrito
    cantidad_items = serializers.SerializerMethodField() # Calcula la cantidad de items en el carrito   
    usuario_nombre = serializers.CharField(source='usuario.nombre', read_only=True) 


    class Meta:
        model = carrito
        fields = ['id', 'usuario', 'creado_en', 'actualizado_en', 'activo', 'items', 'total', 'cantidad_items']

    def get_total(self, obj):
        return obj.total() # Calcula el total del carrito
    
    def get_cantidad_items(self, obj):
        return obj.items.count()