# Token Maker · STL Generator

Aplicación local para crear fichas, monedas y dados en STL desde imágenes, texto e iconos. Todo el procesamiento ocurre en el navegador y las medidas se expresan en milímetros.

## Uso

1. Abre `index.html` en un navegador moderno. Conserva la carpeta `sdk` junto al archivo.
2. Elige una ficha o un dado D4, D6, D8, D10, D12 o D20.
3. Usa **Importar imágenes** para cargar un conjunto, o **Imagen de esta cara** para reemplazar solamente la cara activa. También puedes usar texto e iconos.
4. Ajusta escala, posición, procesamiento y relieve. Usa **Pieza y bordes** para tamaño, chaflán y calidad.
5. Revisa la vista 2D y el modelo 3D. Exporta cuando el estado indique que el sólido está cerrado y orientado.

Las caras se recorren de seis en seis. Puedes seleccionar hasta seis para aplicar sus ajustes conjuntamente. **Copiar ajustes al resto** mantiene el contenido distinto de cada cara; **Reiniciar procesamiento** conserva el contenido y su posición.

## Incluye

- Relieve elevado o grabado desde PNG, JPG, WebP y SVG.
- Bases para fichas y dados con bordes rectos o curvos.
- Vista 2D, visor WebGL y STL binario.
- Guardar y abrir proyectos, deshacer y rehacer.
- Ejecución local sin servidor ni CDN.

## Nota

El modelo se valida antes de exportar, pero conviene revisarlo en un laminador antes de imprimir. El tamaño mínimo imprimible depende de la impresora, el material y el perfil de impresión.

## Terceros

La construcción sólida usa Manifold 3.5.1, distribuido localmente bajo licencia Apache-2.0. Consulta [sdk/vendor/LICENSE](sdk/vendor/LICENSE).
