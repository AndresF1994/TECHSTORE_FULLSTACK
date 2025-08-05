from django.shortcuts import render
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import Pedido, DetallePedido, HistorialEstadoPedido
from .serializers import (
    PedidoSerializer, PedidoCreateSerializer, PedidoUpdateEstadoSerializer,
    DetallePedidoSerializer, HistorialEstadoPedidoSerializer
)
from productos.models import Producto

import logging

logger = logging.getLogger(__name__)


class PedidoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para manejar pedidos
    """
    queryset = Pedido.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['estado', 'metodo_pago']
    search_fields = ['numero_pedido', 'usuario__email', 'usuario__nombre']
    ordering_fields = ['fecha_creacion', 'total', 'estado']
    ordering = ['-fecha_creacion']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return PedidoCreateSerializer
        elif self.action == 'actualizar_estado':
            return PedidoUpdateEstadoSerializer
        return PedidoSerializer
    
    def get_queryset(self):
        """
        Filtrar pedidos según el usuario:
        - Clientes solo ven sus propios pedidos
        - Administradores ven todos los pedidos
        """
        user = self.request.user
        
        if user.rol == 'administrador' or user.is_staff or user.is_superuser:
            return Pedido.objects.select_related('usuario').prefetch_related(
                'detalles__producto',
                'historial_estados__cambiado_por'
            )
        else:
            return Pedido.objects.filter(usuario=user).select_related('usuario').prefetch_related(
                'detalles__producto',
                'historial_estados__cambiado_por'
            )
    
    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """
        Crear un nuevo pedido
        """
        try:
            logger.info(f"Usuario {request.user.email} creando pedido")
            logger.info(f"Datos recibidos: {request.data}")
            
            serializer = self.get_serializer(data=request.data)
            if serializer.is_valid():
                pedido = serializer.save()
                
                # Reducir stock de productos
                for detalle in pedido.detalles.all():
                    producto = detalle.producto
                    producto.stock -= detalle.cantidad
                    producto.save()
                
                logger.info(f"Pedido {pedido.numero_pedido} creado exitosamente")
                
                # Retornar el pedido completo
                response_serializer = PedidoSerializer(pedido)
                return Response(response_serializer.data, status=status.HTTP_201_CREATED)
            else:
                logger.error(f"Errores de validación: {serializer.errors}")
                return Response({
                    'error': 'Datos de validación incorrectos',
                    'details': serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            logger.error(f"Error creando pedido: {str(e)}")
            return Response({
                'error': 'Error interno del servidor',
                'message': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAuthenticated])
    def actualizar_estado(self, request, pk=None):
        """
        Actualizar el estado de un pedido (solo administradores)
        """
        pedido = self.get_object()
        user = request.user
        
        # Solo administradores pueden cambiar estados
        if not (user.rol == 'administrador' or user.is_staff or user.is_superuser):
            return Response({
                'error': 'No tienes permisos para actualizar el estado del pedido'
            }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = self.get_serializer(data=request.data, context={'pedido': pedido})
        if serializer.is_valid():
            estado_anterior = pedido.estado
            nuevo_estado = serializer.validated_data['estado']
            comentario = serializer.validated_data.get('comentario', '')
            
            # Actualizar el pedido
            pedido.estado = nuevo_estado
            
            # Actualizar fechas según el estado
            if nuevo_estado == 'confirmado' and not pedido.fecha_confirmacion:
                pedido.fecha_confirmacion = timezone.now()
            elif nuevo_estado == 'enviado' and not pedido.fecha_envio:
                pedido.fecha_envio = timezone.now()
            elif nuevo_estado == 'entregado' and not pedido.fecha_entrega:
                pedido.fecha_entrega = timezone.now()
            
            pedido.save()
            
            # Crear registro en historial
            HistorialEstadoPedido.objects.create(
                pedido=pedido,
                estado_anterior=estado_anterior,
                estado_nuevo=nuevo_estado,
                comentario=comentario,
                cambiado_por=user
            )
            
            logger.info(f"Estado del pedido {pedido.numero_pedido} actualizado: {estado_anterior} → {nuevo_estado}")
            
            response_serializer = PedidoSerializer(pedido)
            return Response(response_serializer.data)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def cancelar(self, request, pk=None):
        """
        Cancelar un pedido
        """
        pedido = self.get_object()
        user = request.user
        
        # Solo el dueño del pedido o un administrador pueden cancelarlo
        if pedido.usuario != user and not (user.rol == 'administrador' or user.is_staff or user.is_superuser):
            return Response({
                'error': 'No tienes permisos para cancelar este pedido'
            }, status=status.HTTP_403_FORBIDDEN)
        
        # Solo se pueden cancelar pedidos pendientes o confirmados
        if pedido.estado not in ['pendiente', 'confirmado']:
            return Response({
                'error': f'No se puede cancelar un pedido en estado: {pedido.get_estado_display()}'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Restaurar stock de productos
        with transaction.atomic():
            for detalle in pedido.detalles.all():
                producto = detalle.producto
                producto.stock += detalle.cantidad
                producto.save()
            
            estado_anterior = pedido.estado
            pedido.estado = 'cancelado'
            pedido.save()
            
            # Crear registro en historial
            HistorialEstadoPedido.objects.create(
                pedido=pedido,
                estado_anterior=estado_anterior,
                estado_nuevo='cancelado',
                comentario=request.data.get('motivo', 'Pedido cancelado'),
                cambiado_por=user
            )
        
        logger.info(f"Pedido {pedido.numero_pedido} cancelado por {user.email}")
        
        response_serializer = PedidoSerializer(pedido)
        return Response(response_serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def mis_pedidos(self, request):
        """
        Obtener los pedidos del usuario autenticado
        """
        pedidos = Pedido.objects.filter(usuario=request.user).select_related('usuario').prefetch_related(
            'detalles__producto',
            'historial_estados__cambiado_por'
        )
        
        # Aplicar filtros
        estado = request.query_params.get('estado')
        if estado:
            pedidos = pedidos.filter(estado=estado)
        
        serializer = PedidoSerializer(pedidos, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def estadisticas(self, request):
        """
        Obtener estadísticas de pedidos (solo administradores)
        """
        user = request.user
        if not (user.rol == 'administrador' or user.is_staff or user.is_superuser):
            return Response({
                'error': 'No tienes permisos para ver las estadísticas'
            }, status=status.HTTP_403_FORBIDDEN)
        
        from django.db.models import Count, Sum
        
        # Estadísticas generales
        total_pedidos = Pedido.objects.count()
        pedidos_por_estado = dict(Pedido.objects.values_list('estado').annotate(count=Count('estado')))
        
        # Ingresos
        ingresos_totales = Pedido.objects.exclude(estado='cancelado').aggregate(
            total=Sum('total')
        )['total'] or 0
        
        # Pedidos del mes actual
        from datetime import datetime
        now = datetime.now()
        pedidos_mes = Pedido.objects.filter(
            fecha_creacion__year=now.year,
            fecha_creacion__month=now.month
        ).count()
        
        return Response({
            'total_pedidos': total_pedidos,
            'pedidos_por_estado': pedidos_por_estado,
            'ingresos_totales': float(ingresos_totales),
            'pedidos_mes_actual': pedidos_mes
        })


class DetallePedidoViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para ver detalles de pedidos
    """
    queryset = DetallePedido.objects.all()
    serializer_class = DetallePedidoSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.rol == 'administrador' or user.is_staff or user.is_superuser:
            return DetallePedido.objects.select_related('pedido', 'producto')
        else:
            return DetallePedido.objects.filter(
                pedido__usuario=user
            ).select_related('pedido', 'producto')


class HistorialEstadoPedidoViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet para ver historial de estados de pedidos
    """
    queryset = HistorialEstadoPedido.objects.all()
    serializer_class = HistorialEstadoPedidoSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        if user.rol == 'administrador' or user.is_staff or user.is_superuser:
            return HistorialEstadoPedido.objects.select_related('pedido', 'cambiado_por')
        else:
            return HistorialEstadoPedido.objects.filter(
                pedido__usuario=user
            ).select_related('pedido', 'cambiado_por')
