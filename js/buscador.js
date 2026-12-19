"use strict";

class Buscador {
    constructor() {
        this.input = document.querySelector("search input[type='search']");
        this.main = document.querySelector("main");

        const imagen = document.querySelector("search label img");

        imagen?.addEventListener("click", () => this.buscar());

        this.input?.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                this.buscar();
            }
        });
    }

    limpiarBusqueda() {
        this.main?.querySelectorAll("mark[data-buscador]").forEach(mark => {
            mark.replaceWith(document.createTextNode(mark.textContent));
        });

        this.main?.normalize();
    }

    buscar() {
        this.limpiarBusqueda();

        const texto = this.input?.value.trim();

        if (!texto || !this.main) return;

        const seguro = texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regexp = new RegExp(seguro, "gi");

        const walker = document.createTreeWalker(
            this.main,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode: node =>
                    node.parentElement.closest(
                        "script, style, textarea, select, option"
                    )
                    ? NodeFilter.FILTER_REJECT
                    : NodeFilter.FILTER_ACCEPT
            }
        );

        const nodos = [];

        while (walker.nextNode()) {
            nodos.push(walker.currentNode);
        }

        for (const nodo of nodos) {
            const contenido = nodo.textContent;
            const coincidencias = [...contenido.matchAll(regexp)];

            if (!coincidencias.length) continue;

            const fragmento = document.createDocumentFragment();
            let posicion = 0;

            for (const coincidencia of coincidencias) {
                fragmento.append(
                    contenido.slice(posicion, coincidencia.index)
                );

                const mark = document.createElement("mark");
                mark.setAttribute("data-buscador", "");
                mark.textContent = coincidencia[0];

                fragmento.append(mark);

                posicion = coincidencia.index + coincidencia[0].length;
            }

            fragmento.append(contenido.slice(posicion));
            nodo.replaceWith(fragmento);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => new Buscador());