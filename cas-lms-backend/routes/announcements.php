<?php
$db     = getDB();
$method = getMethod();

if ($method === 'GET' && $id === null) {
    $stmt = $db->prepare('SELECT * FROM announcements ORDER BY created_at DESC');
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    respond(rowsToCamel($rows));
}

if ($method === 'GET' && $id !== null) {
    $stmt = $db->prepare('SELECT * FROM announcements WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Announcement not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO announcements (title, content, author_id, priority, created_at) VALUES (?,?,?,?,?)');
    $title     = $b['title'] ?? '';
    $content   = $b['content'] ?? '';
    $authorId  = isset($b['authorId']) ? (int)$b['authorId'] : null;
    $priority  = $b['priority'] ?? 'medium';
    $createdAt = $b['createdAt'] ?? date('Y-m-d H:i:s');
    $stmt->bind_param('ssiss', $title, $content, $authorId, $priority, $createdAt);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM announcements WHERE id = ?');
    $stmt2->bind_param('i', $newId);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row), 201);
}

$db->close();
respondError('Method not allowed', 405);
