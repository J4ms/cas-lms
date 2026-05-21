<?php
function respond(mixed $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function respondError(string $message, int $code = 400): void {
    respond(['error' => $message], $code);
}

function getBody(): array {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function getMethod(): string {
    return $_SERVER['REQUEST_METHOD'];
}

/** Base URL path for this API (e.g. /cas-lms-backend) */
function getApiBasePath(): string {
    $base = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? ''));
    return rtrim($base, '/');
}

/** Full public URL for a path under the API (e.g. /uploads/avatars/x.jpg) */
function buildPublicUrl(string $relativePath): string {
    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host     = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $path     = getApiBasePath() . '/' . ltrim(str_replace('\\', '/', $relativePath), '/');
    return $protocol . '://' . $host . $path;
}

/** Parse route segments from REQUEST_URI (works with XAMPP rewrites) */
function parseRequestSegments(): array {
    $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?? '/';
    $uri = str_replace('\\', '/', $uri);
    $base = getApiBasePath();
    if ($base !== '' && str_starts_with($uri, $base)) {
        $uri = substr($uri, strlen($base));
    }
    $uri = trim($uri, '/');
    if (str_starts_with($uri, 'index.php')) {
        $uri = trim(substr($uri, strlen('index.php')), '/');
    }
    return $uri === '' ? [] : explode('/', $uri);
}

/** Store relative avatar path in DB; return full URL for clients */
function avatarStoragePath(string $filename): string {
    return '/uploads/avatars/' . $filename;
}

function avatarPublicUrl(?string $stored): string {
    if ($stored === null || $stored === '') {
        return '';
    }
    $stored = trim($stored);
    if (preg_match('#^https?://#i', $stored)) {
        if (preg_match('#(/uploads/avatars/[^/?#]+)#i', $stored, $m)) {
            return buildPublicUrl($m[1]);
        }
        return $stored;
    }
    if (!str_starts_with($stored, '/')) {
        $stored = avatarStoragePath($stored);
    }
    return buildPublicUrl($stored);
}

// Converts snake_case DB row keys to camelCase for the frontend
function toCamel(array $row): array {
    $out = [];
    foreach ($row as $key => $value) {
        $camel = lcfirst(str_replace('_', '', ucwords($key, '_')));
        if ($key === 'avatar' && is_string($value) && $value !== '') {
            $out[$camel] = avatarPublicUrl($value);
        } elseif (in_array($key, ['tags', 'questions', 'answers']) && is_string($value)) {
            $decoded = json_decode($value, true);
            $out[$camel] = $decoded !== null ? $decoded : $value;
        } else {
            $out[$camel] = $value;
        }
    }
    return $out;
}

function rowsToCamel(array $rows): array {
    return array_map('toCamel', $rows);
}

// Map camelCase body keys to snake_case DB columns
function toSnake(string $key): string {
    return strtolower(preg_replace('/[A-Z]/', '_$0', $key));
}
