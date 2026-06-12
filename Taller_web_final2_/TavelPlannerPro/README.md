# Registro de viaje

Una aplicación web para planificar viajes, buscar países, ver clima y mostrar atracciones turísticas.

## 📌 Descripción del proyecto

Esta app permite buscar países y ver en una sola pantalla:

- Datos del país: bandera, capital, región, moneda, idioma y población.
- Clima actual: temperatura, humedad, viento y estado del tiempo.
- Conversión de moneda al tipo de cambio local.
- Atracciones turísticas con imagen, categoría y descripción.
- Guardar destinos favoritos y atracciones favoritas.
- Historial de búsquedas.
- Dashboard con resumen del usuario.
- Tema oscuro/claro persistente.

## ✅ Qué incluye esta entrega

- Búsqueda de país con UI funcional.
- Límite de 5 atracciones por resultado.
- Filtro para mostrar solo atracciones con imagen válida.
- Guardado de favoritos y historial en `localStorage`.
- Manejo de errores cuando una API falla.

## 🗂️ Archivos principales

- `Index.html` – estructura de la página y formulario de registro/login.
- `css/styles.css` – estilos, layout, tema oscuro y fondo.
- `js/app.js` – lógica de la aplicación, interfaz, autenticación y control de datos.
- `js/tourism.js` – búsqueda de atracciones, filtro de imágenes y fallback local.
- `js/countries.js` – datos de países y configuración de búsqueda.
- `js/storage.js` – manejo de `localStorage`, favoritos y historial.
- `js/currency.js` – lógica de conversión de moneda.

## 🌐 APIs y su estado

| API                      | Objetivo                          | Estado                        | Comentario                                                                 |
|--------------------------|-----------------------------------|-------------------------------|------------------------------------------------------------------------------|
| **REST Countries API**   | Datos generales del país          | 🟡 Simulada                   | Se usó un dataset local porque la API es bloqueada por CORS en desarrollo. |
| **Open-Meteo API**       | Clima actual                      | 🟢 Funciona correctamente     | API pública sin bloqueo CORS.                                               |
| **Frankfurter API**      | Conversión de moneda              | 🟡 Simulada                   | Se usan tipos de cambio manuales porque la API no permite petición directa desde localhost. |
| **Wikipedia / Wikimedia**| Atracciones turísticas            | 🟢 Funciona (con filtros)     | Se usa para buscar POIs; se filtran resultados sin imagen y se limita a 5. |

## 🔧 Por qué se usan simulaciones

### Error en la API real

Al desarrollar desde el navegador en `localhost`, algunas APIs no permiten peticiones directas por seguridad (CORS). Eso causa que la app reciba errores de acceso y no obtenga datos reales.

### Qué se hizo en el proyecto

- **Se dejó el código de consumo real** implementado y comentado.
- **Se creó una simulación local** que devuelve los mismos tipos de datos esperados.
- La app funciona con la misma estructura de datos que tendría la API real.

### Ejemplos de simulación

- `countries.js` contiene datos locales de países cuando la API de países no responde.
- `currency.js` usa tasas de conversión predefinidas cuando Frankfurter no está disponible.
- `tourism.js` obtiene atracciones locales si la búsqueda de Wikimedia no devuelve imágenes o falla.

## ⚠️ Manejo de errores en la app

- Si la API de clima falla, se muestra un mensaje de “Clima no disponible”.
- Si la conversión de moneda falla, se muestra un error en la sección de conversión.
- Si las atracciones no devuelven imagen, se filtran para no mostrar resultados incompletos.
- Si no hay atracciones válidas, la app muestra un mensaje indicando que no hay resultados.

## 📝 Cómo usar

1. Abrir `Index.html` en el navegador.
2. Escribir el nombre de un país en el buscador.
3. Ver los datos del país, clima y atracciones.
4. Guardar favoritos si se ha iniciado sesión.

## 💡 Nota para la presentación

Este proyecto demuestra:

- conocimientos de JavaScript y DOM.
- uso de `fetch` y `async/await`.
- manejo de datos reales y simulados.
- capacidad para usar `localStorage`.
- buena práctica al adaptar la app cuando una API no responde.

