let datosCalculo = {};

/* Convierte cualquier valor a número */
function numero(id) {
    const elemento = document.getElementById(id);
    const valor = parseFloat(elemento.value);
    if (isNaN(valor)) {
        return 0;
    }

    return valor;
}

/* Formato de moneda */
function euros(valor) {
    return valor.toLocaleString("es-ES", {
        style: "currency",
        currency: "EUR"
    });
}

/* Redondeo comercial */
function aplicarRedondeo(valor, incremento) {
    if (incremento <= 0) {
        return valor;
    }

    return Math.ceil(valor / incremento) * incremento;
}

/* Cálculo principal */
function calcular() {
    const peso = numero("peso");
    const precioKg = numero("precioKg");

    const horas = numero("horas");

    const potencia = numero("potencia");
    const precioKwh = numero("precioKwh");

    const costeHoraMaquina = numero("costeHoraMaquina");

    const manoObra = numero("manoObra");

    const otros = numero("otros");

    const margen = numero("margen");
    const tag = document.getElementById("beneficio");
    tag.textContent = `${margen}%`;

    const ivaPorcentaje = numero("iva");

    const redondeo = parseFloat(document.getElementById("redondeo").value);


    /* COSTE DEL MATERIAL */
    const costeMaterial = (precioKg / 1000) * peso;

    /* COSTE ELECTRICIDAD */
    const consumoKwh = (potencia / 1000) * horas;
    const costeElectricidad = consumoKwh * precioKwh;

    /* COSTE DE LA IMPRESORA */
    const costeMaquina = horas * costeHoraMaquina;

    /* COSTE TOTAL */
    const costeTotal = costeMaterial + costeElectricidad + costeMaquina + manoObra + otros;

    /* BENEFICIO */
    const beneficio = costeTotal * (margen / 100);

    /* PRECIO SIN IVA */

    const precioSinIVA = costeTotal + beneficio;


    /* IVA */
    const iva = precioSinIVA * (ivaPorcentaje / 100);

    /* PRECIO FINAL */
    let precioFinal = precioSinIVA + iva;

    /* Aplicamos redondeo si se ha seleccionado */
    precioFinal = aplicarRedondeo(precioFinal, redondeo);

    /* Guardamos todos los datos para el ticket */
    datosCalculo = {
        pieza: document.getElementById("pieza").value.trim() || "Sin especificar",
        material: document.getElementById("material").value,
        peso,
        precioKg,
        horas,
        potencia,
        precioKwh,
        costeHoraMaquina,
        manoObra,
        otros,
        margen,
        ivaPorcentaje,
        costeMaterial,
        costeElectricidad,
        costeMaquina,
        costeTotal,
        beneficio,
        precioSinIVA,
        iva,
        precioFinal
    };


    /* Actualizamos pantalla */
    document.getElementById("resultadoMaterial").textContent = euros(costeMaterial);
    document.getElementById("resultadoElectricidad").textContent = euros(costeElectricidad);
    document.getElementById("resultadoMaquina").textContent = euros(costeMaquina);
    document.getElementById("resultadoManoObra").textContent = euros(manoObra);
    document.getElementById("resultadoOtros").textContent = euros(otros);
    document.getElementById("resultadoCoste").textContent = euros(costeTotal);
    document.getElementById("resultadoBeneficio").textContent = euros(beneficio);
    document.getElementById("resultadoSinIVA").textContent = euros(precioSinIVA);
    document.getElementById("resultadoIVA").textContent = euros(iva);
    document.getElementById("resultadoFinal").textContent = euros(precioFinal);
}

/* Generar ticket */
function generarTicket() {
    calcular();

    const ahora = new Date();
    const fecha = ahora.toLocaleDateString("es-ES") + " " +
        ahora.toLocaleTimeString(
            "es-ES",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );


    /* Encabezado */
    document.querySelector(".ticket-header h2").textContent = datosCalculo.pieza;
    document.getElementById("ticketFecha").textContent = fecha;

    /* Datos básicos*/
    document.getElementById("ticketMaterial").textContent = datosCalculo.material;
    document.getElementById("ticketPeso").textContent = datosCalculo.peso.toFixed(1) + " g";
    document.getElementById("ticketHoras").textContent = datosCalculo.horas.toFixed(2) + " h";

    /* Costes */
    document.getElementById("ticketCosteMaterial").textContent = euros(datosCalculo.costeMaterial);
    document.getElementById("ticketCosteElectricidad").textContent = euros(datosCalculo.costeElectricidad);
    document.getElementById("ticketCosteMaquina").textContent = euros(datosCalculo.costeMaquina);
    document.getElementById("ticketCosteManoObra").textContent = euros(datosCalculo.manoObra);
    document.getElementById("ticketCosteOtros").textContent = euros(datosCalculo.otros);
    document.getElementById("ticketCosteTotal").textContent = euros(datosCalculo.costeTotal);
    document.getElementById("ticketBeneficio").textContent = euros(datosCalculo.beneficio);
    document.getElementById("ticketIVA").textContent = euros(datosCalculo.iva);
    document.getElementById("ticketTotal").textContent = euros(datosCalculo.precioFinal)
    
    /* Mostrar ticket */
    document.getElementById("ticketContainer").style.display = "block";


    /* Desplazar pantalla hasta el ticket */
    document.getElementById("ticketContainer").scrollIntoView({behavior: "smooth"});
}


/* Descargar ticket como PDF */
function descargarPDF() {
    if (
        document.getElementById("ticketContainer").style.display !== "block"
    ) {
        generarTicket();
    }

    const {jsPDF} = window.jspdf;
    const doc =
        new jsPDF({
            unit: "mm",
            format: "a4"});
    const anchoPagina = 210;
    const centro = anchoPagina / 2;

    /* Datos */
    const ahora = new Date();
    const fecha =
        ahora.toLocaleDateString("es-ES") + " " +
        ahora.toLocaleTimeString("es-ES",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

    /* Encabezado */
    doc.setFont("courier", "bold");
    doc.setFontSize(18);
    doc.text(
        datosCalculo.pieza,
        centro,
        31,
        {
            align: "center"
        }
    );
    doc.setFontSize(10);
    doc.setFont("courier", "normal");
    doc.text(
        fecha,
        centro,
        38,
        {
            align: "center"
        }
    );

    /* Línea */
    doc.line(35, 44, 175, 44);
    let y = 55;

    /* Información pieza */
    doc.setFont("courier", "bold");
    doc.text(
        "DATOS DE LA PIEZA",
        35,
        y
    );

    y += 8;

    doc.setFont("courier", "normal");

    doc.text(
        "Material:",
        35,
        y
    );

    doc.text(
        datosCalculo.material,
        175,
        y,
        {
            align: "right"
        }
    );

    y += 6;

    doc.text(
        "Peso:",
        35,
        y
    );

    doc.text(
        datosCalculo.peso.toFixed(1) + " g",
        175,
        y,
        {
            align: "right"
        }
    );

    y += 6;

    doc.text(
        "Tiempo:",
        35,
        y
    );

    doc.text(
        datosCalculo.horas.toFixed(2) + " h",
        175,
        y,
        {
            align: "right"
        }
    );


    /* Línea */
    y += 8;

    doc.line(
        35,
        y,
        175,
        y
    );

    y += 10;


    /* Costes */
    doc.setFont("courier", "bold");

    doc.text(
        "COSTES",
        35,
        y
    );

    y += 8;

    doc.setFont("courier", "normal");


    function lineaPDF(nombre, valor) {

        doc.text(
            nombre,
            35,
            y
        );

        doc.text(
            euros(valor),
            175,
            y,
            {
                align: "right"
            }
        );

        y += 7;

    }


    lineaPDF(
        "Material",
        datosCalculo.costeMaterial
    );

    lineaPDF(
        "Electricidad",
        datosCalculo.costeElectricidad
    );

    lineaPDF(
        "Uso impresora",
        datosCalculo.costeMaquina
    );

    lineaPDF(
        "Mano de obra",
        datosCalculo.manoObra
    );

    lineaPDF(
        "Otros costes",
        datosCalculo.otros
    );


    /* Coste total */
    y += 2;

    doc.line(
        35,
        y,
        175,
        y
    );

    y += 8;

    doc.setFont("courier", "bold");

    lineaPDF(
        "Coste produccion",
        datosCalculo.costeTotal
    );


    /* Beneficio */
    doc.setFont("courier", "normal");

    lineaPDF(
        "Beneficio",
        datosCalculo.beneficio
    );


    /* IVA */
    lineaPDF(
        "IVA",
        datosCalculo.iva
    );


    /* Total final */
    y += 2;

    doc.line(
        35,
        y,
        175,
        y
    );

    y += 12;

    doc.setFont("courier", "bold");

    doc.setFontSize(16);

    doc.text(
        "TOTAL",
        35,
        y
    );

    doc.text(
        euros(datosCalculo.precioFinal),
        175,
        y,
        {
            align: "right"
        }
    );

    /* Descargar el archivo */

    const nombreArchivo =
        "presupuesto-" +
        datosCalculo.pieza
            .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]/g, "-")
            .substring(0, 40)
        +
        ".pdf";

    doc.save(nombreArchivo);

}

/* Actualización automática */
document.querySelectorAll("input, select").forEach(elemento => {
    elemento.addEventListener(
        "input",
        calcular
    );
    elemento.addEventListener(
        "change",
        calcular
    );

});

/* Primer cálculo al cargar */
calcular();


if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => console.log("Service Worker registrado"))
      .catch(error => console.error("Error:", error));
  });
}