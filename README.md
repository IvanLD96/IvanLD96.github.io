# Web personal de Iván López-Díaz

Web estática alojada gratis en GitHub Pages. Cada día, un proceso automático (GitHub Actions) actualiza la cronología con:

- los artículos de **El Tablero** (RSS de la página de autor; comprobado y funcionando),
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
| `.github/workflows/vigilar-web.yml` | Cada 3 horas comprueba que la web y los CV responden, que está el script de Umami, que el certificado HTTPS no va a caducar y que el proceso diario ha funcionado en las últimas 36 horas. Si algo falla, sale en rojo en «Actions» y GitHub te avisa por correo. |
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

## Paso 3. Dominio propio (ya hecho)

La web usa el dominio **ivanlopezdiaz.com**, comprado en Cloudflare. El DNS apunta a GitHub Pages (cuatro registros A para `@` y un CNAME para `www`), el archivo `CNAME` del repositorio guarda el dominio y «Enforce HTTPS» está activado en Settings → Pages. El certificado lo renueva GitHub solo. No hay que tocar nada salvo que cambies de dominio.

## X

X **no está conectado**: se decidió no usar la API de pago. El script conserva el código por si algún día se activa (necesitaría el secreto `X_BEARER_TOKEN` en Settings → Secrets and variables → Actions), pero sin él se salta X y no pasa nada.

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

En **En medios**, cada entrada lleva `p` con «Entrevista de…» (si te entrevistan) o «Reportaje de…» (si solo te citan). El logo del medio se pone con `f`: guarda el icono como PNG cuadrado (64 × 64 px basta) en `img/medios/` y escribe su nombre sin «.png», por ejemplo `f:"elmundo"`. Sin `f`, o si falta la imagen, sale solo el nombre del medio.

Ejemplo de congreso:

```js
{c:"es",d:"2027-07-01",t:"XIX Congreso de la AECPA",t_en:"XIX AECPA Congress",p:"Universidad de X · 1-3 de julio",p_en:"Universidad de X · 1-3 July"},
```

Las piezas de El Tablero salen marcadas como español y las de IGADI como gallego sin hacer nada.

La publicación de ICOMTA (en prensa) sigue fuera hasta confirmar autores, revista y DOI: añádela en `data/listas.js` cuando la tengas.

## Estadísticas

- **Umami** (cloud.umami.is): visitas y eventos. Clics: `descarga-cv`, `correo`, `cambio-idioma`, `enlace-<dominio>` (y además `abre-publicacion`, `abre-divulgacion`, `abre-medio` o `abre-ultimo` según la sección),  `menu-<sección>` (menú superior), `año-<sección>-<año>`, `ver-mas-<sección>`. Lectura: `lee-<sección>` cuando una sección pasa 10 segundos en el centro de la pantalla, y `scroll-50`, `scroll-75` y `scroll-100` cuando se baja hasta la mitad, tres cuartos o el final de la página. Todos llevan el dato `idioma` (`es` o `en`) y los clics, además, `lugar` (dónde estaba el enlace: `portada`, `contacto`, `medios`…). El botón «Copiar» junto al correo envía `copia-correo`, y la pestaña «Todos» de las listas por año, `año-<sección>-todos`. El script se sirve desde `m.ivanlopezdiaz.com` (un Worker de Cloudflare, en Workers & Pages, que reenvía a Umami) para que los bloqueadores de anuncios no lo oculten; si se borra el Worker, Umami deja de medir. Solo cuenta visitas a `ivanlopezdiaz.com` (`data-domains`), así que las pruebas en local o en copias no ensucian los datos.

`404.html` es la página de error: envía el evento `error-404` con la dirección que falló (`ruta`) y de dónde venía la visita (`origen`). Si aparece en Umami, hay un enlace roto que arreglar.

### Excluir tus propias visitas

En cada navegador y dispositivo desde el que visites la web, abre ivanlopezdiaz.com, pulsa F12 (en el móvil no se puede; ahí basta con no darle importancia a una o dos visitas), ve a la pestaña «Consola», escribe esta línea y pulsa Intro:

```js
localStorage.setItem("umami.disabled", 1)
```

A partir de ahí Umami no cuenta tus visitas en ese navegador. Para deshacerlo: `localStorage.removeItem("umami.disabled")`. Si borras los datos del navegador hay que repetirlo.

### Enlaces cortos (los que se pegan en los perfiles)

Cada carpeta `x/`, `linkedin/`, `orcid/`, `scholar/`, `researchgate/`, `academia/`, `uam/`, `correo/`, `tablero/` e `igadi/` tiene una página que envía a Umami el evento `origen-<sitio>` (por ejemplo `origen-orcid`) y lleva al momento a la portada. En el perfil se ve una dirección corta (`ivanlopezdiaz.com/orcid`) y en Umami, en «Events», se ve de dónde llegó cada visita. Se usa un evento en vez de `?utm_` porque muchos bloqueadores borran esos parámetros. Para añadir otro sitio, copia una carpeta y cambia el nombre del evento en su `index.html`.

### De dónde llega cada visita sin enlaces distintos (evento `llegada`)

Además, cualquier visita (con enlace corto o con el normal `ivanlopezdiaz.com`) envía una vez por pestaña el evento `llegada`, con estos datos:

- `fuente`: sitio de procedencia ya agrupado: `google`, `scholar`, `bing`, `x`, `linkedin`, `facebook`, `instagram`, `bluesky`, `orcid`, `researchgate`, `academia`, `eltablero`, `igadi`, `uam`, `correo-web` (Gmail, Outlook…), `ia` (ChatGPT, Perplexity…), `academico` (DOI, Dialnet…), `otro`, `interno` o `directo` (sin ninguna pista).
- `via`: cómo se ha sabido: `referente` (el navegador dice de qué página viene), `app` (navegador interno de LinkedIn, Facebook, Instagram…), `enlace-corto` (entró por `/x`, `/orcid`…) o `ninguna`.
- `referente`: dominio exacto de procedencia (útil cuando `fuente` es `otro`).
- `pagina`: `es` o `en`.
- `red` y `tipo_red`: los añade el Worker de `m.ivanlopezdiaz.com` con la organización dueña de la red desde la que se conecta (por ejemplo una universidad, RedIRIS o Telefónica) y su tipo: `universidad`, `administracion`, `medio`, `nube` u `operador`. No identifica a personas.

En Umami: «Events» → evento `llegada` → pestaña de propiedades. Límite: si la persona llega escribiendo la dirección, desde un PDF o desde una app que no dice su nombre (WhatsApp, X en el móvil a veces), sale `directo`.

### Enlaces con UTM

Para saber de dónde llega la gente, pon en cada sitio un enlace propio. Umami los agrupa en el apartado «UTM». Usa siempre los mismos nombres, en minúscula.

| Dónde | Enlace |
|---|---|
| Biografía de X | `https://ivanlopezdiaz.com/?utm_source=x&utm_medium=bio` |
| Tuits que enlacen la web | `https://ivanlopezdiaz.com/?utm_source=x&utm_medium=post` |
| LinkedIn (perfil) | `https://ivanlopezdiaz.com/?utm_source=linkedin&utm_medium=perfil` |
| ORCID | `https://ivanlopezdiaz.com/?utm_source=orcid&utm_medium=perfil` |
| Google Scholar | `https://ivanlopezdiaz.com/?utm_source=scholar&utm_medium=perfil` |
| ResearchGate | `https://ivanlopezdiaz.com/?utm_source=researchgate&utm_medium=perfil` |
| Academia.edu | `https://ivanlopezdiaz.com/?utm_source=academia&utm_medium=perfil` |
| Ficha de la UAM | `https://ivanlopezdiaz.com/?utm_source=uam&utm_medium=perfil` |
| Firma de correo | `https://ivanlopezdiaz.com/?utm_source=correo&utm_medium=firma` |
| Bio de autor en El Tablero | `https://ivanlopezdiaz.com/?utm_source=eltablero&utm_medium=bio` |
| Bio de autor en IGADI | `https://ivanlopezdiaz.com/?utm_source=igadi&utm_medium=bio` |
| Diapositivas o pósteres de congresos | `https://ivanlopezdiaz.com/?utm_source=congreso&utm_medium=diapositiva&utm_campaign=NOMBRE-CONGRESO` |

Para la versión inglesa, cambia `ivanlopezdiaz.com/` por `ivanlopezdiaz.com/en/` y deja igual el resto.
- **Cloudflare Web Analytics**: visitas y velocidad de carga (Web Vitals).
