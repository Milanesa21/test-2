const fs = require('fs');
const menu = JSON.parse(fs.readFileSync('./menu.json', 'utf-8'));

const estado = {};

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

// Busca un producto en el menú usando palabras clave
function buscarProducto(textoUsuario) {
  const input = textoUsuario.toLowerCase();
  return menu.find(item =>
    item.categorias.some(c => input.includes(c))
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
      // Pregunta general: "¿Qué hay?" o "¿Qué pizzas tienen?"
      if (t.includes("qué") && (t.includes("hay") || t.includes("tienen"))) {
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
      const match = t.match(/\d+/); // extrae el primer número del texto
      const cantidad = match ? parseInt(match[0]) : null;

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

      if (t.includes("qué") && (t.includes("hay") || t.includes("tienen"))) {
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
