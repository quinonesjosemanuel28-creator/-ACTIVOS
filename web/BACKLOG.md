# Backlog — web institucional

Ordenado por impacto. «Esfuerzo» es relativo (S / M / L).

## P0 — Para publicar la v3

| # | Ítem | Impacto | Esfuerzo |
|---|---|---|---|
| 1 | Crear casilla de correo en plusactivosholding.com y configurar el formulario (ver README) | Hoy se pierden todas las consultas | S |
| 2 | Cerrar los pendientes ⛔ de PENDIENTES.md (datos legales, revisión de Financiera, consentimientos) | Requisito legal y de credibilidad | S |
| 3 | Medir Lighthouse en producción; si desktop < 90, pasar el hero a isotipo estático | Rendimiento | S |

## P1 — Credibilidad y conversión (próximas 4–6 semanas)

| # | Ítem | Impacto | Esfuerzo |
|---|---|---|---|
| 4 | Fotos reales de los encuentros de junio y noviembre en la sección Comunidad | Prueba social, la sección hoy es solo texto | S |
| 5 | 3–5 testimonios autorizados (video corto o texto con foto) | Prueba social | M |
| 6 | Capturas reales del software en lugar del panel ilustrativo | Credibilidad tecnológica | S |
| 7 | Retratos profesionales del equipo directivo | Institucionalidad | S |
| 8 | GA4 + objetivos de conversión por perfil, y Search Console | Medir el embudo | S |
| 9 | Páginas por unidad de negocio (`/academy`, `/legal`, `/tecnologia`, `/financiera`) con su propio SEO | Captación orgánica por intención | M |
| 10 | Conectar el formulario al CRM (webhook desde `contacto.php`) | Seguimiento comercial | M |

## P2 — Escala (trimestre siguiente)

| # | Ítem | Impacto | Esfuerzo |
|---|---|---|---|
| 11 | Páginas por país (Argentina, Colombia, México) con su equipo legal aliado | Expansión | M |
| 12 | Sala de prensa (kit de marca, bios, fotos, notas) | Posicionamiento | M |
| 13 | Blog institucional y reportes de mercado sobre crédito alternativo | Autoridad y SEO | L |
| 14 | Relaciones con inversores (área privada, solo con acceso) | Ronda | L |
| 15 | Versiones en inglés y portugués (el render por datos ya lo permite: un JSON por idioma) | Internacional | M |
| 16 | Reporte de impacto anual (empresas formalizadas, inclusión financiera) | Tesis de impacto | M |

## Deuda técnica

- Unificar el monorepo: la web vive en una rama separada del dashboard (`claude/epic-carson-7520ho`) sobre una base vieja. Conviene moverla a su propio repositorio o a `desarrollo/web/`.
- Automatizar el despliegue a `deploy-web` con una GitHub Action en lugar del paso manual.
- Agregar una prueba automática (Playwright) del formulario y de las cifras sin JS al flujo de CI.
