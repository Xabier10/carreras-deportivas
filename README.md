# Carreras

Lista personal de carreras deportivas para el iPhone. Se instala como aplicación (PWA), funciona sin conexión y guarda los datos solo en el dispositivo: no hay cuenta, ni servidor, ni analítica.

## Instalar en el iPhone

1. Abre la página en Safari.
2. Pulsa Compartir y elige **Añadir a pantalla de inicio**.
3. Ábrela desde el icono. Queda a pantalla completa y, tras la primera carga, funciona sin red.

## Países y banderas

Cada carrera muestra la bandera del país junto a la ubicación. Las pruebas en Euskal Herria (Hegoalde e Iparralde) llevan la ikurriña. El país se deduce del lugar; si no se reconoce, en el formulario puedes elegirlo en **País** y la app lo recuerda para ese lugar. El buscador también encuentra carreras por país, y **Resumen** incluye el recuento **Por país**.

## Importar y exportar

En **Datos**, pega el texto de Notas (o elige un archivo `.txt`) y pulsa **Analizar**. La vista previa muestra las carreras por año, las líneas ignoradas y una comprobación con el resumen que ya traiga el texto. Luego puedes **fusionar** (no repite una carrera con la misma fecha y el mismo nombre) o **reemplazar todo**.

**Copiar en formato Notas** y **Compartir** devuelven la lista en el mismo formato. **Descargar copia (.json)** guarda también lo que la app haya aprendido y los lugares nuevos. Conviene hacer una copia de vez en cuando: el texto de Notas sigue siendo la fuente de verdad.

**Borrar todos los datos** pide confirmación dos veces y solo afecta a este dispositivo.

## Pruebas

```bash
npm test
```

Usa `node --test` y no instala dependencias. Los ficheros de `tests/fixtures/` son una muestra inventada.

Los iconos se regeneran con `node tools/make-icons.mjs`.
