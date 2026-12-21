# Gestor de tareas

**Estudiante:** Goura Hari Munera Hernández  
**Curso:** JavaScript Avanzado y Frameworks Frontend  
**Actividad:** Semana 4 — Despliegue final con documentación técnica

Hola, esta es una aplicación web para organizar tareas personales. Permite registrar, editar, completar, reabrir y eliminar tareas, con prioridad, estado, descripción opcional y fecha límite opcional. Los filtros muestran tareas pendientes, en curso, completadas o vencidas. Incluye búsqueda y un indicador de progreso general.

Los datos se guardan en el navegador mediante LocalStorage. No necesita una cuenta ni un servidor de datos. En la primera apertura incluye seis tareas de ejemplo. El diseño es adaptable, con fondo blanco y detalles azules y morados.

## Probar sin instalación

Descomprime el proyecto en una carpeta y abre `ABRIR_TAREAS.html` desde un navegador moderno. Es una copia compilada autónoma, destinada a revisar la aplicación. No es el archivo que se edita para cambiar el código fuente.

El almacenamiento de los archivos locales depende del navegador. Si no permite guardar datos desde un archivo HTML local, utiliza el servidor de desarrollo. El almacenamiento local, el servidor de desarrollo y el sitio publicado tienen orígenes distintos y no sincronizan sus datos.

## Requisitos e instalación

Node.js 20.19 o superior (recomendado Node.js 22 actualizado), npm y un navegador moderno.

Abra en Visual Studio Code la carpeta donde está `package.json`. En la terminal ejecuta:

```bash
npm ci
npm run dev
```

Abre la dirección que indique Vite, normalmente http://127.0.0.1:5173/. Los cambios guardados en `src/` se reflejan en esta vista. En Windows también puede usar `INICIAR_TAREAS.bat`.

Para compilar la aplicación y probar la versión de producción:

```bash
npm run build
npm run preview
```

Para volver a generar también `ABRIR_TAREAS.html` después de modificar el código, ejecuta `npm run build:preview`.

## Uso

1. Pulsa **Nueva tarea** y escribe el título. Agrega la descripción, prioridad, estado y fecha límite si corresponde.
2. Guarda la tarea. El título es obligatorio y admite hasta 80 caracteres. La descripción admite 300.
3. Marca la casilla de una tarea para completarla; puedes desmarcarla para pasarla nuevamente a pendiente. Edita la tarea para ponerla en curso.
4. Selecciona un estado del menú. Vencidas muestra las tareas no completadas con fecha anterior a hoy.
5. Usa el buscador y los filtros de prioridad. Puedes ordenar por fecha límite, prioridad o creación reciente. Las listas grandes se muestran en páginas de diez tareas.
6. Edita o elimina los registros. La eliminación solicita confirmación.
7. Recarga la página y comprueba que los cambios permanecen. Si el almacenamiento falla, la aplicación muestra un aviso.

## Estructura del código

```text
src/
  main.jsx            Inicio de React
  App.jsx             Estado de interfaz y coordinación de acciones
  styles.css          Estilos y adaptación a pantallas
  components/         Menú, formulario, lista, filtros, diálogo y paginación
  domain/
    tasks.js          Validaciones, búsquedas, conteos y operaciones
    storage.js        Lectura y guardado de datos
    demo.js           Tareas de ejemplo
  hooks/
    useTasks.js       Estado persistente en el navegador
tests/                 Pruebas de reglas, almacenamiento e interfaz
scripts/               Pruebas de navegador, rendimiento y vista autónoma
evidence/              Informes y capturas de las comprobaciones
```

React 19, JavaScript, CSS y Vite 7 forman la aplicación. El formulario valida los datos y las reglas de dominio generan un estado actualizado, sin modificar directamente los registros anteriores. React presenta las nuevas tareas y el hook guarda los cambios en LocalStorage.

La optimización utiliza paginación, useMemo, React.memo y useCallback. Los estados y prioridades se indican con texto además del color. Los formularios tienen etiquetas, validaciones y foco visible. Se comprobó el uso por teclado y la adaptación a pantalla móvil.

## Pruebas

```bash
npm test
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

Si ya tienes Chromium instalado, asigna su ruta a `CHROMIUM_PATH` antes de ejecutar las pruebas de navegador. La cobertura se genera en `coverage/`. Los informes y capturas están en `evidence/`.

Para repetir el análisis de rendimiento, desde el repositorio con su historial Git, dependencias y compilación:

```bash
npm run test:performance -- --baseline-ref 867c27e
```

El script compara la primera versión funcional con la versión compilada actual usando 1 000 tareas sintéticas; requiere Git, tar y Chromium. También admite `--baseline-dir ruta-al-dist-inicial`. Las cifras dependen del equipo. Consulta `evidence/VALIDACION.md`, `performance.json`, `test-results.txt`, `coverage-summary.json` y `e2e.json`.

## Publicación

Generar la versión de producción con `npm run build` y subir manualmente la carpeta `dist/` a Netlify. El proyecto no contiene configuración específica de alojamiento. El código del proyecto está disponible en el repositorio indicado abajo.

- **Repositorio GitHub:** https://github.com/GouraMunera/S4_GestorTareas_MuneraHernandezGoura
- **Aplicación en Netlify:** https://unrivaled-sorbet-3a191f.netlify.app
- **Video de demostración y recorrido por el código:** pendiente de grabación.

Completar los enlaces en el README y en el Word antes de la entrega.

## Limitaciones

El gestor está pensado para uso individual. No sincroniza tareas entre dispositivos; borrar el almacenamiento del navegador puede borrar los datos. En una versión posterior se podrían agregar exportación de respaldo, recordatorios y sincronización.
