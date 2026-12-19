<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = 'localhost';
        $this->username = 'DBUSERSEW';
        $this->password = 'DBPSWDSEW';
        $this->database = 'lavuelta2026';
        mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "/scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $conexion->multi_query($this->leerScriptSQL('crearBD-Lavuelta2026.sql'));
            do {
                $resultado = $conexion->store_result();
                if ($resultado) $resultado->free();
            } while ($conexion->more_results() && $conexion->next_result());
            return 'Base de datos creada.';
        } catch (Exception $e) {
            return 'Error: ' . $e->getMessage();
        } finally {
            if ($conexion) {
                $conexion->close();
            }
        }
    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $conexion->multi_query($this->leerScriptSQL('borrarBD-Lavuelta2026.sql'));
            do {
                $resultado = $conexion->store_result();
                if ($resultado) $resultado->free();
            } while ($conexion->more_results() && $conexion->next_result());
            return 'Base de datos borrada.';
        } catch (Exception $e) {
            return 'Error: ' . $e->getMessage();
        } finally {
            if ($conexion) {
                $conexion->close();
            }
        }
    }
    
    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $conexion->multi_query($this->leerScriptSQL('reinicializarBD-Lavuelta2026.sql'));
            do {
                $resultado = $conexion->store_result();
                if ($resultado) $resultado->free();
            } while ($conexion->more_results() && $conexion->next_result());
            return 'Base de datos inicializada.';
        } catch (Exception $e) {
            return 'Error: ' . $e->getMessage();
        } finally {
            if ($conexion) {
                try { $conexion->query("SET FOREIGN_KEY_CHECKS = 1"); } finally { $conexion->close(); }
            }
        }
    }
    
    /* Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $archivo = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $conexion->begin_transaction();
            $archivo = fopen(__DIR__ . '/etapas.csv', 'r');
            if (!$archivo) throw new Exception('No se pudo abrir etapas.csv');
            fgetcsv($archivo, 0, ';', '"', '');
            $stmt = $conexion->prepare($this->leerScriptSQL('insertarEtapa.sql'));
            while (($fila = fgetcsv($archivo, 0, ';', '"', '')) !== false) {
                if ($fila === [null]) continue;
                [$numero, $fecha, $salida, $llegada, $distancia] = $fila;
                $km = (float) str_replace(',', '.', $distancia);
                $stmt->bind_param('isssd', $numero, $fecha, $salida, $llegada, $km);
                $stmt->execute();
            }
            $stmt->close();
            $conexion->commit();
            return 'Datos cargados correctamente.';
        } catch (Exception $e) {
            if ($conexion) $conexion->rollback();
            return 'Error: ' . $e->getMessage();
        } finally {
            if (is_resource($archivo)) fclose($archivo);
            if ($conexion) $conexion->close();
        }
    }

    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $conexion->begin_transaction();
            $contenido = file_get_contents(__DIR__ . '/../js/lavuelta.json');
            if ($contenido === false) throw new Exception('No se pudo leer lavuelta.json');
            $datos = json_decode($contenido, true, 512, JSON_THROW_ON_ERROR);
            $equipo = $conexion->prepare($this->leerScriptSQL('insertarEquipo.sql'));
            $corredor = $conexion->prepare($this->leerScriptSQL('insertarCorredor.sql'));
            $id = 0;
            foreach ($datos['equipos'] as $fila) {
                $id++;
                $equipo->bind_param('iss', $id, $fila['codigo_uci'], $fila['nombre']);
                $equipo->execute();
                foreach ($fila['corredores'] as $c) {
                    $nombre = $c['nombre'] . ' ' . $c['apellidos'];
                    $corredor->bind_param('issi', $c['dorsal'], $nombre, $c['nacionalidad_codigo'], $id);
                    $corredor->execute();
                }
            }
            $equipo->close();
            $corredor->close();
            $conexion->commit();
            return 'Datos cargados correctamente.';
        } catch (Exception $e) {
            if ($conexion) $conexion->rollback();
            return 'Error: ' . $e->getMessage();
        } finally {
            if ($conexion) $conexion->close();
        }
    }

    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $conexion->begin_transaction();
            $contenido = file_get_contents(__DIR__ . '/abandonos.xml');
            if ($contenido === false) throw new Exception('No se pudo leer abandonos.xml');
            $xml = new SimpleXMLElement($contenido);
            $stmt = $conexion->prepare($this->leerScriptSQL('insertarAbandono.sql'));
            foreach ($xml->etapa as $etapa) {
                $numero = (int) $etapa['numero'];
                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono['dorsal'];
                    $motivo = (string) $abandono;
                    $stmt->bind_param('iis', $dorsal, $numero, $motivo);
                    $stmt->execute();
                }
            }
            $stmt->close();
            $conexion->commit();
            return 'Datos cargados correctamente.';
        } catch (Exception $e) {
            if ($conexion) $conexion->rollback();
            return 'Error: ' . $e->getMessage();
        } finally {
            if ($conexion) $conexion->close();
        }
    }

    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa !== 21) {
            return (new ScraperVuelta($this->urlBaseEtapa . $numEtapa))->procesar();
        }
        $archivo = null;
        try {
            $archivo = fopen(__DIR__ . '/etapa21.csv', 'r');
            if (!$archivo) throw new Exception('No se pudo abrir etapa21.csv');
            fgetcsv($archivo, 0, ';', '"', '');
            $datos = [];
            while (($fila = fgetcsv($archivo, 0, ';', '"', '')) !== false) {
                if ($fila === [null]) continue;
                $datos[] = new Corredor(...$fila);
            }
            return $datos;
        } catch (Exception $e) {
            throw new Exception('Error leyendo etapa 21: ' . $e->getMessage(), 0, $e);
        } finally {
            if (is_resource($archivo)) fclose($archivo);
        }
    }
    
    /* Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        $conexion = null;
        try {
            if ($etapa < 1 || $etapa > 21) throw new Exception('Etapa no válida.');
            set_time_limit(0);
            $datos = [];
            for ($i = 1; $i <= $etapa; $i++) {
                $datos[$i] = array_filter($this->descargarDatosEtapa($i),
                    fn($c) => (int) $c->dorsal > 0 && (int) $c->puesto > 0);
                if (!$datos[$i]) {
                    unset($datos[$i]);
                    continue;
                }
            }
            $conexion = $this->conectarBaseDatos();
            $conexion->begin_transaction();
            // DELETE permite recuperar los datos anteriores si falla alguna inserción.
            $conexion->query('DELETE FROM clasificacion_etapa');
            $stmt = $conexion->prepare($this->leerScriptSQL('insertarClasificacionEtapa.sql'));
            foreach ($datos as $numero => $corredores) {
                foreach ($corredores as $c) {
                    $dorsal = (int) $c->dorsal;
                    $puesto = (int) $c->puesto;
                    $tiempo = $this->tiempoEnSegundos($c->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($c->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($c->penalizacion);
                    $stmt->bind_param('iiiiii', $numero, $dorsal, $puesto, $tiempo, $bonificacion, $penalizacion);
                    $stmt->execute();
                }
            }
            $stmt->close();
            $conexion->commit();
            return 'Clasificaciones cargadas hasta la etapa ' . $etapa;
        } catch (Exception $e) {
            if ($conexion) $conexion->rollback();
            return 'Error: ' . $e->getMessage();
        } finally {
            if ($conexion) $conexion->close();
        }
    }
    
    /* Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $resultado = $conexion->query($this->leerScriptSQL('consultarUltimaEtapa.sql'));
            $etapa = (int) $resultado->fetch_assoc()['ultima'];
            $resultado->free();
            return [
                'etapaActual' => $etapa,
                'infoEtapa' => $etapa ? $this->obtenerInfoEtapa($conexion, $etapa) : '',
                'etapa' => $etapa ? $this->obtenerClasificacionEtapaIndividual($conexion, $etapa) : [],
                'general' => $etapa ? $this->obtenerClasificacionGeneral($conexion, $etapa) : [],
                'equipos' => $etapa ? $this->obtenerClasificacionEquipos($conexion, $etapa) : []
            ];
        } catch (Exception $e) {
            throw new Exception('Error consultando clasificaciones: ' . $e->getMessage(), 0, $e);
        } finally {
            if ($conexion) $conexion->close();
        }
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $filas = $this->consultar($conexion, 'consultarInfoEtapa.sql', $etapa);
        if (!$filas) return '';
        $fila = $filas[0];
        return $fila['salida'] . ' > ' . $fila['llegada'] . ' - ' . date('d/m/Y', strtotime($fila['fecha']));
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        return $this->consultar($conexion, 'consultarClasificacionEtapa.sql', $etapa);
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $filas = $this->consultar($conexion, 'consultarClasificacionGeneral.sql', $hastaEtapa, $hastaEtapa);
        foreach ($filas as $i => &$fila) {
            $fila['posicion'] = $i + 1;
            $fila['tiempo'] = $this->formatearTiempo((int) $fila['total_segundos']);
        }
        return $filas;
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $filas = $this->consultar($conexion, 'consultarClasificacionEquipos.sql', $hastaEtapa);
        // Contar únicamente las etapas con clasificación almacenada.
        $stmt = $conexion->prepare('SELECT COUNT(DISTINCT etapa) AS total FROM clasificacion_etapa WHERE etapa <= ?');
        try {
            $stmt->bind_param('i', $hastaEtapa);
            $stmt->execute();
            $numeroEtapas = (int) $stmt->get_result()->fetch_assoc()['total'];
        } finally {
            $stmt->close();
        }
        $grupos = [];
        $equipos = [];
        foreach ($filas as $fila) {
            $id = $fila['id_equipo'];
            $grupos[$id][$fila['etapa']][] = (int) $fila['tiempo_segundos'];
            $equipos[$id] = ['codigo_uci' => $fila['codigo_uci'], 'equipo' => $fila['equipo']];
        }
        $clasificacion = [];
        foreach ($grupos as $id => $etapas) {
            if (count($etapas) !== $numeroEtapas) continue;
            $total = 0;
            foreach ($etapas as $tiempos) {
                if (count($tiempos) < 3) continue 2;
                sort($tiempos, SORT_NUMERIC);
                $total += array_sum(array_slice($tiempos, 0, 3));
            }
            $clasificacion[] = $equipos[$id] + ['total' => $total, 'tiempo' => $this->formatearTiempo($total)];
        }
        usort($clasificacion, fn($a, $b) => $a['total'] <=> $b['total']);
        foreach ($clasificacion as $i => &$fila) $fila['posicion'] = $i + 1;
        return $clasificacion;
    }


    /* Ejecuta una consulta preparada y devuelve las filas asociativas. */
    private function consultar(mysqli $conexion, string $script, int ...$parametros): array
    {
        $stmt = $conexion->prepare($this->leerScriptSQL($script));
        try {
            $stmt->bind_param(str_repeat('i', count($parametros)), ...$parametros);
            $stmt->execute();
            return $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
        } finally {
            $stmt->close();
        }
    }

    private function formatearTiempo(int $segundos): string
    {
        return sprintf('%02d:%02d:%02d', intdiv($segundos, 3600), intdiv($segundos % 3600, 60), $segundos % 60);
    }

    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos