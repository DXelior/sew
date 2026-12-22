"use strict";

class Formulario {

    constructor() {
        this.puntuacion = 0;
        this.resultado = null;
        this.respuestas = [];
        this.usuario = "";
        this.dureza = "";
        this.descripcion = "";

        const form = document.querySelector("main form");

        if (form) {
            form.addEventListener("submit", event => this.analizar(event));
        }
    }

    analizar(event) {
        event.preventDefault();

        const form = event.target;
        const datos = new FormData(form);

        this.puntuacion = 0;

        this.usuario = datos.get("usuario").trim();
        this.dureza = datos.get("dureza-etapa");
        this.descripcion = datos.get("descripcion").trim();

        const hitos = datos.getAll("hitos");
        const hitosCorrectos = [
            "Puerto de montaña",
            "Sprint intermedio"
        ];

        const coincideNumero = (campo, valor) => {
            const entrada = datos.get(campo);

            return entrada !== null &&
                entrada.trim() !== "" &&
                Number(entrada) === valor;
        };

        this.respuestas = [
            [
                "Número de etapa",
                coincideNumero("numero-etapa", 13),
                "13"
            ],
            [
                "Fecha",
                datos.get("fecha-etapa") === "2026-09-04",
                "4 de septiembre de 2026"
            ],
            [
                "Salida",
                datos.get("salida") === "Almuñécar",
                "Almuñécar"
            ],
            [
                "Llegada",
                datos.get("llegada") === "Loja",
                "Loja"
            ],
            [
                "Tipo",
                datos.get("tipo-etapa") === "Media montaña",
                "Media montaña"
            ],
            [
                "Hitos",
                hitos.length === hitosCorrectos.length &&
                hitosCorrectos.every(hito => hitos.includes(hito)),
                hitosCorrectos.join(" y ")
            ],
            [
                "Longitud",
                coincideNumero("longitud", 192.8),
                "192,8 km"
            ],
            [
                "Desnivel",
                coincideNumero("desnivel", 3404),
                "3404 m"
            ]
        ];

        for (const [, correcta] of this.respuestas) {
            if (correcta) {
                this.puntuacion++;
            }
        }

        this.calificar(form);
    }

    calificar(form) {
        if (!this.resultado) {
            this.resultado = document.createElement("section");
            this.resultado.setAttribute("aria-live", "polite");
            this.resultado.setAttribute("tabindex", "-1");

            form.after(this.resultado);
        }

        const titulo = document.createElement("h4");

        titulo.textContent =
            `Resultado: ${this.puntuacion} de ${this.respuestas.length} puntos`;

        const mensaje = document.createElement("p");

        mensaje.textContent =
            `${this.usuario || "Participante"}, has obtenido ` +
            `${this.puntuacion} puntos. ` +
            `La dureza que has asignado a la etapa es ${this.dureza}/10 ` +
            `y tu descripción es: ${this.descripcion || "Sin descripción"}.`;

        const lista = document.createElement("ul");

        for (const [pregunta, correcta, respuesta] of this.respuestas) {
            const item = document.createElement("li");

            item.textContent =
                `${pregunta}: ${correcta ? "Correcta" : "Incorrecta"}. ` +
                `Respuesta: ${respuesta}.`;

            lista.append(item);
        }

        this.resultado.replaceChildren(titulo, mensaje, lista);
        this.resultado.focus();
    }
}

document.addEventListener(
    "DOMContentLoaded",
    () => new Formulario()
);