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
    <meta charset="UTF-8">
    <title>LaVuelta2026: Administración</title>

    <meta name="author" content="Alejandro Tellado">
    <meta name="description"
          content="Zona privada de administración de la base de datos del proyecto LaVuelta2026">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <!-- Favicon del proyecto -->
    <link rel="icon" type="image/x-icon"
          href="../multimedia/favicon.ico">

    <!-- Enlace a las hojas de estilo -->
    <link rel="stylesheet" type="text/css"
          href="../estilo/estilo.css">

    <link rel="stylesheet" type="text/css"
          href="../estilo/layout.css">

    <script src="../js/menu.js" defer></script>
    <script src="../js/buscador.js" defer></script>
</head>

<body>
    <header>
        <h1>
            <a title="Página principal" href="../index.html">
                LaVuelta2026
            </a>
        </h1>

        <button type="button"
                aria-label="Abrir menú de navegación"
                aria-expanded="false">
            &#9776;
        </button>

        <nav>
            <a title="Página principal"
               href="../index.html">Inicio</a>

            <a title="Página del ciclista asignado"
               href="../ciclista.html">Ciclista</a>

            <a title="Página del equipo asignado"
               href="../equipo.html">Equipo</a>

            <a title="Página de la etapa asignada"
               href="../etapa.html">Etapa</a>

            <a title="Página de la meteorología de la etapa"
               href="../meteorologia.html">Meteorología</a>

            <a title="Página de la clasificación"
               href="../clasificaciones.php">Clasificaciones</a>

            <a title="Página de juegos"
               href="../juegos.html">Juegos</a>

            <a title="Página para ayuda al usuario"
               href="../ayuda.html">Ayuda</a>
        </nav>
    </header>

    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda">
                <img src="../multimedia/buscador.png"
                     alt="icono lupa"
                     width="16"
                     height="16">
            </label>

            <input type="search"
                   id="busqueda"
                   aria-label="Buscar"
                   placeholder="Buscar...">
        </search>

        <a href="admin.php"
           title="Zona privada de administración"
           aria-current="page">

            <img src="../multimedia/admin.png"
                 alt="icono admin"
                 width="16"
                 height="16">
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