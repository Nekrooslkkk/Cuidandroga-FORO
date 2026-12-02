# CUIDANDROGA · foro (prototipo)

Abre `index.html` en el navegador o entra al link de GitHub Pages.

## Cuentas de prueba

| Usuario | Contraseña | Rol |
|---|---|---|
| `@PepitoPérez` | `1234` | Usuario |
| `@JuanPérez` | `1234` | Moderador |
| `@admin` | `1234` | Administrador |

Las cuentas nuevas se crean en **Regístrate** (desde el botón LOGIN) y necesitan una contraseña fuerte.

## Foro

El foro sigue siendo una simulación: sus cuentas de prueba, mensajes, votos y cambios se guardan en cada navegador (localStorage). Lo que haga una persona en su celular no lo ve otra en el suyo. El administrador puede volver la demo a cero en Panel → Datos → «Restablecer la demo». Este acceso de demostración todavía es independiente del acceso real de Supabase que utiliza la encuesta.

## Encuesta y Supabase

La encuesta usa Supabase Auth y la base de datos del proyecto conectado. Para contestar hay que iniciar sesión con correo y contraseña; una cuenta solo puede enviar una respuesta, y esta queda asociada a su usuario para impedir duplicados. Por eso **no es anónima**: el equipo administrador puede revisar las respuestas. Ya no se envía nada a Google Forms.

El editor y la revisión de respuestas aparecen en `encuesta.html` para los usuarios cuyo perfil tenga `is_admin = true`. Para asignar ese permiso, primero crea la cuenta desde la página de la encuesta y luego ejecuta en el SQL Editor de Supabase, sustituyendo el correo:

```sql
update public.survey_profiles p
set is_admin = true
from auth.users u
where p.id = u.id and lower(u.email) = lower('CORREO_REAL_DEL_ADMIN');
```

La definición de tablas y permisos está en [supabase/schema.sql](supabase/schema.sql). La clave pública de Supabase está en el cliente web; no se incluye ninguna clave secreta.

## Créditos

- Continentes del planeta: Natural Earth (dominio público) vía `world-atlas`; proyección con `d3-geo` (licencia ISC, en `js/vendor`).
- Fuente Selawik (licencia OFL, en `fonts`).
