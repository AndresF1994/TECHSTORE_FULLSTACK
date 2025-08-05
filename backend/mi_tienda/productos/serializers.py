from rest_framework import serializers
from .models import Producto, Categoria

class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = ['id', 'nombre', 'descripcion']

class ProductoSerializer(serializers.ModelSerializer): # Serializer realizar la lista de los productos con la información básica
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)

    class Meta:
        model = Producto  
        fields = ['id',
                'nombre', 
                'descripcion', 
                'precio', 
                'stock',  
                'disponible',
                'categoria', 
                'categoria_nombre', 
                'imagen',
                'fecha_creacion'
                ]
        read_only_fields = ['id', 'fecha_creacion', 'categoria_nombre'] # definimos los campos que no se pueden modificar

class ProductoCreateUpdateSerializer(serializers.ModelSerializer):# Serializer para crear y actualizar productos
    class Meta:
        model = Producto
        fields = ['nombre', 'descripcion', 'precio', 'stock', 'disponible', 'categoria', 'imagen']
        
    def validate_precio(self, value):
        """Validar que el precio sea positivo"""
        if value <= 0:
            raise serializers.ValidationError("El precio debe ser mayor que cero.")
        return value
    
    def validate_stock(self, value):
        """Validar que el stock no sea negativo"""
        if value < 0:
            raise serializers.ValidationError("El stock no puede ser negativo.")
        return value

class ProductoDetalleSerializer(serializers.ModelSerializer):# Serializer para obtener los detalles de un producto
    categoria = CategoriaSerializer(read_only=True)

    class Meta:
        model = Producto
        fields = ['id', 'nombre', 'descripcion', 'precio', 'stock', 'disponible', 
                'categoria', 'imagen', 'fecha_creacion']
        read_only_fields = ['id', 'fecha_creacion']