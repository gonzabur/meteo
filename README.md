# Meteored Viewer

Visor de los mapas de los modelos **GFS** y **ECMWF** de Meteored para **España**, **Canarias** y **Europa**, con la previsión puntual de cualquier municipio. Pensado para móvil (Safari en iPhone) y para usarse como web app en el Dock.

**Web:** https://gonzabur.github.io/meteo/

Las imágenes se cargan en directo desde `services.meteored.com` y pertenecen a Meteored. Este repositorio es un proyecto personal sin relación con Meteored.

## Funciones

- Diez variables: lluvia y nubes, lluvia y nieve acumuladas, temperatura, viento y cinco niveles en altura, con una nota de cómo leer cada una.
- GFS a 16 días y ECMWF a 10, y un modo **Comparar** con los dos mapas superpuestos y un divisor. Canarias solo existe en ECMWF.
- **Radar** (desde la 2.0): lluvia observada en las últimas 2 horas en España y Europa, sobre un mapa que se arrastra y se acerca con el dedo o el ratón. Canarias no tiene cobertura.
- Línea de tiempo con animación. Las barras azules son la lluvia prevista en el lugar elegido.
- Lugar: buscador, ubicación, favoritos o un toque en el mapa (con opción de deshacer). El tiempo de ahora y la próxima lluvia van junto al mapa (en pantallas estrechas, debajo); debajo, los riesgos, la lista por días y un gráfico de GFS y ECMWF con el rango del conjunto.
- Zoom (pellizco, doble toque, botones, Ctrl + rueda), pantalla completa y valores en ciudades.
- Enlace para compartir la vista exacta. Modo claro/oscuro. Abre sin conexión con la última previsión guardada.
- Teclado: ← → cambia de mapa, Mayús + ← → de día, espacio reproduce, F pantalla completa.

## Estructura

Es HTML, CSS y JavaScript sin compilación. La única dependencia es [Leaflet](https://leafletjs.com/) 1.9.4 para el radar, que se carga desde unpkg (con comprobación de integridad) solo al usarlo.

| Archivo | Qué es |
|---|---|
| `index.html` | La aplicación publicada |
| `Meteored_Viewer_V2_0.html` | Copia idéntica de `index.html` |
| `manifest.webmanifest`, `sw.js` | Instalación como app y apertura sin conexión. `sw.js` pide siempre primero a la red |
| `Meteored_Viewer_V8.html` y anteriores | Versiones anteriores, como referencia |
| `apple-touch-icon.png` | Favicon e icono del Dock |
| `SelectorPuntos.html`, `SelectorPuntosEspana.html` | Marcan puntos de control sobre los mapas |
| `europa_maxres.png`, `espana_maxres.png` | Mapas de 1300×970 usados para calibrar |
| `fit_projection.py` | Ajusta la proyección a los puntos de control |
| `Calibrador.html` | Calibrador manual con controles deslizantes. Superado por el método de puntos; sus valores por defecto están desfasados y no incluye LAEA |

## Uso en local

```bash
python3 -m http.server 8000
```

Abrir http://localhost:8000.

## Publicación

GitHub Pages sirve la rama `main`. Basta con `git push`; tarda 1-2 minutos y la caché de Pages dura 10 minutos.

Al cambiar la app, mantener la copia:

```bash
cp index.html Meteored_Viewer_V2_0.html
```

## Cómo funciona

### Imágenes

```
https://services.meteored.com/img/models/gfs/GFS_<horas>_<región>_<variable>.png
https://services.meteored.com/img/models/gfs/GFS<horas>_<región>_<925|700|300>.gif
https://services.meteored.com/img/models/ecmwf/ECMWF_<horas>_<región>_<variable>_es-ES_es.png
```

| | GFS | ECMWF |
|---|---|---|
| Regiones | `ESP0`, `EUR0` | `ES`, `ESCN` (Canarias), `EU` |
| Horas | 006 a 240 cada 6; 252 a 384 cada 12 | 006 a 240 cada 6 |
| Variables | `SFC` `APC` `ASN` `T2M` `V10` `G50` `G85`, y los GIF | las mismas más `G92` `G70` `G30` |

Si un mapa no existe, Meteored responde 404 con un dibujo de 94×76. La app lo detecta por el tamaño y avisa.

### Ciclo y fechas

El nombre del archivo no lleva la fecha del ciclo, así que la app la deduce de la hora **UTC** (`MODELS[…].ready`):

| Modelo | 00Z desde | 12Z desde |
|---|---|---|
| GFS | 06:30 | 18:30 |
| ECMWF | 08:15 | 20:15 |

GFS: medido el 8-10-2026 (publicación hacia las 05:50 y las 17:55, más unos 30 minutos de caché). ECMWF: el 00Z se midió el 23-12-2026 (07:50); **el 12Z es una suposición por simetría, sin medir**. Si la fecha de la app no coincide con la escrita en la imagen, corrígela en «¿La fecha no coincide con la del mapa?», bajo el mapa (solo cambia la fecha que calcula la app: Meteored no guarda los ciclos anteriores); si pasa siempre, ajusta esas horas.

La imagen se pide con `?v=<inicio del ciclo>` para que la caché no muestre un ciclo antiguo. Al volver a la página, y cada 5 minutos, se comprueba si hay ciclo nuevo.

### Radar

No son mapas de Meteored. Las imágenes son de [RainViewer](https://www.rainviewer.com/) (API pública sin clave) y el fondo, de OpenStreetMap.

- 13 imágenes, una cada 10 minutos, de las últimas 2 horas. Es lluvia observada, no previsión.
- Uso personal o educativo, con atribución visible, y 100 peticiones por minuto. Por eso cada hora se pide solo al verla y, al mover el mapa, se descartan las demás. Aun así, reproducir en una pantalla grande puede rozar el límite; las imágenes que fallen se vuelven a pedir pasado un minuto.
- Detalle máximo de las imágenes: zoom 7. Acercando más solo se amplían.
- La [política de OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/) permite este uso ligero, sin descargas masivas ni por adelantado.

### Previsión del lugar

[Open-Meteo](https://open-meteo.com/), sin clave, gratis para uso no comercial y con menos de 10.000 peticiones al día. Modelos `gfs_seamless` y `ecmwf_ifs`. No es la fuente de Meteored: puede ir un ciclo por delante o por detrás del mapa.

La probabilidad y la confianza salen de los 51 escenarios de `ecmwf_ifs025`:

- **%**: parte de los escenarios con 1 mm o más ese día. Es el mismo umbral que usan los iconos y las frases.
- **Confianza**: anchura media del rango del 10 % al 90 % de la temperatura. Alta hasta 3°, media hasta 6°, baja si es mayor. Baja un nivel si la probabilidad de lluvia está entre 30 y 70 % o si solo uno de los dos modelos da lluvia, y otro si sus máximas difieren 4° o más. Es un criterio propio, no oficial.

El tiempo de ahora y la lista son la Media de GFS y ECMWF; la lluvia se da como intervalo entre los dos. Para hoy solo se cuenta la lluvia que queda. El texto bajo el mapa y la línea de tiempo usan el modelo del mapa.

En el móvil no se descargan mapas por adelantado y la animación se detiene cada 5 días, porque cada mapa pesa unos 0,8 MB.

### Búsqueda

Al escribir sugiere con el buscador de Open-Meteo. Al pulsar Intro, si no hay resultados, usa [Nominatim](https://nominatim.openstreetmap.org/) (© colaboradores de OpenStreetMap), que también pone nombre al punto tocado en el mapa. Su [política de uso](https://operations.osmfoundation.org/policies/nominatim/) no permite autocompletar ni un tráfico intensivo.

### Situar un punto en el mapa

Cada región tiene en `REGIONS` una proyección y cuatro coeficientes. La latitud y longitud se proyectan a `(X, Y)` y se convierten a píxeles de la imagen completa (1300×970, incluido el título). Si el punto cae sobre el título o la leyenda (fuera de las filas 55 a 915), se considera fuera del mapa:

```
px = (X - bx) / ax
py = (Y - by) / ay
```

GFS y ECMWF comparten encuadre. Distancia entre la costa real (Natural Earth 1:10m) y la dibujada, medida el 23-12-2026:

| Mapa | Proyección | Error mediano | Ajuste |
|---|---|---|---|
| España | Cónica conforme de Lambert (LCC) | 0,56 px (antes 1,05) | Línea de costa |
| Canarias | Cónica conforme de Lambert (LCC) | 0,75 px | Línea de costa |
| Europa | Azimutal equivalente de Lambert (LAEA) | 1,1 px | 10 puntos de control |

## Recalibrar

Necesario si Meteored cambia el encuadre o la proyección de sus mapas.

1. Descargar el mapa actual:
   ```bash
   curl -o europa_maxres.png https://services.meteored.com/img/models/gfs/GFS_006_EUR0_SFC.png
   ```
   (Para España, `ESP0` y `espana_maxres.png`.)
2. Abrir el selector de puntos correspondiente, marcar cada punto y pulsar **Copiar JSON**.
3. Guardar el JSON en un archivo y ajustar:
   ```bash
   pip3 install numpy scipy
   python3 fit_projection.py puntos.json
   ```
4. Copiar los parámetros del mejor modelo en `REGIONS`, dentro de `index.html`.

El script compara LCC, estereográfica, LAEA y polo rotado. Para cada una optimiza los parámetros geográficos y obtiene `ax, bx, ay, by` por mínimos cuadrados. El polo rotado no está implementado en la app.

Un punto con un error muy superior al resto suele estar mal marcado. Ocurrió con Cabo Sidero: hay uno en Creta y otro en Corfú.

### Puntos de control actuales

<details>
<summary>España</summary>

```json
[
 {"id":"fisterra","lat":42.8809,"lon":-9.29,"px":249,"py":171},
 {"id":"higuer","lat":43.3903,"lon":-1.7936,"px":768,"py":134},
 {"id":"creus","lat":42.3188,"lon":3.3169,"px":1129,"py":218},
 {"id":"formentor","lat":39.9578,"lon":3.2078,"px":1137.78,"py":441.33},
 {"id":"palos","lat":37.63,"lon":-0.6875,"px":862,"py":678},
 {"id":"gata","lat":36.7273,"lon":-2.1928,"px":749.63,"py":767.7},
 {"id":"tarifa","lat":36.0007,"lon":-5.6039,"px":488,"py":835},
 {"id":"sanvicente","lat":37.0206,"lon":-8.9959,"px":233.48,"py":726.52},
 {"id":"ceuta","lat":35.8894,"lon":-5.3213,"px":513,"py":845}
]
```
</details>

<details>
<summary>Europa</summary>

```json
[
 {"id":"canarias","lat":28.3396,"lon":-16.9198,"px":370,"py":857},
 {"id":"sanvicente","lat":37.0206,"lon":-8.9959,"px":514,"py":723},
 {"id":"tarifa","lat":36.0007,"lon":-5.6039,"px":563.56,"py":746.67},
 {"id":"wrath","lat":58.6167,"lon":-4.9833,"px":600.44,"py":319.56},
 {"id":"nordkapp","lat":71.1693,"lon":25.7841,"px":803.56,"py":62.67},
 {"id":"kaliakra","lat":43.3667,"lon":28.4667,"px":1029.78,"py":537.78},
 {"id":"chipre","lat":35.6667,"lon":34.5833,"px":1154.67,"py":636},
 {"id":"creta","lat":35.3167,"lon":26.3,"px":1046.52,"py":691.85},
 {"id":"sicilia","lat":36.6833,"lon":15.1333,"px":880,"py":712.67},
 {"id":"islandia","lat":63.8225,"lon":-22.7141,"px":464,"py":196}
]
```
</details>
