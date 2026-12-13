<?php
/**
 * +Activos Holding — endpoint del formulario de contacto institucional.
 *
 * Hosting: Hostinger (Apache + PHP). Recibe POST del formulario y:
 *   1. valida del lado del servidor (no confía en el navegador),
 *   2. descarta spam (honeypot, envío en menos de 3 s, límite por IP),
 *   3. guarda SIEMPRE la consulta en un registro privado (CSV) fuera de public_html,
 *   4. la reenvía por email al destino según el perfil, si está configurado.
 *
 * Configuración (fuera del repositorio y fuera de public_html):
 *   ../../activos-privado/contacto-config.php  →  ver contacto-config.example.php
 */

declare(strict_types=1);

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

// El formulario con JS pide JSON; sin JS (envío clásico) devolvemos una página simple.
$quiereJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function responder(int $codigo, array $cuerpo): void
{
    global $quiereJson;
    http_response_code($codigo);
    if ($quiereJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($cuerpo, JSON_UNESCAPED_UNICODE);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    $ok = !empty($cuerpo['ok']);
    $texto = $ok
        ? 'Recibimos tu consulta. Una persona del equipo te va a responder por email en los próximos días hábiles.'
        : htmlspecialchars((string) ($cuerpo['error'] ?? 'No pudimos enviar tu consulta.'), ENT_QUOTES, 'UTF-8');
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<meta name="robots" content="noindex"><title>Contacto · +Activos Holding</title>'
        . '<style>body{font-family:system-ui,sans-serif;background:#F8F7F3;color:#0A1F44;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}'
        . 'main{max-width:520px}h1{font-size:26px;margin:0 0 12px}a{color:#0A1F44;font-weight:700}</style></head><body><main>'
        . '<h1>' . ($ok ? 'Consulta enviada' : 'No pudimos enviar tu consulta') . '</h1><p>' . $texto . '</p>'
        . '<p><a href="/#contacto">← Volver al sitio</a></p></main></body></html>';
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    responder(405, ['ok' => false, 'error' => 'Método no permitido.']);
}

// --- Configuración --------------------------------------------------------
$dirPrivado = getenv('ACTIVOS_PRIVADO') ?: dirname(__DIR__, 2) . '/activos-privado';
$config = [
    'destinos'   => [],          // perfil => email ('*' = por defecto)
    'remitente'  => '',          // From: debe ser del dominio del sitio
    'max_por_hora' => 5,
];
// Valores por defecto publicados con el sitio (solo direcciones, sin secretos).
if (is_file(__DIR__ . '/contacto-config.php')) {
    $config = array_merge($config, (array) require __DIR__ . '/contacto-config.php');
}
// La configuración privada del servidor, si existe, pisa a la publicada.
if (is_file($dirPrivado . '/contacto-config.php')) {
    $config = array_merge($config, (array) require $dirPrivado . '/contacto-config.php');
}

// --- Origen: solo aceptamos envíos desde nuestro propio dominio -------------
$origen = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$origenHost = parse_url($origen, PHP_URL_HOST) . (parse_url($origen, PHP_URL_PORT) ? ':' . parse_url($origen, PHP_URL_PORT) : '');
if ($origen !== '' && strcasecmp($origenHost, $host) !== 0) {
    responder(403, ['ok' => false, 'error' => 'Origen no permitido.']);
}

// --- Antispam ---------------------------------------------------------------
$campo = static fn(string $k, int $max): string =>
    mb_substr(trim(str_replace(["\r", "\0"], '', (string) ($_POST[$k] ?? ''))), 0, $max);

// Honeypot: un humano no ve ni completa este campo. Respondemos "ok" para no dar pistas.
if ($campo('web', 200) !== '') {
    responder(200, ['ok' => true]);
}
// Trampa de tiempo: el formulario se completa en más de 3 segundos.
// Solo aplica si vino la marca (la pone el JS); sin JS quedan honeypot, origen y límite por IP.
$t = (int) ($_POST['t'] ?? 0);
$transcurrido = (int) floor(microtime(true) * 1000) - $t;
if ($t > 0 && $transcurrido < 3000) {
    responder(422, ['ok' => false, 'error' => 'No pudimos validar el envío. Vuelve a intentarlo.']);
}

// Límite por IP (ventana de una hora), guardado en el directorio privado.
$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$ipHash = hash('sha256', $ip . '|activos');
if (!is_dir($dirPrivado)) {
    @mkdir($dirPrivado, 0750, true);
}
$archivoLimite = $dirPrivado . '/limite-' . substr($ipHash, 0, 16) . '.json';
$ahora = time();
$envios = [];
if (is_file($archivoLimite)) {
    $envios = array_filter((array) json_decode((string) file_get_contents($archivoLimite), true), static fn($ts) => $ts > $ahora - 3600);
}
if (count($envios) >= (int) $config['max_por_hora']) {
    responder(429, ['ok' => false, 'error' => 'Recibimos varias consultas desde tu conexión. Intenta nuevamente más tarde.']);
}

// --- Validación ---------------------------------------------------------------
$perfiles = [
    'servicios'  => 'Quiero conocer los servicios',
    'empresario' => 'Soy empresario financiero',
    'alianza'    => 'Alianza estratégica',
    'inversion'  => 'Oportunidades de inversión',
    'prensa'     => 'Prensa y comunicación',
    'otro'       => 'Otras consultas',
];
$datos = [
    'perfil'   => $campo('perfil', 20),
    'nombre'   => $campo('nombre', 120),
    'email'    => $campo('email', 160),
    'telefono' => $campo('telefono', 40),
    'pais'     => $campo('pais', 60),
    'empresa'  => $campo('empresa', 160),
    'mensaje'  => mb_substr(trim((string) ($_POST['mensaje'] ?? '')), 0, 3000),
];
$errores = [];
if (!isset($perfiles[$datos['perfil']])) $errores[] = 'perfil';
if (mb_strlen($datos['nombre']) < 2) $errores[] = 'nombre';
if (!filter_var($datos['email'], FILTER_VALIDATE_EMAIL)) $errores[] = 'email';
if ($datos['pais'] === '') $errores[] = 'pais';
if (mb_strlen($datos['mensaje']) < 10) $errores[] = 'mensaje';
if (($_POST['consentimiento'] ?? '') !== 'si') $errores[] = 'consentimiento';
if ($errores) {
    responder(422, ['ok' => false, 'error' => 'Revisa los campos marcados.', 'campos' => $errores]);
}

// --- 1. Registro privado (nunca se pierde una consulta) -----------------------
$registro = $dirPrivado . '/consultas.csv';
$nuevo = !is_file($registro);
$fh = @fopen($registro, 'ab');
$guardado = false;
if ($fh) {
    flock($fh, LOCK_EX);
    if ($nuevo) fputcsv($fh, ['fecha', 'perfil', 'nombre', 'email', 'telefono', 'pais', 'empresa', 'mensaje', 'ip_hash']);
    // Prefijo ' para que una celda no se interprete como fórmula al abrir en Excel.
    $seguro = static fn(string $v): string => preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v;
    $guardado = fputcsv($fh, array_map($seguro, [date('c'), $datos['perfil'], $datos['nombre'], $datos['email'], $datos['telefono'], $datos['pais'], $datos['empresa'], $datos['mensaje'], substr($ipHash, 0, 16)])) !== false;
    flock($fh, LOCK_UN);
    fclose($fh);
}

// --- 2. Email al área correspondiente -----------------------------------------
$destino = $config['destinos'][$datos['perfil']] ?? ($config['destinos']['*'] ?? '');
$enviado = false;
if ($destino !== '' && $config['remitente'] !== '') {
    $asunto = '[Web] ' . $perfiles[$datos['perfil']] . ' — ' . $datos['nombre'];
    $cuerpo = "Nueva consulta desde plusactivosholding.com\n\n"
        . 'Motivo:   ' . $perfiles[$datos['perfil']] . "\n"
        . 'Nombre:   ' . $datos['nombre'] . "\n"
        . 'Email:    ' . $datos['email'] . "\n"
        . 'Teléfono: ' . ($datos['telefono'] ?: '—') . "\n"
        . 'País:     ' . $datos['pais'] . "\n"
        . 'Empresa:  ' . ($datos['empresa'] ?: '—') . "\n\n"
        . "Mensaje:\n" . $datos['mensaje'] . "\n";
    $headers = [
        'From: +Activos Holding <' . $config['remitente'] . '>',
        'Reply-To: ' . $datos['email'],
        'Content-Type: text/plain; charset=UTF-8',
        'X-Mailer: activos-web',
    ];
    // -f fija el remitente del sobre en la casilla del dominio (alinea SPF/DMARC).
    $enviado = @mail($destino, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $cuerpo, implode("\r\n", $headers), '-f' . $config['remitente']);
}

if (!$guardado && !$enviado) {
    responder(503, ['ok' => false, 'error' => 'No pudimos registrar tu consulta en este momento. Intenta nuevamente más tarde.']);
}

$envios[] = $ahora;
@file_put_contents($archivoLimite, json_encode(array_values($envios)), LOCK_EX);

responder(200, ['ok' => true]);
