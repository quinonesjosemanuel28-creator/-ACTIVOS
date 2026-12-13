<?php
/**
 * Destinos del formulario de contacto, publicados con el sitio.
 * Solo direcciones (no hay contraseñas: el envío usa mail() del hosting).
 * Un activos-privado/contacto-config.php en el servidor, fuera de public_html, pisa estos valores.
 */
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) {
    http_response_code(404);
    exit;
}
return [
    // Remitente: casilla real del dominio, para que SPF/DKIM/DMARC alineen.
    'remitente' => 'contacto@plusactivosholding.com',
    // Destino por perfil; '*' para cualquier perfil sin destino propio.
    'destinos' => [
        '*' => 'contacto@plusactivosholding.com',
    ],
];
