from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Usuario

# Register your models here.
class UsuarioAdmin(UserAdmin):
    model = Usuario
    list_display = ('email', 'nombre', 'apellido', 'rol', 'is_staff', 'is_active','fecha_creacion')
    list_filter = ('rol', 'is_staff', 'is_active')
    #organizacion de los campos en el admin
    #separar los campos en secciones
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Información Personal', {'fields': ('nombre', 'apellido', 'telefono', 'direccion')}),
        ('Rol y Permisos', {'fields': ('rol', 'is_staff', 'is_active', 'is_superuser', 'groups', 'user_permissions')}),
        ('Fechas importantes', {'fields': ('last_login',)}),
    )
    #agregar nuevos usuarios
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'password1', 'password2', 'nombre', 'apellido', 'telefono', 'direccion', 'rol', 'is_staff', 'is_active')
        }),
    )
    search_fields = ('email', 'nombre', 'apellido')
    ordering = ('email',)
admin.site.register(Usuario, UsuarioAdmin)