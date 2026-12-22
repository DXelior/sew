"use strict";

class Menu {
    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("nav");

        if (this.boton && this.menu) {
            this.boton.addEventListener("click", () => this.desplegar());
        }
    }

    desplegar() {
        const abierto = this.menu.classList.toggle("abierto");

        this.boton.textContent = abierto
            ? "✕ Cerrar menú"
            : "☰ Menú";
        this.boton.setAttribute("aria-expanded", String(abierto));
        this.boton.setAttribute("aria-label", abierto
            ? "Cerrar menú de navegación"
            : "Abrir menú de navegación");
    }
}

document.addEventListener("DOMContentLoaded", () => new Menu());