# 🛒 TechStore - E-commerce Full Stack

<div align="center">

![TechStore](https://img.shields.io/badge/TechStore-E--commerce-blue?style=for-the-badge)
![Django](https://img.shields.io/badge/Django-4.2+-green?style=for-the-badge&logo=django)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![Python](https://img.shields.io/badge/Python-3.8+-yellow?style=for-the-badge&logo=python)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-orange?style=for-the-badge&logo=javascript)

**Aplicación completa de comercio electrónico especializada en productos tecnológicos**

*Desarrollada con Django REST Framework (Backend) y React (Frontend)*

</div>

---

## 📋 Descripción del Proyecto

**TechStore** es una aplicación web de comercio electrónico moderna y completa, especializada en la venta de productos tecnológicos. El sistema está construido con una arquitectura full-stack robusta que combina Django REST Framework en el backend y React en el frontend, ofreciendo una experiencia de usuario fluida y un sistema de gestión eficiente.

### 🎯 **Objetivo del Proyecto**
Desarrollar una plataforma de e-commerce completa que permita a los usuarios navegar, seleccionar y comprar productos tecnológicos, mientras proporciona herramientas administrativas para la gestión del inventario y pedidos.

---

## ✨ Características Principales

### 🔐 **Sistema de Autenticación Avanzado**
- ✅ Registro de usuarios con validación completa
- ✅ Autenticación segura con JWT (JSON Web Tokens)
- ✅ Sistema de roles: Cliente y Administrador
- ✅ Gestión completa de perfiles de usuario
- ✅ Protección de rutas por autenticación y roles

### 🛍️ **Catálogo de Productos Dinámico**
- ✅ Visualización atractiva de productos con imágenes
- ✅ Sistema de filtrado por categorías
- ✅ Búsqueda en tiempo real por nombre
- ✅ Ordenamiento por precio, fecha y nombre
- ✅ Información detallada de stock y disponibilidad
- ✅ Grid responsivo adaptable a cualquier dispositivo

### 🛒 **Sistema de Carrito Inteligente**
- ✅ Agregar/quitar productos del carrito
- ✅ Modificar cantidades con validación de stock
- ✅ Persistencia en localStorage (mantiene carrito entre sesiones)
- ✅ Cálculo automático de totales y subtotales
- ✅ Aplicación automática de IVA (19%)
- ✅ Envío gratuito en compras superiores a $100,000
- ✅ Contador visual en la navegación

### 📦 **Gestión Completa de Pedidos**
- ✅ Creación de pedidos desde el carrito
- ✅ Seguimiento de estados de pedidos
- ✅ Historial completo de pedidos por usuario
- ✅ Panel administrativo para gestión de pedidos
- ✅ Estados: pendiente, procesado, enviado, entregado, cancelado

### 👤 **Panel de Usuario Personalizado**
- ✅ Información personal detallada
- ✅ Historial completo de compras
- ✅ Gestión y actualización de datos personales
- ✅ Interfaz intuitiva y amigable

### 🔧 **Panel Administrativo Completo**
- ✅ Gestión completa de productos (CRUD)
- ✅ Administración de usuarios
- ✅ Control total de pedidos y estados
- ✅ Estadísticas del sistema
- ✅ Panel de control con métricas

---

## 🏗️ Arquitectura del Sistema

### **📊 Diagrama de Arquitectura**

```
┌─────────────────┐    HTTP/REST API    ┌─────────────────┐
│   FRONTEND      │ ◄──────────────────► │    BACKEND      │
│   (React)       │     JSON/JWT        │   (Django)      │
│                 │                     │                 │
│ ┌─────────────┐ │                     │ ┌─────────────┐ │
│ │ Components  │ │                     │ │   Models    │ │
│ │ ─────────── │ │                     │ │ ─────────── │ │
│ │ • Auth      │ │                     │ │ • Usuario   │ │
│ │ • Cart      │ │                     │ │ • Producto  │ │
│ │ • Products  │ │                     │ │ • Pedido    │ │
│ │ • Admin     │ │                     │ │ • Categoria │ │
│ └─────────────┘ │                     │ └─────────────┘ │
│                 │                     │                 │
│ ┌─────────────┐ │                     │ ┌─────────────┐ │
│ │ Context API │ │                     │ │ ViewSets    │ │
│ │ ─────────── │ │                     │ │ ─────────── │ │
│ │ • AuthCtx   │ │                     │ │ • API REST  │ │
│ │ • CartCtx   │ │                     │ │ • JWT Auth  │ │
│ └─────────────┘ │                     │ │ • Filtering │ │
└─────────────────┘                     │ └─────────────┘ │
                                        │                 │
                                        │ ┌─────────────┐ │
                                        │ │  Database   │ │
                                        │ │ (SQLite)    │ │
                                        │ └─────────────┘ │
                                        └─────────────────┘
```

### **Backend - Django REST Framework**
```
backend/
├── mi_tienda/                 # Proyecto Django principal
│   ├── settings.py           # Configuración del proyecto
│   ├── urls.py              # URLs principales
│   ├── wsgi.py              # WSGI para despliegue
│   └── asgi.py              # ASGI para aplicaciones async
├── usuario/                  # App de gestión de usuarios
│   ├── models.py            # Modelo Usuario personalizado
│   ├── serializers.py       # Serializers para API REST
│   ├── views.py             # ViewSets y vistas API
│   ├── urls.py              # URLs específicas de usuario
│   └── admin.py             # Configuración del admin
├── productos/               # App de productos y categorías
│   ├── models.py           # Modelos Producto y Categoria
│   ├── serializers.py      # Serializers de productos
│   ├── views.py            # ViewSets con filtrado avanzado
│   ├── urls.py             # URLs de productos
│   └── admin.py            # Admin de productos
├── pedidos/                # App de gestión de pedidos
│   ├── models.py           # Modelos Pedido y DetallePedido
│   ├── serializers.py      # Serializers de pedidos
│   ├── views.py            # ViewSets de pedidos
│   ├── urls.py             # URLs de pedidos
│   └── admin.py            # Admin de pedidos
├── carrito/                # App de carrito (estructura preparada)
├── scripts/                # Scripts de carga de datos
│   ├── cargar_categorias.py # Script para categorías iniciales
│   └── cargar_productos.py  # Script para productos de prueba
├── media/                  # Archivos de medios subidos
├── static/                 # Archivos estáticos
├── db.sqlite3             # Base de datos SQLite
├── manage.py              # Comando de gestión Django
├── requirements.txt       # Dependencias Python
└── README.md              # Documentación del backend
```

### **Frontend - React SPA**
```
frontend/
├── public/                 # Archivos públicos
│   ├── index.html         # HTML base
│   ├── images/            # Imágenes públicas
│   └── favicon.ico        # Icono de la aplicación
├── src/                   # Código fuente React
│   ├── components/        # Componentes React organizados
│   │   ├── auth/         # Componentes de autenticación
│   │   │   ├── Login.js          # Formulario de login
│   │   │   ├── Register.js       # Formulario de registro
│   │   │   └── ProtectedRoute.js # Protección de rutas
│   │   ├── cart/         # Sistema completo de carrito
│   │   │   ├── Cart.js           # Vista principal del carrito
│   │   │   ├── CartItem.js       # Item individual del carrito
│   │   │   ├── CartSummary.js    # Resumen y totales
│   │   │   ├── CartIcon.js       # Icono con contador
│   │   │   └── Cart.css          # Estilos del carrito
│   │   ├── productos/    # Catálogo y gestión de productos
│   │   │   ├── ProductosCatalogo.js  # Catálogo principal
│   │   │   └── ProductoCard.js       # Tarjeta de producto
│   │   ├── admin/        # Componentes administrativos
│   │   └── common/       # Componentes comunes
│   │       ├── Navigation.js     # Barra de navegación
│   │       ├── Footer.js         # Pie de página
│   │       └── Loading.js        # Componente de carga
│   ├── contexts/         # Context API para estado global
│   │   ├── AuthContext.js       # Contexto de autenticación
│   │   └── CartContext.js       # Contexto del carrito
│   ├── services/         # Servicios de API
│   │   ├── api.js               # Cliente HTTP base
│   │   ├── auth.js              # Servicios de autenticación
│   │   └── productos.js         # Servicios de productos
│   ├── config/           # Configuraciones
│   ├── App.js            # Componente principal
│   ├── App.css           # Estilos principales
│   └── index.js          # Punto de entrada
├── package.json          # Dependencias y scripts Node.js
└── README.md             # Documentación del frontend
```

---

## 🛠️ Stack Tecnológico

### **🔧 Backend**
| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Python** | 3.8+ | Lenguaje de programación |
| **Django** | 4.2+ | Framework web |
| **Django REST Framework** | 3.14+ | API REST |
| **SimpleJWT** | 5.2+ | Autenticación JWT |
| **django-cors-headers** | 4.0+ | Manejo de CORS |
| **django-filter** | 23.2+ | Filtrado avanzado |
| **Pillow** | 9.5+ | Procesamiento de imágenes |
| **SQLite** | 3.36+ | Base de datos (desarrollo) |

### **⚛️ Frontend**
| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Node.js** | 16+ | Entorno de ejecución |
| **React** | 18+ | Biblioteca de componentes |
| **React Router** | 6+ | Enrutamiento SPA |
| **Context API** | Nativo | Manejo de estado global |
| **Axios** | 1.4+ | Cliente HTTP |
| **CSS3** | Nativo | Estilos y diseño responsivo |

### **🔗 Comunicación**
- **API REST** con formato JSON
- **Autenticación JWT** con tokens de acceso y refresh
- **CORS** configurado para desarrollo y producción

---

## 📋 Prerrequisitos del Sistema

Antes de instalar el proyecto, asegúrate de tener instalado:

### **🐍 Para el Backend:**
- **Python 3.8 o superior** - [Descargar Python](https://www.python.org/downloads/)
- **pip** (incluido con Python)
- **virtualenv** (recomendado)

### **📦 Para el Frontend:**
- **Node.js 16 o superior** - [Descargar Node.js](https://nodejs.org/)
- **npm** (incluido con Node.js) o **yarn**

### **🔧 Herramientas de Desarrollo:**
- **Git** - [Descargar Git](https://git-scm.com/downloads)
- **Editor de código** (VS Code recomendado)

---

## 🚀 Guía de Instalación Completa

### **1. Clonar el Repositorio**
```bash
git clone https://github.com/tu-usuario/techstore-fullstack.git
cd techstore-fullstack
```

### **2. Configuración del Backend**

#### **2.1 Crear y Activar Entorno Virtual**
```bash
# Navegar al backend
cd backend

# Crear entorno virtual
python -m venv venv_tienda

# Activar entorno virtual
# En Windows:
venv_tienda\Scripts\activate
# En Linux/Mac:
source venv_tienda/bin/activate
```

#### **2.2 Instalar Dependencias**
```bash
# Instalar todas las dependencias
pip install -r requirements.txt
```

#### **2.3 Configurar Base de Datos**
```bash
# Navegar al proyecto Django
cd mi_tienda

# Crear migraciones
python manage.py makemigrations

# Aplicar migraciones
python manage.py migrate
```

#### **2.4 Crear Superusuario (Opcional)**
```bash
python manage.py createsuperuser
```

#### **2.5 Cargar Datos de Prueba**
```bash
# Ejecutar shell de Django
python manage.py shell

# Ejecutar scripts de carga (dentro del shell)
exec(open('scripts/cargar_categorias.py').read())
exec(open('scripts/cargar_productos.py').read())
exit()
```

#### **2.6 Ejecutar Servidor Backend**
```bash
python manage.py runserver
```
✅ **Backend disponible en:** `http://localhost:8000`

### **3. Configuración del Frontend**

#### **3.1 Abrir Nueva Terminal**
```bash
# Desde la raíz del proyecto
cd frontend
```

#### **3.2 Instalar Dependencias**
```bash
# Instalar dependencias de Node.js
npm install

# O si prefieres yarn:
yarn install
```

#### **3.3 Ejecutar Servidor Frontend**
```bash
# Iniciar servidor de desarrollo
npm start

# O con yarn:
yarn start
```
✅ **Frontend disponible en:** `http://localhost:3000`

### **4. Verificación de la Instalación**

Si todo está configurado correctamente:
- ✅ Backend corriendo en puerto 8000
- ✅ Frontend corriendo en puerto 3000
- ✅ Comunicación entre ambos servidores
- ✅ Página de login visible en el navegador

---

## 🌐 API Endpoints Completos

### **🔐 Autenticación**
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| `POST` | `/api/auth/register/` | Registrar nuevo usuario | No |
| `POST` | `/api/auth/login/` | Iniciar sesión | No |
| `POST` | `/api/auth/logout/` | Cerrar sesión | Sí |
| `POST` | `/api/auth/token/refresh/` | Refrescar token | Sí |
| `GET` | `/api/auth/perfil/` | Obtener perfil del usuario | Sí |
| `PUT` | `/api/auth/perfil/` | Actualizar perfil del usuario | Sí |

### **🛍️ Productos**
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| `GET` | `/api/productos/` | Listar productos (con filtros) | No |
| `GET` | `/api/productos/{id}/` | Detalle de producto específico | No |
| `POST` | `/api/productos/` | Crear producto | Admin |
| `PUT` | `/api/productos/{id}/` | Actualizar producto | Admin |
| `DELETE` | `/api/productos/{id}/` | Eliminar producto | Admin |

### **📂 Categorías**
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| `GET` | `/api/categorias/` | Listar todas las categorías | No |
| `GET` | `/api/categorias/{id}/` | Detalle de categoría | No |
| `POST` | `/api/categorias/` | Crear categoría | Admin |
| `PUT` | `/api/categorias/{id}/` | Actualizar categoría | Admin |
| `DELETE` | `/api/categorias/{id}/` | Eliminar categoría | Admin |

### **📦 Pedidos**
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| `GET` | `/api/pedidos/` | Listar pedidos del usuario | Usuario |
| `POST` | `/api/pedidos/` | Crear nuevo pedido | Usuario |
| `GET` | `/api/pedidos/{id}/` | Detalle de pedido específico | Propietario/Admin |
| `PUT` | `/api/pedidos/{id}/` | Actualizar estado del pedido | Admin |

---

## 👥 Sistema de Roles y Permisos

### **🧑‍💼 Cliente (Usuario Regular)**
| Funcionalidad | Acceso |
|---------------|--------|
| Ver catálogo de productos | ✅ Completo |
| Buscar y filtrar productos | ✅ Completo |
| Gestionar carrito de compras | ✅ Completo |
| Realizar pedidos | ✅ Completo |
| Ver historial de pedidos | ✅ Solo propios |
| Actualizar perfil personal | ✅ Solo propio |
| Acceder al panel admin | ❌ Denegado |

### **👨‍💻 Administrador**
| Funcionalidad | Acceso |
|---------------|--------|
| Todas las funciones de cliente | ✅ Completo |
| Gestionar productos (CRUD) | ✅ Completo |
| Gestionar categorías (CRUD) | ✅ Completo |
| Ver todos los pedidos | ✅ Completo |
| Cambiar estados de pedidos | ✅ Completo |
| Gestionar usuarios | ✅ Completo |
| Acceder al panel administrativo | ✅ Completo |
| Ver estadísticas del sistema | ✅ Completo |

---

## 🎯 Consideraciones para Presentación

### **💡 Puntos Clave a Destacar**
1. **🏗️ Arquitectura Full-Stack Profesional**
   - Separación clara entre frontend y backend
   - API REST bien diseñada y documentada
   - Comunicación eficiente con JWT

2. **✨ Funcionalidad Completa de E-commerce**
   - Flujo completo desde registro hasta compra
   - Sistema de carrito persistente y inteligente
   - Panel administrativo funcional

3. **💻 Código Limpio y Buenas Prácticas**
   - Estructura modular y escalable
   - Componentes reutilizables en React
   - Separación de responsabilidades

4. **🔧 Tecnologías Modernas**
   - React con Hooks y Context API
   - Django REST Framework
   - Autenticación JWT segura

### **🎬 Demo Sugerida (10-15 minutos)**
1. **👤 Registro y Autenticación** (2-3 min)
   - Crear usuario nuevo
   - Login con credenciales
   - Mostrar persistencia de sesión

2. **🛍️ Navegación y Catálogo** (3-4 min)
   - Explorar productos con filtros
   - Búsqueda en tiempo real
   - Responsividad en diferentes tamaños

3. **🛒 Carrito de Compras** (3-4 min)
   - Agregar productos al carrito
   - Modificar cantidades
   - Mostrar persistencia en localStorage

4. **📦 Proceso de Compra** (2-3 min)
   - Revisar carrito y totales
   - Simular creación de pedido
   - Ver historial de pedidos

5. **⚙️ Panel Administrativo** (2-3 min)
   - Login como administrador
   - Gestionar productos
   - Ver pedidos del sistema

### **📋 Aspectos Técnicos a Mencionar**
- ✅ **JWT para autenticación segura** - Tokens stateless
- ✅ **localStorage para persistencia** - Carrito entre sesiones
- ✅ **API RESTful bien estructurada** - Endpoints intuitivos
- ✅ **Context API para estado global** - Sin Redux innecesario
- ✅ **Diseño responsivo nativo** - CSS Grid y Flexbox
- ✅ **Validaciones dobles** - Frontend y backend
- ✅ **Manejo de errores robusto** - UX sin interrupciones

---

## 📈 Paso a Paso del Desarrollo

### **🏗️ Fase 1: Configuración del Backend (Semana 1-2)**
1. **Configuración del Entorno Django**
   - Instalación de Django y dependencias
   - Creación del proyecto `mi_tienda`
   - Configuración de CORS para React
   - Setup de autenticación JWT

2. **Modelo de Usuario Personalizado**
   - Creación de la app `usuario`
   - Definición del modelo Usuario con campos adicionales
   - Implementación de serializers para API
   - Configuración de ViewSets con permisos

3. **Sistema de Productos y Categorías**
   - Creación de la app `productos`
   - Modelos: Categoria y Producto con relaciones
   - ViewSets con filtrado y búsqueda avanzada
   - Serializers optimizados para API REST

4. **Sistema de Pedidos**
   - Creación de la app `pedidos`
   - Modelos: Pedido y DetallePedido
   - Lógica de negocio para gestión de estados
   - Integración con sistema de usuarios

### **⚛️ Fase 2: Desarrollo del Frontend (Semana 3-4)**
1. **Configuración Inicial de React**
   - Setup con Create React App
   - Configuración de estructura de carpetas
   - Instalación de dependencias (axios, react-router-dom)
   - Configuración de proxy para desarrollo

2. **Sistema de Autenticación**
   - Implementación de AuthContext con useReducer
   - Componentes Login y Register con validación
   - Servicios de API para autenticación
   - Protección de rutas con ProtectedRoute

3. **Catálogo de Productos**
   - Componente ProductosCatalogo con grid responsivo
   - Sistema de filtros y búsqueda en tiempo real
   - Integración con API de productos
   - Optimización de rendimiento con useCallback

### **🛒 Fase 3: Sistema de Carrito (Semana 5)**
1. **Context del Carrito**
   - CartContext con useReducer para estado complejo
   - Acciones: agregar, quitar, modificar cantidad, limpiar
   - Persistencia en localStorage con useEffect
   - Cálculos de totales, IVA y envío

2. **Componentes del Carrito**
   - Cart: vista principal con lista de productos
   - CartItem: gestión individual con controles de cantidad
   - CartSummary: resumen de totales y checkout
   - CartIcon: icono en navegación con contador animado

3. **Integración Completa**
   - Conexión del carrito con catálogo de productos
   - Botones "Agregar al Carrito" con feedback visual
   - Validaciones de stock en tiempo real
   - Experiencia de usuario fluida con animaciones

### **🎨 Fase 4: Finalización y Optimización (Semana 6)**
1. **Estilos y Diseño Responsivo**
   - CSS personalizado con metodología BEM
   - Grid system responsivo para productos
   - Animaciones CSS para mejor UX
   - Optimización para móviles

2. **Testing y Depuración**
   - Tests unitarios para componentes clave
   - Tests de integración para flujos principales
   - Corrección de errores y optimización
   - Performance testing y mejoras

3. **Documentación y Entrega**
   - README completo con guías de instalación
   - Comentarios detallados en código
   - Documentación de API con ejemplos
   - Preparación para despliegue

---

## 📈 Roadmap Futuro

### **🚀 Versión 2.0 - Funcionalidades Avanzadas**
- [ ] **💳 Sistema de Pagos en Línea**
  - Integración con Stripe/PayPal
  - Múltiples métodos de pago
  - Facturación automática

- [ ] **📧 Sistema de Notificaciones**
  - Emails de confirmación
  - Notificaciones push
  - SMS para estados de pedido

- [ ] **💬 Chat de Soporte**
  - Chat en vivo con clientes
  - Bot automático para FAQ
  - Sistema de tickets

### **📱 Versión 3.0 - Expansión Móvil**
- [ ] **📱 Aplicación Móvil**
  - React Native para iOS/Android
  - Notificaciones push nativas
  - Cámara para búsqueda visual

- [ ] **🔔 Notificaciones Avanzadas**
  - Web Push Notifications
  - Notificaciones personalizadas
  - Centro de notificaciones

### **📊 Versión 4.0 - Analytics y ML**
- [ ] **📈 Dashboard Avanzado**
  - Métricas de ventas en tiempo real
  - Análisis de comportamiento
  - Reportes personalizables

- [ ] **🤖 Machine Learning**
  - Recomendaciones personalizadas
  - Detección de fraude
  - Optimización de precios

- [ ] **⭐ Sistema de Reseñas**
  - Calificaciones y comentarios
  - Sistema de reputación
  - Moderación automática

---

## 👨‍💻 Información del Autor

<div align="center">

### **Andrés Felipe Pacheco**

[![Email](https://img.shields.io/badge/Email-andres0519pa%40gmail.com-red?style=for-the-badge&logo=gmail)](mailto:andres0519pa@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-AndresF1994-black?style=for-the-badge&logo=github)](https://github.com/AndresF1994)

**Desarrollador Full Stack | Especialista en Django y React**

*Apasionado por crear soluciones web modernas y eficientes*

</div>

---

## 🙏 Agradecimientos Especiales

<div align="center">

### **Un reconocimiento especial a:**

🎓 **[Enyoi](https://enyoi.com/)** por brindar una educación de excelencia en desarrollo web

👨‍🏫 **A todos los profesores de Enyoi** por su dedicación, paciencia y conocimiento compartido

📚 **Al equipo de instrucción** por guiar cada paso del proceso de aprendizaje

🤝 **A mis compañeros de clase** por el apoyo mutuo y las sesiones de estudio colaborativo

💡 **A la comunidad de desarrolladores** por las herramientas open source que hicieron posible este proyecto

---

*"La educación es el arma más poderosa que puedes usar para cambiar el mundo"*
*- Nelson Mandela*

**Gracias por ser parte de este increíble viaje de aprendizaje** 🚀

</div>

---

## 📄 Licencia

Este proyecto está bajo la **Licencia MIT**. Consulta el archivo [LICENSE](LICENSE) para más detalles.

```
MIT License

Copyright (c) 2025 Andrés Felipe Pacheco

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

<div align="center">

## 🌟 ¡Gracias por visitar TechStore!

### **TechStore - Tecnología al alcance de todos** 

[![Made with ❤️](https://img.shields.io/badge/Made%20with-❤️-red?style=for-the-badge)](https://github.com/AndresF1994)
[![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)](https://djangoproject.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)

---

**⭐ Si este proyecto te resultó útil, ¡considera darle una estrella! ⭐**

</div>
