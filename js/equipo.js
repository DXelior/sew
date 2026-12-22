"use strict";

class Ciclista {
    constructor(dorsal, nacionalidad, nacionalidad_codigo,
        nombre, apellidos, fecha_nacimiento) {

        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidad_codigo = nacionalidad_codigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fecha_nacimiento = fecha_nacimiento;
    }

    getNombreCompleto() {
        return `${this.nombre} - ${this.apellidos}`;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return `${this.fecha_nacimiento}, ${this.nacionalidad}`;
    }
}

class Equipo {
    constructor(nombre, codigoUci, pais) {
        this.nombre = nombre;
        this.codigoUci = codigoUci;
        this.pais = pais;
        this.alineacion = [];

        this.seccionAlineacion = [
            ...document.querySelectorAll("main > section")
        ].find(seccion =>
            seccion.querySelector("h3")?.textContent.trim()
            === "Alineación de corredores"
        );
    }

    rellenarAtributos() {
        this.director = "Davide Bramati";
        this.categoria = "UCI WorldTeam";
        this.paginaWeb = "https://www.lavuelta.es/es/equipo/SOQ/soudal-quick-step";
    }

    datosBasicos() {
        return `${this.nombre} (${this.codigoUci})`;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `<ul>
            <li>Director: ${this.director}</li>
            <li>Categoría: ${this.categoria}</li>
        </ul>`;
    }

    getPaginaWeb() {
        const enlace = document.createElement("a");
        const parrafo = document.createElement("p");

        enlace.href = this.paginaWeb;
        enlace.textContent = "Ficha oficial del equipo en La Vuelta";
        enlace.title = `Enlace a la web oficial de ${this.nombre}`;

        parrafo.append(enlace);

        document.querySelector("main > section")?.append(parrafo);
    }

    async leerEquipo() {
        try {
            const respuesta = await fetch("js/lavuelta.json");

            if (!respuesta.ok) {
                throw new Error("No se pudo cargar el fichero JSON");
            }

            const datos = await respuesta.json();

            const equipo = datos.equipos.find(
                eq => eq.codigo_uci === this.codigoUci
            );

            if (!Array.isArray(equipo?.corredores)) {
                throw new Error("No se ha encontrado la alineación.");
            }

            this.alinearCiclistas(equipo.corredores);

        } catch (error) {
            console.error(error);

            this.mostrarError(
                "No se ha podido cargar la alineación."
            );
        }
    }

    alinearCiclistas(corredoresJson) {
        this.alineacion = [];

        corredoresJson.forEach(c => {
            this.alineacion.push(new Ciclista(
                c.dorsal,
                c.nacionalidad,
                c.nacionalidad_codigo,
                c.nombre,
                c.apellidos,
                c.fecha_nacimiento
            ));
        });

        this.mostrarAlineacion();
    }

    crearElemento(etiqueta, texto) {
        const elemento = document.createElement(etiqueta);
        elemento.textContent = texto;
        return elemento;
    }

    mostrarAlineacion() {
        if (!this.seccionAlineacion) return;

        this.alineacion.sort((a, b) => a.dorsal - b.dorsal);

        this.seccionAlineacion.replaceChildren(
            this.crearElemento("h3", "Alineación de corredores")
        );

        for (const ciclista of this.alineacion) {
            const articulo = document.createElement("article");
            const imagen = document.createElement("img");

            imagen.src = "multimedia/ciclista.png";
            imagen.alt = "Icono de ciclista genérico";
            imagen.width = 128;
            imagen.height = 128;

            articulo.append(
                this.crearElemento(
                    "h4", ciclista.getNombreCompleto()
                ),
                imagen,
                this.crearElemento(
                    "p", `Dorsal: ${ciclista.getDorsal()}`
                ),
                this.crearElemento(
                    "p", ciclista.getInformacionAdicional()
                )
            );

            this.seccionAlineacion.append(articulo);
        }
    }

    mostrarError(mensaje) {
        this.seccionAlineacion?.replaceChildren(
            this.crearElemento("h3", "Alineación de corredores"),
            this.crearElemento("p", mensaje)
        );
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const equipo = new Equipo(
        "Soudal Quick-Step",
        "SOQ",
        "Bélgica"
    );

    equipo.rellenarAtributos();

    const seccion = document.createElement("section");

    seccion.append(
        equipo.crearElemento(
            "h3",
            `${equipo.datosBasicos()} - ${equipo.getPais()}`
        )
    );

    seccion.insertAdjacentHTML(
        "beforeend",
        equipo.getInformacionSecundaria()
    );

    document.querySelector("main > h2")?.after(seccion);

    equipo.getPaginaWeb();
    equipo.leerEquipo();
});