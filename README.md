# La Perku

App de canciones de la perku: escuchar cada canción entera o por instrumento,
y editarla en gráfico o en partitura. Es una web instalable en el móvil (PWA)
con los datos en Supabase.

- **Admin**: crea y edita canciones, cambia sonidos y gestiona usuarios.
- **Normal**: ve y escucha. Puede silenciar instrumentos, cambiar el tempo y los
  volúmenes para practicar, pero no guarda nada.
- La contraseña de cada usuario es su mismo nombre.

```
public/            la web que se publica
  index.html
  css/app.css
  js/app.js        la app
  js/config.js     ← aquí van la URL y la clave de Supabase
  sw.js            service worker (funciona sin conexión)
  manifest.webmanifest, icons/
supabase/
  schema.sql       tablas y reglas de acceso
  roles.sql        roles, permisos y funciones
  versiones.sql    historial de cambios de las canciones
```

## Puesta en marcha

### 1. Supabase
1. En tu proyecto, abre **SQL Editor**, pega `supabase/schema.sql` y ejecútalo.
2. Después ejecuta `supabase/roles.sql` y `supabase/versiones.sql`. Las canciones,
   los sonidos y los usuarios no están en el repo: viven solo en la base de datos.
3. **Authentication → Sign In / Providers → Email**:
   - Email activado.
   - **Confirm email: desactivado** (los usuarios no tienen correo real).
   - "Allow new users to sign up": activado. Solo pueden crear cuenta los
     usuarios invitados; el resto lo bloquea la base de datos.
4. **Project Settings → API**: copia la *Project URL* y la clave *anon*
   (o *publishable*) en `public/js/config.js`.

### 2. Cloudflare
El proyecto está en **Workers & Pages** como Worker conectado a este repo:
- Rama de producción: `main`.
- Build command: vacío. Deploy command: `npx wrangler deploy`. Root directory: `/`.
- `wrangler.jsonc` le dice que publique solo la carpeta `public/`.

Cada `git push` a `main` publica una versión nueva en
https://la-perku.github.io/la-perku/ (principal, sin Cloudflare)
https://la-perku.laperku.workers.dev (reserva)

### 3. Instalar en el móvil
Abre la URL de Cloudflare:
- iPhone (Safari): Compartir → *Añadir a pantalla de inicio*.
- Android (Chrome): menú → *Instalar app*.

## Usuarios
Desde la app, un admin abre **Usuarios** y añade un nombre (normal o admin).
En cuanto lo añade, esa persona ya puede entrar escribiendo su nombre en
usuario y contraseña. Al quitarlo, pierde el acceso al momento.

## Seguridad
- Las canciones y los sonidos están en Supabase, no en el código. Solo los
  devuelve a usuarios invitados, y solo los admin pueden escribir. Lo controlan
  las reglas RLS de `schema.sql`, no la web.
- La clave de `config.js` es pública por diseño; no hace falta esconderla.
- Como la contraseña es el nombre, quien conozca un nombre de usuario puede
  entrar. Es la seguridad "ligera" que se pidió.

## Al publicar cambios
Sube el número de `VERSION` en `public/sw.js` para que los móviles cojan la
versión nueva.

## Créditos de sonidos (Freesound)
- Repe: "repinique-rimshot" y "repinique-head" de BeppeB (CC0)
- Caja: "Caixa Vazada Hit" de Sassaby (CC0)
- Zurdo, contra y cortadores: "Surdo.L" de mariobastos (CC BY-NC 3.0)
- Tamborines: "tamborim" de Renato_Oliveira (CC0)


## Roles y contraseñas

Ejecuta una vez `supabase/roles.sql` en el SQL Editor de Supabase. Añade los roles admin, director, jefa y músico, el nombre visible, el instrumento asignado y el cambio de contraseña obligatorio la primera vez.

## Entornos

| Entorno | Rama | Dirección |
|---|---|---|
| **PRO** (oficial) | `main` | https://la-perku.github.io/la-perku/ |
| **PRE** (pruebas) | `pre` | https://pre-la-perku.laperku.workers.dev |
| Copia de PRO | `main` | https://la-perku.laperku.workers.dev |

- Los cambios se suben primero a `pre`. En PRE se ve un distintivo rojo **PRE** arriba.
- Cuando están probados, se pasan a PRO fusionando `pre` en `main`.
- Los dos entornos usan **la misma base de datos**: lo que se guarda en PRE cambia los datos reales.
- Los SQL nuevos afectan a los dos a la vez, así que tienen que ser compatibles con la versión de PRO.
