from rest_framework import serializers
from .models import Usuario
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth import get_user_model

# Instancia del generador de tokens
token_generator = PasswordResetTokenGenerator()

class UsuarioSerializer(serializers.ModelSerializer):
    """Serializer básico para Usuario (para uso en relaciones)"""
    class Meta:
        model = Usuario
        fields = ['id', 'email', 'nombre', 'apellido', 'rol']
        read_only_fields = ['id']

class UsuarioRegistroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password],
        style={'input_type': 'password'},
        help_text='Ingrese una contraseña segura'
    )
    password2 = serializers.CharField(
        write_only=True, 
        required=True,
        style={'input_type': 'password'},
        help_text='Confirme su contraseña'
    )

    class Meta:
        model = Usuario
        fields = ['id', 'email', 'nombre', 'apellido', 'telefono', 'direccion', 'rol', 'password', 'password2']
        extra_kwargs = {
            'email': {'required': True},
            'password': {'write_only': True},
            'id': {'read_only': True}
        }

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({
                "password": "Las contraseñas no coinciden.",
                "password2": "Las contraseñas no coinciden."
            })
        return attrs
    
    def validate_email(self, value):
        """Validación adicional para email único"""
        if Usuario.objects.filter(email=value).exists():
            raise serializers.ValidationError("Ya existe un usuario con este correo electrónico.")
        return value
    
    def create(self, validated_data):
        # Removemos password2 ya que no es parte del modelo
        validated_data.pop('password2', None)
        
        try:
            user = Usuario.objects.create_user(
                email=validated_data['email'],
                password=validated_data['password'],
                nombre=validated_data.get('nombre', ''),
                apellido=validated_data.get('apellido', ''),
                telefono=validated_data.get('telefono', ''),
                direccion=validated_data.get('direccion', ''),
                rol=validated_data.get('rol', 'cliente')
            )
            return user
        except Exception as e:
            raise serializers.ValidationError(f"Error al crear usuario: {str(e)}")

class UsuarioDetalleSerializer(serializers.ModelSerializer):
    """Serializer para mostrar detalles del usuario (sin contraseña)"""
    class Meta:
        model = Usuario
        fields = [
            'id', 'email', 'nombre', 'apellido', 'telefono', 'direccion', 'rol', 
            'fecha_creacion', 'is_active', 'is_staff', 'is_superuser'
        ]
        read_only_fields = ['id', 'fecha_creacion', 'is_staff', 'is_superuser']

class UsuarioActualizarSerializer(serializers.ModelSerializer):
    """Serializer para actualizar datos del usuario"""
    class Meta:
        model = Usuario
        fields = ['nombre', 'apellido', 'telefono', 'direccion']
        
    def validate_email(self, value):
        # Verificar que el email no esté en uso por otro usuario
        if self.instance and self.instance.email != value:
            if Usuario.objects.filter(email=value).exists():
                raise serializers.ValidationError("Ya existe un usuario con este correo electrónico.")
        return value

class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)

    def validate_email(self, value):
        """Validar que el email existe en la base de datos"""
        try:
            user = Usuario.objects.get(email=value)
            return value
        except Usuario.DoesNotExist:
            raise serializers.ValidationError("No existe un usuario con este correo electrónico.")
    
    def save(self):
        """Enviar email de recuperación de contraseña"""
        email = self.validated_data['email']
        user = Usuario.objects.get(email=email)
        
        # Generar token y UID
        token = token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        
        # URL de reset (debes configurar esto según tu frontend)
        reset_url = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"
        
        # Enviar email
        subject = 'Recuperación de Contraseña - TechStore'
        message = f'''
        Hola {user.nombre},
        
        Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace:
        {reset_url}
        
        Si no solicitaste este cambio, ignora este mensaje.
        
        Saludos,
        Equipo TechStore
        '''
        
        try:
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )
            return {"message": "Email de recuperación enviado correctamente"}
        except Exception as e:
            raise serializers.ValidationError(f"Error al enviar email: {str(e)}")

class SetNewPasswordSerializer(serializers.Serializer):
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password2 = serializers.CharField(
        write_only=True, 
        required=True,
        style={'input_type': 'password'}
    )
    token = serializers.CharField(write_only=True, required=True)
    uidb64 = serializers.CharField(write_only=True, required=True)

    def validate(self, attrs):
        # Validar que las contraseñas coincidan
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({
                "password": "Las contraseñas no coinciden.",
                "password2": "Las contraseñas no coinciden."
            })
        
        # Validar token y UID
        try:
            uid = force_str(urlsafe_base64_decode(attrs['uidb64']))
            user = Usuario.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, Usuario.DoesNotExist):
            raise serializers.ValidationError({"uidb64": "Usuario inválido."})
        
        if not token_generator.check_token(user, attrs['token']):
            raise serializers.ValidationError({"token": "Token inválido o expirado."})
        
        # Agregar el usuario a los datos validados para usarlo en save()
        attrs['user'] = user
        return attrs
    
    def save(self):
        """Establecer nueva contraseña"""
        password = self.validated_data['password']
        user = self.validated_data['user']
        
        user.set_password(password)
        user.save()
        
        return {"message": "Contraseña actualizada correctamente"}

class CambiarPasswordSerializer(serializers.Serializer):
    """Serializer para cambiar contraseña del usuario logueado"""
    old_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password]
    )
    new_password2 = serializers.CharField(write_only=True, required=True)
    
    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("La contraseña actual es incorrecta.")
        return value
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password2']:
            raise serializers.ValidationError({
                "new_password": "Las contraseñas no coinciden."
            })
        return attrs
    
    def save(self):
        user = self.context['request'].user
        user.set_password(self.validated_data['new_password'])
        user.save()
        return user