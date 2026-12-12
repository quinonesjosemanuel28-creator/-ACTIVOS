<?php
/**
 * Ejemplo de configuración del formulario de contacto.
 *
 * NO va en public_html. En Hostinger, subirlo como:
 *   /home/<usuario>/domains/plusactivosholding.com/activos-privado/contacto-config.php
 * (una carpeta al lado de public_html, no adentro).
 *
 * En esa misma carpeta el endpoint guarda consultas.csv: es el registro
 * de todas las consultas, aunque el email falle.
 */
return [
    // Remitente: tiene que ser una casilla del dominio del sitio (SPF/DKIM).
    'remitente' => 'web@plusactivosholding.com',

    // Destino por perfil. '*' se usa para cualquier perfil sin destino propio.
    'destinos' => [
        '*'         => 'holdingmasactivos@xn--estherxfusin-bib.com', // = holdingmasactivos@estherxfusión.com (dominio con tilde, en ASCII)
        // 'inversion' => 'direccion@plusactivosholding.com',
        // 'alianza'   => 'direccion@plusactivosholding.com',
        // 'prensa'    => 'prensa@plusactivosholding.com',
    ],

    // Consultas máximas por IP y por hora.
    'max_por_hora' => 5,
];
