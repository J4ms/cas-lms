<?php
// GET /media/avatar/:filename — serve uploaded avatar (fallback if static file not served)

if (getMethod() !== 'GET') {
    respondError('Method not allowed', 405);
}

$filename = $segments[2] ?? ($segments[1] ?? '');
if ($filename === '' || $filename === 'avatar') {
    respondError('Filename required', 400);
}

$filename = basename($filename);
if (!preg_match('/^[0-9]+_[0-9]+\.(jpe?g|png|gif|webp)$/i', $filename)) {
    respondError('Invalid filename', 400);
}

$path = __DIR__ . '/../uploads/avatars/' . $filename;
if (!is_file($path)) {
    respondError('Avatar not found', 404);
}

$mime = match (strtolower(pathinfo($filename, PATHINFO_EXTENSION))) {
    'png'  => 'image/png',
    'gif'  => 'image/gif',
    'webp' => 'image/webp',
    default => 'image/jpeg',
};

header('Content-Type: ' . $mime);
header('Cache-Control: public, max-age=86400');
readfile($path);
exit;
