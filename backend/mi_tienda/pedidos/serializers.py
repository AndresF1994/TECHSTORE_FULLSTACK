from rest_framework import serializers
from .models import Pedido, DetallePedido, HistorialEstadoPedido
from productos.serializers import ProductoSerializer
from usuario.serializers import UsuarioSerializer

class DetallePedidoSerializer(serializers.ModelSerializer):
    producto = ProductoSerializer(read_only=True)
    producto_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = DetallePedido
        fields = [
            'id', 'producto', 'producto_id', 'cantidad', 
            'precio_unitario', 'precio_total', 'nombre_producto', 
            'descripcion_producto'
        ]
        read_only_fields = ['precio_total', 'nombre_producto', 'descripcion_producto']
    
    def validate_cantidad(self, value):
        if value <= 0:
            raise serializers.ValidationError("La cantidad debe ser mayor a 0")
        return value
    
    def validate_precio_unitario(self, value):
        if value <= 0:
            raise serializers.ValidationError("El precio unitario debe ser mayor a 0")
        return value


class HistorialEstadoPedidoSerializer(serializers.ModelSerializer):
    cambiado_por = UsuarioSerializer(read_only=True)
    
    class Meta:
        model = HistorialEstadoPedido
        fields = [
            'id', 'estado_anterior', 'estado_nuevo', 'comentario',
            'fecha_cambio', 'cambiado_por'
        ]


class PedidoSerializer(serializers.ModelSerializer):
    detalles = DetallePedidoSerializer(many=True, read_only=True)
    historial_estados = HistorialEstadoPedidoSerializer(many=True, read_only=True)
    usuario = UsuarioSerializer(read_only=True)
    
    # Campos para mostrar información adicional
    estado_display = serializers.CharField(source='get_estado_display', read_only=True)
    metodo_pago_display = serializers.CharField(source='get_metodo_pago_display', read_only=True)
    
    class Meta:
        model = Pedido
        fields = [
            'id', 'numero_pedido', 'usuario', 'estado', 'estado_display',
            'direccion_envio', 'telefono_contacto', 'notas_especiales',
            'metodo_pago', 'metodo_pago_display', 'subtotal', 'impuestos',
            'costo_envio', 'descuentos', 'total', 'fecha_creacion',
            'fecha_actualizacion', 'fecha_confirmacion', 'fecha_envio',
            'fecha_entrega', 'detalles', 'historial_estados'
        ]
        read_only_fields = [
            'numero_pedido', 'fecha_creacion', 'fecha_actualizacion',
            'fecha_confirmacion', 'fecha_envio', 'fecha_entrega'
        ]
    
    def validate_direccion_envio(self, value):
        if len(value.strip()) < 10:
            raise serializers.ValidationError("La dirección de envío debe ser más específica")
        return value
    
    def validate_telefono_contacto(self, value):
        if len(value.strip()) < 7:
            raise serializers.ValidationError("El teléfono de contacto no es válido")
        return value
    
    def validate_total(self, value):
        if value <= 0:
            raise serializers.ValidationError("El total del pedido debe ser mayor a 0")
        return value


class PedidoCreateSerializer(serializers.ModelSerializer):
    detalles = DetallePedidoSerializer(many=True, write_only=True)
    
    class Meta:
        model = Pedido
        fields = [
            'direccion_envio', 'telefono_contacto', 'notas_especiales',
            'metodo_pago', 'subtotal', 'impuestos', 'costo_envio',
            'descuentos', 'total', 'detalles'
        ]
    
    def create(self, validated_data):
        detalles_data = validated_data.pop('detalles')
        
        # Crear el pedido
        pedido = Pedido.objects.create(
            usuario=self.context['request'].user,
            **validated_data
        )
        
        # Crear los detalles del pedido
        for detalle_data in detalles_data:
            DetallePedido.objects.create(
                pedido=pedido,
                **detalle_data
            )
        
        # Crear primer registro en historial de estados
        HistorialEstadoPedido.objects.create(
            pedido=pedido,
            estado_anterior=None,
            estado_nuevo='pendiente',
            comentario='Pedido creado',
            cambiado_por=self.context['request'].user
        )
        
        return pedido
    
    def validate(self, data):
        detalles = data.get('detalles', [])
        
        if not detalles:
            raise serializers.ValidationError("El pedido debe tener al menos un producto")
        
        # Validar que los productos existan y tengan stock
        from productos.models import Producto
        
        subtotal_calculado = 0
        for detalle in detalles:
            try:
                producto = Producto.objects.get(id=detalle['producto_id'])
                if producto.stock < detalle['cantidad']:
                    raise serializers.ValidationError(
                        f"Stock insuficiente para {producto.nombre}. Stock disponible: {producto.stock}"
                    )
                
                # Verificar que el precio unitario coincida con el precio actual del producto
                if abs(float(detalle['precio_unitario']) - float(producto.precio)) > 0.01:
                    detalle['precio_unitario'] = producto.precio
                
                subtotal_calculado += detalle['cantidad'] * float(detalle['precio_unitario'])
                
            except Producto.DoesNotExist:
                raise serializers.ValidationError(f"El producto con ID {detalle['producto_id']} no existe")
        
        # Validar que el subtotal sea correcto
        if abs(float(data['subtotal']) - subtotal_calculado) > 0.01:
            raise serializers.ValidationError("El subtotal no coincide con los productos seleccionados")
        
        return data


class PedidoUpdateEstadoSerializer(serializers.Serializer):
    estado = serializers.ChoiceField(choices=Pedido.ESTADOS_PEDIDO)
    comentario = serializers.CharField(required=False, allow_blank=True)
    
    def validate_estado(self, value):
        pedido = self.context.get('pedido')
        if pedido and pedido.estado == value:
            raise serializers.ValidationError("El pedido ya tiene este estado")
        return value
