<?php
$db     = getDB();
$method = getMethod();

if ($method === 'GET' && $id === null) {
    $where  = [];
    $params = [];
    $types  = '';

    if (!empty($_GET['courseId'])) {
        $where[]  = 'course_id = ?';
        $params[] = (int)$_GET['courseId'];
        $types   .= 'i';
    }

    $sql = 'SELECT * FROM lessons';
    if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);
    $sql .= ' ORDER BY id ASC';

    $stmt = $db->prepare($sql);
    if ($params) $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    respond(rowsToCamel($rows));
}

if ($method === 'GET' && $id !== null) {
    $stmt = $db->prepare('SELECT * FROM lessons WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Lesson not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO lessons (course_id, title, content, instructor_id, file_type, file_name, created_at) VALUES (?,?,?,?,?,?,?)');
    $courseId    = (int)($b['courseId'] ?? 0);
    $title       = $b['title'] ?? '';
    $content     = $b['content'] ?? '';
    $instructorId= isset($b['instructorId']) ? (int)$b['instructorId'] : null;
    $fileType    = $b['fileType'] ?? '';
    $fileName    = $b['fileName'] ?? '';
    $createdAt   = $b['createdAt'] ?? date('Y-m-d H:i:s');
    $stmt->bind_param('issssss', $courseId, $title, $content, $instructorId, $fileType, $fileName, $createdAt);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM lessons WHERE id = ?');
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

    $allowed = ['courseId'=>'i','title'=>'s','content'=>'s','instructorId'=>'i','fileType'=>'s','fileName'=>'s'];
    foreach ($allowed as $camel => $type) {
        if (array_key_exists($camel, $b)) {
            $sets[]   = toSnake($camel) . ' = ?';
            $params[] = $b[$camel];
            $types   .= $type;
        }
    }
    if (!$sets) respondError('Nothing to update');
    $params[] = $id; $types .= 'i';
    $stmt = $db->prepare('UPDATE lessons SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM lessons WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row));
}

if ($method === 'DELETE' && $id !== null) {
    $stmt = $db->prepare('DELETE FROM lessons WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->close();
    respond(['success' => true]);
}

$db->close();
respondError('Method not allowed', 405);
