<?php
$db     = getDB();
$method = getMethod();

if ($method === 'GET' && $id === null) {
    $where  = [];
    $params = [];
    $types  = '';

    if (!empty($_GET['joinCode'])) {
        $where[]  = 'join_code = ?';
        $params[] = $_GET['joinCode'];
        $types   .= 's';
    }
    if (!empty($_GET['instructorId'])) {
        $where[]  = 'instructor_id = ?';
        $params[] = (int)$_GET['instructorId'];
        $types   .= 'i';
    }

    $sql = 'SELECT * FROM courses';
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
    $stmt = $db->prepare('SELECT * FROM courses WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Course not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO courses (name, category, level, strand, grade_level, instructor_id, duration, students, status, description, join_code, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
    $name        = $b['name'] ?? '';
    $category    = $b['category'] ?? '';
    $level       = $b['level'] ?? '';
    $strand      = $b['strand'] ?? '';
    $gradeLevel  = $b['gradeLevel'] ?? '';
    $instructorId= isset($b['instructorId']) ? (int)$b['instructorId'] : null;
    $duration    = $b['duration'] ?? '';
    $students    = (int)($b['students'] ?? 0);
    $status      = $b['status'] ?? 'Active';
    $description = $b['description'] ?? '';
    $joinCode    = $b['joinCode'] ?? '';
    $createdAt   = $b['createdAt'] ?? date('Y-m-d H:i:s');

    $stmt->bind_param('ssssssisssss', $name, $category, $level, $strand, $gradeLevel, $instructorId, $duration, $students, $status, $description, $joinCode, $createdAt);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM courses WHERE id = ?');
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

    $allowed = ['name'=>'s','category'=>'s','level'=>'s','strand'=>'s','gradeLevel'=>'s','instructorId'=>'i','duration'=>'s','students'=>'i','status'=>'s','description'=>'s','joinCode'=>'s'];
    foreach ($allowed as $camel => $type) {
        if (array_key_exists($camel, $b)) {
            $sets[]   = toSnake($camel) . ' = ?';
            $params[] = $b[$camel];
            $types   .= $type;
        }
    }
    if (!$sets) respondError('Nothing to update');
    $params[] = $id; $types .= 'i';
    $stmt = $db->prepare('UPDATE courses SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM courses WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row));
}

if ($method === 'DELETE' && $id !== null) {
    $stmt = $db->prepare('DELETE FROM courses WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->close();
    respond(['success' => true]);
}

$db->close();
respondError('Method not allowed', 405);
