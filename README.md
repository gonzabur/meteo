# Meteored Viewer

Visor de los mapas de superficie del modelo GFS (presión, viento, nubes, precipitación y espesor 500-1000 hPa) para **España** y **Europa**, con localizador de municipios sobre el mapa. Pensado para móvil (Safari en iPhone) y para usarse como web app en el Dock.

**Web:** https://gonzabur.github.io/meteo/

Las imágenes se cargan en directo desde `services.meteored.com` y pertenecen a Meteored. Este repositorio es un proyecto personal sin relación con Meteored.

## Funciones

- Mapas de España (Península, Baleares y norte de África; sin Canarias) y Europa.
- Previsión por día (14 días) y desplazamientos de ±6, ±12 y ±24 horas.
- Ciclo del modelo automático o forzado a 00Z / 12Z.
- Búsqueda de municipios con marcador sobre el mapa. Cambia al mapa de Europa si el lugar no está en el de España.
- Ampliación del mapa a pantalla completa.
- Modo claro/oscuro: sigue el del sistema hasta que se pulsa el botón; después recuerda la elección.

## Estructura

Es HTML, CSS y JavaScript sin dependencias ni compilación.

| Archivo | Qué es |
|---|---|
| `index.html` | La aplicación publicada |
| `Meteored_Viewer_V7_1.html` | Copia idéntica de `index.html` |
| `Meteored_Viewer_V7.html`, `Meteored_Viewer_V6_2.html` | Versiones anteriores, como referencia |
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
cp index.html Meteored_Viewer_V7_1.html
```

## Cómo funciona

### Imágenes

```
https://services.meteored.com/img/models/gfs/GFS_<horas>_<región>_SFC.png
```

`<horas>` es el alcance desde el inicio del ciclo, con tres cifras (006, 012, …). `<región>` es `ESP0` o `EUR0`.

### Ciclo y fechas

Al forzar 00Z o 12Z se pide el último publicado de ese ciclo. En automático, el ciclo se elige con la hora **UTC** (constantes `RUN00_READY_UTC` y `RUN12_READY_UTC`):

| Hora UTC | Ciclo |
|---|---|
| antes de 06:30 | 12Z del día anterior |
| 06:30 – 18:30 | 00Z |
| desde 18:30 | 12Z |

Los umbrales salen de la medición del 8-10-2026: Meteored publicó hacia las 05:50 y las 17:55 UTC, y su caché siguió sirviendo el ciclo anterior unos 30 minutos. Si Meteored cambia su horario, la fecha pedida y la de la imagen dejarán de coincidir: hay que ajustar esas constantes.

La imagen se pide con `?v=<inicio del ciclo>` para que la caché no muestre un ciclo antiguo, y, al volver a la página, se actualiza si hay un ciclo o un día nuevo, conservando región y búsqueda.

### Búsqueda

Usa [Nominatim](https://nominatim.openstreetmap.org/) (© colaboradores de OpenStreetMap), limitado al rectángulo de España y Europa. No se guardan coordenadas de municipios. Su [política de uso](https://operations.osmfoundation.org/policies/nominatim/) no permite un tráfico intensivo.

### Situar un punto en el mapa

Cada mapa tiene en `CALIB` una proyección y cuatro coeficientes. La latitud y longitud se proyectan a `(X, Y)` y se convierten a píxeles de la imagen completa (1300×970, incluido el título). Si el punto cae sobre el título o la leyenda (fuera de las filas 55 a 915), se considera fuera del mapa:

```
px = (X - bx) / ax
py = (Y - by) / ay
```

| Mapa | Proyección | Error medio (RMSE) | Puntos |
|---|---|---|---|
| España | Cónica conforme de Lambert (LCC) | 1,15 px | 9 |
| Europa | Azimutal equivalente de Lambert (LAEA) | 2,82 px | 10 |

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
4. Copiar los parámetros del mejor modelo en `CALIB`, dentro de `index.html`.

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
