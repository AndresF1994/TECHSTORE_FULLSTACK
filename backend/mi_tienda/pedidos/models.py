from django.db import models
from django.conf import settings
from productos.models import Producto
from decimal import Decimal

class Pedido(models.Model):
    ESTADOS_PEDIDO = [
        ('pendiente', 'Pendiente'),
        ('confirmado', 'Confirmado'),
        ('procesando', 'Procesando'),
        ('enviado', 'Enviado'),
        ('entregado', 'Entregado'),
        ('cancelado', 'Cancelado'),
    ]
    
    METODOS_PAGO = [
        ('efectivo', 'Efectivo'),
        ('tarjeta', 'Tarjeta de Crédito/Débito'),
        ('transferencia', 'Transferencia Bancaria'),
        ('paypal', 'PayPal'),
    ]

    # Información del pedido
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='pedidos')
    numero_pedido = models.CharField(max_length=20, unique=True, editable=False)
    estado = models.CharField(max_length=20, choices=ESTADOS_PEDIDO, default='pendiente')
    
    # Información de entrega
    direccion_envio = models.TextField()
    telefono_contacto = models.CharField(max_length=15)
    notas_especiales = models.TextField(blank=True, null=True)
    
    # Información de pago
    metodo_pago = models.CharField(max_length=20, choices=METODOS_PAGO)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    impuestos = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    costo_envio = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    descuentos = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    total = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Fechas
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)
    fecha_confirmacion = models.DateTimeField(null=True, blank=True)
    fecha_envio = models.DateTimeField(null=True, blank=True)
    fecha_entrega = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-fecha_creacion']
        verbose_name = 'Pedido'
        verbose_name_plural = 'Pedidos'
    
    def __str__(self):
        return f"Pedido {self.numero_pedido} - {self.usuario.email}"
    
    def save(self, *args, **kwargs):
        if not self.numero_pedido:
            # Generar número de pedido único
            import datetime
            fecha = datetime.datetime.now()
            base_numero = f"PED{fecha.strftime('%Y%m%d')}"
            
            # Buscar el último pedido del día
            ultimo_pedido = Pedido.objects.filter(
                numero_pedido__startswith=base_numero
            ).order_by('-numero_pedido').first()
            
            if ultimo_pedido:
                ultimo_numero = int(ultimo_pedido.numero_pedido[-4:])
                nuevo_numero = ultimo_numero + 1
            else:
                nuevo_numero = 1
            
            self.numero_pedido = f"{base_numero}{nuevo_numero:04d}"
        
        super().save(*args, **kwargs)


class DetallePedido(models.Model):
    pedido = models.ForeignKey(Pedido, on_delete=models.CASCADE, related_name='detalles')
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    cantidad = models.PositiveIntegerField()
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)
    precio_total = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Información del producto al momento de la compra (para mantener historial)
    nombre_producto = models.CharField(max_length=200)
    descripcion_producto = models.TextField(blank=True)
    
    class Meta:
        verbose_name = 'Detalle de Pedido'
        verbose_name_plural = 'Detalles de Pedidos'
        unique_together = ['pedido', 'producto']
    
    def __str__(self):
        return f"{self.cantidad}x {self.nombre_producto} - {self.pedido.numero_pedido}"
    
    def save(self, *args, **kwargs):
        # Calcular precio total automáticamente
        self.precio_total = self.cantidad * self.precio_unitario
        
        # Guardar información del producto
        if not self.nombre_producto:
            self.nombre_producto = self.producto.nombre
        if not self.descripcion_producto:
            self.descripcion_producto = self.producto.descripcion
            
        super().save(*args, **kwargs)


class HistorialEstadoPedido(models.Model):
    pedido = models.ForeignKey(Pedido, on_delete=models.CASCADE, related_name='historial_estados')
    estado_anterior = models.CharField(max_length=20, choices=Pedido.ESTADOS_PEDIDO, null=True, blank=True)
    estado_nuevo = models.CharField(max_length=20, choices=Pedido.ESTADOS_PEDIDO)
    comentario = models.TextField(blank=True, null=True)
    fecha_cambio = models.DateTimeField(auto_now_add=True)
    cambiado_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    
    class Meta:
        ordering = ['-fecha_cambio']
        verbose_name = 'Historial de Estado'
        verbose_name_plural = 'Historial de Estados'
    
    def __str__(self):
        return f"{self.pedido.numero_pedido}: {self.estado_anterior} → {self.estado_nuevo}"
