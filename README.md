# 📷 Lector de Asistencia

Registro de asistencia con la **cámara del celular**: escaneas el código QR o de barras de cada persona y la lectura queda guardada al instante en una **hoja de Google Sheets**, con fecha y hora.

No necesita servidor, base de datos ni instalar ninguna app. Es una página web estática y usa Google Sheets como almacenamiento.

## ¿Cómo funciona?

```
 Celular (navegador)                 Google Apps Script              Google Sheets
┌────────────────────┐   POST JSON   ┌──────────────────┐  appendRow  ┌──────────────┐
│ index.html         │ ────────────▶ │ doPost(e)        │ ──────────▶ │ Asistencia   │
│ html5-qrcode lee   │ {codigo,      │ apps-script/     │             │ Código|Fecha │
│ el código          │  fecha}       │ Code.gs          │             │              │
└────────────────────┘               └──────────────────┘             └──────────────┘
```

1. La página abre la cámara con [html5-qrcode](https://github.com/mebjas/html5-qrcode) y lee códigos QR o de barras.
2. Al detectar un código, **pausa el escáner** para no registrar la misma lectura varias veces.
3. Envía `{ codigo, fecha }` a un Web App de Google Apps Script.
4. El script agrega una fila en la hoja `Asistencia`.
5. La página muestra la confirmación y, a los 3 segundos, vuelve a escanear.

## Stack

- HTML + CSS + JavaScript (vanilla), en un solo archivo
- [html5-qrcode](https://github.com/mebjas/html5-qrcode) para leer QR y códigos de barras desde la cámara
- Google Apps Script como backend serverless
- Google Sheets como almacenamiento

## Puesta en marcha

### 1. Backend (Google Sheets + Apps Script)

1. Crea una hoja de cálculo nueva en Google Sheets.
2. Entra a **Extensiones → Apps Script**.
3. Reemplaza el contenido por el de [`apps-script/Code.gs`](apps-script/Code.gs) y guarda.
4. Haz clic en **Implementar → Nueva implementación → Aplicación web**:
   - *Ejecutar como:* **Yo**
   - *Quién tiene acceso:* **Cualquier usuario**
5. Autoriza los permisos y copia la **URL de la aplicación web**.

### 2. Frontend

1. En `index.html`, reemplaza `TU_URL_AQUI` por la URL que copiaste:
   ```js
   const URL_GOOGLE_APP_SCRIPT = "https://script.google.com/macros/s/XXXX/exec";
   ```
2. Publica la página en un sitio con **HTTPS**, porque el navegador solo da acceso a la cámara en conexiones seguras. La forma más simple es **GitHub Pages**: *Settings → Pages → Branch: main*.
3. Abre la URL en el celular, permite el uso de la cámara y empieza a escanear.

> Para probar en tu computadora, `localhost` también cuenta como origen seguro: `npx serve .`

## Limitaciones conocidas y próximos pasos

- **Confirmación optimista:** como la petición usa `mode: 'no-cors'`, el navegador no puede leer la respuesta del script. Por eso la página muestra "éxito" aunque el script haya fallado. Una mejora es enviar los datos como `text/plain` sin `no-cors` y validar `{ ok: true }`.
- **Sin modo offline:** si no hay conexión, la lectura se pierde. Se podrían guardar las lecturas en una cola en `localStorage` y reenviarlas al recuperar la señal.
- **Sin validación de duplicados:** el mismo código puede registrarse varias veces en el día. Se puede validar en `Code.gs` antes de agregar la fila.
- **Hora del dispositivo:** la columna de fecha usa el reloj del celular. El script también guarda la hora del servidor en la columna *Recibido* para tener una referencia confiable.
