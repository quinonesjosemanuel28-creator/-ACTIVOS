# Pendientes de validación — web institucional v3

Todo dato marcado con `"validar": true` en `src/data/empresa.json` aparece en la
consola al hacer `npm run build`. Esta es la versión comentada, ordenada por
urgencia. **Nada de esta lista bloquea la revisión; varios puntos sí bloquean la
publicación** (marcados con ⛔).

## ⛔ Bloquean la publicación

| # | Qué | Por qué | Dónde se carga |
|---|---|---|---|
| 1 | **Configurar el formulario en el servidor** | El mail público ya está: `holdingmasactivos@estherxfusión.com` (dominio con tilde, verificado con MX de Google Workspace el 12/12). Falta subir `contacto-config.php` al servidor (ver README) para que el formulario reenvíe las consultas a esa casilla; mientras tanto las guarda en el registro privado. Ojo: sin tilde (`estherxfusion.com`) el dominio no existe. | Servidor: `activos-privado/contacto-config.php` |
| 2 | **Domicilio legal** | Las páginas de privacidad y aviso legal lo necesitan (Ley 25.326). Razón social (Esther X Fusión S.A.) y CUIT (30-71857809-0) cargados el 12/12 por confirmación del fundador; falta el domicilio. Aparte: Data Fiscal (QR de ARCA), a generar por el fundador y confirmar con el contador. | `empresa.json → legal.domicilio` |
| 3 | **Revisión legal del fondeo a terceros** | La Financiera se presenta como «la financiera de las financieras». Confirmar con el equipo legal cómo comunicarlo según el marco de cada país antes de publicarlo. | `empresa.json → unidades[financiera]` |
| 4 | **Consentimiento del equipo directivo** | Se publican nombre, cargo, foto y bio de José, Alberto, Nahuel y Jonathan. Confirmar que todos lo aprobaron. Mailena Argüello está cargada pero oculta (`"publicar": false`) por decisión del 12/12. Si no hay consentimiento, poner `"publicar": false`. | `empresa.json → equipo` |

## Confirmar antes de publicar

| # | Qué | Dato publicado | Nota |
|---|---|---|---|
| 5 | Resultados principales (dic 2026) | **+350** prestamistas profesionalizados · **+50** empresas financieras constituidas · **+15** empresas fondeadas · **SaaS** en expansión internacional | Fuente: el fundador, 12/12/2026 (reemplaza el +300 de oct 2026). Respaldar cada número con su registro (Academy, Legal & Contable, Financiera). El de fondeo requiere revisión legal. El del SaaS conviene cuantificarlo (financieras que lo usan y países). |
| 6 | Clientes de la operación financiera propia | **+1.000** | Del relato del fundador. Confirmar que es publicable y si es acumulado. |
| 7 | Año de constitución de la sociedad | **2023** | Del relato de la historia con Alberto Rojas. Confirmar año de la S.A. y de la financiera. |
| 8 | Lanzamiento nacional e internacional de Academy | **2025** | Inferido del copy de julio 2026 («hace un año dimos el salto»). |
| 9 | Misión, visión y valores | Redactados a partir del propósito del brief | No hay versión oficial firmada. Confirmar o reemplazar por la del Manual de Marca. |
| 10 | Nombre público de la unidad de tecnología | **A+ Tecnología** | Conviven «A+ Tecnología», «+Activos Tecnología», «ControlaPlus / Controla Plus». Elegir uno. |
| 11 | Plus Cobranzas | Presentada como **línea de servicio de Tecnología** | Confirmar si va así o como unidad propia. |
| 12 | Estado real de cada función del software | Disponible / En desarrollo / Hoja de ruta | Revisar con Dirección de Tecnología. |

## Información que falta (el sitio no la muestra hasta tenerla)

- **Fotos de eventos** (14/06/2026 La Plata, 28/11/2026 Buenos Aires) → `src/assets/eventos/` + `comunidad.fotos`.
- **Testimonios autorizados** → `comunidad.testimonios` con `autorizado: true`. Formato en el JSON.
- **Mailena Argüello**: oculta por ahora. Para volver a mostrarla, `"publicar": true` y su retrato en `src/assets/fotos/`.
- **Capturas reales del software** → hoy el panel es una vista ilustrativa rotulada como tal.
- **WhatsApp y redes oficiales** → `contacto.whatsapp`, `contacto.redes`.
- **ID de GA4** → `analitica.ga4`. Al activarlo, actualizar la sección 6 de `privacidad.html`.
- **Mercados futuros**: el mapa solo muestra países con avances reales. No hay mercados futuros nombrados en ninguna fuente.
- **Soluciones de marketing y adquisición de clientes**: el brief las menciona como posible unidad; no hay fuente que la confirme, así que no se publica.

## Discrepancias detectadas entre fuentes

| Tema | Fuente A | Fuente B | Decisión en la web |
|---|---|---|---|
| Comunidad | +200 gestores (web, jul 2026) | +300 prestamistas (fundador, oct 2026) | Se usa la más reciente (+300), marcada para validar |
| Trayectoria | «+3 años validando el método» (web) | 8 años construyendo +Activos (fundador, ago 2026) | «+8 años en el negocio financiero»; los 3 años de validación quedan en la historia |
| Financiera | «En proceso de reestructuración» (web, jul 2026) | «La financiera de las financieras» (nov 2026) | Operativa · en evolución, con la nueva propuesta |
| Visión | 5 años / 10 años (web) y hoja de ruta de 3 etapas a 15 años (documentos de dirección) | 4 etapas hacia 2030 (brief de rediseño) | 4 etapas del brief, sin fechas por etapa; el Manual de Marca (pág. 8) también diverge y conviene alinearlo en su v1.1 |
| Unidad de software | «Software» (web) | «A+ Tecnología» / «Tecnología» | «Tecnología» (nombre corto) y «A+ Tecnología» (nombre completo) |
| Dominio del mail | `masactivosholding.com` | Sitio en `plusactivosholding.com` | No se publica ningún mail hasta resolver el punto 1 |

## Registro de fuentes utilizadas

- **Sitio publicado** plusactivosholding.com y su código (rama `claude/epic-carson-7520ho`, copy aprobado jul 2026).
- **Memoria de trabajo con el fundador** (perfil, unidades, equipo, expansión Colombia y México, Business Bootcamp, encuentros de jun y nov 2026, software y plataforma de análisis crediticio), dic 2026.
- **Documentos de dirección** de jul 2026 (hoja de ruta en tres etapas, tesis de infraestructura de crédito).
- **Hostinger** (consultas de solo lectura): sitios, DNS y servicios de correo de la cuenta.
- **Banco Mundial, Global Findex 2025**: comunicado del 16/07/2025 (~70% de adultos de ALC con cuenta) y lista de figuras del informe (fig. 3.2.1, préstamos formales vs. informales).

No se usaron ni se publican datos de facturación, precios, condiciones de inversión,
valuaciones ni estructura accionaria.
