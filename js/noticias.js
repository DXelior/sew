"use strict";

class Noticias {
    constructor() {
        this.busqueda = "La Vuelta a España 2026 Soudal Quick-Step";
        this.apikey = "UYZeyFBuoXXs9NVJlo9e8qCiASaIMyYPavEkjg8k";
        this.url = "https://api.thenewsapi.com/v1/news/all";

        this.seccion = $("<section>").append(
            $("<h3>").text("Noticias")
        );

        $("main > .portada").append(this.seccion);

        this.buscar();
    }

    async buscar() {
        const parametros = new URLSearchParams({
            api_token: this.apikey,
            search: this.busqueda,
            language: "es"
        });

        try {
            const respuesta = await fetch(`${this.url}?${parametros}`);

            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status}`);
            }

            this.procesarInformacion(await respuesta.json());

        } catch (error) {
            console.error(error);

            this.seccion.append(
                $("<p>").text("No se han podido obtener las noticias.")
            );
        }
    }

    procesarInformacion(datos) {
        if (!Array.isArray(datos?.data) || !datos.data.length) {
            this.seccion.append(
                $("<p>").text("No se han encontrado noticias relacionadas.")
            );
            return;
        }

        for (const noticia of datos.data.slice(0, 5)) {
            const articulo = $("<article>").append(
                $("<h4>").text(noticia.title || "Noticia sin título"),

                $("<p>").text(
                    noticia.description ||
                    noticia.snippet ||
                    "Descripción no disponible."
                ),

                $("<a>").attr({
                    href: noticia.url,
                    target: "_blank",
                    rel: "noopener noreferrer"
                }).text("Leer fuente original")
            );

            this.seccion.append(articulo);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => new Noticias());