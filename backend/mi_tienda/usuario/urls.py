from django.urls import path
from .views import (
    RegistroUsuarioView,
    PerfilUsuarioView,
    CambiarPasswordView,
    LogoutView,
    PasswordResetView,
    SetNewPasswordView,
    PasswordResetConfirmView,
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

app_name = 'usuario'

urlpatterns = [
    # Autenticación
    path('registro/', RegistroUsuarioView.as_view(), name='registro'),
    path('login/', TokenObtainPairView.as_view(), name='login'),
    path('refresh/', TokenRefreshView.as_view(), name='refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    
    # Perfil de usuario
    path('perfil/', PerfilUsuarioView.as_view(), name='perfil'),
    path('cambiar-password/', CambiarPasswordView.as_view(), name='cambiar_password'),
    
    # Recuperación de contraseña
    path('password-reset/', PasswordResetView.as_view(), name='password_reset'),
    path('password-reset/confirm/<uidb64>/<token>/', PasswordResetConfirmView.as_view(), name='password_reset_confirm'),
    path('password-reset/set/<uidb64>/<token>/', SetNewPasswordView.as_view(), name='password_reset_set'),
]