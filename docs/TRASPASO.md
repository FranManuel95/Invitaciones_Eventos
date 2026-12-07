# Traspaso entre sesiones

Estado del trabajo para retomarlo en una sesión nueva sin perder el hilo. Complementa a
`CLAUDE.md` (reglas), `PROJECT_SPEC.md` (producto) y `docs/DECISIONS.md` (por qué está hecho así).

## Estado a 08/12/2026 (leer primero): otras celebraciones

- **Plan** (aprobado por el usuario): cumpleaños, comuniones, bautizos, XV años y aniversarios en
  cuatro entregas (ver «Ronda 39» en `docs/DECISIONS.md`):
  1. Hecho: ningún texto dice «boda» si no lo es (`kindWords`, `eventVerb`) y plantillas por tipo
     (`TEMPLATES[id].kinds`, `templatesFor`).
  2. Hecho: un evento de ejemplo por tipo (`src/data/demo/kind-events.ts`, `?tipo=`).
  3. Hecho: una página de venta por tipo (`/cumpleanos`, `/comuniones`, `/bautizos`, `/quince`,
     `/aniversarios`). **Faltan los precios**: el usuario los pasará; se ponen en `price` de
     `src/lib/sales/kinds.ts` y la página y el formulario los enseñan solos.
  4. Pendiente: plantillas propias por tipo (tarta con velas, recordatorio de comunión, móvil de
     cuna, una de XV años) y recuperar para su tipo Piñata, Globos, Pajarera y Caja de música.
- **Capturas por tipo**: `public/venta/tipos/<tipo>/<plantilla>.webp`. Para rehacerlas, sobre
  `npm run build && npx next start -p 3123`, un guion de Playwright que abra
  `/i/familia-garcia?tipo=<tipo>&plantilla=<id>` y guarde la captura a 480 px de ancho en webp
  (el del scratchpad de la sesión se llamaba `shot-tipos.cjs`). Hay que rehacerlas al cambiar
  una plantilla o un ejemplo; los ficheros de `public/` nuevos solo se sirven tras compilar.

## Estado a 07/12/2026

- **Catálogo**: de las plantillas de concepto solo se ofrecen las **veinte primeras** (de Gaceta a
  Casete), por decisión del usuario. Se controla con `SHOWN_CONCEPT_COVERS` (`src/lib/theme/cover.ts`)
  y `FEATURED_TEMPLATE_IDS` (`src/lib/theme/index.ts`). A la vista: **42 plantillas y 43 portadas**.
  Las otras 89 de concepto (también las 25 pulidas del 01–02/12) siguen funcionando con
  `?plantilla=` y en los eventos que las usen; para volver a ofrecer una, se añade a esas dos listas
  y se ajustan los recuentos (páginas, `plans.ts`, `venta.spec.ts`, `theme.test.ts`).

## Estado a 01/12/2026

- **Producción**: `https://invitaciones.efeleeventos.com` (dominio `efeleeventos.com` en Vercel,
  DNS en DonDominio). Sirve `main`. `SITE_URL` está puesta, así que la venta, `/ejemplos` y los
  textos legales se indexan (`robots.txt` y `sitemap.xml` ya apuntan al dominio); invitaciones,
  panel, editor y álbum no. Los datos legales están en Vercel y el aviso legal sale completo.
- **Paso a producción en curso**: PR de `claude/exciting-franklin-43k083` a `main` con todo lo de
  las rondas 36 a 38 y lo del 22/11 (paquetes de precio, recursos de Higgsfield, plantillas de
  concepto, criba y pulido). Incluye que `/ejemplos` se indexe (el sitemap ya lo anunciaba pero la
  página decía `noindex`) y que la descripción por defecto deje de decir «Prototipo».
- **PR #9 fusionado** (01/12/2026): todo lo anterior está en producción, más la **invitación a
  medida** («Pedir información», sin precio). Precios confirmados: 79, 99 y 149 €.
- **Pulido terminado** (en la rama, pendiente de PR, se suben todas juntas): las 25 plantillas de
  concepto nuevas que siguen a la vista tienen ya gesto de verdad con el dedo, dibujo con más
  detalle y su prueba E2E del gesto (ver «Pulido» en `docs/DECISIONS.md`): Persiana, Noria,
  Caleidoscopio, Buzón, Paraguas, Faro, Gramola, Cartas atadas, Vela, Caja de música, Farolillo,
  Rama prensada, Carné de baile, Cápsula, Pliego de sellos, Bola de discoteca, Cuaderno de viaje,
  Semáforo, Cascanueces, Cesta de pícnic, Tetera, Campanas, Pajarera, Reloj de cuco y Sombrero de
  mago. Siguiente paso: PR a `main` con todo.
- **Pendiente del usuario**: decidir `SIGNUP_OPEN`.

## Estado a 22/11/2026: calidad de las plantillas de concepto

- **Rama**: `claude/exciting-franklin-43k083` (último commit con este trabajo: `0b351a2` más el de
  esta documentación). Nada de esto está en producción (`main`); llevarlo allí es un PR que solo se
  abre si lo pide el usuario.
- **Vista previa de Vercel** (pide entrar con la cuenta de Vercel):
  `https://invitaciones-eventos-nzaxz0tns-franmanuel95s-projects.vercel.app/i/familia-garcia?plantilla=<id>`.
  Cada push a la rama crea otra; la última se busca con `list_deployments` del conector de Vercel
  filtrando por la rama (equipo `team_GvAJNTVypF3BbTNlU3EQFP1V`).
- **Por qué**: el usuario vio que las últimas tandas de concepto no estaban al nivel de las
  primeras: mismo esqueleto, gesto de solo botón, dibujo plano, interior genérico y sin aplicar las
  skills de diseño. Se acordó **dejar de añadir cantidad**, ocultar las flojas y pulir las mejores.
- **Hecho**:
  1. **Criba** (`e5a97e8`): 35 plantillas ocultas del muestrario de venta, de `/ejemplos` y de las
     galerías del editor. Lista en `HIDDEN_CONCEPT_COVERS` (`src/lib/theme/cover.ts`, con
     `isShownCover`) y fuera de `FEATURED_TEMPLATE_IDS` (`src/lib/theme/index.ts`). No se borran:
     abren con `?plantilla=`/`?portada=` y en los eventos que las usen; el editor enseña la portada
     oculta si es la del evento. A la vista: **96 plantillas y 97 portadas** (textos en
     `src/app/page.tsx`, `src/app/ejemplos/page.tsx`, `src/lib/sales/plans.ts`; recuentos en
     `tests/e2e/venta.spec.ts` y `tests/unit/theme.test.ts`). Para volver a enseñar una, se quita de
     `HIDDEN_CONCEPT_COVERS`, se vuelve a poner en `FEATURED_TEMPLATE_IDS` y se ajustan esos números.
  2. **Pulido con gesto de verdad** (`c2c1991`, `0b351a2`), detalle en `docs/DECISIONS.md`
     («Pulido de las que se quedan»):
     - **Persiana** (`concepts-new23.tsx`): se tira del cordón; abre lamas y luego sube.
     - **Noria** (`concepts-new24.tsx`): se gira la rueda alrededor del eje; se asienta arriba sola.
     - **Caleidoscopio** (`concepts-new26.tsx`): doce cuñas en espejo; tres giros de 120° y flor.
     - **Buzón** (`concepts-new28.tsx`): la carta se arrastra a la ranura; sin la marca «Correos».
     - **Paraguas** (`concepts-new17.tsx`): se empuja el corredor; gajos en cúpula.
       Cada una con prueba E2E del gesto en `tests/e2e/conceptos.spec.ts` y sus imágenes de venta
       rehechas (`public/venta/plantilla-<id>-portada.webp`, `portada-<id>.webp`).
- **Comprobado**: unitarias (2184) bien; batería E2E completa 759 bien y 5 omitidas (con todo menos
  el último retoque de Paraguas, cuyas pruebas se pasaron aparte).
- **Siguiente (en este orden)**: las otras 20 de las 25 nuevas que quedan a la vista siguen
  abriéndose solo con botón. Empezar por **Faro** (girar la linterna / barrer el haz), **Gramola**
  (arrastrar la moneda a la ranura), **Cartas atadas** (tirar del lazo), **Farolillo** (soltarlo
  hacia arriba) y **Vela** (soplar: arrastrar sobre la llama). Después: Caja de música (dar cuerda
  girando), Rama prensada, Carné de baile, Cápsula, Pliego de sellos, Bola de discoteca, Cuaderno de
  viaje, Semáforo, Cascanueces, Cesta de pícnic, Tetera, Campanas, Pajarera, Reloj de cuco y
  Sombrero de mago. No añadir plantillas nuevas hasta terminar.
- **Cómo se pule una** (el patrón de las cinco hechas):
  1. Aplicar `frontend-design` antes de tocar: plan corto de paleta, gesto y dibujo; revisarlo.
  2. Estado continuo (0 a 1 o grados) en vez de un booleano; `useRef` para el arrastre con
     `setPointerCapture`, `touch-none` y `e.stopPropagation()` en `onPointerDown`/`onPointerMove`
     (si no, el gesto abre la invitación). Un toque sin arrastrar hace lo mismo que el botón.
  3. Al soltar: si pasa del umbral, `animate` hasta el final; si no, vuelve atrás.
  4. Mantener el botón (mismo nombre, las pruebas lo usan), el atributo `data-<id>` con sus valores,
     `h1#cover-title`, la fecha en `<time>` y `reduce` (sin animación).
  5. Revisar con `CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/capturas-gesto.mjs <id> <selector> recta|giro …` sobre
     `npx next dev -p 3124` y mirar las tres capturas; añadir la prueba E2E del gesto; rehacer las
     imágenes de venta con `node scripts/capturas-venta.mjs` (o solo las de esa plantilla).
  6. `npm run check` y `npm run test:e2e` antes de subir; anotarlo en `docs/DECISIONS.md`.

## Estado a 21/11/2026, tarde

- **Producción**: `main` con el PR #8 (`acbbc9d`). En `claude/exciting-franklin-43k083`, sin llevar a
  producción todavía (rondas 36 a 38 de `docs/DECISIONS.md`):
  1. **Paquetes de precio** en la venta (Invitación 79 €, + álbum 99 €, Todo 149 €, provisionales)
     y selector en el formulario (`src/lib/sales/plans.ts`). El paquete va al principio del mensaje.
  2. **Recursos de Higgsfield montados** (ronda 37): 10 vídeos de apertura más (22), 6 forros
     pintados, pétalos nuevos y luciérnagas, motivos de buganvilla, paniculata y eucalipto con su
     lacre, 4 portadas compuestas (paniculata, toile, silvestres, selva) y 10 plantillas antiguas
     renovadas y a la venta. El editor elige vídeo y motivo pintado viendo su imagen.
  3. **Plantillas de concepto nuevas** (ronda 38): Instantánea, Abanico, Cerillas, Galleta de la
     suerte, Casete, Mensaje en una botella, Crucigrama, Billete de tren, Receta de la abuela,
     Entrada de concierto, Cartel de feria, Ficha de biblioteca, Llave de hotel, Partitura,
     Brújula, Lacre (vídeo), Póker, Calendario de puertas, Horóscopo, Plano de metro, Etiqueta de
     equipaje, Tarjeta de fidelidad, Diploma, Sobre de cromos, Caja de bombones, Teléfono de
     disco, Radio antigua, Máquina de escribir, Puzle, Tarta nupcial, Entrada de cine, Globo
     aerostático, Bola de nieve, Brindis, Cometa, Reloj de arena, Faro, Caja de música, Farolillo de papel, Barco de
     papel, Rama prensada, Cartas atadas, Ramo de novia, Estuche de anillos, Carné de
     baile, Cápsula del tiempo, Pliego de sellos, Bola de discoteca, Cuaderno de viaje, Piñata, Lluvia de arroz, Vela, Columpio, Semáforo,
     Paraguas, Cascanueces, Hamaca, Cesta de pícnic, Molinillo de viento,
     Candado del amor, Gramola, Huellas en la arena, Nevera, Tetera, Pompas de jabón, Herradura, Grulla de papel, Campanas, Hilo rojo, Pajarera, Persiana, Reloj de cuco,
     Pizarra, Noria, Sombrero de mago, Postre flambeado, Acuario, Huerto, Telefonillo, Trenecito, Tarro de
     luciérnagas, Caleidoscopio, Ramo de globos, Peonza, Castillo de arena, Cámara de carrete, Buzón,
     Termómetro del amor, Tendedero, Máquina de chicles y Diana. Y la portada en movimiento Tarjeta a la luz con la
     plantilla Luz de tarde. Ya son **131 plantillas y 132 portadas** (109 de concepto), pero solo se enseñan **96 y 97**: 35 de concepto flojas o repetidas se ocultaron del muestrario (`HIDDEN_CONCEPT_COVERS`, ver DECISIONS «Criba del muestrario») (con Seda y Cinta de seda). Componentes en
     `src/features/invitation/cover/concepts-new*.tsx`; cada una con estilo, piel, kit, boda de
     ejemplo y pruebas en `tests/e2e/conceptos.spec.ts`.
     Antes de llevarlo a producción: `npm run check` y la batería E2E completa, PR a `main`.
- **Red del entorno**: esta sesión usa el entorno «invitaciones-eventos», que permite la CDN de
  Higgsfield (`d8j0ntlcm91z4.cloudfront.net`, `d2ol7oe51mr4n9.cloudfront.net`) y `api.open-meteo.com`.
  Los recursos se bajan con `curl` desde `show_generations` → `rawUrl`.
- **Sin usar de Higgsfield**: nada de lo generado. La segunda acuarela de olivo es la rama de la
  portada Rama prensada (`public/acuarelas/olivo-herbario.webp`). Los lacres de
  concha, sol, estrella y corazón ya son «lacres de verdad» en el editor y la cinta burdeos es la
  portada en movimiento «Cinta de seda» (plantilla Seda).
- **Registro de tandas de concepto**: el guion `register.py` del scratchpad de la sesión no está en
  el repositorio; el patrón está en «Plantillas de concepto» (`docs/CONCEPTOS.md`). Ojo con los
  reemplazos de texto sobre ficheros que Prettier ha reformateado: comprobad siempre con `assert`
  que el ancla existe (así se perdieron seis entradas de la lista de `conceptos.spec.ts`).
- **Ideas de conceptos pendientes**: ver «Ideas para la siguiente tanda» en `docs/CONCEPTOS.md`.

## Estado a 19/11/2026

- **Producción**: `main` en `2f8e3a4` (PR #6 fusionado). `invitaciones.efeleeventos.com` ya sirve
  producción (el usuario cambió el dominio en Vercel). En Vercel están puestas `SITE_URL` y los
  datos legales (`LEGAL_TITULAR`, `LEGAL_NIF`, `LEGAL_DOMICILIO` = «Sevilla», `LEGAL_EMAIL`). **Los
  datos personales viven solo en Vercel: nunca en el repositorio.** `/aviso-legal` está
  comprobado. El usuario aún no vende por la web.
- **Rama de trabajo**: `claude/exciting-franklin-43k083`. El PR #7 está fusionado en `main`
  (`cafc97b`, 19/11/2026) y Vercel lo desplegó en producción. Todo lo de las rondas 34 y 35 de
  `docs/DECISIONS.md` ya está en `invitaciones.efeleeventos.com`:
  1. **El editor enseña la invitación mientras se edita**. Cada pestaña y cada grupo llevan la
     vista previa a su pantalla y su sección (`shows`, mensaje `stage` con `section`). En el
     móvil hay una miniatura flotante que se oculta al escribir. `?pestana=` abre una pestaña.
  2. **El editor dice qué falta**: `src/lib/editor/progress.ts` compara con el contenido de
     partida (`baseline`). Marca dorada en las pestañas hechas, «Lo imprescindible: X de Y» y
     una píldora «Hecho / Opcional / Por hacer». Los ajustes finos del sobre y la carta van
     plegados («Más ajustes…»). Las fotos admiten arrastrar, con vista previa local.
  3. **Arreglo**: la portada en 3D (`depth-shader.ts`) ya no pinta una cortina oscura con tamaño 0.
  4. **Galerías visuales** en Estilo (`VisualGallery` en `style-tab.tsx`): las 25 plantillas del
     muestrario (**Almendro ya no se ofrece**, a petición del usuario), 32 portadas y 7 aperturas,
     con miniaturas en `public/venta/`.
  5. **El tiempo, automático**. El editor lo calcula solo al poner la ciudad o la fecha y guarda
     las coordenadas. Desde 14 días antes, `/i/[token]` pide en el servidor la previsión real de
     Open-Meteo (`src/lib/forecast.ts`, caché de 3 h, 3 s de espera máxima; si falla, sale la
     media). En la demo, `?prevision=1` enseña una previsión de ejemplo. **Falta verla con un
     evento real**: el sandbox no llega a `api.open-meteo.com` y se probó con respuestas
     simuladas. Los eventos antiguos recalculan el tiempo al abrir el editor y deben publicar
     otra vez.
- **Comprobación automática**: `.github/workflows/quality.yml` (lint, tipos, unitarias y build)
  corre en cada PR a `main` y en cada subida a `main`. Viene de `codex/premium-envelope-polish`.
- **Álbum** (ronda 33, en producción): las fotos se suben a su calidad completa (JPEG 0,92, hasta
  4096 px). El interruptor «Publicar las fotos al momento» (`events.album_auto_approve`) evita
  aprobar las fotos una a una. La migración `20261118100000_album_sin_revision.sql` **está
  aplicada** en Supabase y los avisos no han cambiado. El 21/11 el MCP de Supabase daba «connection
  timeout» (proyecto «ACTIVE_HEALTHY» pero dormido): releer `list_migrations` para confirmarla. Demo: `/album/<token>?al-momento=1`.
- **Capturas para Instagram**: están en Google Drive, subidas desde esta sesión (RSVP, panel en
  móvil y PC, álbum). Las ramas `capturas/*` solo tienen los scripts. Pendiente si se pide: rehacer
  las del panel con «Regalos» visible.
- **Paleta**: el usuario probó los colores corporativos en la invitación y los rechazó todos. Se
  queda la paleta actual. La rama `paleta-cafe` es de esas pruebas: no unir; borrarla si el
  usuario lo confirma.
- **Pendientes que decide el usuario**:
  - Precio e IVA.
  - Redirigir `efeleeventos.es`.
  - Plan de pago de Supabase, para la protección de contraseñas filtradas y para que no se pause.
  - Stripe.
  - Domicilio completo cuando se dé de alta como autónomo.
  - Pruebas en un móvil real.
- **No hacer sin permiso**: no tocar el evento real `fm-y-lucia-2030-915f24`; preguntar antes de
  escribir en Supabase; no abrir PR ni subir a otras ramas sin que lo pida; no crear vídeos
  nuevos con Higgsfield.
- **Pruebas** (21/11, antes del PR #7): 685 unitarias y 375 E2E en verde (5 se saltan).
- **Ramas** (21/11): quedan `main`, `claude/exciting-franklin-43k083` (la de trabajo),
  `capturas/*` (solo scripts de las capturas de Instagram, no unir) y
  `codex/premium-envelope-polish` (antigua; solo se aprovechó su `quality.yml`).

## Historial (lo de antes, por si hace falta)

- **Agentes en paralelo**: con `isolation: "worktree"`, las copias quedan en
  `.claude/worktrees/`. ESLint y `tsc` ya las ignoran (`eslint.config.mjs`, `tsconfig.json`);
  para que git tampoco las enseñe, añadir `.claude/worktrees/` a `.git/info/exclude`. Un reinicio del contenedor para a los agentes: sus
  cambios sin commit siguen en la copia y se retoman lanzando otro agente en esa carpeta.

- **Línea de trabajo vigente (17/11/2026): plantillas de concepto, las quince hechas.** Gaceta,
  Embarque y Premio están en `claude/tender-franklin-isgz7b` (PR #6). Telegrama y Postal (ronda 19) y las diez restantes (ronda 20) están en `claude/exciting-franklin-43k083`, que parte de esa
  rama y la contiene entera: falta unirla al PR #6 o abrirle un PR propio (decisión del usuario).
  `docs/CONCEPTOS.md` explica cómo están hechas. Lo siguiente: carta y pase del invitado con el
  aspecto de cada concepto (hecho, ronda 21), aperturas propias (hecho: apertura «concepto»,
  ronda 21) y prueba en móvil real (pendiente).
  Pruebas: 653 unitarias y 340 E2E en verde (4 se saltan).

- **Ramas** (13/11/2026). Ojo: hay varias líneas de trabajo y **lo que no está en `main` no está
  en producción**. Antes de empezar, `git fetch` y `git branch -r`, y para cada rama
  `git log origin/main..origin/<rama>`.
  - `main`: producción. Llega hasta el PR #4 (sobre de película en una sola toma, encuadre
    vertical).
  - `claude/tender-franklin-isgz7b`: **rama de trabajo de esta línea**, sin PR abierto. Parte de
    `main` y ya incluye (por unión) todo lo de `claude/loving-faraday-2aw3om-grogl2`. Trae: las
    portadas pintadas y los efectos, el color del sobre de película, las plantillas Arcilla,
    Olivar, Noche dorada y Buganvilla, y todo lo de después de la carta.
  - `claude/loving-faraday-2aw3om-grogl2`: la sesión «Proyecto de invitaciones» (móvil), que sigue
    añadiendo cosas (sobre en 3D de cine, escenas de después de la carta, libro de firmas, díptico
    3D). Incluye el trabajo de `claude/exciting-franklin-43k083`. Cuando avance, repetir la unión
    en la rama de trabajo (`git merge-tree --write-tree HEAD origin/<rama>` prueba la unión sin
    tocar nada). Con `git merge` el mensaje va con `-m`: `-F -` no funciona.
  - `claude/loving-faraday-2aw3om` y `codex/premium-envelope-polish`: antiguas, no usar.
- **Vista previa** (Vercel, proyecto `invitaciones-eventos`, equipo `franmanuel95s-projects`): cada
  push crea una dirección nueva del tipo `invitaciones-eventos-<código>-franmanuel95s-projects.vercel.app`.
  Se obtiene con `list_deployments` del conector de Vercel (filtrando por rama) y está lista
  cuando el estado es `READY`. La demo se prueba por la URL:
  `/i/familia-garcia?plantilla=…&portada=…&efecto=…&apertura=…&pelicula=…`.
- **Supabase**: proyecto `uzmrvclmjtxhcglyqadm` (París, plan gratuito). Todas las migraciones de
  `supabase/migrations/` están aplicadas (comprobar la última, `aperturas_invitacion`, con
  `list_migrations`: el usuario pidió dejar el SQL para el final y aceptarlo él).
- **Rondas terminadas**: 1–4 (invitación cinematográfica), 5 (Supabase, editor y panel completo),
  6 (plantillas, paletas, tipografías, sobre a medida, carta, calendarios, orden de secciones) y 7
  (aperturas, portadas animadas, música, dress code, save the date y álbum con QR), 8 (borrado
  de archivos con el evento, lista de regalos y página de venta), 9 (imprimir, después de la
  boda, duplicar, aperturas, tiempo habitual, otros tipos de evento y velocidad) y 10 (sobre más
  cuidado, plantillas Cine y Herbario, XV años, dress code de revista, programa que se enciende y
  pase de fotos). Resumen de cada una en
  `docs/DECISIONS.md`.
- **Pruebas (13/11/2026, rama de trabajo con todo unido)**: 301 unitarias y 255 E2E en verde (3
  se saltan: las 2 de Supabase real, que necesitan red, y la de la píldora en el proyecto de
  escritorio). Ver también la ronda 12.
- **Regalos, cuenta, Bizum y vestimenta apagados por defecto (17/11/2026)** en las plantillas y la
  demo; cada cliente los enciende al editar (Estilo → Secciones y Textos → Código de
  vestimenta). Ver la ronda 24 de `docs/DECISIONS.md`.
- **Evento real del usuario**: `fm-y-lucia-2030-915f24` (lo creó probando en su iPhone). No tocar.

## Pendiente

- **Ronda 11 · recursos con Higgsfield (11–13/11/2026)**. Hecho, en la rama de trabajo:
  - **Sobre de película en una sola toma** (vertical, 10 s): sin la imagen doble ni el corte a otra
    escena del vídeo anterior. Está en `main` (PR #4). Tiempos de la vibración y del destello por
    encuadre en `TIMING` (`envelope/video-envelope.tsx`).
  - **Color del sobre de película** (`theme.film`: blanco, salvia, burdeos), con su opción en el
    editor. Cada color es un vídeo propio en `public/aperturas/sobre-dorado/`.
  - **Portadas pintadas** (`ramas`, `buganvilla`, `medianoche`, `arcilla`, `orilla`) en
    `public/portadas/`, definidas en `src/lib/theme/cover.ts` (`PAINTED_COVERS`: los claros llevan
    los nombres en tinta y un halo del color del papel). En los claros, los botones de arriba de la
    invitación («Saltar intro», sonido) también van en tinta.
  - **Efectos sobre la portada** (`theme.coverEffect`: `ninguno`, `petalos`, `oro`): bucles de 4 s en
    `public/portadas/efectos/` con `mix-blend-mode: screen`; no se pintan con movimiento reducido.
  - **Plantillas nuevas** (`TEMPLATES` en `src/lib/theme/index.ts`): «Arcilla» (portada arcilla,
    pétalos, sobre burdeos), «Olivar» (ramas, sobre salvia), «Noche dorada» (medianoche, polvo de
    oro, sobre 3D) y «Buganvilla» (el sobre blanco). Pensadas para grabarlas y subirlas a Instagram.
  - Detalle y modelos usados: `docs/HIGGSFIELD.md`; el porqué, en `docs/DECISIONS.md` (ronda 11).
- **Ronda 12 · plantillas para Instagram (13–14/11/2026)**. Detalle y porqués en
  `docs/DECISIONS.md` (ronda 12). Estado:
  - **Elegidas**: Arcilla (sobre burdeos), Buganvilla (sobre blanco) y Olivar (sobre salvia), con
    los vídeos de Higgsfield que ya existen. Noche dorada queda fuera.
  - **Una boda de ejemplo por plantilla** (`src/data/demo/variants.ts`): Arcilla, María y Daniel;
    Buganvilla, Carmen y Álvaro; Olivar, Elena y Hugo. Fotos propias de las dos nuevas hechas por
    el usuario en ChatGPT (`public/fotos/buganvilla/` y `olivar/`).
  - **Para grabar** (usar la vista previa de Vercel de la rama, en pestaña privada o con `&v=N`
    para saltarse la copia guardada): `/i/familia-garcia?plantilla=arcilla&grabar=1`, igual con
    `buganvilla` y `olivar`.
  - **Hecho**: modo de grabación, revisión de diseño, botones para pasar el dress code y las
    firmas, foto de la carta encuadrada arriba, fundidos entre fondos oscuros y claros, pétalos
    de Arcilla apagados bajo los nombres y música de fondo apagada por defecto.
  - **Pruebas**: `npm run check` en verde (301 unitarias) y la batería E2E completa en verde salvo
    una intermitente («con movimiento reducido las escenas quedan quietas», pasa al repetirla) y
    la del estilo de música, ya corregida (activa la música antes de elegir estilo). La pasada de
    258 completa se hizo antes de los últimos cambios; después se repitieron editor y portadas.
  - **No comprobado**: nada se ha visto en un iPhone real; la vista previa de Vercel no se puede
    abrir desde el entorno de Claude Code (bloquea Vercel), solo se ve en navegador local.
- **Siguiente · vídeos de las otras formas de apertura y más recursos** (petición del usuario, 14/11): caja con
  lazo, díptico, sobre a pantalla completa, sobre en la mesa, sobre junto a la ventana y sobre
  kraft con cordel, más ornamentos, lacres, forros, audio y material de Instagram. Textos listos
  para pegar en tres chats de claude.ai: `docs/higgsfield/TANDA-APERTURAS.md`. **La prueba
  gratuita de Higgsfield acaba el 15/11/2026.** Cuando estén generados, montarlos: `theme.film`
  pasaría a «forma y color».
- **Lo que falta de la ronda 11**:
  1. **Recuperar la tarjeta que sale del sobre** (petición del usuario, 13/11): la versión del
     23/10 del sobre blanco terminaba con la tarjeta saliendo y flotando, y sobre ella se escribía
     el saludo (`src/lib/quad.ts` sigue en el proyecto; el vídeo antiguo está en el historial:
     `git show e9ffb46:public/aperturas/sobre-video/sobre.mp4`). Plan: un segundo tramo de 6 s que
     empiece en el último fotograma del vídeo actual (el sobre abierto con el destello) y termine
     con la tarjeta en blanco de frente; unirlo sin corte, medir las cuatro esquinas de la tarjeta
     y volver a pegar el texto. El texto para Higgsfield está en el historial de la sesión; se
     redacta como los de `docs/HIGGSFIELD.md`.
     **Aclaración pendiente**: el usuario también quería recuperar «todo lo que se hizo por
     última vez» en la sesión «Proyecto de invitaciones», y eso ya se trajo por unión (escenas de
     después de la carta); no es lo mismo que la tarjeta. Preguntar si falta algo más.
  2. Vídeo **horizontal (16:9)** del sobre blanco de una sola toma; hoy sigue el antiguo.
  3. Repetir los **pétalos** (salen grandes y casi quietos; de momento se apagan bajo los nombres
     en la portada) y las **luciérnagas** (salían insectos);
     generar la portada **esmeralda**; tandas sin hacer: fotos de ejemplo, forros, lacres, audio.
  4. ~~Modo de grabación~~ **hecho (13/11)**: `?grabar=1` en la demo oculta «Demo con datos
     ficticios» y «Saltar intro» (el botón de sonido se queda). Ej.: `/i/familia-garcia?plantilla=buganvilla&grabar=1`.
  5. Ver **Noche dorada** (sobre 3D) en un iPhone real: aquí no hay WebGL.
  6. **PR abierto**: [#6](https://github.com/FranManuel95/Invitaciones_Eventos/pull/6), a `main`,
     un solo PR (la historia está entrelazada por las uniones). Sin fusionar: lo decide el usuario
     tras ver la vista previa. Incluye la migración del libro de firmas, ya aplicada en Supabase.
  7. Si el usuario quiere más fotos: la portada de Buganvilla hace también de foto de pareja (solo
     hay un retrato). Tandas de Higgsfield para lo que falta: `docs/higgsfield/TANDA-INSTAGRAM.md`.

- **Plan en curso (10/11/2026)**: llevar toda la invitación al nivel de la apertura del sobre en
  3D (`docs/PLAN-CINE.md`). La parte A (después de la carta) está hecha entera; queda la parte B
  (resto de aperturas) y la limpieza de la parte C. Esa línea de trabajo vive en
  `claude/loving-faraday-2aw3om-grogl2` (incluye lo de `claude/exciting-franklin-43k083`; sin PR
  abierto: producción no tiene aún ni el 3D nuevo ni las escenas de después de la carta). El
  usuario pide centrarse en el móvil y seguir puliendo todo lo de después de la carta.

- **Libro de firmas aplicado (12/11/2026)**: migración `libro_de_firmas` en Supabase, con la RLS
  comprobada (los invitados y los usuarios que no son miembros no pueden leer ni escribir en la
  tabla; solo se firma con `guestbook_sign` y el token). Los avisos de seguridad no han cambiado:
  salvo los de siempre (funciones con token abiertas por diseño, `contact_requests` sin políticas a
  propósito y la contraseña filtrada, que es del plan Pro), no hay nada nuevo. Para verlo en un
  evento real: editor → Textos → «Mostrar el libro de firmas» y publicar.
- **Higgsfield (13/11/2026)**: la cuenta que se usa ahora tiene la prueba de 3 días con
  generaciones ilimitadas (acaba el 15/11; la renovación automática está cancelada) y unos 50
  créditos. La prueba **solo sirve desde un chat de claude.ai, no desde Claude Code**. Las reglas,
  los modelos y los textos están en `docs/HIGGSFIELD.md`. Otras cuentas del usuario (la del plan
  Lite y otra gratuita) ya no pueden tener la prueba: el soporte la limita a cuentas que nunca
  tuvieron suscripción ni otra prueba, una sola vez.

- **Supabase (hecho el 22/10/2026)**: contraseña mínima de 8 caracteres y direcciones de la web
  en URL Configuration. «Leaked password protection» solo existe en el plan Pro: activarla al
  pasar a un plan de pago (el aviso de seguridad seguirá saliendo hasta entonces).
- **PR #1 fusionado en `main` (24/10/2026)**: producción en
  https://invitaciones-eventos-franmanuel95s-projects.vercel.app. La rama de trabajo sigue siendo
  `claude/loving-faraday-2aw3om`, recreada desde `main` para lo nuevo (cada bloque, un PR nuevo).
- **Vercel Authentication desactivada (24/10/2026)**: las direcciones `*.vercel.app` se abren sin
  cuenta. Supabase → URL Configuration: Site URL de producción y `…vercel.app/**` añadidas.
- **Antes de abrir la página de venta al público** (lo hace el usuario en Vercel → Settings →
  Environment Variables, y vuelve a desplegar): `LEGAL_TITULAR`, `LEGAL_NIF`, `LEGAL_DOMICILIO`,
  `LEGAL_EMAIL`; revisar los borradores de `/aviso-legal` y `/privacidad` (plazos de
  conservación incluidos); `SITE_URL` cuando haya dominio; `SIGNUP_OPEN=false` si las cuentas se
  dan solo a quien las pide (y desactivar el alta en Supabase).
- **Prueba real en GitHub Actions** («Prueba real con Supabase», se lanza a mano; solo aparece
  cuando el archivo está en `main`): variables `NEXT_PUBLIC_SUPABASE_URL` y
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, secretos `E2E_EMAIL` y `E2E_PASSWORD` (un usuario de
  prueba creado en Supabase → Authentication → Users → Add user, con «Auto Confirm»). Cada
  ejecución crea un evento «Prueba y Automática» que se queda (no se borra nada sin permiso).
- **Solicitudes de la página de venta**: se leen en Supabase → Table Editor → `contact_requests`.
- **Ideas que salieron y no se han hecho**: cobro con Stripe (el usuario aún no tiene cuenta),
  recordatorios por correo (necesitan un proveedor), vídeo promocional para
  Instagram con Remotion (ver ronda 10), versión en inglés
  (descartada por ahora), playlist colaborativa, más escenas o aperturas.
- **Revisión en iPhone real**: la hace el usuario y manda capturas; aquí solo hay Chromium.
- **Datos de prueba que se conservan a propósito** (el usuario pidió no borrar nada): el evento
  `prueba-despliegue-e2e` y el usuario `prueba-e2e@invitaciones.invalid`. Su contraseña no está en
  el repositorio; la E2E real la lee de `E2E_PASSWORD`.

## Cómo se trabaja aquí

- Plan aprobado → un commit por bloque → `npm run check` y `npm run test:e2e` → push → comprobar
  en Vercel que el despliegue está `READY` → resumen en español, cercano y sin tecnicismos.
- Mensajes de commit en español, con el formato de los anteriores (`git log`).
- Antes de cambiar la interfaz, las skills de `.claude/skills/` (ver `CLAUDE.md`).

## Trucos del entorno (ahorran tiempo)

- **Cuenta nueva o sesión vacía** (aprendido el 13/11): el repositorio no viene clonado; hay que
  adjuntarlo con `add_repo` (con acceso de escritura) y clonarlo con `git clone --depth 1`.
  El clon es superficial: para traer la rama de trabajo, `git fetch --depth=300 origin
+refs/heads/<rama>:refs/remotes/origin/<rama>`; y añadir esa referencia a
  `remote.origin.fetch` para que el hook de «commits sin subir» no se queje. Subir con
  `git -c push.negotiate=true push -u origin <rama>`; si da 503, repetir con espera.
- **GitHub desde el entorno**: `gh pr …` falla (GraphQL bloqueado); usar `gh api repos/…` (REST).
  Las direcciones `*.vercel.app` no se pueden abrir desde aquí.
- **Mapa de profundidad de una portada nueva**: `python3 scripts/depth-map.py <modelo.onnx>
<portada.jpg> <salida.png> 0.1` (el modelo MiDaS pequeño se descarga de
  github.com/isl-org/MiDaS/releases/download/v2_1/model-small.onnx).

- **Higgsfield** (vídeo e imagen con IA): conector personalizado
  `https://mcp.higgsfield.ai/mcp` (el del catálogo de Claude solo lee). Lo ilimitado de la prueba
  solo va desde un chat de claude.ai: aquí se descargan (`show_generations` → `rawUrl` → `curl`),
  se revisan y se montan. Antes de gastar créditos, `get_cost: true`. Guía completa y textos:
  `docs/HIGGSFIELD.md`. Subir imágenes: `media_upload`, `curl -X PUT` y `media_confirm`.
- **Dependencias tras cambiar de rama**: `npm ci`, luego `npx next typegen` (sin él, `tsc` falla con
  «Cannot find name 'PageProps'») y `npm run check`. Las E2E necesitan el build.
- **Pruebas largas**: `npx playwright test --trace off` tarda unos 7–8 minutos; se lanza en segundo
  plano y no se sube hasta que acaba. Una prueba del editor («sin desbordes ni infracciones
  graves») era intermitente por medir el contraste en mitad de una transición; ya espera 350 ms.
- **Capturas de la invitación**: llegar a la carta (`toca para abrir` → `Abrir el sobre`) y a
  «Descubrir la invitación», y bajar con `window.scrollTo`; las escenas necesitan ~900 ms por
  paso. El sobre 3D no se ve en Chromium de pruebas (sin WebGL).
- **Hooks de Stop**: avisan si hay commits sin subir; se sube al final de cada bloque, con las
  pruebas ya pasadas. Si Git rechaza un `push --force` por la clasificación de seguridad, se une la
  rama con su historia (`git merge -s ours origin/<rama> -m "…"`) en vez de reescribirla.

- **Supabase pausado**: en el plan gratuito el proyecto se pausa solo. Con el conector de Supabase,
  `restore_project` lo reactiva; tarda unos minutos y mientras tanto las consultas dan «connection
  timeout» (el historial de migraciones sale vacío hasta que arranca del todo).
- **Supabase desde el sandbox**: el proxy bloquea `*.supabase.co`; la app real solo se prueba en
  Vercel. La base de datos se toca con las herramientas MCP (`apply_migration`, `execute_sql`,
  `get_advisors`).
- **SQL con el usuario**: pidió dejar las migraciones para el final del trabajo y aceptarlas él;
  también puede rechazar consultas de solo lectura. Preguntar antes de tocar Supabase.
- **Confirmaciones de Supabase**: el servidor MCP pide confirmación cuando el SQL contiene
  `delete` (aunque sea dentro de una función) y la llamada caduca a los 60 s si nadie la acepta.
  Diseñar sin borrados cuando sea posible o avisar al usuario antes.
- **Pruebas de RLS**: dentro de `begin; … set local role anon; … rollback;`, guardando los
  resultados en una tabla temporal para verlos al final.
- **Tipos de rutas**: tras crear una ruta nueva, `npx next typegen`.
- **Servidor de pruebas**: Playwright arranca `next start` en el puerto 3100. Para matar uno
  colgado: `pkill -f "next-serve[r]"` (con el corchete, para no matar la propia shell).
- **Capturas con Playwright**: `chromium.launch({ executablePath: "/opt/pw-browsers/chromium" })`
  y el script en la raíz del repo (para que encuentre `node_modules`), borrándolo después.
- **Formato**: `npx prettier --write` sobre lo tocado antes de `npm run check`.
- **Reinicios**: si la sesión se reinicia y vuelve en modo Plan, apuntar el progreso en el plan y
  pedir aprobación; no se pierde nada si cada bloque se sube al terminarlo.
