# La materia · Física y Química · 2.º ESO

Recurso didáctico web sobre la materia, sus propiedades, los tipos de materia y sus cambios, pensado para 2.º ESO con bajo nivel competencial.

- **Proyecto:** CITE-STEAM "IA, FP y robótica inclusiva"
- **Centro:** IES San José de Badajoz
- **Autoría docente:** Cristina Ramos García · Física y Química · 2.º ESO · LOMLOE

## Contenido

| Archivo | Función |
|---------|---------|
| `index.html` | Página principal con las 5 secciones del tema |
| `t1_propiedades.html` | Tarea 1 · Materia y propiedades (12 ítems, opción múltiple) |
| `t2_unidades.html` | Tarea 2 · Cambio de unidades (12 conversiones, campo numérico) |
| `t3_tipos.html` | Tarea 3 · Tipos de materia y elementos (3 fases · 10 pts) |
| `t4_cambios.html` | Tarea 4 · Cambios físicos o químicos (20 ítems, clasificación) |
| `t5_repaso.html` | Tarea 5 · Repaso completo (15 ítems aleatorios · 10 pts) |
| `assets/styles.css` | Estilos compartidos |
| `assets/quiz.js` | Motor común de los interactivos |
| `assets/app.js` | Navegación e interacciones de `index.html` |
| `assets/logo_proyecto.jpg` | Logo CITE-STEAM |
| `assets/logo_classroom.png` | Logo Proyecto Classroom IA |

## Publicación en GitHub Pages

1. Crea un repositorio nuevo en GitHub (puede llamarse `materia-2eso` o similar).
2. Sube **el contenido de esta carpeta** (no la carpeta envolvente). El `index.html` debe quedar en la raíz del repositorio.
3. En el repositorio: **Settings → Pages → Build and deployment**.
4. Selecciona **Source: Deploy from a branch**, rama `main` (o `master`), carpeta `/ (root)`.
5. Guarda y espera 1-2 minutos. La web aparecerá en `https://TUUSUARIO.github.io/NOMBRE-REPO/`.

> No hay paso de build. No hace falta Jekyll, Actions ni nada más: GitHub Pages sirve los archivos estáticos directamente.

## Uso local (sin internet)

Basta con abrir `index.html` con doble clic en cualquier navegador moderno. Funciona offline salvo:

- la fuente de Google Fonts (cae a `system-ui` si no hay red),
- los dos vídeos de YouTube embebidos en las secciones 4 y 5.

Los interactivos T1-T5 funcionan completamente sin conexión.

## Privacidad

- No hay backend, login ni base de datos.
- No se recoge ningún dato del alumnado.
- La evidencia de cada tarea es **una captura de pantalla** que el alumno sube manualmente a Google Classroom.

## Licencia y créditos

Recurso educativo creado por Cristina Ramos García para el Proyecto CITE-STEAM "IA, FP y robótica inclusiva" del IES San José de Badajoz. Curso 2.º ESO · LOMLOE.
