from django.shortcuts import render
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.core.mail import send_mail
from django.conf import settings
import logging

from .models import Usuario
from .serializers import (
    UsuarioRegistroSerializer,
    UsuarioDetalleSerializer,
    UsuarioActualizarSerializer,
    PasswordResetSerializer,
    SetNewPasswordSerializer,
    CambiarPasswordSerializer
)

from rest_framework_simplejwt.tokens import RefreshToken #facilita la creacion de tokens JWT para la autenticacion

# Configurar logging
logger = logging.getLogger(__name__) 

class RegistroUsuarioView(generics.CreateAPIView):
    """Vista para registro de nuevos usuarios"""
    queryset = Usuario.objects.all()
    permission_classes = [AllowAny]
    serializer_class = UsuarioRegistroSerializer

    def create(self, request, *args, **kwargs):
        try:
            logger.info(f"Datos recibidos para registro: {request.data}")
            
            serializer = self.get_serializer(data=request.data)
            if not serializer.is_valid():
                logger.error(f"Errores de validación: {serializer.errors}")
                return Response({
                    'error': 'Datos de validación incorrectos',
                    'details': serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)
            
            user = serializer.save()
            logger.info(f"Usuario creado exitosamente: {user.email}")
            
            # Generar tokens JWT para el usuario recién creado
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'mensaje': 'Usuario creado exitosamente',
                'usuario': {
                    'id': user.id,
                    'email': user.email,
                    'nombre': user.nombre,
                    'apellido': user.apellido,
                    'rol': user.rol
                },
                'tokens': {
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            logger.error(f"Error en registro de usuario: {str(e)}")
            logger.error(f"Tipo de error: {type(e)}")
            import traceback
            logger.error(f"Traceback: {traceback.format_exc()}")
            return Response({
                'error': 'Error interno del servidor',
                'details': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class PerfilUsuarioView(generics.RetrieveUpdateAPIView):
    """Vista para obtener y actualizar perfil del usuario"""
    permission_classes = [IsAuthenticated]
    
    def get_object(self):
        return self.request.user
    
    def get_serializer_class(self):
        if self.request.method == 'GET':
            return UsuarioDetalleSerializer
        return UsuarioActualizarSerializer

    def update(self, request, *args, **kwargs):
        try:
            partial = kwargs.pop('partial', False)
            instance = self.get_object()
            serializer = self.get_serializer(instance, data=request.data, partial=partial)
            serializer.is_valid(raise_exception=True)
            user = serializer.save()
            
            # Devolver datos actualizados con serializer de detalle
            response_serializer = UsuarioDetalleSerializer(user)
            return Response({
                'mensaje': 'Perfil actualizado correctamente',
                'usuario': response_serializer.data
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error al actualizar perfil: {str(e)}")
            return Response({
                'error': 'Error al actualizar perfil'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class CambiarPasswordView(generics.GenericAPIView):
    """Vista para cambiar contraseña del usuario autenticado"""
    serializer_class = CambiarPasswordSerializer
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            serializer = self.get_serializer(
                data=request.data,
                context={'request': request}
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            
            return Response({
                'mensaje': 'Contraseña cambiada correctamente'
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error al cambiar contraseña: {str(e)}")
            return Response({
                'error': 'Error al cambiar contraseña'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class LogoutView(generics.GenericAPIView):
    """Vista para cerrar sesión del usuario"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response({
                    "error": "Refresh token es requerido."
                }, status=status.HTTP_400_BAD_REQUEST)
                
            token = RefreshToken(refresh_token)
            token.blacklist()
            
            return Response({
                "mensaje": "Sesión cerrada correctamente."
            }, status=status.HTTP_205_RESET_CONTENT)
            
        except Exception as e:
            logger.error(f"Error en logout: {str(e)}")
            return Response({
                "error": "Token inválido o expirado."
            }, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetView(generics.GenericAPIView):
    """Vista para solicitar recuperación de contraseña"""
    serializer_class = PasswordResetSerializer
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            
            # El serializer maneja el envío del email
            result = serializer.save()
            
            return Response({
                "mensaje": "Si el correo existe, recibirás un enlace de recuperación."
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error en password reset: {str(e)}")
            # Por seguridad, siempre devolver el mismo mensaje
            return Response({
                "mensaje": "Si el correo existe, recibirás un enlace de recuperación."
            }, status=status.HTTP_200_OK)


class SetNewPasswordView(generics.GenericAPIView):
    serializer_class = SetNewPasswordSerializer
    permission_classes = [AllowAny]

    def post(self, request, uidb64, token):
        try:
            # Incluir uidb64 y token en los datos
            data = request.data.copy()
            data['uidb64'] = uidb64
            data['token'] = token
            
            serializer = self.get_serializer(data=data)
            serializer.is_valid(raise_exception=True)
            
            # El serializer maneja la validación y actualización
            result = serializer.save()
            
            return Response({
                "mensaje": "Contraseña restablecida correctamente."
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            logger.error(f"Error al restablecer contraseña: {str(e)}")
            return Response({
                "error": "Error al restablecer contraseña. Verifica que el enlace sea válido."
            }, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    
    def get(self, request, uidb64, token):
        try:
            # Validar UID
            user_id = force_str(urlsafe_base64_decode(uidb64))
            usuario = Usuario.objects.get(pk=user_id)
            
            # Validar token
            token_generator = PasswordResetTokenGenerator()
            if not token_generator.check_token(usuario, token):
                return Response({
                    "error": "Token inválido o expirado."
                }, status=status.HTTP_400_BAD_REQUEST)
            
            return Response({
                "mensaje": "Token válido. Puede proceder a cambiar la contraseña.",
                "email": usuario.email
            }, status=status.HTTP_200_OK)
            
        except (TypeError, ValueError, OverflowError, Usuario.DoesNotExist):
            return Response({
                "error": "Enlace inválido."
            }, status=status.HTTP_400_BAD_REQUEST)


