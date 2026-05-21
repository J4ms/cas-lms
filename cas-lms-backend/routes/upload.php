<?php
// POST /upload/avatar/:userId
// Accepts multipart/form-data with field "avatar" (image file)
// Returns { avatarUrl: "http://..." }

if (getMethod() !== 'POST') respondError('Method not allowed', 405);
if ($id === null) respondError('User ID required', 400);

// Validate file exists in request
if (empty($_FILES['avatar'])) {
    respondError('No file uploaded. Use field name "avatar"', 400);
}

$file    = $_FILES['avatar'];
$allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
$maxSize = 5 * 1024 * 1024; // 5 MB

// Check for upload errors
if ($file['error'] !== UPLOAD_ERR_OK) {
    respondError('Upload error code: ' . $file['error'], 400);
}

// Validate MIME type (allow octet-stream from some mobile clients)
$finfo    = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$clientType = $file['type'] ?? '';
if (!in_array($mimeType, $allowed, true)) {
    if (in_array($clientType, $allowed, true)) {
        $mimeType = $clientType;
    } elseif ($mimeType === 'application/octet-stream' && preg_match('/\.(jpe?g|png|gif|webp)$/i', $file['name'] ?? '')) {
        $mimeType = match (strtolower(pathinfo($file['name'], PATHINFO_EXTENSION))) {
            'png'  => 'image/png',
            'gif'  => 'image/gif',
            'webp' => 'image/webp',
            default => 'image/jpeg',
        };
    } else {
        respondError('Invalid file type. Only JPEG, PNG, GIF, WEBP allowed.', 400);
    }
}

// Validate file size
if ($file['size'] > $maxSize) {
    respondError('File too large. Maximum size is 5MB.', 400);
}

// Build upload directory path
$uploadDir = __DIR__ . '/../uploads/avatars/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Delete old avatar file for this user if it exists
$db = getDB();
$stmt = $db->prepare('SELECT avatar FROM users WHERE id = ? LIMIT 1');
$stmt->bind_param('i', $id);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if ($row && !empty($row['avatar'])) {
    // Extract filename from URL and delete
    $oldFile = $uploadDir . basename($row['avatar']);
    if (file_exists($oldFile)) {
        unlink($oldFile);
    }
}

// Generate unique filename: userId_timestamp.ext
$ext      = match($mimeType) {
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/gif'  => 'gif',
    'image/webp' => 'webp',
    default      => 'jpg',
};
$filename = $id . '_' . time() . '.' . $ext;
$destPath = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $destPath)) {
    respondError('Failed to save file', 500);
}

// Store relative path in DB; return full URL for current request host (works on web + mobile)
$storedPath = avatarStoragePath($filename);
$avatarUrl  = avatarPublicUrl($storedPath);

$stmt2 = $db->prepare('UPDATE users SET avatar = ? WHERE id = ?');
$stmt2->bind_param('si', $storedPath, $id);
$stmt2->execute();
$stmt2->close();
$db->close();

respond(['avatarUrl' => $avatarUrl, 'path' => $storedPath]);
