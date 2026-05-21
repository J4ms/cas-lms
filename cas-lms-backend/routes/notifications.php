<?php
$db     = getDB();
$method = getMethod();

// GET /notifications?userId=X
if ($method === 'GET' && $id === null) {
    $where  = [];
    $params = [];
    $types  = '';

    if (!empty($_GET['userId'])) {
        $where[]  = 'user_id = ?';
        $params[] = (int)$_GET['userId'];
        $types   .= 'i';
    }

    $sql = 'SELECT id, user_id, title, message, type, is_read, created_at FROM notifications';
    if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);
    $sql .= ' ORDER BY created_at DESC';

    $stmt = $db->prepare($sql);
    if ($params) $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    $db->close();
    respond(rowsToCamel($rows));
}

// GET /notifications/:id
if ($method === 'GET' && $id !== null) {
    // Handle read-all: GET /notifications/read-all/:userId — not used but kept for safety
    $stmt = $db->prepare('SELECT id, user_id, title, message, type, is_read, created_at FROM notifications WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    $db->close();
    if (!$row) respondError('Notification not found', 404);
    respond(toCamel($row));
}

// POST /notifications
if ($method === 'POST') {
    $b         = getBody();
    $userId    = (int)($b['userId'] ?? 0);
    $title     = $b['title'] ?? '';
    $message   = $b['message'] ?? '';
    $type      = $b['type'] ?? 'system';
    $isRead    = (int)($b['isRead'] ?? $b['read'] ?? 0);
    $createdAt = $b['createdAt'] ?? date('Y-m-d H:i:s');

    $stmt = $db->prepare('INSERT INTO notifications (user_id, title, message, type, is_read, created_at) VALUES (?,?,?,?,?,?)');
    $stmt->bind_param('isssss', $userId, $title, $message, $type, $isRead, $createdAt);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT id, user_id, title, message, type, is_read, created_at FROM notifications WHERE id = ?');
    $stmt2->bind_param('i', $newId);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    $db->close();
    respond(toCamel($row), 201);
}

// PATCH /notifications/read-all/:userId  — mark all as read for a user
if (($method === 'PATCH' || $method === 'PUT') && $action === 'read-all' && $id !== null) {
    $stmt = $db->prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->close();
    $db->close();
    respond(['success' => true]);
}

// PATCH /notifications/:id
if (($method === 'PATCH' || $method === 'PUT') && $id !== null) {
    $b      = getBody();
    $sets   = [];
    $params = [];
    $types  = '';

    // Accept both isRead and read for compatibility
    if (array_key_exists('isRead', $b) || array_key_exists('read', $b)) {
        $val      = $b['isRead'] ?? $b['read'];
        $sets[]   = 'is_read = ?';
        $params[] = (int)$val;
        $types   .= 'i';
    }
    if (array_key_exists('title', $b)) {
        $sets[]   = 'title = ?';
        $params[] = $b['title'];
        $types   .= 's';
    }
    if (array_key_exists('message', $b)) {
        $sets[]   = 'message = ?';
        $params[] = $b['message'];
        $types   .= 's';
    }

    if (!$sets) respondError('Nothing to update');
    $params[] = $id;
    $types   .= 'i';
    $stmt = $db->prepare('UPDATE notifications SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT id, user_id, title, message, type, is_read, created_at FROM notifications WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    $db->close();
    respond(toCamel($row));
}

$db->close();
respondError('Method not allowed', 405);
