<?php
// Recibe el mensaje del formulario de contacto y lo manda al correo personal con Resend.
// La clave vive en config.php, que GitHub Actions escribe en cada deploy desde el secreto RESEND_API_KEY.

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function responder($codigo, $datos) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(405, ['ok' => false, 'error' => 'metodo']);

$config = @include __DIR__ . '/config.php';
if (!is_array($config)) $config = [];

$entrada = json_decode(file_get_contents('php://input'), true);
if (!is_array($entrada)) responder(400, ['ok' => false, 'error' => 'datos']);

// Campo trampa: una persona no lo ve ni lo llena; un robot sí.
if (!empty($entrada['sitio'])) responder(200, ['ok' => true]);

$mensaje = trim((string)($entrada['mensaje'] ?? ''));
$contacto = trim((string)($entrada['contacto'] ?? ''));
if ($mensaje === '' || $contacto === '') responder(400, ['ok' => false, 'error' => 'faltan']);
if (mb_strlen($mensaje) > 4000 || mb_strlen($contacto) > 200) responder(400, ['ok' => false, 'error' => 'largo']);

// Máximo 5 mensajes por hora desde una misma IP.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'sin-ip';
$registro = sys_get_temp_dir() . '/patgsj-contacto-' . md5($ip);
$ahora = time();
$envios = array_filter(array_map('intval', @file($registro, FILE_IGNORE_NEW_LINES) ?: []), fn($t) => $t > $ahora - 3600);
if (count($envios) >= 5) responder(429, ['ok' => false, 'error' => 'limite']);

$esCorreo = filter_var($contacto, FILTER_VALIDATE_EMAIL) !== false;
$cuerpo = "Mensaje desde patgsj.cl\n\n" . $mensaje . "\n\n—\nResponder a: " . $contacto . "\nFecha: " . date('d-m-Y H:i');

$destino = $config['destino'] ?? 'patricio.gsj@gmail.com';

// Sin clave de Resend se envía con el correo del propio hosting (mail() de PHP).
if (empty($config['resend_key'])) {
    $cabeceras = [
        'From: Portafolio patgsj.cl <no-responder@patgsj.cl>',
        'Content-Type: text/plain; charset=UTF-8',
        'X-Mailer: patgsj.cl',
    ];
    if ($esCorreo) $cabeceras[] = 'Reply-To: ' . str_replace(["\r", "\n"], '', $contacto);
    $asunto = '=?UTF-8?B?' . base64_encode('Nuevo mensaje desde patgsj.cl') . '?=';
    $enviado = @mail($destino, $asunto, $cuerpo, implode("\r\n", $cabeceras), '-fno-responder@patgsj.cl');
    if (!$enviado) responder(502, ['ok' => false, 'error' => 'envio']);
    $envios[] = $ahora;
    @file_put_contents($registro, implode("\n", $envios));
    responder(200, ['ok' => true]);
}

$correo = [
    'from' => 'Portafolio patgsj.cl <onboarding@resend.dev>',
    'to' => [$destino],
    'subject' => 'Nuevo mensaje desde patgsj.cl',
    'text' => $cuerpo,
];
if ($esCorreo) $correo['reply_to'] = $contacto;

$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $config['resend_key'], 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode($correo, JSON_UNESCAPED_UNICODE),
]);
curl_exec($ch);
$estado = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($estado < 200 || $estado >= 300) responder(502, ['ok' => false, 'error' => 'envio']);

$envios[] = $ahora;
@file_put_contents($registro, implode("\n", $envios));
responder(200, ['ok' => true]);
