const express = require('express');
const multer = require('multer');
const fs = require('fs');
const cors = require('cors');
const axios = require('axios');
const { procesarEntrada } = require('./pedidoFlow');
const { enviarPedido } = require('./pedidoApi');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.static('frontend'));
const upload = multer({ dest: 'uploads/' });

const VOICE_ID = 'ErXwobaYiN019PkySvjV';

// 🔁 Función para transcribir con AssemblyAI
async function transcribirConAssemblyAI(filePath) {
  const apiKey = process.env.ASSEMBLYAI_API_KEY;

  // 1. Leer y subir el archivo
  const audio = fs.readFileSync(filePath);
  const uploadRes = await axios.post(
    'https://api.assemblyai.com/v2/upload',
    audio,
    {
      headers: {
        authorization: apiKey,
        'content-type': 'application/octet-stream'
      }
    }
  );

  const audio_url = uploadRes.data.upload_url;

  // 2. Crear la solicitud de transcripción
  const transcriptRes = await axios.post(
    'https://api.assemblyai.com/v2/transcript',
    {
      audio_url,
      language_code: 'es'
    },
    {
      headers: {
        authorization: apiKey,
        'content-type': 'application/json'
      }
    }
  );

  const transcriptId = transcriptRes.data.id;

  // 3. Esperar hasta que se complete
  let status = 'processing';
  let texto = '';

  while (status === 'processing') {
    await new Promise(r => setTimeout(r, 2000));
    const pollingRes = await axios.get(
      `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
      {
        headers: { authorization: apiKey }
      }
    );

    status = pollingRes.data.status;
    if (status === 'completed') {
      texto = pollingRes.data.text;
    } else if (status === 'error') {
      throw new Error('Error en transcripción AssemblyAI');
    }
  }

  return texto;
}

// 🧠 Ruta principal
app.post('/process', upload.single('audio'), async (req, res) => {
  const filePath = req.file.path;

  try {
    // 1. Transcripción
    const texto = await transcribirConAssemblyAI(filePath);
    console.log("🗣️ Usuario:", texto);

    // 2. Lógica del asistente
    const salida = procesarEntrada("usuario1", texto);
    let respuesta = "";
    let datosConfirmados = null;

    if (typeof salida === "string") {
      respuesta = salida;
    } else if (salida.confirmado) {
      respuesta = "Pedido confirmado. ¡Gracias!";
      datosConfirmados = salida.datos;
    } else {
      respuesta = salida;
    }

    // 3. Enviar pedido si está confirmado
    if (datosConfirmados) {
      await enviarPedido(datosConfirmados);
    }

    // 4. Convertir texto a voz con ElevenLabs
    const elevenRes = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      { text: respuesta, model_id: "eleven_monolingual_v1" },
      {
        headers: {
          'xi-api-key': process.env.ELEVENLABS_API_KEY,
          'Content-Type': 'application/json'
        },
        responseType: 'arraybuffer'
      }
    );

  const audioBase64 = Buffer.from(elevenRes.data).toString('base64');
res.json({
  audio: audioBase64,
  textoUsuario: texto,
  textoRespuesta: respuesta
});

    } catch (error) {
      console.error("❌ Error:", error.response?.data || error.message);
      res.status(500).send("Error al procesar el audio");
    } finally {
      fs.unlink(filePath, () => {});
    }
});

app.listen(3000, () => console.log("🧠 Servidor corriendo en http://localhost:3000"));
