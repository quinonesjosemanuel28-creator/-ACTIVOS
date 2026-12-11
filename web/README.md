# +Activos Holding — Web institucional v2.0

Sitio institucional one-page para inversores, partners y prensa.
Copy aprobado (julio 2026) · Manual de Marca v1.0 · Vite + vanilla JS.

## Stack

- **Vite** (build estático en `/dist`)
- **HTML/CSS/JS vanilla** — sin frameworks de UI
- **GSAP + ScrollTrigger** (motion 2D)
- **Satoshi** variable self-hosted (`public/fonts/`, un solo woff2 cubre 300–900)

## Comandos

```bash
npm install
npm run dev       # desarrollo → http://localhost:5173
npm run build     # producción → /dist
npm run preview   # sirve /dist localmente
```

## Deployment a Hostinger

1. `npm run build` → se genera la carpeta **`/dist`**.
2. hPanel → **Archivos → Administrador de archivos** → `public_html`.
3. **Backup**: descargar/comprimir el contenido actual de `public_html` antes de borrarlo.
4. Vaciar `public_html` y subir **TODO el contenido de `/dist`** (no la carpeta
   `dist`, su contenido) a `public_html`.
5. Verificar que `index.html` quede en la **raíz** de `public_html`.

## Dominio

El sitio vive en **`plusactivosholding.com`**. Si algún día cambia, reemplazar
el dominio en estos 3 lugares y rebuildear:

- `index.html` (canonical + og:/twitter: + JSON-LD — bloque comentado en el `<head>`)
- `public/robots.txt`
- `public/sitemap.xml`

Verificación: `grep -rn "plusactivosholding" index.html public/` debe listar
todas las apariciones, y no debe quedar ninguna del dominio anterior.

## Fotos de los fundadores

- **Hero**: retratos de José Manuel Quiñones (CEO Fundador · +Activos) y
  Alberto Rojas (CEO Cofundador · +Activos Holding), unidos por el isotipo «+».
  Reemplazan la escena 3D de Three.js (diciembre 2026).
- **Equipo directivo**: la foto de los dos juntos, con los nombres alineados a
  cada uno (Alberto a la izquierda, José a la derecha).
- Los archivos viven en `src/assets/fotos/` (JPG + WebP), **no en `public/`**:
  así Vite les agrega un hash al nombre. El `.htaccess` cachea las imágenes un
  año como inmutables, de modo que una foto de `public/` reemplazada con el
  mismo nombre no se vería en los navegadores que ya la tienen.
- Recortes: retratos 4:5 (José 640×800, Alberto 480×600, el tamaño del
  original) · directorio 3:2 en 800 y 1600 px de ancho (`srcset`).

## Contenido

Todo el texto proviene del documento *Copy Web Institucional — +Activos Holding
v1.0 (julio 2026)*. No agregar secciones ni claims que no estén ahí. Los únicos
números publicables: **+3** años validando · **1** año de escala · **+200**
gestores · **4** unidades.

## Checklist de QA

- [ ] Anclas del menú llegan a su sección (`#ecosistema` `#academy` `#financiera` `#legal` `#software` `#quienes-somos` `#contacto`)
- [ ] Copy idéntico al aprobado
- [ ] Fotos de los fundadores en el hero y del directorio, en desktop y mobile
- [ ] Count-ups una sola vez: +3 · 1 · +200 · 4
- [ ] `grep -r "blanchedalmond" dist/` → sin resultados
- [ ] Lighthouse mobile ≥ 85 · desktop ≥ 90
- [ ] Formulario maquetado y deshabilitado, con consentimiento visible
- [ ] Probado en 375 / 768 / 1440
