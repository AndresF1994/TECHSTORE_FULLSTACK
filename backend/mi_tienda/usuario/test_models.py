from django.test import TestCase
from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError

User = get_user_model()

class UsuarioModelTest(TestCase):
    def setUp(self):
        self.user_data = {
            'email': 'test@example.com',
            'nombre': 'Test',
            'apellido': 'User',
            'password': 'testpass123'
        }
    
    def test_crear_usuario(self):
        """Test que se puede crear un usuario normal"""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(user.email, 'test@example.com')
        self.assertEqual(user.nombre, 'Test')
        self.assertEqual(user.apellido, 'User')
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertEqual(user.rol, 'cliente')
    
    def test_crear_superusuario(self):
        """Test que se puede crear un superusuario"""
        admin_user = User.objects.create_superuser(**self.user_data)
        self.assertTrue(admin_user.is_staff)
        self.assertTrue(admin_user.is_superuser)
    
    def test_email_unico(self):
        """Test que el email debe ser único"""
        User.objects.create_user(**self.user_data)
        with self.assertRaises(Exception):
            User.objects.create_user(**self.user_data)
    
    def test_str_representation(self):
        """Test la representación string del modelo"""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(str(user), self.user_data['email'])
