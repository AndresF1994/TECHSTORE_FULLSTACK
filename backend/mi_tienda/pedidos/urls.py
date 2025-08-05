from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PedidoViewSet, DetallePedidoViewSet, HistorialEstadoPedidoViewSet

router = DefaultRouter()
router.register(r'pedidos', PedidoViewSet)
router.register(r'detalles-pedido', DetallePedidoViewSet)
router.register(r'historial-estados', HistorialEstadoPedidoViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
