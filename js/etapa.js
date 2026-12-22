"use strict";

class Etapa {
    constructor() {
        this.xml = "";

        document.getElementById("archivoXML")?.addEventListener(
            "change", event => this.cargarArchivo(event)
        );
    }

    cargarArchivo(event) {
        const archivo = event.target.files[0];

        if (!archivo) return;

        if (!archivo.name.toLowerCase().endsWith(".xml")) {
            this.mostrarError("Debes seleccionar un archivo XML.");
            return;
        }

        const lector = new FileReader();

        lector.onload = event => {
            this.xml = event.target.result;
            this.procesarXML();
        };

        lector.onerror = () =>
            this.mostrarError("No se ha podido leer el archivo.");

        lector.readAsText(archivo);
    }

    procesarXML() {
        const xmlDoc = new DOMParser().parseFromString(
            this.xml, "text/xml"
        );

        if (xmlDoc.querySelector("parsererror")) {
            this.mostrarError("El archivo XML contiene errores.");
            return;
        }

        const etapa = $(xmlDoc).find("etapa").first();

        const obligatorios = ["número", "lugarSalida", "lugarMeta"];

        if (!etapa.length || obligatorios.some(
            campo => !etapa.children(campo).length
        )) {
            this.mostrarError(
                "El archivo no contiene información válida de una etapa."
            );
            return;
        }

        $("#error-xml").remove();

        this.actualizarTitulo(xmlDoc);
        this.generarInformacionGeneral(xmlDoc);
        this.generarClasificaciones(xmlDoc);
        this.generarMultimedia(xmlDoc);
        this.generarAltimetria();

        new CargadorKML().leerArchivoKML();

        this.limpiarSelector();
    }

    crearSeccion(titulo) {
        const seccion = $("<section>").append(
            $("<h3>").text(titulo)
        );

        $("main").append(seccion);

        return seccion;
    }

    crearLista(datos, ordenada = false) {
        const lista = ordenada ? $("<ol>") : $("<ul>");

        datos.forEach(dato =>
            lista.append($("<li>").text(dato))
        );

        return lista;
    }

    actualizarTitulo(xmlDoc) {
        const etapa = $(xmlDoc).find("etapa").first();

        const texto = campo =>
            etapa.children(campo).text().trim();

        $("main > h2").text(
            `Etapa ${texto("número")}: ` +
            `${texto("lugarSalida")} a ${texto("lugarMeta")} ` +
            `(${texto("fecha")})`
        );
    }

    generarInformacionGeneral(xmlDoc) {
        const etapa = $(xmlDoc).find("etapa").first();

        const texto = campo =>
            etapa.children(campo).text().trim();

        const medida = campo =>
            `${texto(campo)} ${etapa.children(campo).attr("unidades") || ""}`;

        const informacion = [
            `Tipo de etapa: ${texto("tipo")}`,
            `Longitud: ${medida("longitud")}`,
            `Desnivel acumulado: ${medida("desnivel")}`,
            `Coordenadas de salida: ${this.formatearCoordenadas(etapa.children("datosSalida"))
            }`,
            `Coordenadas de meta: ${this.formatearCoordenadas(etapa.children("datosMeta"))
            }`,
            `Tiempo del ganador: ${texto("tiempo")}`,
            `Velocidad media del ganador: ${medida("velocidadMediaGanador")}`
        ];

        const seccion = this.crearSeccion("Datos");
        const referencias = $("<ul>");

        etapa.find("referencias > referencia").each((i, ref) => {
            const url = $(ref).text().trim();

            if (!/^https?:\/\//i.test(url)) return;

            referencias.append(
                $("<li>").append(
                    $("<a>").attr({
                        href: url,
                        target: "_blank",
                        rel: "noopener noreferrer"
                    }).text(url)
                )
            );
        });

        seccion.append(
            this.crearLista(informacion),
            $("<h4>").text("Referencias"),
            referencias
        );
    }

    formatearCoordenadas(datos) {
        if (!datos.length) return "No disponibles";

        const medida = (atributo, unidad) =>
            `${datos.attr(atributo)} ${datos.attr(unidad) || ""}`;

        return [
            `Latitud ${medida("latitud", "unidadesLatitud")}`,
            `longitud ${medida("longitud", "unidadesLongitud")}`,
            `altitud ${medida("altitud", "unidadesAltitud")}`
        ].join(", ");
    }

    generarClasificaciones(xmlDoc) {
        const etapa = $(xmlDoc).find("etapa").first();
        const seccion = this.crearSeccion("Clasificaciones");

        const clasificaciones = [
            [
                "Clasificación Etapa",
                "podioEtapaDatos > corredorEtapa"
            ],
            [
                "Clasificación General",
                "podioGeneralDatos > corredorGeneral"
            ],
            [
                "Clasificación General por Equipos",
                "podioGeneralEquíposDatos > equipoGeneral"
            ]
        ];

        for (const [titulo, selector] of clasificaciones) {
            const datos = etapa.find(selector).map(
                (i, elemento) => $(elemento).text().trim()
            ).get();

            seccion.append(
                $("<h4>").text(titulo),
                this.crearLista(datos, true)
            );
        }
    }

    generarMultimedia(xmlDoc) {
        const etapa = $(xmlDoc).find("etapa").first();
        const seccion = this.crearSeccion("Multimedia");
        seccion.addClass("multimedia-etapa");

        etapa.find("fotografías > fotografía").each((i, img) => {
            const src = this.obtenerRutaMultimedia($(img).text());

            const descripcion = src.split("/").pop()
                .replace(/\.[^.]+$/, "");

            const imagen = $("<img />").attr({
                src: src,
                alt: descripcion
            });

            imagen.on("error", () =>
                imagen.replaceWith(
                    $("<p>").text(
                        `Fotografía no disponible: ${descripcion}`
                    )
                )
            );

            seccion.append(imagen);
        });

        const formatos = [
            ["vídeos > vídeo", "video", "Vídeo"],
            ["sonidos > sonido", "audio", "Audio"]
        ];

        for (const [selector, etiqueta, nombre] of formatos) {
            etapa.find(selector).each((i, elemento) => {
                const src = this.obtenerRutaMultimedia(
                    $(elemento).text()
                );

                const multimedia = $(`<${etiqueta}>`).attr(
                    "controls", "controls"
                );

                const extension = src.split(".").pop().toLowerCase();

                const tipos = {
                    mp4: "video/mp4",
                    webm: "video/webm",
                    ogv: "video/ogg",
                    mp3: "audio/mpeg",
                    wav: "audio/wav",
                    ogg: "audio/ogg"
                };

                const fuente = $("<source />").attr("src", src);

                if (tipos[extension]) {
                    fuente.attr("type", tipos[extension]);
                }

                fuente.on("error", () =>
                    multimedia.replaceWith(
                        $("<p>").text(
                            `${nombre} de la etapa no disponible.`
                        )
                    )
                );

                multimedia.append(
                    fuente,
                    document.createTextNode(
                        `Tu navegador no admite ${nombre.toLowerCase()}.`
                    )
                );

                seccion.append(multimedia);
            });
        }
    }

    obtenerRutaMultimedia(ruta) {
        ruta = ruta.trim().replace(/^(\.\.\/)+/, "");

        return ruta.startsWith("multimedia/")
            ? ruta
            : "multimedia/" + ruta;
    }

    generarAltimetria() {
        this.crearSeccion("Altimetría").append(
            $("<img />").attr({
                src: "xml/altimetria.svg",
                alt: "Gráfico de altimetría de la etapa"
            })
        );
    }

    limpiarSelector() {
        $("label[for='archivoXML'], #archivoXML, #error-xml").remove();
    }

    mostrarError(mensaje) {
        $("#error-xml").remove();

        $("#archivoXML").after(
            $("<p>").attr("id", "error-xml").text(mensaje)
        );
    }
}

class CargadorKML {
    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = "";
        this.puntos_kml = [];
        this.salida = {};
    }

    async leerArchivoKML() {
        try {
            const respuesta = await fetch(this.ruta_kml);

            if (!respuesta.ok) {
                throw new Error("No se pudo cargar el archivo KML.");
            }

            this.xml = await respuesta.text();

            this.procesarArchivoKML();
            this.insertarCapaKML();

        } catch (error) {
            console.error(error);

            $("main").append(
                $("<p>").text(
                    "No se ha podido representar el mapa de la etapa."
                )
            );
        }
    }

    convertirCoordenadas(coordenadas) {
        const partes = coordenadas.trim().split(",");

        return [
            parseFloat(partes[1]),
            parseFloat(partes[0])
        ];
    }

    procesarArchivoKML() {
        const xmlDoc = new DOMParser().parseFromString(
            this.xml, "text/xml"
        );

        if (xmlDoc.querySelector("parsererror")) {
            throw new Error("El archivo KML contiene errores.");
        }

        const coordenadas = xmlDoc
            .getElementsByTagName("LineString")[0]
            ?.getElementsByTagName("coordinates")[0];

        if (!coordenadas) {
            throw new Error("No se ha encontrado el recorrido.");
        }

        this.puntos_kml = coordenadas.textContent.trim()
            .split(/\s+/)
            .map(punto => this.convertirCoordenadas(punto))
            .filter(punto => punto.every(Number.isFinite));

        if (this.puntos_kml.length < 2) {
            throw new Error("El recorrido contiene pocos puntos.");
        }

        const [lat, lng] = this.puntos_kml[0];

        this.salida = { lat, lng };

        const placemarks = [
            ...xmlDoc.getElementsByTagName("Placemark")
        ];

        const salida = placemarks.find(placemark =>
            placemark.getElementsByTagName("name")[0]
                ?.textContent.trim().startsWith("Salida") &&
            placemark.getElementsByTagName("Point").length
        );

        const coordenadasSalida = salida
            ?.getElementsByTagName("Point")[0]
            ?.getElementsByTagName("coordinates")[0];

        if (coordenadasSalida) {
            const punto = this.convertirCoordenadas(
                coordenadasSalida.textContent
            );

            if (punto.every(Number.isFinite)) {
                this.salida = {
                    lat: punto[0],
                    lng: punto[1]
                };
            }
        }
    }

    insertarCapaKML() {
        if (typeof L === "undefined") {
            throw new Error("No se ha podido cargar Leaflet.");
        }

        $("main").append(
            $("<section>").append(
                $("<h3>").text("Mapa dinámico"),
                $("<div>").attr("id", "mapa-dinamico")
            )
        );

        const salida = [this.salida.lat, this.salida.lng];

        const mapa = L.map("mapa-dinamico").setView(salida, 10);

        L.tileLayer(
            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">' +
                    'OpenStreetMap</a> contributors'
            }
        ).addTo(mapa);

        L.marker(salida)
            .addTo(mapa)
            .bindPopup("Punto de salida de la etapa");

        const recorrido = L.polyline(this.puntos_kml, {
            color: "red",
            weight: 4
        }).addTo(mapa);

        mapa.fitBounds(recorrido.getBounds(), {
            padding: [20, 20]
        });
    }
}

document.addEventListener("DOMContentLoaded", () => new Etapa());