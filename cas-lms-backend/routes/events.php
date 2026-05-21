<?php
$db     = getDB();
$method = getMethod();

if ($method === 'GET' && $id === null) {
    $stmt = $db->prepare('SELECT * FROM events ORDER BY date ASC, time ASC');
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    respond(rowsToCamel($rows));
}

if ($method === 'GET' && $id !== null) {
    $stmt = $db->prepare('SELECT * FROM events WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Event not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO events (title, date, time, course_id, type) VALUES (?,?,?,?,?)');
    $title    = $b['title'] ?? '';
    $date     = $b['date'] ?? date('Y-m-d');
    $time     = $b['time'] ?? '';
    $courseId = isset($b['courseId']) ? (int)$b['courseId'] : null;
    $type     = $b['type'] ?? 'event';
    $stmt->bind_param('sssss', $title, $date, $time, $courseId, $type);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM events WHERE id = ?');
    $stmt2->bind_param('i', $newId);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row), 201);
}

$db->close();
respondError('Method not allowed', 405);
