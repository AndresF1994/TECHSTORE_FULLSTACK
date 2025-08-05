# 🛒 TechStore Backend - API REST con Django

## 📋 Descripción

Backend de la aplicación TechStore desarrollado con Django REST Framework. Proporciona una API completa para gestionar usuarios, productos, categorías y pedidos del e-commerce.

## 🏗️ Arquitectura del Proyecto

```
TECHSTORE_BACK/
├── mi_tienda/                 # Proyecto principal Django
│   ├── settings.py           # Configuración principal
│   ├── urls.py              # URLs principales
│   ├── wsgi.py              # WSGI para despliegue
│   └── asgi.py              # ASGI para aplicaciones async
├── usuario/                  # App de gestión de usuarios
│   ├── models.py            # Modelo Usuario personalizado
│   ├── serializers.py       # Serializers para API
│   ├── views.py             # ViewSets y vistas API
│   ├── urls.py              # URLs de usuario
│   └── admin.py             # Configuración admin
├── productos/               # App de productos y categorías
│   ├── models.py           # Modelos Producto y Categoria
│   ├── serializers.py      # Serializers productos
│   ├── views.py            # ViewSets productos
│   ├── urls.py             # URLs productos
│   └── admin.py            # Admin productos
├── pedidos/                # App de gestión de pedidos
│   ├── models.py           # Modelos Pedido y DetallePedido
│   ├── views.py            # ViewSets pedidos
│   └── admin.py            # Admin pedidos
├── carrito/                # App de carrito (futuro)
├── scripts/                # Scripts de carga de datos
│   ├── cargar_categorias.py
│   └── cargar_productos.py
├── media/                  # Archivos de medios
├── static/                 # Archivos estáticos
├── db.sqlite3             # Base de datos SQLite
├── manage.py              # Comando de gestión Django
└── requirements.txt       # Dependencias Python
```

## 🛠️ Tecnologías y Dependencias

### **Framework Principal**
- **Django 4.2+** - Framework web de Python
- **Django REST Framework** - Toolkit para APIs REST
- **Python 3.8+** - Lenguaje de programación

### **Autenticación y Seguridad**
- **djangorestframework-simplejwt** - Autenticación JWT
- **django-cors-headers** - Manejo de CORS

### **Funcionalidades Adicionales**
- **django-filter** - Filtrado avanzado en APIs
- **Pillow** - Procesamiento de imágenes

### **Base de Datos**
- **SQLite** - Base de datos (desarrollo)
- Soporte para PostgreSQL, MySQL (producción)

## 🚀 Instalación y Configuración

### **1. Crear Entorno Virtual**
```bash
# Crear entorno virtual
python -m venv venv_tienda

# Activar entorno virtual
# Windows:
venv_tienda\Scripts\activate
# Linux/Mac:
source venv_tienda/bin/activate
```

### **2. Instalar Dependencias**
```bash
# Instalar todas las dependencias
pip install -r requirements.txt
```

### **3. Configuración de la Base de Datos**
```bash
# Navegar al directorio del proyecto
cd mi_tienda

# Crear migraciones
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate
```

### **4. Crear Superusuario**
```bash
python manage.py createsuperuser
```

### **5. Cargar Datos de Prueba**
```bash
# Ejecutar shell de Django
python manage.py shell

# Ejecutar scripts de carga
exec(open('scripts/cargar_categorias.py').read())
exec(open('scripts/cargar_productos.py').read())
```

### **6. Ejecutar Servidor**
```bash
python manage.py runserver
```

El servidor estará disponible en: `http://localhost:8000`

## 🌐 Endpoints de la API

### **Autenticación**
```
POST /api/auth/register/       # Registrar nuevo usuario
POST /api/auth/login/          # Iniciar sesión (obtener tokens)
POST /api/auth/logout/         # Cerrar sesión
POST /api/auth/token/refresh/  # Refrescar token
GET  /api/auth/perfil/         # Obtener perfil del usuario
PUT  /api/auth/perfil/         # Actualizar perfil del usuario
```

### **Productos**
```
GET    /api/productos/         # Listar productos (con filtros)
GET    /api/productos/{id}/    # Detalle de producto específico
POST   /api/productos/         # Crear producto (admin)
PUT    /api/productos/{id}/    # Actualizar producto (admin)
DELETE /api/productos/{id}/    # Eliminar producto (admin)
```

### **Categorías**
```
GET    /api/categorias/        # Listar todas las categorías
GET    /api/categorias/{id}/   # Detalle de categoría específica
POST   /api/categorias/        # Crear categoría (admin)
PUT    /api/categorias/{id}/   # Actualizar categoría (admin)
DELETE /api/categorias/{id}/   # Eliminar categoría (admin)
```

### **Pedidos**
```
GET    /api/pedidos/           # Listar pedidos del usuario
POST   /api/pedidos/           # Crear nuevo pedido
GET    /api/pedidos/{id}/      # Detalle de pedido específico
PUT    /api/pedidos/{id}/      # Actualizar estado (admin)
```

## 📊 Modelos de Datos

### **Usuario (usuario/models.py)**
```python
class Usuario(AbstractUser):
    email = models.EmailField(unique=True)
    telefono = models.CharField(max_length=20)
    direccion = models.TextField()
    fecha_nacimiento = models.DateField()
    es_administrador = models.BooleanField(default=False)
```

### **Categoria (productos/models.py)**
```python
class Categoria(models.Model):
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField()
    fecha_creacion = models.DateTimeField(auto_now_add=True)
```

### **Producto (productos/models.py)**
```python
class Producto(models.Model):
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    stock = models.IntegerField()
    categoria = models.ForeignKey(Categoria)
    imagen = models.ImageField()
    activo = models.BooleanField(default=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
```

### **Pedido (pedidos/models.py)**
```python
class Pedido(models.Model):
    usuario = models.ForeignKey(Usuario)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    estado = models.CharField(max_length=20)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    
class DetallePedido(models.Model):
    pedido = models.ForeignKey(Pedido)
    producto = models.ForeignKey(Producto)
    cantidad = models.IntegerField()
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)
```

## 🔐 Autenticación y Permisos

### **Sistema JWT**
- **Access Token**: Válido por 60 minutos
- **Refresh Token**: Válido por 7 días
- Headers requeridos: `Authorization: Bearer <token>`

### **Roles de Usuario**
- **Cliente**: CRUD en su perfil, ver productos, crear pedidos
- **Administrador**: Acceso completo a todos los recursos

### **Permisos por Endpoint**
```python
# Productos
- GET: Público
- POST/PUT/DELETE: Solo administradores

# Pedidos
- GET/POST: Usuario autenticado
- PUT/DELETE: Solo administrador o propietario

# Perfil
- GET/PUT: Solo el propietario
```

## 🔧 Configuración Avanzada

### **Variables de Entorno (settings.py)**
```python
# Configuraciones importantes
DEBUG = True  # False en producción
ALLOWED_HOSTS = ['localhost', '127.0.0.1']

# JWT Configuration
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
}

# CORS Configuration
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # React frontend
]
```

### **Base de Datos en Producción**
```python
# Para PostgreSQL
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'techstore_db',
        'USER': 'your_user',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

## 📁 Filtros y Búsquedas

### **Productos**
```
# Filtros disponibles
?categoria=1           # Por categoría
?precio_min=10000     # Precio mínimo
?precio_max=50000     # Precio máximo
?search=mouse         # Búsqueda por nombre
?ordering=precio      # Ordenar por precio
?ordering=-fecha_creacion  # Ordenar por fecha (desc)
```

### **Pedidos**
```
# Filtros disponibles
?estado=pendiente     # Por estado
?fecha_desde=2024-01-01    # Desde fecha
?fecha_hasta=2024-12-31    # Hasta fecha
```

## 🧪 Testing

### **Ejecutar Tests**
```bash
# Todos los tests
python manage.py test

# Tests específicos por app
python manage.py test usuario
python manage.py test productos
python manage.py test pedidos
```

### **Coverage (Opcional)**
```bash
# Instalar coverage
pip install coverage

# Ejecutar con coverage
coverage run --source='.' manage.py test
coverage report
coverage html  # Genera reporte HTML
```

## 📦 Scripts de Datos

### **Cargar Categorías (scripts/cargar_categorias.py)**
Carga categorías predefinidas:
- Laptops
- Smartphones
- Accesorios
- Gaming
- Audio

### **Cargar Productos (scripts/cargar_productos.py)**
Carga productos de ejemplo con:
- Nombres realistas
- Precios variados
- Stock disponible
- Imágenes placeholder

## 🚀 Despliegue en Producción

### **1. Configurar Variables de Entorno**
```bash
export DEBUG=False
export SECRET_KEY="your-production-secret-key"
export DATABASE_URL="postgresql://user:pass@host:port/dbname"
```

### **2. Configurar Archivos Estáticos**
```bash
python manage.py collectstatic
```

### **3. Usar Gunicorn**
```bash
pip install gunicorn
gunicorn mi_tienda.wsgi:application
```

### **4. Configurar Nginx (Opcional)**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /static/ {
        alias /path/to/staticfiles/;
    }
    
    location /media/ {
        alias /path/to/mediafiles/;
    }
}
```

## 🐛 Troubleshooting

### **Errores Comunes**

1. **ImportError: No module named 'rest_framework'**
   ```bash
   pip install djangorestframework
   ```

2. **CORS errors desde frontend**
   ```python
   # Verificar CORS_ALLOWED_ORIGINS en settings.py
   CORS_ALLOWED_ORIGINS = [
       "http://localhost:3000",
   ]
   ```

3. **JWT Token errors**
   ```python
   # Verificar configuración SIMPLE_JWT
   # Comprobar que el token no haya expirado
   ```

4. **Database errors**
   ```bash
   # Recrear migraciones
   python manage.py makemigrations --empty your_app_name
   python manage.py migrate
   ```

## 📚 Comandos Útiles

```bash
# Gestión de la base de datos
python manage.py makemigrations
python manage.py migrate
python manage.py showmigrations

# Administración
python manage.py createsuperuser
python manage.py changepassword username

# Desarrollo
python manage.py runserver
python manage.py shell
python manage.py dbshell

# Producción
python manage.py collectstatic
python manage.py check --deploy
```

## 🔍 Monitoring y Logs

### **Configurar Logging**
```python
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'file': {
            'level': 'INFO',
            'class': 'logging.FileHandler',
            'filename': 'django.log',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['file'],
            'level': 'INFO',
            'propagate': True,
        },
    },
}
```

## 📈 Optimizaciones

### **Performance**
- Usar `select_related()` y `prefetch_related()` para optimizar queries
- Implementar cache con Redis
- Configurar índices en base de datos
- Optimizar imágenes

### **Seguridad**
- Usar HTTPS en producción
- Configurar CSP headers
- Implementar rate limiting
- Validar todas las entradas

---

**TechStore Backend - API robusta y escalable** 🚀
