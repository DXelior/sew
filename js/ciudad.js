"use strict";

class Ciudad {
    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.apikey = "20fc7d61d968fe76a4ce45abfac408b3";
    }

    rellenarAtributos(poblacion, latitud, longitud) {
        this.poblacion = poblacion;
        this.latitud = latitud;
        this.longitud = longitud;
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `<ul>
            <li>Gentilicio: ${this.gentilicio}</li>
            <li>Población: ${this.poblacion}</li>
        </ul>`;
    }

    escribeCoordenadas() {
        const seccion = document.querySelector("main > section");

        if (seccion) {
            const p = document.createElement("p");

            p.textContent =
                `Latitud: ${this.latitud}, longitud: ${this.longitud}`;

            seccion.append(p);
        }
    }

    getMeteorologia() {
        $.ajax({
            url: "https://api.openweathermap.org/data/2.5/weather",
            dataType: "xml",
            method: "GET",
            timeout: 10000,
            data: {
                q: `${this.nombre},ES`,
                mode: "xml",
                units: "metric",
                lang: "es",
                appid: this.apikey
            },
            success: datos => this.procesarXML(datos),
            error: () => $("main").append(
                $("<p>").text(
                    "No se ha podido obtener la meteorología."
                )
            )
        });
    }

    procesarXML(datos) {
        const xml = $(datos);

        const valor = (selector, atributo = "value") =>
            xml.find(selector).attr(atributo);

        const fecha = new Date().toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "Europe/Madrid"
        });

        const direccion =
            valor("wind direction", "name") ||
            valor("wind direction") ||
            "No disponible";

        const informacion = [
            `Temperatura actual: ${valor("temperature")} °C`,
            `Sensación térmica: ${valor("feels_like")} °C`,
            `Humedad: ${valor("humidity")} %`,
            `Presión atmosférica: ${valor("pressure")} hPa`,
            `Velocidad del viento: ${valor("wind speed")} m/s`,
            `Dirección del viento: ${direccion}`,
            `Hora de salida del sol: ${
                this.formatearHora(valor("sun", "rise"))
            }`,
            `Hora de puesta del sol: ${
                this.formatearHora(valor("sun", "set"))
            }`
        ];

        const icono = valor("weather", "icon");

        const imagen = $("<img />").attr({
            src: `https://openweathermap.org/img/wn/${icono}@2x.png`,
            alt: valor("weather") || "Icono meteorológico"
        });

        const lista = $("<ul>");

        informacion.forEach(dato =>
            lista.append($("<li>").text(dato))
        );

        $("main").append(
            $("<section>").append(
                $("<h3>").text(
                    `El tiempo meteorológico hoy (${fecha})`
                ),
                imagen,
                lista
            )
        );
    }

    formatearHora(valor) {
        if (!valor) return "No disponible";

        const fecha = new Date(
            /(?:Z|[+-]\d{2}:\d{2})$/i.test(valor)
                ? valor
                : valor + "Z"
        );

        if (Number.isNaN(fecha.getTime())) {
            return "No disponible";
        }

        return fecha.toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Europe/Madrid"
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const ciudad = new Ciudad(
        "Almuñécar",
        "España",
        "Sexitano/a"
    );

    ciudad.rellenarAtributos(27000, 36.7339, -3.6907);

    const seccion = document.createElement("section");
    const titulo = document.createElement("h3");

    titulo.textContent =
        `${ciudad.getCiudad()} - ${ciudad.getPais()}`;

    seccion.append(titulo);

    seccion.insertAdjacentHTML(
        "beforeend",
        ciudad.getInformacionSecundaria()
    );

    document.querySelector("main").append(seccion);

    ciudad.escribeCoordenadas();
    ciudad.getMeteorologia();
});