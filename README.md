# Web personal de Iván López-Díaz

Web estática alojada gratis en GitHub Pages. Cada día, un proceso automático (GitHub Actions) actualiza la cronología con:

- los artículos de **El Tablero** (RSS de la página de autor; comprobado y funcionando),
- los últimos posts de **X** (@Ivan_LopezDiaz), a través de la API de pago por uso,
- las piezas de **IGADI**. La web de IGADI tiene una protección antibots y no deja leer su RSS de forma automática. Mientras eso no cambie, las piezas de IGADI se añaden a mano en `data/manual.json` (abajo se explica cómo).

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La web en español (ivanlopezdiaz.com). |
| `en/index.html` | La web en inglés (ivanlopezdiaz.com/en/). Solo tiene los textos fijos en inglés. |
| `assets/site.css` | Diseño común de las dos páginas. |
| `assets/site.js` | Lógica común: pinta las listas, el selector ES / EN y los eventos de Umami (clics y secciones leídas). |
| `assets/fonts/` | Tipografía Schibsted Grotesk (800) alojada en la propia web, con su licencia OFL. |
| `scripts/prerender.js` | Escribe las listas dentro de `index.html` y `en/index.html` (entre `<!--pre-->` y `<!--/pre-->`) para que Google y las vistas previas las vean sin JavaScript. Lo ejecuta el proceso diario; no hay que tocar esas zonas a mano. |
| `robots.txt`, `sitemap.xml` | Indicaciones para buscadores. |
| `data/listas.js` | Academia, Congresos y En medios. Cada entrada se escribe una sola vez y sale en las dos páginas. |
| `data/feed.json` | Cronología generada por el script. No hace falta tocarlo. |
| `cv/` | CV en español (`CV - Iván López Díaz (ES).pdf`) y en inglés (`CV - Iván López Díaz (EN).pdf`). |
| `data/manual.json` | Entradas añadidas a mano (las de IGADI, por ejemplo). |
| `data/config.json` | Fuentes que lee el script cada día. |
| `scripts/update_feed.py` | Script de actualización. Usa solo Python estándar. |
| `.github/workflows/actualizar-feed.yml` | Ejecuta el script cada día a las 06:17 (hora de Madrid en invierno) y reescribe las listas del HTML. También se lanza solo, sin descargar nada, cuando cambian `data/listas.js` o `assets/site.js`. |

## Paso 1. Publicar la web (gratis)

1. Crea una cuenta en github.com si no la tienes.
2. Crea un repositorio **público** llamado `TU-USUARIO.github.io`, sustituyendo TU-USUARIO por tu nombre de usuario de GitHub.
3. Sube todos los archivos de esta carpeta con «Add file → Upload files», incluidas las carpetas `.github` y `data`. En Windows, las carpetas que empiezan por punto pueden quedar ocultas: activa «Elementos ocultos» en la pestaña «Vista» del Explorador.
4. Ve a **Settings → Pages**. En «Source», elige «Deploy from a branch», rama `main` y carpeta `/ (root)`. Guarda los cambios.
5. Al cabo de uno o dos minutos, la web estará en `https://TU-USUARIO.github.io`.

## Paso 2. Activar la actualización diaria

1. Ve a **Settings → Actions → General → Workflow permissions** y marca «Read and write permissions».
2. Ve a la pestaña **Actions** y pulsa «Actualizar cronología → Run workflow» para probarlo. A partir de ahí se ejecutará solo cada día.

Sin la clave de X, el proceso ya actualiza El Tablero. Para añadir X, sigue el paso 3.

## Paso 3. Conectar X

1. Entra en la consola de desarrolladores de X (console.x.com o developer.x.com), crea una app y copia su **Bearer Token**.
2. Carga un poco de crédito. La API cobra por cada post leído. Con 10 posts al día salen unos 300 al mes, lo que supone céntimos o pocos euros mensuales según la tarifa vigente [verificar el precio actual en la consola].
3. Pon un límite de gasto en la consola.
4. En GitHub, ve a **Settings → Secrets and variables → Actions → New repository secret**. Ponle de nombre `X_BEARER_TOKEN` y pega el token. Queda cifrado y no aparece en el código público.
5. Lanza el proceso a mano una vez. En el registro aparecerá tu id de usuario de X: cópialo en `data/config.json`, en el campo `x_user_id`. Así te ahorras una lectura de pago cada día.

## Paso 4. Dominio propio

1. Compra el dominio en un registrador, por ejemplo Cloudflare, Namecheap o Porkbun. Un .com o un .eu cuesta en torno a 10-15 € al año [verificar].
2. En GitHub, ve a **Settings → Pages → Custom domain**, escribe el dominio (por ejemplo `ivanlopezdiaz.com`) y guarda. GitHub crea un archivo `CNAME`.
3. En el panel DNS del registrador, crea estos registros:
   - Cuatro registros **A** para `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`.
   - Un registro **CNAME** para `www` que apunte a `TU-USUARIO.github.io`.
4. Cuando el DNS se propague (de minutos a unas horas), marca «Enforce HTTPS» en Settings → Pages.

Comprueba las IP en la documentación de GitHub Pages («Managing a custom domain») antes de configurarlas [verificar].

## Añadir una pieza a mano (IGADI u otra)

Edita `data/manual.json` desde la web de GitHub (icono del lápiz) y añade una línea como esta dentro de `items`:

```json
{"s": "iga", "d": "2026-12-04", "t": "Título da peza", "u": "https://www.igadi.gal/analise/...", "p": "Análise en galego"},
```

Los valores de `s` son `iga` (IGADI), `tab` (El Tablero) o `x`. La fecha va en formato AAAA-MM-DD. La pieza aparece en la siguiente actualización, o al momento si lanzas el proceso a mano.

## Editar textos y publicaciones

La web tiene dos páginas: `index.html` (español) y `en/index.html` (inglés). Los textos fijos (presentación, «Quién soy», intereses, contacto) están en cada una, así que **un cambio en esos textos hay que hacerlo en las dos**.

Las listas de **Academia, Congresos y En medios** están en `data/listas.js` y salen en las dos páginas. Para añadir una entrada, copia una línea parecida y cambia los datos. Para la versión inglesa:

- Cualquier campo puede llevar su traducción con `_en` al final: `t_en` (título), `p_en` (detalle), `o_en` (medio). Si no la pones, la página inglesa muestra el texto en español.
- `l` indica el idioma original de la pieza (`es`, `gl`, `pt`). En inglés aparece «(in Spanish)», «(in Galician)», etc. junto al título.

Ejemplo de congreso:

```js
{c:"es",d:"2027-07-01",t:"XIX Congreso de la AECPA",t_en:"XIX AECPA Congress",p:"Universidad de X · 1-3 de julio",p_en:"Universidad de X · 1-3 July"},
```

Las piezas de El Tablero salen marcadas como español y las de IGADI como gallego sin hacer nada.

La publicación de ICOMTA (en prensa) sigue fuera hasta confirmar autores, revista y DOI: añádela en `data/listas.js` cuando la tengas.

## Estadísticas

- **Umami** (cloud.umami.is): visitas y eventos. Clics: `descarga-cv`, `correo`, `cambio-idioma`, `enlace-<dominio>`, `año-<sección>-<año>`, `ver-mas-<sección>`. Lectura: `lee-<sección>` cuando una sección pasa 10 segundos en el centro de la pantalla. Todos llevan el dato `idioma` (`es` o `en`).
- **Cloudflare Web Analytics**: visitas y velocidad de carga (Web Vitals).
