# Token Maker · STL Generator

Aplicación web para generar modelos **STL imprimibles a partir de imágenes**. La imagen se interpreta como un mapa de alturas: los tonos claros producen zonas más elevadas y los tonos oscuros generan zonas más bajas o vacías, según la configuración elegida.

El proyecto está orientado a la creación rápida de fichas, monedas, medallas, relieves y piezas personalizadas para impresión 3D.

## Características

- Importación de imágenes PNG, JPG, WebP y SVG.
- Generación de relieves elevados o grabados.
- Piezas de una o dos caras y distintas formas geométricas.
- Ajustes de contraste, brillo, gamma, niveles de altura, suavizado e inversión.
- Control de tamaño, grosor, altura del relieve, bordes y resolución de la malla.
- Previsualización 2D y 3D en tiempo real.
- Exportación directa a STL en milímetros.
- Procesamiento completamente local en el navegador.

> La generación de dados es una función experimental y puede presentar errores de geometría o exportación. Se recomienda revisar el modelo antes de imprimirlo.

## Uso

1. Abre `index.html` en un navegador moderno.
2. Carga una imagen y ajusta su posición y procesamiento.
3. Configura las dimensiones y la calidad del modelo.
4. Revisa la vista previa y selecciona **Exportar STL**.

Las imágenes de alto contraste suelen producir los relieves más definidos.

## Tecnologías

HTML5, CSS3 y JavaScript puro, utilizando Canvas 2D para el procesamiento de imágenes y WebGL para la visualización tridimensional. No requiere backend, instalación de dependencias ni proceso de compilación.
