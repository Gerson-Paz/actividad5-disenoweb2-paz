# OllaMoMa V2 · Actividad 5 de Diseño Web II

**Estudiante:** Gerson Miguel Paz Pantoja  
**Materia:** Diseño Web II — UPDS

Adaptación en español de la interfaz de **EndoTheDev** para conversar con modelos locales desde Vue 3, Nuxt 4, TypeScript, Pinia y Nuxt UI. Se conservan el administrador de modelos y el editor de Modelfile. [Proyecto original](https://github.com/EndoTheDev/OllaMoMa-v2)

## Ejecutar

Se necesita una versión de Node compatible con Nuxt 4 y Vitest (en el taller se utilizó Node 26), npm y Ollama en el equipo que ejecutará el modelo. Desde la carpeta del proyecto:

```bash
npm ci
npm run server
```

El script reutiliza Ollama si ya está activo. Si lo inicia en primer plano, usa otra terminal para continuar. La primera descarga del modelo requiere conexión a Internet.

```bash
ollama pull qwen2.5:0.5b
curl http://localhost:11434/api/tags
npm run dev -- --host 0.0.0.0 --port 5176
```

Abre `http://localhost:5176` o la dirección del equipo en el laboratorio. El navegador usa el host de la página cuando la preferencia guardada es de bucle local y el acceso es remoto. Puedes ajustar host y puerto en Configuración. Para LAN y NAT, el navegador debe alcanzar ambos puertos y el origen de la página debe estar permitido por Ollama. [Configuración de red del taller](./GUIA-TALLER.md)

## Chat y API

El selector consulta `GET /api/tags`. Al usar un modelo, el chat comprueba su procedencia con `POST /api/show`. En `app/composables/useOllama.ts`, el SDK recibe una implementación explícita de `fetch`. Envía el historial y la personalidad directamente a `POST /api/chat` con `stream: true`. Procesa el JSON por líneas y permite cancelar la petición incluso mientras se esperan las cabeceras. El modelo puede aportar razonamiento, duración total, tokens y duración de evaluación. La velocidad se calcula dividiendo los tokens generados por los segundos de evaluación.

La barra lateral permite buscar, renombrar y eliminar chats. Cada conversación conserva modelo y personalidad. Las sugerencias rellenan el campo de escritura. Puedes adjuntar un TXT de hasta 8 KiB, editar y reenviar una pregunta, regenerar la última respuesta, copiarla o escucharla si el navegador tiene una voz local. Editar reemplaza los mensajes posteriores. El menú superior exporta TXT o JSON e importa copias JSON. El dictado local queda como mejora futura.

La paleta violeta se aplica por defecto y los controles de Nuxt UI siguen las preferencias guardadas de apariencia, colores, bordes y ancho. El chat presenta las respuestas y los bloques de código como texto escapado.

## Dificultades resueltas

- Un cambio de conversación durante el streaming podía desviar fragmentos. Cada petición conserva su mensaje y su controlador de cancelación.
- El formato anterior tenía un único chat. La primera carga recupera sus mensajes y modelo en `app:conversations:v1` y conserva `app:chat` como respaldo. Los mensajes antiguos carecen de hora registrada.
- Cada perfil y origen del navegador tiene su historial. Para trasladarlo entre equipos, puertos o navegadores, exporta e importa JSON. La importación valida los datos y asigna nuevos identificadores.

## Verificación y publicación

```bash
npm run test:unit
OLLAMA_TEST_MODEL=qwen2.5:0.5b npm test -- test/integration
npm run build
```

Las pruebas unitarias usan datos controlados. La segunda orden requiere Ollama y el modelo instalado. La compilación genera las rutas de chat, modelos, Modelfile y configuración en `dist/`.

Para publicar, respalda el contenido de la raíz de Nginx del taller y copia allí el **contenido** de `dist/`, incluido `_nuxt/`. Si el volumen del taller monta `~/proyectos/web` en esa raíz, los comandos son:

```bash
cp -r dist/. ~/proyectos/web/
cd ~/proyectos
docker compose up -d
```

Para la variante Docker original del proyecto, se conservan el Dockerfile y su compose. [Guía de instalación original](./docs/getting-started/installation.md)

## Relación con el ODS 8

El taller permite practicar programación, administración de modelos y despliegue web con los equipos del laboratorio. El uso local reduce la dependencia de cuotas por consulta para aprender estas competencias digitales, vinculadas a la formación para el empleo y al trabajo productivo del ODS 8.
