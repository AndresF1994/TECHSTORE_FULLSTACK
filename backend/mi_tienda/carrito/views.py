from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import  status
from rest_framework.permissions import IsAuthenticated
from .models import carrito, ItemCarrito
from .serializers import carritoSerializer, itemCarritoSerializer
from productos.models import Producto 
import logging
# Create your views here.
logger = logging.getLogger(__name__) 
class CarritoView(APIView):
    """Vista para obtener el carrito del usuario"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Obtiene el carrito del usuario"""
        try:
            carrito_usuario=carrito.objects.get(usuario=request.user, activo=True)
            items=ItemCarrito.objects.filter(carrito=carrito_usuario).select_related('producto')

            carrito_data = {
                'id':carrito_usuario.id,
                'items':[
                    {
                        'id':item.id,
                        'producto':{
                        'id':item.producto.id,
                        'nombre_producto': item.producto.nombre,
                        'precio_producto': item.producto.precio,
                        },
                        'cantidad': item.cantidad,
                        'subtotal': item.producto.precio * item.cantidad
                    }
                    for item in items 
                ],
                'total':sum(item.producto.precio * item.cantidad for item in items),               
            }
            return Response(carrito_data, status=status.HTTP_200_OK)

        except carrito.DoesNotExist:
            return Response({
                'id': None,
                'items': [],
                'total': 0
            }, status=status.HTTP_404_NOT_FOUND)


class AgregarItemCarritoView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        #Realizamos la validación de los datos recibidos
        producto_id = request.data.get('producto_id')
        cantidad_str = int(request.data.get('cantidad', 1))

        #Validamos el producto_id
        if not producto_id:
            return Response({"error": "El ID del producto es requerido."},
                        status=status.HTTP_400_BAD_REQUEST
                        )
        # validamos la cantidad
        try:
            cantidad = int(cantidad_str)
            if cantidad <= 0:
                return Response({"error": "La cantidad debe ser mayor que cero."},
                            status=status.HTTP_400_BAD_REQUEST
                            )
        except (ValueError, TypeError):
            return Response({"error": "La cantidad debe ser un número entero."},
                            status=status.HTTP_400_BAD_REQUEST
                            )
        
        # Verificamos si el producto existe y está activo
        try:
            producto = Producto.objects.get(id=producto_id, activo=True)
        except Producto.DoesNotExist:
            return Response({"error": "Producto no encontrado o no activo."}, 
                        status=status.HTTP_404_NOT_FOUND)
        # Verificamos el stok 
        if hasattr(producto, 'stock') and producto.stock < cantidad:
            return Response(
                {"error": f"Stock insuficiente. Disponible: {producto.stock}"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Obtenemos o creamos el carrito del usuario
        try:
            carrito, _ = carrito.objects.get_or_create(
                usuario=request.user, 
                activo=True
                )
        #obtenemos o creamos el item del carrito
            item, creado = ItemCarrito.objects.get_or_create(
                carrito=carrito,
                producto=producto,
                defaults={'cantidad': 0}
        )

        #actualizamos la cantidad del item 
            if creado:
                item.cantidad = cantidad
            else:
                nueva_cantidad = item.cantidad + cantidad
                if hasattr(producto, 'stock') and producto.stock < nueva_cantidad:
                    return Response(
                    {"error": f"Stock insuficiente. Disponible: {producto.stock}"}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
                item.cantidad = nueva_cantidad
            item.save()

            return Response(
                {"mensaje": "Item agregado al carrito correctamente.",
                "producto": producto.nombre,
                "cantidad_total": item.cantidad
                },status=status.HTTP_201_CREATED
                )
        except Exception as e:
            logger.error(f"Error al agregar item al carrito: {str(e)}")
            return Response({"error": "Error al agregar el item al carrito."}, 
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR
                            )   
    
class ActualizarItemCarritoView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self,request,pk):
        #validamos la pk
        try:
            item_id = int(pk)
        except (ValueError, TypeError):
            return Response({"error": "ID de item inválido."}, 
                            status=status.HTTP_400_BAD_REQUEST
                            )
        # validamos la cantidad
        cantidad_str = request.data.get('cantidad', 1)
        try:
            nueva_cantidad = int(cantidad_str)
        except (ValueError, TypeError):
            return Response({"error": "La cantidad debe ser un número entero."}, 
                            status=status.HTTP_400_BAD_REQUEST
                            )
        
        # Buscar item en el carrito del usuario
        try:
            item=ItemCarrito.objects.select_related('producto').get(
                id=item_id, 
                carrito__usuario=request.user, 
                carrito__activo=True
            )
        except ItemCarrito.DoesNotExist:
            return Response({"error": "Item no encontrado en el carrito."}, 
                            status=status.HTTP_404_NOT_FOUND
            )
        #Si la cantidad es menor o igual a cero, eliminamos el item del carrito
        if nueva_cantidad <= 0:
            producto_nombre = item.producto.nombre
            item.delete()
            return Response(
                {"mensaje": f"Item '{producto_nombre}' eliminado del carrito.",
                "producto_eliminado": producto_nombre},
                status=status.HTTP_204_NO_CONTENT
            )
        # Verificamos el stok
        if hasattr(item.producto, 'stock') and item.producto.stock < nueva_cantidad:
            return Response(
                {"error": f"Stock insuficiente. Disponible: {item.producto.stock}"}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        # Actualizamos la cantidad del item
        item.cantidad = nueva_cantidad
        item.save()
        # Se retorna la respuesta
        return Response(
            {"mensaje": "Item actualizado correctamente.",
            "producto": item.producto.nombre,
            "nueva_cantidad": nueva_cantidad
            }, status=status.HTTP_200_OK
        )
    
class EliminarItemCarritoView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        # validar pk
        try:
            item_id = int(pk)
        except (ValueError, TypeError):
            return Response({"error": "ID de item inválido."}, 
                            status=status.HTTP_400_BAD_REQUEST
                            )
        
        try:
            item = ItemCarrito.objects.select_related('producto').get(
                id=item_id, 
                carrito__usuario=request.user, 
                carrito__activo=True
            )
            producto_nombre = item.producto.nombre
            cantidad_eliminada = item.cantidad
            item.delete()
            return Response(
                {"mensaje": f"Item '{producto_nombre}' eliminado del carrito.",
                "producto_eliminado": producto_nombre,
                "cantidad_eliminada": cantidad_eliminada},
                status=status.HTTP_204_NO_CONTENT
            )
        except ItemCarrito.DoesNotExist:
            return Response({"error": "Item no encontrado en el carrito."}, 
                            status=status.HTTP_404_NOT_FOUND
                            )
        except Exception as e:
            logger.error(f"Error al eliminar item del carrito: {str(e)}")
            return Response({"error": "Error al eliminar el item del carrito."}, 
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR
                            )