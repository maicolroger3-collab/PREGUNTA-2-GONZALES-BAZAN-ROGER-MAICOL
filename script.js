const formulario = document.getElementById("formulario");
const mensajeError = document.getElementById("error");
const resultado = document.getElementById("resultado");
const formatoSoles = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const TASA_IGV = 0.18;
const TASA_DESCUENTO = 0.10;
const LIMITE_DESCUENTO = 20000; // S/ 200 en céntimos.

function redondearCentimos(centimos) {
  // Compensa errores de precisión de JavaScript cerca de medio céntimo.
  return Math.round(centimos + centimos * Number.EPSILON);
}

function calcularPedido(cliente, producto, cantidad, precioUnitario) {
  // Los cálculos monetarios se guardan en céntimos enteros.
  const subtotal = redondearCentimos(cantidad * precioUnitario * 100);
  const igv = redondearCentimos(subtotal * TASA_IGV);
  const totalConIgv = subtotal + igv;

  if (!Number.isSafeInteger(totalConIgv)) {
    throw new Error("El importe del pedido es demasiado grande.");
  }

  let descuento;
  if (totalConIgv > LIMITE_DESCUENTO) {
    descuento = redondearCentimos(totalConIgv * TASA_DESCUENTO);
  } else {
    descuento = 0;
  }

  return {
    cliente,
    producto,
    cantidad,
    precioUnitario,
    subtotal: subtotal / 100,
    igv: igv / 100,
    totalConIgv: totalConIgv / 100,
    descuento: descuento / 100,
    totalFinal: (totalConIgv - descuento) / 100
  };
}

function mostrarPedido(pedido) {
  document.getElementById("res-cliente").textContent = pedido.cliente;
  document.getElementById("res-producto").textContent = pedido.producto;
  document.getElementById("res-cantidad").textContent = pedido.cantidad;
  document.getElementById("res-precio").textContent = formatoSoles.format(pedido.precioUnitario);
  document.getElementById("res-subtotal").textContent = formatoSoles.format(pedido.subtotal);
  document.getElementById("res-igv").textContent = formatoSoles.format(pedido.igv);
  document.getElementById("res-total").textContent = formatoSoles.format(pedido.totalConIgv);
  document.getElementById("res-descuento").textContent = formatoSoles.format(pedido.descuento);
  document.getElementById("res-total-final").textContent = formatoSoles.format(pedido.totalFinal);
  resultado.hidden = false;
}

function registrarPedido(evento) {
  evento.preventDefault();
  resultado.hidden = true;
  mensajeError.hidden = true;
  mensajeError.textContent = "";

  try {
    const cliente = document.getElementById("cliente").value.trim();
    const producto = document.getElementById("producto").value.trim();
    const campoCantidad = document.getElementById("cantidad");
    const campoPrecio = document.getElementById("precio");

    if (!cliente || !producto || campoCantidad.value === "" || campoPrecio.value === "") {
      throw new Error("Completa todos los campos del pedido.");
    }

    const cantidad = campoCantidad.valueAsNumber;
    const precioUnitario = campoPrecio.valueAsNumber;

    if (!Number.isFinite(cantidad) || !Number.isFinite(precioUnitario) ||
        cantidad <= 0 || precioUnitario <= 0) {
      throw new Error("La cantidad y el precio unitario deben ser mayores que cero.");
    }

    const pedido = calcularPedido(cliente, producto, cantidad, precioUnitario);
    mostrarPedido(pedido);
    console.log(JSON.stringify(pedido, null, 2));
  } catch (error) {
    mensajeError.textContent = error.message;
    mensajeError.hidden = false;
  }
}

formulario.addEventListener("submit", registrarPedido);
