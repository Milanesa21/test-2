# 📦 Asistente de Voz para Restaurante

Este proyecto es un asistente de voz que permite a los clientes hacer pedidos de forma conversacional, usando **AssemblyAI** para transcripción de voz a texto y **ElevenLabs** para respuesta en voz.

---

## 🚀 Requisitos previos

- **Node.js** v16 o superior
- **NPM** o **Yarn**
- Una cuenta y API Key de:
  - [AssemblyAI](https://www.assemblyai.com/)
  - [ElevenLabs](https://elevenlabs.io/)

---

## 📂 Estructura de archivos

```
.
├── backend/
│   ├── server.js           # Servidor Express principal
│   ├── pedidoFlow.js       # Lógica del flujo de pedidos
│   ├── pedidoApi.js        # Simulación de API para guardar pedidos
│   ├── menu.json           # Menú disponible en el restaurante
│   └── .env                # Variables de entorno
├── frontend/
│   └── index.html          # Interfaz web del asistente de voz
└── README.md
```

---

## ⚙️ Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://tu-repo.git
   cd tu-repo
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   Crear el archivo `.env` en la carpeta `backend`:
   ```env
   ASSEMBLYAI_API_KEY=TU_API_KEY_ASSEMBLYAI
   ELEVENLABS_API_KEY=TU_API_KEY_ELEVENLABS
   ```

4. **Ejecutar el servidor**
   ```bash
   node backend/server.js
   ```
   El servidor correrá en:
   ```
   http://localhost:3000
   ```

---

## 🖥 Uso

1. Abrir `frontend/index.html` en un navegador.
2. Presionar el botón **Hablar** y dictar el pedido.
3. El asistente:
   - Escucha la voz del usuario.
   - Transcribe con **AssemblyAI**.
   - Procesa el flujo del pedido (paso a paso).
   - Responde en voz usando **ElevenLabs**.
4. El historial de conversación se muestra en pantalla.

---

## 🛠 Personalización

- **Editar el menú** en `menu.json` para agregar o quitar productos.
- Modificar la lógica del flujo en `pedidoFlow.js` para adaptarlo a tu negocio.
- Cambiar estilos en `frontend/index.html` y el `<style>`.

---


