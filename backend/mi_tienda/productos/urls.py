from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import CategoriaViewSet, ProductoViewSet

router = DefaultRouter()
router.register(r'categorias', CategoriaViewSet, basename='categorias')
router.register(r'', ProductoViewSet, basename='productos')  # Cambié esto para que /api/productos/ funcione directamente

urlpatterns = router.urls