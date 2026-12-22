"use strict";

class Carrusel {
    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
        this.imagen = null;
        this.temporizador = null;

        this.articulo = $("<article>").append(
            $("<h2>").text("Instantáneas de LaVuelta")
        );

        $("main > .portada").prepend(this.articulo);

        this.getFotografias();
    }

    getFotografias() {
        $.ajax({
            url: "https://api.flickr.com/services/feeds/photos_public.gne",
            dataType: "jsonp",
            jsonp: "jsoncallback",
            timeout: 10000,
            data: {
                tags: this.busqueda,
                format: "json"
            },
            success: datos => this.procesarJSONFotografias(datos),
            error: () => this.articulo.append(
                $("<p>").text("No se han podido obtener las fotografías.")
            )
        });
    }

    procesarJSONFotografias(datos) {
        this.fotografias = [];
        const urls = new Set();

        for (const item of datos.items || []) {
            if (!item.media?.m) continue;

            const url = item.media.m.replace(/_m\.jpg$/i, "_z.jpg");

            if (urls.has(url)) continue;

            urls.add(url);

            this.fotografias.push({
                url: url,
                titulo: item.title || "Fotografía de La Vuelta"
            });

            if (this.fotografias.length === 5) break;
        }

        this.mostrarFotografias();
    }

    mostrarFotografias() {
        clearInterval(this.temporizador);

        if (!this.fotografias.length) {
            this.articulo.append(
                $("<p>").text("No se han encontrado fotografías.")
            );
            return;
        }

        this.actual = 0;
        this.maximo = this.fotografias.length - 1;

        this.imagen = $("<img />").attr({
            src: this.fotografias[0].url,
            alt: this.fotografias[0].titulo
        });

        this.articulo.append(this.imagen);

        if (this.maximo > 0) {
            this.temporizador = setInterval(
                () => this.cambiarFotografia(), 3000
            );
        }
    }

    cambiarFotografia() {
        this.actual = (this.actual + 1) % (this.maximo + 1);

        const foto = this.fotografias[this.actual];

        this.imagen.attr({
            src: foto.url,
            alt: foto.titulo
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new Carrusel("LaVuelta2026");
});