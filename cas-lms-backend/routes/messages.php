<?php
$db     = getDB();
$method = getMethod();

if ($method === 'GET' && $id === null) {
    $where  = [];
    $params = [];
    $types  = '';

    if (!empty($_GET['senderId'])) {
        $where[]  = 'sender_id = ?';
        $params[] = (int)$_GET['senderId'];
        $types   .= 'i';
    }
    if (!empty($_GET['receiverId'])) {
        $where[]  = 'receiver_id = ?';
        $params[] = (int)$_GET['receiverId'];
        $types   .= 'i';
    }

    $sql = 'SELECT id, sender_id, receiver_id, content, timestamp, is_read AS `read` FROM messages';
    if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);
    $sql .= ' ORDER BY timestamp ASC';

    $stmt = $db->prepare($sql);
    if ($params) $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    respond(rowsToCamel($rows));
}

if ($method === 'GET' && $id !== null) {
    $stmt = $db->prepare('SELECT id, sender_id, receiver_id, content, timestamp, is_read AS `read` FROM messages WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Message not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO messages (sender_id, receiver_id, content, timestamp, is_read) VALUES (?,?,?,?,?)');
    $senderId   = (int)($b['senderId'] ?? 0);
    $receiverId = (int)($b['receiverId'] ?? 0);
    $content    = $b['content'] ?? '';
    $timestamp  = $b['timestamp'] ?? date('Y-m-d H:i:s');
    $isRead     = (int)($b['read'] ?? 0);
    $stmt->bind_param('iissi', $senderId, $receiverId, $content, $timestamp, $isRead);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT id, sender_id, receiver_id, content, timestamp, is_read AS `read` FROM messages WHERE id = ?');
    $stmt2->bind_param('i', $newId);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row), 201);
}

if (($method === 'PATCH' || $method === 'PUT') && $id !== null) {
    $b      = getBody();
    $sets   = [];
    $params = [];
    $types  = '';

    if (array_key_exists('read', $b)) {
        $sets[]   = 'is_read = ?';
        $params[] = (int)$b['read'];
        $types   .= 'i';
    }
    if (array_key_exists('content', $b)) {
        $sets[]   = 'content = ?';
        $params[] = $b['content'];
        $types   .= 's';
    }

    if (!$sets) respondError('Nothing to update');
    $params[] = $id; $types .= 'i';
    $stmt = $db->prepare('UPDATE messages SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT id, sender_id, receiver_id, content, timestamp, is_read AS `read` FROM messages WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row));
}

$db->close();
respondError('Method not allowed', 405);
