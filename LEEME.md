# Litoteca

Cartas coleccionables de minerales y rocas. Cada pieza tiene una ficha a la que se llega escaneando un QR, hay una hoja de etiquetas lista para imprimir y una sección "Mi colección" para sumar piedras nuevas con una foto y ayuda de una IA.

## Qué hay adentro

| Carpeta | Contenido |
|---|---|
| `data/minerales.json` | Las 12 fichas. Todo el texto del sitio sale de acá. |
| `data/coleccion.json` | Título y bajada de la portada. |
| `src/build.mjs` | Genera el sitio estático en `dist/`. No usa dependencias. |
| `src/art.mjs` | Ilustraciones SVG de cada pieza. |
| `src/styles.css` | Estilos (pantalla e impresión). |
| `public/` | `config.js` (datos de Supabase) y `coleccion.js` (Mi colección). |
| `supabase/schema.sql` | Tablas, reglas de seguridad por fila y bucket de fotos. |
| `supabase/functions/identificar/` | Edge Function que consulta a la IA. |

## Dónde está publicado

- Sitio: https://federicocastro.github.io/litoteca/
- Se publica con GitHub Pages desde la carpeta `docs/` de la rama `main`.
- Para actualizarlo: `npm run pages` (regenera `docs/`), commit y push. En un par de minutos queda en línea.
- La carpeta bajo la que se sirve (`/litoteca`) está en `data/coleccion.json`, campo `base`. Para un dominio propio o Vercel, dejalo en `""`.

## Probarlo en tu máquina

```
npm run dev
```

Compila y sirve `dist/` en un puerto local. Las cartas, el índice y las etiquetas funcionan sin configurar nada.

## Publicarlo (Vercel, gratis)

1. Subí esta carpeta a un repositorio de GitHub.
2. En Vercel: New Project, elegí el repo. `vercel.json` ya define el comando (`npm run build`) y la carpeta de salida (`dist`).
3. Elegí el nombre del proyecto con cuidado: define la dirección (`https://<nombre>.vercel.app`) que va a quedar impresa en los QR.

También funciona en Netlify (`netlify.toml` incluido) o Cloudflare Pages.

### Sobre los QR y la dirección

Los QR apuntan a direcciones cortas y fijas: `/q/01` a `/q/12`. Cada una redirige a su ficha, así que el texto y hasta el nombre de una ficha pueden cambiar sin reimprimir nada.

Lo que no puede cambiar es el dominio. Si más adelante pasás a un dominio propio, dejá el proyecto de `vercel.app` funcionando (o redirigiendo), porque las etiquetas ya impresas van a seguir apuntando ahí.

## Imprimir las etiquetas

1. Abrí `/etiquetas/` en el sitio ya publicado. El campo de dirección se completa solo con el dominio desde el que la abrís.
2. Imprimí en A4 autoadhesivo, escala 100 %, con "gráficos de fondo" activado para que salga la franja de color.
3. Hay tres juegos: tapa de la caja (95 × 55 mm), casilleros (50 × 30 mm) y frasquitos (42 × 17 mm).
4. Antes de pegar, escaneá un par con el celular para confirmar que abren la ficha correcta.

## Conectar Supabase (Mi colección)

1. Creá un proyecto en supabase.com.
2. SQL Editor: pegá y ejecutá `supabase/schema.sql`.
3. Authentication → Providers → Email: dejá activado el acceso con correo y contraseña. Si desactivás "Confirm email", la cuenta queda lista al crearla, sin pasar por el correo.
4. Authentication → URL Configuration: poné la dirección del sitio en "Site URL".
5. Copiá la URL del proyecto y la clave `anon` (Project Settings → API) en `public/config.js` y volvé a publicar.

La clave `anon` es pública por diseño. Lo que protege los datos son las reglas del esquema: cada usuario solo ve, crea y borra sus propias piedras y sus propias fotos.

## Activar la identificación por foto

1. Conseguí una clave gratuita en Google AI Studio (aistudio.google.com).
2. Con la CLI de Supabase:

```
supabase login
supabase link --project-ref <ref-del-proyecto>
supabase secrets set GEMINI_API_KEY=<tu-clave>
supabase functions deploy identificar
```

3. Opcionales: `GEMINI_MODEL` (por defecto `gemini-2.5-flash`) y `LIMITE_DIARIO` (por defecto 20 consultas por usuario cada 24 horas).

Los modelos disponibles en el nivel gratuito cambian con el tiempo. Si la función responde con error, revisá en AI Studio qué modelo con entrada de imagen tiene cuota gratuita y cargalo en `GEMINI_MODEL`.

### Privacidad

En el nivel gratuito de la API de Gemini, Google puede usar lo que se envía para mejorar sus productos. La app solo manda la foto de la piedra, achicada a 1024 px, y nada más. Conviene explicarle al dueño de la colección que saque fotos solo de piedras, sin personas ni documentos. Como es menor, lo razonable es crear la cuenta con el correo de un adulto.

## Cambiar o sumar piezas

- Editar un texto: cambiá `data/minerales.json` y volvé a publicar.
- Sumar una pieza: agregá un objeto con el siguiente número `n` y un `slug` nuevo. Si no hay ilustración en `src/art.mjs` para ese `slug`, la carta sale con el recuadro vacío.
- Nunca reutilices un número `n` ya impreso en una etiqueta.

## Fuentes de los datos

- Porcentajes de producción por país (fluorita, mica, yeso): USGS, Mineral Commodity Summaries 2026, datos estimados de 2025.
- Para el resto de las piezas no existe estadística oficial por país; las fichas lo dicen y listan los orígenes principales sin porcentajes.
- Valor y abundancia son escalas orientativas de 1 a 5, no precios.

## Estado

- Probado: compilación, cartas, índice, redirecciones `/q/NN`, hoja de etiquetas en pantalla y en PDF A4, y lectura de los 13 códigos QR.
- Sin probar contra un proyecto real: acceso, guardado en Supabase y la Edge Function. El código está completo, pero hay que verificarlo al conectar tu proyecto.
