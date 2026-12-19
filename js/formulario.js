"use strict";

class Formulario {
    constructor() {
        this.puntuacion = 0;
        this.dureza = "";
        this.descripcion = "";
        this.usuario = "";
        this.resultado = null;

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

        const respuestas = {
            "numero-etapa": "13",
            "salida": "Almuñécar",
            "llegada": "Loja",
            "tipo-etapa": "Media montaña"
        };

        for (const [pregunta, respuesta] of Object.entries(respuestas)) {
            if (datos.get(pregunta) === respuesta) {
                this.puntuacion++;
            }
        }

        this.dureza = datos.get("dureza-etapa") || "";
        this.descripcion = (datos.get("descripcion") || "").trim();
        this.usuario = (datos.get("usuario") || "").trim() || "Anónimo";

        this.calificar(form);
    }

    calificar(form) {
        if (!this.resultado) {
            this.resultado = document.createElement("p");
            this.resultado.setAttribute("aria-live", "polite");
            form.after(this.resultado);
        }

        this.resultado.textContent =
            `${this.usuario} has obtenido ${this.puntuacion} puntos de 4, ` +
            `la dureza que has asignado a la etapa es ${this.dureza} ` +
            `y tu descripción ${this.descripcion}`;
    }
}

document.addEventListener("DOMContentLoaded", () => new Formulario());