<?php
$db     = getDB();
$method = getMethod();

if ($method === 'GET' && $id === null) {
    $where  = [];
    $params = [];
    $types  = '';

    if (!empty($_GET['studentId'])) {
        $where[]  = 'student_id = ?';
        $params[] = (int)$_GET['studentId'];
        $types   .= 'i';
    }
    if (!empty($_GET['courseId'])) {
        $where[]  = 'course_id = ?';
        $params[] = (int)$_GET['courseId'];
        $types   .= 'i';
    }

    $sql = 'SELECT * FROM enrollments';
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
    $stmt = $db->prepare('SELECT * FROM enrollments WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Enrollment not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO enrollments (student_id, course_id, enrolled_at, progress, status, score) VALUES (?,?,?,?,?,?)');
    $studentId  = (int)($b['studentId'] ?? 0);
    $courseId   = (int)($b['courseId'] ?? 0);
    $enrolledAt = $b['enrolledAt'] ?? date('Y-m-d');
    $progress   = (int)($b['progress'] ?? 0);
    $status     = $b['status'] ?? 'Active';
    $score      = (float)($b['score'] ?? 0);
    $stmt->bind_param('iisisd', $studentId, $courseId, $enrolledAt, $progress, $status, $score);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM enrollments WHERE id = ?');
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

    $allowed = ['studentId'=>'i','courseId'=>'i','enrolledAt'=>'s','progress'=>'i','status'=>'s','score'=>'d'];
    foreach ($allowed as $camel => $type) {
        if (array_key_exists($camel, $b)) {
            $sets[]   = toSnake($camel) . ' = ?';
            $params[] = $b[$camel];
            $types   .= $type;
        }
    }
    if (!$sets) respondError('Nothing to update');
    $params[] = $id; $types .= 'i';
    $stmt = $db->prepare('UPDATE enrollments SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM enrollments WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row));
}

if ($method === 'DELETE' && $id !== null) {
    $stmt = $db->prepare('DELETE FROM enrollments WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->close();
    respond(['success' => true]);
}

$db->close();
respondError('Method not allowed', 405);
