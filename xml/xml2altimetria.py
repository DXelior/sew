import xml.etree.ElementTree as ET
import matplotlib.pyplot as plt


class AltimetriaParser:
    """Clase encargada de extraer los datos del XML."""

    def __init__(self, archivo_xml):
        self.ns = {'ns': 'http://www.uniovi.es'}
        self.tree = ET.parse(archivo_xml)
        self.root = self.tree.getroot()
        self.etapa = self.root.find('ns:etapa', self.ns)

    def obtener_nombre(self):
        return self.etapa.find('ns:nombre', self.ns).text

    def obtener_longitud(self):
        return float(
            self.etapa.find('ns:longitud', self.ns).text
        )

    def obtener_desnivel(self):
        return float(
            self.etapa.find('ns:desnivel', self.ns).text
        )

    def obtener_puntos_anonimos(self):
        puntos = []

        for punto in self.etapa.findall(
                'ns:puntosAnónimos/ns:puntoAnónimo', self.ns):

            distancia = float(punto.attrib['distancia'])
            altitud = float(punto.attrib['altitud'])

            puntos.append((distancia, altitud))

        return puntos

    def obtener_hitos(self):
        hitos = []

        for hito in self.etapa.findall(
                'ns:hitos/ns:hito', self.ns):

            distancia = float(hito.attrib['distancia'])
            altitud = float(hito.attrib['altitud'])

            tipo = hito.find('ns:tipo', self.ns).text
            categoria = hito.find('ns:categoría', self.ns).text

            hitos.append(
                (distancia, altitud, tipo, categoria)
            )

        return hitos

    def obtener_perfil(self):
        """Obtiene todos los puntos ordenados por distancia."""

        puntos = self.obtener_puntos_anonimos()

        salida = self.etapa.find('ns:datosSalida', self.ns)
        meta = self.etapa.find('ns:datosMeta', self.ns)

        puntos.append(
            (0, float(salida.attrib['altitud']))
        )

        puntos.append(
            (self.obtener_longitud(),
             float(meta.attrib['altitud']))
        )

        for distancia, altitud, tipo, categoria in self.obtener_hitos():
            puntos.append((distancia, altitud))

        puntos = sorted(dict(puntos).items())

        distancias = [punto[0] for punto in puntos]
        altitudes = [punto[1] for punto in puntos]

        return distancias, altitudes


class GeneradorGrafico:
    """Clase encargada de generar la representación SVG."""

    def __init__(self, parser):
        self.parser = parser

    def renderizar_y_guardar(self, output_svg="altimetria.svg"):

        distancias, altitudes = self.parser.obtener_perfil()
        hitos = self.parser.obtener_hitos()

        nombre = self.parser.obtener_nombre()
        longitud = self.parser.obtener_longitud()
        desnivel = self.parser.obtener_desnivel()

        fig, ax = plt.subplots(figsize=(13, 6))

        ax.plot(
            distancias,
            altitudes,
            color='#b91c1c',
            linewidth=2
        )

        ax.fill_between(
            distancias,
            altitudes,
            0,
            color='#dc2626',
            alpha=0.25
        )

        ax.scatter(
            distancias,
            altitudes,
            color='#b91c1c',
            s=12,
            zorder=3
        )

        for distancia, altitud, tipo, categoria in hitos:

            if tipo.lower() == 'sprint':
                color = '#15803d'
            else:
                color = '#7e22ce'

            ax.scatter(
                distancia,
                altitud,
                color=color,
                s=45,
                zorder=5
            )

            etiqueta = (
                f"{tipo}\n"
                f"{categoria}\n"
                f"{altitud:.0f} m"
            )

            ax.annotate(
                etiqueta,
                (distancia, altitud),
                textcoords="offset points",
                xytext=(0, 15),
                ha='center',
                fontsize=8,
                color=color,
                weight='bold'
            )

        ax.annotate(
            f"Salida\n{altitudes[0]:.0f} m",
            (distancias[0], altitudes[0]),
            textcoords="offset points",
            xytext=(5, 15),
            ha='left',
            fontsize=9
        )

        ax.annotate(
            f"Meta\n{altitudes[-1]:.0f} m",
            (distancias[-1], altitudes[-1]),
            textcoords="offset points",
            xytext=(-5, 15),
            ha='right',
            fontsize=9
        )

        ax.set_title(
            f"{nombre} - {longitud:g} km\n"
            f"Desnivel positivo: {desnivel:.0f} m",
            fontsize=14,
            weight='bold'
        )

        ax.set_xlabel('Distancia (km)')
        ax.set_ylabel('Altitud (m)')

        ax.set_xlim(0, longitud)
        ax.set_ylim(0, max(altitudes) * 1.25)

        ax.grid(
            True,
            linestyle='--',
            alpha=0.4
        )

        ax.set_axisbelow(True)

        fig.tight_layout()

        fig.savefig(
            output_svg,
            format='svg',
            bbox_inches='tight'
        )

        print(f"Archivo '{output_svg}' generado correctamente.")

        plt.show()


if __name__ == "__main__":
    parser = AltimetriaParser('etapaEsquema.xml')
    grafico = GeneradorGrafico(parser)
    grafico.renderizar_y_guardar('altimetria.svg')