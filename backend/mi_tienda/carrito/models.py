from django.db import models
from productos.models import Producto
from usuario.models import Usuario 
from django.utils import timezone

# Create your models here.
class carrito(models.Model):
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE, related_name='carrito')
    creado_en = models.DateTimeField(default=timezone.now)
    actualizado_en = models.DateTimeField(auto_now=True)
    activo = models.BooleanField(default=True) # Indica si el carrito está activo o no

    def __str__(self):
        return f"carrito de {self.id} de {self.usuario.email}"
    
    def total(self):
        return sum(item.subtotal() for item in self.items.all())
    
class ItemCarrito(models.Model):
    carrito = models.ForeignKey(carrito, on_delete=models.CASCADE, related_name='items')
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE)
    cantidad = models.PositiveIntegerField(default=1)
    creado_en = models.DateTimeField(default=timezone.now)
    actualizado_en = models.DateTimeField(auto_now=True)



    def subtotal(self):
        return self.producto.precio * self.cantidad

    def __str__(self):
        return f"{self.cantidad} x {self.producto.nombre} en {self.carrito.id}"