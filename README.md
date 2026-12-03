# CUIDANDROGA · foro (prototipo)

Abre `index.html` en el navegador o entra al link de GitHub Pages.

Las cuentas nuevas se crean desde **Regístrate**, el registro paso a paso que también se ofrece desde la encuesta. Para iniciar sesión se puede usar el nombre de usuario o el correo.

## Foro

Los usuarios creados desde Registro y sus inicios de sesión usan Supabase Auth. Las publicaciones y respuestas nuevas del foro se guardan en Supabase y se muestran a todos; las publicaciones locales anteriores del usuario se migran al iniciar sesión con esa cuenta. Los votos, Likes, perfiles de demostración y otros ajustes locales aún se guardan en el navegador y no se sincronizan entre dispositivos. Las cuentas locales de demostración que ya existan no pueden publicar en el foro compartido ni iniciar sesión en la encuesta.

## Encuesta y Supabase

La encuesta usa las mismas cuentas de Supabase Auth y su base de datos. Puedes iniciar sesión con nombre de usuario o correo; una cuenta solo puede enviar una respuesta, que queda asociada a su usuario. Por eso **no es anónima**: el equipo administrador puede revisar las respuestas. Ya no se envía nada a Google Forms. La confirmación del correo no se pide al crear la cuenta; se puede activar desde Mi cuenta → Notificaciones.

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
