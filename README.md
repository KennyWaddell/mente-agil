# 🧠 Mente Ágil `v1.0.0`

Plataforma web ligera para entrenar cálculo mental rápido y repasar matemáticas básicas (**suma, resta, multiplicación y división**), con el **Profesor Tharek** guiándote paso a paso en cada error.

🌐 **Pruébalo en vivo:** [https://kennywaddell.github.io/mente-agil/](https://kennywaddell.github.io/mente-agil/)

Funciona 100% en el navegador (sin backend, sin bundlers pesados y con soporte offline como **PWA**).

## Características principales

### 🧠 Entrenar
- **4 operaciones + Mixto al azar**: `+`, `−`, `×`, `÷` (divisiones siempre exactas) y modo **Mixto** aleatorio.
- **4 niveles de dificultad**: Fácil (`1–20`), Normal (`20–100`), Difícil (`100–1000`) y **Legendario (`1000–10000`)**, más opción de incluir **números negativos**.
- **2 modos de respuesta**: **Opción múltiple** (atajos `1–4` y distractores con la misma última cifra) y **Respuesta escrita** (teclado numérico y `Enter`).
- **Configuración guardada**: arranca listo para jugar (`Fácil · Opción múltiple · Mixto · 15 ejercicios`) y recuerda tu última selección en `localStorage`.
- **Repaso con el Profesor Tharek**: al finalizar, explica cada operación fallada paso a paso.

### 🎩 Trucos del Maestro Tharek
- **Lector de números gigantes**: desglose por periodos hasta 12 dígitos enteros y decimales en letras + lectura por voz opcional (Web Speech API).
- **Micro-lecciones y mini-quizzes**: decimales (15 preguntas), ordinales (15), números romanos (10) y clasificación de enteros, decimales y primos (10).
- **12 mitos matemáticos**: desmentidos y paginados de 4 en 4.

### 📊 Tablas Útiles
- **Tablas del 1 al 20 + modo Mixto**: vista de estudio visual y práctica interactiva (escrita o múltiple).
- **Tablas cotidianas**: porcentajes clave, conversiones de tiempo/medidas y cuadrados (`1²` a `20²`), cada una con mini-quiz.

### 🌍 Vida Real
- **20 problemas cotidianos en Bs.** resueltos paso a paso y filtrables por categoría (*Dinero y cuentas*, *Compras y cocina*, *Tiempo y viajes*).

### 🏆 Logros y Tarjeta UHD
- **8 medallas desbloqueables** (`Primer Paso`, `Racha de Fuego`, `Imparable`, `Precisión Quirúrgica`, `Perfección Absoluta`, `Constancia`, `Centenario` y `Leyenda de Tharek`) y opción para reiniciar todo el progreso conservando el tema visual.
- **Tarjeta UHD (`2160×2700` PNG)** generada en `<canvas>` para compartir tus resultados o tu historial acumulado en WhatsApp y redes.

### 📱 PWA, Accesibilidad y Rendimiento
- **Mobile-First y Modo Oscuro**: CSS puro adaptable desde `320px+`, sin dependencias ni CDNs externos.
- **Instalable y Offline**: `manifest.webmanifest` + Service Worker (`sw.js`) con caché estático local.

## Cómo probarlo en local

Abre `index.html` directamente en tu navegador o levanta un servidor estático local (necesario para probar el Service Worker de la PWA):

```bash
python3 -m http.server 8080
```

Luego entra en `http://localhost:8080/`.

## Estructura del proyecto

```text
mente-agil/
├── index.html
├── manifest.webmanifest
├── sw.js
├── .gitignore
├── assets/
│   └── favicon.svg
├── css/
│   └── styles.css
├── js/
│   ├── math-engine.js
│   ├── storage.js
│   ├── trucos.js
│   ├── tablas.js
│   ├── vidareal.js
│   ├── share-card.js
│   └── app.js
├── LICENSE
└── README.md
```

## Licencia y Créditos

Distribuido bajo licencia **GNU General Public License v3.0 (GPLv3)**. Consulta el archivo [LICENSE](./LICENSE) para más detalles.

- **Autor**: Kenny Waddell — [github.com/KennyWaddell](https://github.com/KennyWaddell/)
