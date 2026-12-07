# Medición de campañas

Para saber de dónde llega la gente a la página de venta, qué hace y qué canal trae solicitudes, y
así decidir dónde publicar y en qué anuncios invertir.

## Cómo funciona

1. **Un enlace distinto en cada sitio.** El generador de `/campanas` crea enlaces con etiquetas
   (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`) para cada canal: la bio de
   Instagram, una historia, cada anuncio, TikTok, Google, WhatsApp, un QR impreso, una
   colaboración… Al entrar por uno de ellos, la visita queda apuntada con ese canal. Las etiquetas
   se quitan de la dirección en cuanto se apuntan (si alguien la comparte, no cuenta como la misma
   campaña).
2. **Sin etiqueta, la web de origen.** Si alguien llega desde Instagram, Google o Pinterest sin
   un enlace etiquetado, cuenta igualmente con ese canal. Si no hay ni etiqueta ni origen, cuenta
   como «Directo».
3. **Qué hace.** Se apuntan los clics que importan: «Pedir», elegir un paquete, abrir una
   invitación de ejemplo, ir a los ejemplos, abrir la invitación del móvil, salir a otra web y
   enviar la solicitud. Un clic se reconoce por adónde lleva el enlace o por su atributo
   `data-track="nombre:detalle"` (`src/lib/marketing/tracking.ts`).
4. **La solicitud lleva su canal.** Al enviar el formulario, la base de datos busca la visita de
   esa persona ese día y guarda en la solicitud por qué canal llegó (`contact_requests.source`,
   `medium`, `campaign`…).
5. **El informe**, en `/campanas`: personas, clics en «Pedir» y solicitudes por canal y campaña,
   la conversión de cada uno, día a día, qué hacen y desde qué aparato. Si apuntas lo gastado en
   cada anuncio, calcula cuánto cuesta cada solicitud (lo apuntado se guarda solo en tu navegador).

Se mide la página de inicio y `/ejemplos`. Las invitaciones, el panel y el editor no.

## Privacidad

- Sin cookies y sin guardar nada en el navegador del visitante: no hace falta aviso de cookies.
- La IP no se guarda. Con la IP, el navegador y una sal secreta que cambia cada día, la base de
  datos calcula un código de visitante que solo vale para ese día (no se puede seguir a nadie de
  un día para otro).
- Quien tenga activado «no seguir» (Global Privacy Control) no se cuenta.
- Las visitas se borran a los 13 meses.
- Explicado en la política de privacidad («Medición de visitas a esta web»).

Consecuencia: una persona que vuelve otro día cuenta como otra visita, y si viene por la mañana
desde Instagram y por la tarde desde Google, su solicitud se atribuye al primer canal etiquetado de
ese día.

## Tus propias visitas

Abre una vez la web en cada aparato tuyo con `?no-medir` al final
(`https://invitaciones.efeleeventos.com/?no-medir`). Ese navegador deja de contar. Con `?medir`
vuelve a contar.

## Cómo nombrar las campañas

- **Canal**: lo elige el generador (no hace falta escribirlo).
- **Campaña**: el motivo o la época, para agrupar. Ejemplos: `navidad-2026`, `rebajas-enero`,
  `feria-novias-madrid`.
- **Pieza**: para comparar anuncios o publicaciones de la misma campaña. Ejemplos:
  `reel-sobre-3d`, `foto-plantilla-dorada`, `video-30s`.
- Siempre en minúsculas y con guiones (el generador lo hace solo). Usa los mismos nombres siempre:
  `navidad-2026` y `Navidad_2026` serían dos campañas distintas.

## Cómo decidir dónde invertir

1. Publica en cada sitio con su enlace y espera al menos dos semanas (o unas 100 personas por
   canal) antes de sacar conclusiones.
2. En «Por canal», compara la **conversión** (solicitudes entre personas) y no solo las personas:
   un canal con pocas visitas que convierte mucho vale más que uno con muchas que no pide nada.
3. Apunta el **gasto** de cada anuncio para ver el **coste por solicitud**. Ese es el número para
   comparar canales y anuncios entre sí.
4. Si un canal trae muchas personas que pulsan «Pedir» pero pocas solicitudes, el problema está en
   el formulario o en el precio, no en el anuncio.
5. Prueba una sola cosa a la vez: misma campaña con dos piezas distintas (`utm_content`) para saber
   qué vídeo o imagen funciona mejor.

## Lo que falta para que funcione en producción

1. **Aplicar la migración** `supabase/migrations/20261207100000_medicion_campanas.sql` en Supabase
   (se hace con permiso del usuario). Hasta entonces, la web funciona igual pero no se apunta nada;
   el formulario sigue guardando las solicitudes, sin canal.
2. **Darte acceso al informe**: añadir tu cuenta a `site_admins`
   (`insert into public.site_admins (user_id) select id from auth.users where email = '…'`).
3. Entrar en `https://invitaciones.efeleeventos.com/campanas` con esa cuenta.

## Piezas

| Pieza                                                                                                              | Dónde                                                       |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| Tablas y funciones (`site_visits`, `site_events`, `track_visit`, `track_event`, `marketing_report`, `site_admins`) | `supabase/migrations/20261207100000_medicion_campanas.sql`  |
| Canales, lectura del origen, clics, enlaces                                                                        | `src/lib/marketing/tracking.ts`                             |
| Cálculos del informe y datos de ejemplo                                                                            | `src/lib/marketing/report.ts`                               |
| Recepción de visitas y clics                                                                                       | `src/app/api/medir/route.ts`                                |
| Lo que corre en el navegador                                                                                       | `src/features/sales/tracker.tsx`                            |
| Informe y generador de enlaces                                                                                     | `src/app/campanas/`                                         |
| Pruebas                                                                                                            | `tests/unit/tracking.test.ts`, `tests/e2e/campanas.spec.ts` |
