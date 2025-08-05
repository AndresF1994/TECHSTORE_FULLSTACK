from django.shortcuts import render
from rest_framework.decorators import action
from rest_framework import viewsets, permissions, filters, status
from rest_framework.response import Response
from rest_framework.request import Request
from django_filters.rest_framework import DjangoFilterBackend
from .models import Producto, Categoria
from .serializers import (
    ProductoSerializer, 
    CategoriaSerializer,
    ProductoCreateUpdateSerializer,
    ProductoDetalleSerializer
)

class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['nombre', 'descripcion']
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]  # ← Corregido
        return [permissions.AllowAny()]

class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.select_related('categoria').order_by('-fecha_creacion')
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categoria', 'disponible']
    search_fields = ['nombre', 'descripcion']
    ordering_fields = ['precio', 'fecha_creacion', 'nombre']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProductoDetalleSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return ProductoCreateUpdateSerializer
        return ProductoSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]
    
    def get_queryset(self):
        queryset = self.queryset
        if not self.request.user.is_staff:
            queryset = queryset.filter(disponible=True)
        return queryset
    
    @action(detail=False, methods=['get'], url_path='por-categoria')
    def productos_categoria(self, request: Request):
        """Obtener productos disponibles por categoría"""
        categoria_id = request.query_params.get('categoria_id')
        if not categoria_id:
            return Response({
                "error": "El parámetro 'categoria_id' es requerido.",
                "ejemplo": "/productos/por-categoria/?categoria_id=1"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            categoria = Categoria.objects.get(id=categoria_id)
        except Categoria.DoesNotExist:
            return Response({
                "error": f"Categoría con ID {categoria_id} no encontrada."
            }, status=status.HTTP_404_NOT_FOUND)
        except ValueError:
            return Response({
                "error": "ID de categoría debe ser un número válido."
            }, status=status.HTTP_400_BAD_REQUEST)
        
        productos = self.get_queryset().filter(categoria_id=categoria_id)
        serializer = self.get_serializer(productos, many=True)
        
        return Response({
            "categoria": {
                "id": categoria.id,
                "nombre": categoria.nombre
            },
            "productos": serializer.data,
            "total": productos.count()
        })
    
    @action(detail=False, methods=['get'])
    def destacados(self, request: Request):
        """Obtener productos destacados (últimos 10)"""
        limit = int(request.query_params.get('limit', 10))  # Límite configurable
        productos = self.get_queryset().order_by('-fecha_creacion')[:limit]
        serializer = self.get_serializer(productos, many=True)
        
        return Response({
            "productos": serializer.data,
            "total": productos.count()
        })
