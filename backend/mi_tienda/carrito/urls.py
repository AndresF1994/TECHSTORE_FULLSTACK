from django.urls import path
from .views import CarritoView, AgregarItemCarritoView,ActualizarItemCarritoView,EliminarItemCarritoView

urlpatterns = [
    path('', CarritoView.as_view(), name='ver_carrito'),
    path('agregar/', AgregarItemCarritoView.as_view(), name='agregar_item_carrito'),
    path('actualizar/<int:pk>/', ActualizarItemCarritoView.as_view(), name='actualizar_item_carrito'),
    path('eliminar/<int:pk>/', EliminarItemCarritoView.as_view(), name='eliminar_item_carrito'),
]