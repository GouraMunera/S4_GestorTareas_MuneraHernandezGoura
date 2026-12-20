# Validación del gestor de tareas

Goura Hari Munera Hernández — 20 de diciembre de 2026.

## Pruebas automatizadas

Se ejecutaron 42 pruebas unitarias y de integración en tres archivos; 42 aprobadas. La cobertura V8 de los archivos instrumentados fue 97,24 % de sentencias, 92,56 % de ramas, 96,47 % de funciones y 98,15 % de líneas. Se excluyeron el punto de entrada y los datos de ejemplo.

Con Playwright y Chromium 158.0.8127.0 se aprobaron 9 de 9 escenarios: inicio, accesibilidad de la lista, registro y edición, estados y persistencia, confirmación de eliminación, navegación por teclado, paginación, pantalla móvil y ausencia de errores JavaScript no controlados. axe-core no detectó infracciones en las reglas WCAG A/AA evaluadas en cuatro vistas. Esto no constituye una certificación completa de accesibilidad. El HTML autónomo permitió crear una tarea y recuperarla tras recargar sin solicitudes HTTP y con fondo blanco.

## Rendimiento

La versión inicial funcional (867c27e) renderizaba todas las tareas filtradas y recalculaba la lista y los conteos en cada actualización. La hipótesis fue que limitar las filas a diez y memorizar los cálculos y las filas reduciría el trabajo de React y del navegador. Se aplicó paginación (10 tareas), useMemo, React.memo y useCallback junto con ajustes de interfaz y foco.

Se midieron ambas compilaciones con 1 000 tareas sintéticas, en Chromium a 1365 × 900 píxeles. Se realizó un calentamiento y siete mediciones alternadas de cada versión en contextos nuevos. Las medianas fueron:

- Tiempo hasta visualizar las primeras filas: 200,2 ms antes y 72,9 ms después (63,6 % menos).
- Filas visibles: 1 000 antes y 10 después (99 % menos).
- Elementos del DOM: 12 068 antes y 192 después (98,4 % menos).
- Tiempo de respuesta de búsqueda: 122,3 ms antes y 57 ms después (53,4 % menos).

La búsqueda encontró 100 coincidencias en las dos versiones; la final presenta diez por página. Los tiempos aproximan una respuesta visual hasta dos frames después del resultado, no son una medición Lighthouse. El JavaScript comprimido con gzip aumentó de 74,04 kB a 74,34 kB; el beneficio medido se encuentra en la reducción del trabajo de renderizado, no del tamaño del paquete. Los resultados corresponden al entorno de comprobación y pueden variar.

## Reflexión

Se comprobó que una lista completa puede resultar menos eficiente que una lista paginada aun si ambas presentan la misma información. La revisión visual también detectó un conflicto de nombres CSS entre el resumen de progreso y el estado En curso. Se separaron los estilos, se mejoró la devolución de foco y se repitieron las pruebas.

El almacenamiento local simplifica el despliegue, pero no permite sincronizar los datos. En una versión futura se podrían incluir respaldos y recordatorios y evaluar navegadores adicionales.

Las evidencias se encuentran en esta carpeta. La publicación en GitHub y Netlify y el enlace del video siguen pendientes.
