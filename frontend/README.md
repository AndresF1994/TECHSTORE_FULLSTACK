# 🛒 TechStore - E-commerce de Tecnología

## 📋 Descripción del Proyecto

TechStore es una aplicación web de comercio electrónico especializada en productos tecnológicos, desarrollada con Django (backend) y React (frontend). El sistema permite a los usuarios navegar por un catálogo de productos, gestionar un carrito de compras, realizar pedidos y administrar el inventario.

## ✨ Características Principales

### 🔐 **Sistema de Autenticación**
- Registro de usuarios con validación completa
- Login/Logout con JWT (JSON Web Tokens)
- Roles de usuario: Cliente y Administrador
- Gestión de perfiles de usuario

### 🛍️ **Catálogo de Productos**
- Visualización de productos con imágenes
- Filtrado por categorías
- Búsqueda por nombre
- Ordenamiento por precio, fecha, nombre
- Información detallada de stock y disponibilidad

### 🛒 **Sistema de Carrito de Compras**
- Agregar/quitar productos del carrito
- Modificar cantidades
- Persistencia en localStorage
- Cálculo automático de totales
- Aplicación de IVA (19%)
- Envío gratuito en compras superiores a $100,000

### 📦 **Gestión de Pedidos**
- Creación de pedidos desde el carrito
- Seguimiento de estados de pedidos
- Historial de pedidos por usuario
- Panel administrativo para gestión de pedidos

### 👤 **Panel de Usuario**
- Información personal detallada
- Historial de compras
- Gestión de datos personales

### 🔧 **Panel Administrativo**
- Gestión de productos (CRUD)
- Administración de usuarios
- Control de pedidos
- Estadísticas del sistema

## 🏗️ Arquitectura del Sistema

### **Backend - Django REST Framework**
```
TECHSTORE_BACK/
├── mi_tienda/                 # Proyecto principal
│   ├── settings.py           # Configuración
│   ├── urls.py              # URLs principales
│   └── wsgi.py              # WSGI para producción
├── usuario/                  # App de usuarios
│   ├── models.py            # Modelo Usuario personalizado
│   ├── serializers.py       # Serializers para API
│   ├── views.py             # ViewSets y vistas
│   └── urls.py              # URLs de usuario
├── productos/               # App de productos
│   ├── models.py           # Modelos Producto y Categoria
│   ├── serializers.py      # Serializers de productos
│   ├── views.py            # ViewSets de productos
│   └── urls.py             # URLs de productos
├── pedidos/                # App de pedidos
│   ├── models.py           # Modelos de pedidos
│   ├── serializers.py      # Serializers de pedidos
│   ├── views.py            # ViewSets de pedidos
│   └── urls.py             # URLs de pedidos
├── carrito/                # App de carrito
└── requirements.txt        # Dependencias Python
```

### **Frontend - React**
```
techstore_front/
├── public/
│   └── images/             # Imágenes públicas
├── src/
│   ├── components/         # Componentes React
│   │   ├── auth/          # Login, Register
│   │   ├── cart/          # Sistema de carrito
│   │   ├── productos/     # Catálogo de productos
│   │   ├── admin/         # Componentes administrativos
│   │   └── common/        # Componentes comunes
│   ├── contexts/          # Context API
│   │   ├── AuthContext.js # Manejo de autenticación
│   │   └── CartContext.js # Manejo del carrito
│   ├── services/          # Servicios de API
│   │   ├── api.js         # Cliente HTTP
│   │   ├── auth.js        # Servicios de auth
│   │   └── productos.js   # Servicios de productos
│   ├── config/           # Configuración
│   └── App.js            # Componente principal
└── package.json          # Dependencias Node.js
```

## 🛠️ Tecnologías Utilizadas

### **Backend**
- **Django 4.2+** - Framework web de Python
- **Django REST Framework** - API REST
- **SimpleJWT** - Autenticación JWT
- **django-cors-headers** - Manejo de CORS
- **django-filter** - Filtrado avanzado
- **SQLite** - Base de datos (desarrollo)
- **Python 3.8+** - Lenguaje de programación

### **Frontend**
- **React 18** - Biblioteca de JavaScript
- **React Router** - Enrutamiento
- **Context API** - Manejo de estado global
- **CSS3** - Estilos personalizados
- **Axios** - Cliente HTTP
- **Node.js 16+** - Entorno de ejecución

## 📋 Prerrequisitos

Antes de instalar el proyecto, asegúrate de tener:

- **Python 3.8 o superior**
- **Node.js 16 o superior**
- **npm o yarn**
- **Git**

## 🚀 Instalación y Configuración

### **1. Clonar el Repositorio**
```bash
# Clonar backend
git clone <url-del-repositorio-backend>
cd TECHSTORE_BACK

# Clonar frontend
git clone <url-del-repositorio-frontend>
cd techstore_front
```

### **2. Configuración del Backend**

```bash
# Navegar al directorio del backend
cd TECHSTORE_BACK

# Crear entorno virtual
python -m venv venv_tienda

# Activar entorno virtual
# En Windows:
venv_tienda\Scripts\activate
# En Linux/Mac:
source venv_tienda/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Navegar al proyecto Django
cd mi_tienda

# Realizar migraciones
python manage.py makemigrations
python manage.py migrate

# Crear superusuario (opcional)
python manage.py createsuperuser

# Ejecutar servidor de desarrollo
python manage.py runserver
```

El backend estará disponible en: `http://localhost:8000`

### **3. Configuración del Frontend**

```bash
# En una nueva terminal, navegar al frontend
cd techstore_front

# Instalar dependencias
npm install

# Ejecutar servidor de desarrollo
npm start
```

El frontend estará disponible en: `http://localhost:3000`

## 🔧 Configuración de la Base de Datos

### **Datos de Prueba**
Para cargar datos de prueba, ejecuta:

```bash
# En el directorio mi_tienda/
python manage.py shell

# Ejecutar scripts de carga
exec(open('scripts/cargar_categorias.py').read())
exec(open('scripts/cargar_productos.py').read())
```

### **Estructura de la Base de Datos**

**Usuarios:**
- Modelo personalizado con campos adicionales (teléfono, dirección)
- Roles: cliente/administrador

**Productos:**
- Nombre, descripción, precio, stock
- Categorías organizadas
- Imágenes de productos

**Pedidos:**
- Sistema completo de pedidos
- Estados: pendiente, procesado, enviado, entregado, cancelado
- Detalles de pedido con productos y cantidades

## 🌐 API Endpoints

### **Autenticación**
```
POST /api/auth/login/          # Iniciar sesión
POST /api/auth/register/       # Registrar usuario
POST /api/auth/logout/         # Cerrar sesión
GET  /api/auth/perfil/         # Obtener perfil
PUT  /api/auth/perfil/         # Actualizar perfil
```

### **Productos**
```
GET    /api/productos/         # Listar productos
GET    /api/productos/{id}/    # Detalle de producto
GET    /api/categorias/        # Listar categorías
```

### **Pedidos**
```
GET    /api/pedidos/           # Listar pedidos del usuario
POST   /api/pedidos/           # Crear pedido
GET    /api/pedidos/{id}/      # Detalle de pedido
PUT    /api/pedidos/{id}/      # Actualizar pedido (admin)
```

## 👥 Roles y Permisos

### **Cliente**
- ✅ Ver catálogo de productos
- ✅ Gestionar carrito de compras
- ✅ Realizar pedidos
- ✅ Ver historial de pedidos
- ✅ Actualizar perfil personal

### **Administrador**
- ✅ Todas las funciones de cliente
- ✅ Gestionar productos (CRUD)
- ✅ Ver todos los pedidos
- ✅ Cambiar estados de pedidos
- ✅ Gestionar usuarios
- ✅ Acceso al panel administrativo

## 🎨 Características de la Interfaz

### **Diseño Responsivo**
- Adaptable a dispositivos móviles
- Navegación intuitiva
- Experiencia de usuario optimizada

### **Funcionalidades del Carrito**
- Contador de productos en la navegación
- Vista detallada del carrito
- Cálculos automáticos de totales
- Persistencia entre sesiones

### **Catálogo de Productos**
- Grid responsivo de productos
- Filtros por categoría
- Búsqueda en tiempo real
- Indicadores de stock

## 🧪 Testing

### **Backend**
```bash
# Ejecutar tests de Django
python manage.py test
```

### **Frontend**
```bash
# Ejecutar tests de React
npm test
```

## 📦 Despliegue

### **Backend (Producción)**
1. Configurar variables de entorno
2. Cambiar DEBUG = False
3. Configurar base de datos de producción
4. Configurar archivos estáticos
5. Usar servidor WSGI (Gunicorn)

### **Frontend (Producción)**
```bash
# Crear build de producción
npm run build

# Servir archivos estáticos
```

## 🔒 Seguridad

- **Autenticación JWT** con tokens de acceso y refresh
- **Validación de datos** en backend y frontend
- **Protección CORS** configurada
- **Sanitización de entradas** del usuario
- **Rutas protegidas** por roles

## 📊 Funcionalidades Avanzadas

### **Sistema de Carrito**
- Persistencia en localStorage
- Sincronización con backend
- Cálculos de impuestos automáticos
- Promociones y descuentos

### **Gestión de Pedidos**
- Estados de pedido en tiempo real
- Notificaciones al usuario
- Historial completo
- Exportación de datos

### **Panel Administrativo**
- Dashboard con estadísticas
- Gestión completa de inventario
- Control de usuarios
- Reportes de ventas

## 🐛 Solución de Problemas Comunes

### **Backend no inicia**
- Verificar que el entorno virtual esté activado
- Comprobar que las dependencias están instaladas
- Revisar configuración de base de datos

### **Frontend no conecta con backend**
- Verificar que el backend esté ejecutándose en puerto 8000
- Comprobar configuración de CORS
- Revisar URLs en servicios de API

### **Errores de autenticación**
- Verificar configuración JWT
- Comprobar fechas de expiración de tokens
- Revisar headers de autorización

## 📈 Paso a Paso de Creación del Proyecto

### **Fase 1: Configuración del Backend**
1. **Creación del entorno Django**
   - Instalación de Django y dependencias
   - Configuración del proyecto `mi_tienda`
   - Configuración de CORS y JWT

2. **Modelo de Usuario Personalizado**
   - Creación de la app `usuario`
   - Definición del modelo Usuario con campos adicionales
   - Configuración de autenticación JWT

3. **Sistema de Productos**
   - Creación de la app `productos`
   - Modelos: Categoria y Producto
   - ViewSets con filtrado y búsqueda
   - Serializers para API REST

4. **Sistema de Pedidos**
   - Creación de la app `pedidos`
   - Modelos: Pedido y DetallePedido
   - Lógica de negocio para gestión de estados

### **Fase 2: Desarrollo del Frontend**
1. **Configuración inicial React**
   - Create React App
   - Configuración de estructura de carpetas
   - Instalación de dependencias (axios, react-router-dom)

2. **Sistema de Autenticación**
   - AuthContext para manejo de estado global
   - Componentes Login y Register
   - Servicios de API para autenticación
   - Protección de rutas

3. **Catálogo de Productos**
   - Componente ProductosCatalogo
   - Sistema de filtros y búsqueda
   - Grid responsivo de productos
   - Integración con API de productos

### **Fase 3: Sistema de Carrito**
1. **Context del Carrito**
   - CartContext con useReducer
   - Acciones: agregar, quitar, modificar cantidad
   - Persistencia en localStorage
   - Cálculos de totales e IVA

2. **Componentes del Carrito**
   - Cart: vista principal del carrito
   - CartItem: manejo individual de productos
   - CartSummary: resumen de totales
   - CartIcon: icono en navegación con contador

3. **Integración Completa**
   - Conexión carrito con catálogo
   - Botones "Agregar al Carrito"
   - Validaciones de stock
   - Experiencia de usuario fluida

### **Fase 4: Finalización y Optimización**
1. **Estilos y Diseño**
   - CSS personalizado responsivo
   - Experiencia de usuario mejorada
   - Animaciones y transiciones

2. **Testing y Depuración**
   - Pruebas de funcionalidad
   - Corrección de errores
   - Optimización de rendimiento

3. **Documentación**
   - README completo
   - Comentarios en código
   - Guías de instalación

## 🎯 Consideraciones para la Presentación

### **Puntos Clave a Destacar**
1. **Arquitectura Full-Stack**: Demostrar la separación clara entre frontend y backend
2. **Funcionalidad Completa**: Mostrar todo el flujo de usuario desde registro hasta compra
3. **Código Limpio**: Destacar la organización del código y buenas prácticas
4. **Tecnologías Modernas**: React con Hooks, Django REST Framework, JWT

### **Demo Sugerida**
1. **Registro/Login de usuario**
2. **Navegación por catálogo con filtros**
3. **Agregar productos al carrito**
4. **Gestión del carrito (modificar cantidades)**
5. **Simulación de proceso de compra**
6. **Vista del panel administrativo**

### **Aspectos Técnicos a Mencionar**
- Autenticación segura con JWT
- Persistencia del carrito en localStorage
- API RESTful bien estructurada
- Manejo de estado con Context API
- Diseño responsivo
- Validaciones tanto en frontend como backend

## 👨‍💻 Autor

**ANDRES FELIPE PACHECO**
- GitHub: [AndresF1994]
- Email: [andres0519pa@gmail.com]

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE.md](LICENSE.md) para detalles.

## 🙏 Agradecimientos

- Enyoi y todo su staff de profesores que hicieron posible esto

## 📈 Roadmap Futuro

- [ ] Sistema de pagos en línea
- [ ] Notificaciones push
- [ ] Chat de soporte en vivo
- [ ] Aplicación móvil
- [ ] Sistema de reseñas y calificaciones
- [ ] Programa de fidelización
- [ ] Dashboard de analytics avanzado

---

**TechStore - Tecnología al alcance de todos** 🚀

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
