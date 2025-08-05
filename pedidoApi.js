const { once } = require('events');
const fs = require('fs');
const menu = JSON.parse(fs.readFileSync('./menu.json', 'utf-8'));

const estado = {};

const palabrasANumeros = {
  uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5,
  seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
  trece: 13, catorce: 14, quince: 15, dieciséis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20
};

function iniciarSesion(id) {
  estado[id] = {
    paso: 0,
    datos: {
      tipo_entrega: null,
      direccion: null,
      productos: [],
      productoActual: null,
      pago: null
    }
  };
}

function buscarProducto(textoUsuario) {
  const input = textoUsuario.toLowerCase();
  return menu.find(item =>
    item.categorias.some(c => input.includes(c))
  );
}

function contienePreguntaDeMenu(texto) {
  return texto.includes("qué") && (
    texto.includes("hay") || texto.includes("tienen") ||
    texto.includes("menu") || texto.includes("ofrecen")
  );
}

function procesarEntrada(id, texto) {
  if (!estado[id]) iniciarSesion(id);
  const sesion = estado[id];
  const t = texto.toLowerCase();

  switch (sesion.paso) {
    case 0:
      if (t.includes("domicilio")) {
        sesion.datos.tipo_entrega = "domicilio";
        sesion.paso = 1;
        return "Entendido. ¿Cuál es la dirección de entrega?";
      } else {
        sesion.datos.tipo_entrega = "retiro";
        sesion.paso = 2;
        return "Perfecto. ¿Qué producto desea pedir?";
      }

    case 1:
      sesion.datos.direccion = texto;
      sesion.paso = 2;
      return "Gracias. ¿Qué producto desea pedir?";

    case 2:
      if (contienePreguntaDeMenu(t)) {
        const opciones = menu.map(item => `- ${item.nombre}`).join('\n');
        return `Este es nuestro menú:\n${opciones}\n¿Qué producto deseas pedir?`;
      }

      const productoEncontrado = buscarProducto(texto);
      if (!productoEncontrado) {
        return "Lo siento, no tenemos ese producto en el menú. ¿Podés pedir otra cosa?";
      }

      sesion.datos.productoActual = { nombre: productoEncontrado.nombre, cantidad: null };
      sesion.paso = 3;
      return `¿Cuántas unidades de "${productoEncontrado.nombre}" deseas?`;

    case 3:
      // Buscar número explícito (5)
      let match = t.match(/\d+/);
      let cantidad = match ? parseInt(match[0]) : null;

      // Si no hay número, intentamos buscar palabras tipo "cinco"
      if (!cantidad) {
        const palabras = t.split(/\s+/);
        for (const palabra of palabras) {
          if (palabrasANumeros[palabra]) {
            cantidad = palabrasANumeros[palabra];
            break;
          }
        }
      }

      if (!cantidad || cantidad <= 0) {
        return "No entendí la cantidad. Por favor, decime cuántas unidades.";
      }

      sesion.datos.productoActual.cantidad = cantidad;
      sesion.datos.productos.push(sesion.datos.productoActual);
      sesion.datos.productoActual = null;
      sesion.paso = 4;
      return "¿Querés agregar otro producto? Decime el nombre o decime 'no' para continuar.";

    case 4:
      if (t.includes("no")) {
        sesion.paso = 5;
        return "¿Cómo deseas pagar? ¿Efectivo o tarjeta?";
      }

      if (contienePreguntaDeMenu(t)) {
        const opciones = menu.map(item => `- ${item.nombre}`).join('\n');
        return `Tenemos lo siguiente:\n${opciones}\n¿Cuál te gustaría pedir?`;
      }

      const prod = buscarProducto(texto);
      if (!prod) {
        return "Ese producto no está en el menú. ¿Podés decir otro?";
      }

      sesion.datos.productoActual = { nombre: prod.nombre, cantidad: null };
      sesion.paso = 3;
      return `¿Cuántas unidades de "${prod.nombre}" deseas?`;

    case 5:
      if (t.includes("tarjeta")) {
        sesion.datos.pago = "tarjeta";
      } else if (t.includes("efectivo")) {
        sesion.datos.pago = "efectivo";
      } else {
        return "No entendí el método de pago. ¿Efectivo o tarjeta?";
      }

      sesion.paso = 6;
      const resumen = sesion.datos.productos.map(p => `- ${p.cantidad} x ${p.nombre}`).join('\n');
      return `Perfecto. Este es tu pedido:\n${resumen}\nMétodo de pago: ${sesion.datos.pago}.\n¿Confirmás el pedido?`;

    case 6:
      if (t.includes("sí") || t.includes("confirmo")) {
        const datos = sesion.datos;
        delete estado[id];
        return { confirmado: true, datos };
      } else {
        delete estado[id];
        return "Pedido cancelado. Podés empezar de nuevo cuando quieras.";
      }

    default:
      delete estado[id];
      return "Algo salió mal. Volvamos a empezar.";
  }
}

module.exports = { procesarEntrada };
