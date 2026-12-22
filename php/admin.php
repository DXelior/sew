<?php
// Declarar el uso estricto de tipos
declare(strict_types=1);

// Cargar controladorAdmin.php
require_once __DIR__ . '/controladorAdmin.php';

// Crear instancia de la clase ControladorAdmin
$controlador = new ControladorAdmin();

// Invocar al método para obtener el contenido completo
// que se incorpora al main de Administración
$contenidoMain = $controlador->obtenerContenidoMain();
?>
<!DOCTYPE HTML>
<html lang="es">

<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8"/>
    <title>LaVuelta2026: Administración</title>

    <meta name="author" content="Alejandro Tellado"/>
    <meta name="description"
          content="Zona privada de administración de la base de datos del proyecto LaVuelta2026"/>

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0"/>

    <!-- Favicon del proyecto -->
    <link rel="icon" type="image/x-icon"
          href="../multimedia/favicon.ico"/>

    <!-- Enlace a las hojas de estilo -->
    <link rel="stylesheet" type="text/css"
          href="../estilo/estilo.css"/>

    <link rel="stylesheet" type="text/css"
          href="../estilo/layout.css"/>

    <script src="../js/menu.js" defer></script>
    <script src="../js/buscador.js" defer></script>
</head>

<body>
    <header>
        <h1>
            <a title="Página principal" href="../index.html"/>
                LaVuelta2026
            </a>
        </h1>

        <button type="button"
                aria-label="Abrir menú de navegación"
                aria-expanded="false"/>
            &#9776;
        </button>
    <nav>
        <a title="Consulta las imágenes y últimas noticias de La Vuelta 2026" href="../index.html">Inicio</a>
        <a title="Conoce la trayectoria y estadísticas de Gianmarco Garofoli" href="../ciclista.html">Ciclista</a>
        <a title="Descubre el equipo Soudal Quick-Step y sus integrantes" href="../equipo.html">Equipo</a>
        <a title="Consulta el recorrido, perfil e información de la etapa 13" href="../etapa.html">Etapa</a>
        <a title="Consulta las condiciones meteorológicas de la etapa" href="../meteorologia.html">Meteorología</a>
        <a title="Consulta los resultados de las distintas etapas" href="../clasificaciones.php">Clasificaciones</a>
        <a title="Pon a prueba tus conocimientos sobre la etapa 13" href="../juegos.html">Juegos</a>
        <a title="Aprende a navegar y utilizar las funcionalidades de la web" href="../ayuda.html">Ayuda</a>
    </nav>
    </header>

    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda">
                <img src="../multimedia/buscador.png"
                     alt="icono lupa"
                     width="16"
                     height="16"/>
            </label>

            <input type="search" id="busqueda" aria-label="Buscar texto en esta página"
                placeholder="Buscar en esta página" aria-describedby="ayuda-busqueda"/>
            <small id="ayuda-busqueda">
                Busca texto en esta página, no en toda la web. Pulsa Enter para resaltar coincidencias.
            </small>
        </search>

    <a href="admin.php" title="Acceso privado para la administración de la base de datos" aria-current="page">
        <img src="../multimedia/admin.png" alt="icono admin" width="16" height="16" />
        Admin
    </a>
    </div>

    <nav aria-label="migas">
        <ol>
            <li>
                <a title="Página principal"
                   href="../index.html">Inicio</a>
                &gt;&gt; Admin
            </li>
        </ol>
    </nav>

    <main>
        <?= $contenidoMain ?>
    </main>

    <footer>
        <p>Alejandro Tellado</p>

        <address>
            <a href="mailto:UO307746@uniovi.es">
                UO307746@uniovi.es
            </a>
        </address>
    </footer>

</body>
</html>