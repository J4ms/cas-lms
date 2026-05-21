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

    $sql = 'SELECT * FROM grades';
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
    $stmt = $db->prepare('SELECT * FROM grades WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Grade not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO grades (student_id, course_id, level, semester, quarter, term, score, remarks, instructor_id, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)');
    $studentId   = (int)($b['studentId'] ?? 0);
    $courseId    = (int)($b['courseId'] ?? 0);
    $level       = $b['level'] ?? '';
    $semester    = $b['semester'] ?? '';
    $quarter     = $b['quarter'] ?? '';
    $term        = $b['term'] ?? '';
    $score       = (float)($b['score'] ?? 0);
    $remarks     = $b['remarks'] ?? '';
    $instructorId= isset($b['instructorId']) ? (int)$b['instructorId'] : null;
    $createdAt   = $b['createdAt'] ?? date('Y-m-d H:i:s');
    $stmt->bind_param('iissssdsss', $studentId, $courseId, $level, $semester, $quarter, $term, $score, $remarks, $instructorId, $createdAt);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM grades WHERE id = ?');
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

    $allowed = ['studentId'=>'i','courseId'=>'i','level'=>'s','semester'=>'s','quarter'=>'s','term'=>'s','score'=>'d','remarks'=>'s','instructorId'=>'i'];
    foreach ($allowed as $camel => $type2) {
        if (array_key_exists($camel, $b)) {
            $sets[]   = toSnake($camel) . ' = ?';
            $params[] = $b[$camel];
            $types   .= $type2;
        }
    }
    if (!$sets) respondError('Nothing to update');
    $params[] = $id; $types .= 'i';
    $stmt = $db->prepare('UPDATE grades SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM grades WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row));
}

if ($method === 'DELETE' && $id !== null) {
    $stmt = $db->prepare('DELETE FROM grades WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->close();
    respond(['success' => true]);
}

$db->close();
respondError('Method not allowed', 405);
