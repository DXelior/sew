import xml.etree.ElementTree as ET


class Kml:

    def __init__(self):
        self.raiz = ET.Element(
            'kml',
            xmlns="http://www.opengis.net/kml/2.2"
        )

        self.doc = ET.SubElement(self.raiz, 'Document')
        self.crear_estilos()

    def crear_estilos(self):

        estilos = {
            'estiloRojo': 'ff0000ff',
            'estiloVerde': 'ff00ff00',
            'estiloAzul': 'ffff0000',
            'estiloAmarillo': 'ff00ffff'
        }

        for identificador, color in estilos.items():

            estilo = ET.SubElement(
                self.doc,
                'Style',
                id=identificador
            )

            icon_style = ET.SubElement(estilo, 'IconStyle')

            ET.SubElement(icon_style, 'color').text = color

            escala = (
                '0.6' if identificador == 'estiloAmarillo'
                else '1.1'
            )

            ET.SubElement(icon_style, 'scale').text = escala

            icon = ET.SubElement(icon_style, 'Icon')

            ET.SubElement(icon, 'href').text = (
                'https://maps.google.com/mapfiles/kml/'
                'shapes/placemark_circle.png'
            )

            label_style = ET.SubElement(estilo, 'LabelStyle')

            ET.SubElement(label_style, 'scale').text = (
                '0' if identificador == 'estiloAmarillo'
                else '1'
            )

    def addPlacemark(self, nombre, descripcion,
                     longitud, latitud, altitud, estilo):

        placemark = ET.SubElement(self.doc, 'Placemark')

        ET.SubElement(placemark, 'name').text = nombre

        ET.SubElement(
            placemark, 'description'
        ).text = descripcion

        ET.SubElement(
            placemark, 'styleUrl'
        ).text = f'#{estilo}'

        punto = ET.SubElement(placemark, 'Point')

        ET.SubElement(
            punto, 'altitudeMode'
        ).text = 'clampToGround'

        ET.SubElement(
            punto, 'coordinates'
        ).text = f'{longitud},{latitud},{altitud}'

    def addLineString(self, nombre, coordenadas):

        placemark = ET.SubElement(self.doc, 'Placemark')

        ET.SubElement(placemark, 'name').text = nombre

        estilo = ET.SubElement(placemark, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')

        ET.SubElement(linea, 'color').text = 'ff0000ff'
        ET.SubElement(linea, 'width').text = '4'

        line_string = ET.SubElement(placemark, 'LineString')

        ET.SubElement(line_string, 'extrude').text = '0'
        ET.SubElement(line_string, 'tessellate').text = '1'

        ET.SubElement(
            line_string, 'altitudeMode'
        ).text = 'clampToGround'

        ET.SubElement(
            line_string, 'coordinates'
        ).text = '\n'.join(coordenadas)

    def escribir(self, nombre_archivo):

        arbol = ET.ElementTree(self.raiz)

        ET.indent(arbol)

        arbol.write(
            nombre_archivo,
            encoding='utf-8',
            xml_declaration=True
        )


class ConversorKml:

    def obtener_coordenadas(self, elemento):

        return (
            elemento.attrib['longitud'],
            elemento.attrib['latitud'],
            elemento.attrib['altitud']
        )

    def xml_a_kml(self, archivo_xml, archivo_kml):

        ns = {'ns': 'http://www.uniovi.es'}

        tree = ET.parse(archivo_xml)
        root = tree.getroot()

        etapa = root.find('ns:etapa', ns)

        nombre = etapa.find('ns:nombre', ns).text
        longitud = float(etapa.find('ns:longitud', ns).text)

        kml = Kml()

        ET.SubElement(kml.doc, 'name').text = nombre

        ET.SubElement(kml.doc, 'description').text = (
            'Representación aproximada del recorrido de la etapa.'
        )

        recorrido = []

        salida = etapa.find('ns:datosSalida', ns)

        lon, lat, alt = self.obtener_coordenadas(salida)

        kml.addPlacemark(
            salida.text,
            f'Punto de salida. Altitud: {alt} m',
            lon, lat, alt,
            'estiloRojo'
        )

        recorrido.append((0, f'{lon},{lat},{alt}'))

        puntos = etapa.findall(
            'ns:puntosAnónimos/ns:puntoAnónimo', ns
        )

        for indice, punto in enumerate(puntos, start=1):

            lon, lat, alt = self.obtener_coordenadas(punto)
            distancia = float(punto.attrib['distancia'])

            kml.addPlacemark(
                f'Punto anónimo {indice}',
                f'Distancia: {distancia} km. Altitud: {alt} m',
                lon, lat, alt,
                'estiloAmarillo'
            )

            recorrido.append(
                (distancia, f'{lon},{lat},{alt}')
            )

        hitos = etapa.findall('ns:hitos/ns:hito', ns)

        for hito in hitos:

            lon, lat, alt = self.obtener_coordenadas(hito)
            distancia = float(hito.attrib['distancia'])

            tipo = hito.find('ns:tipo', ns).text
            categoria = hito.find('ns:categoría', ns).text

            if tipo.lower() == 'sprint':
                estilo = 'estiloAzul'
            else:
                estilo = 'estiloVerde'

            kml.addPlacemark(
                f'{tipo} - {categoria}',
                f'Kilómetro {distancia}. Altitud: {alt} m',
                lon, lat, alt,
                estilo
            )

            recorrido.append(
                (distancia, f'{lon},{lat},{alt}')
            )

        meta = etapa.find('ns:datosMeta', ns)

        lon, lat, alt = self.obtener_coordenadas(meta)

        kml.addPlacemark(
            meta.text,
            f'Punto de llegada. Altitud: {alt} m',
            lon, lat, alt,
            'estiloRojo'
        )

        recorrido.append(
            (longitud, f'{lon},{lat},{alt}')
        )

        recorrido = sorted(dict(recorrido).items())

        coordenadas = [
            coordenada for distancia, coordenada in recorrido
        ]

        kml.addLineString(nombre, coordenadas)

        kml.escribir(archivo_kml)

        print(f"Archivo '{archivo_kml}' generado correctamente.")
        print(f"Puntos del recorrido: {len(coordenadas)}")


if __name__ == "__main__":
    ConversorKml().xml_a_kml(
        "etapaEsquema.xml",
        "etapa.kml"
    )