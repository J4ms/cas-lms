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

    $sql = 'SELECT * FROM assessments';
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
    $stmt = $db->prepare('SELECT * FROM assessments WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Assessment not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO assessments (course_id, title, description, instructor_id, type, max_score, due_date, time_limit, open_time, close_time, guide_file, questions, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)');
    $courseId    = (int)($b['courseId'] ?? 0);
    $title       = $b['title'] ?? '';
    $description = $b['description'] ?? '';
    $instructorId= isset($b['instructorId']) ? (int)$b['instructorId'] : null;
    $type        = $b['type'] ?? 'quiz';
    $maxScore    = (int)($b['maxScore'] ?? 100);
    $dueDate     = $b['dueDate'] ?? null;
    $timeLimit   = isset($b['timeLimit']) ? (int)$b['timeLimit'] : null;
    $openTime    = $b['openTime'] ?? '';
    $closeTime   = $b['closeTime'] ?? '';
    $guideFile   = $b['guideFile'] ?? '';
    $questions   = json_encode($b['questions'] ?? []);
    $createdAt   = $b['createdAt'] ?? date('Y-m-d H:i:s');
    $stmt->bind_param('isssisssissss', $courseId, $title, $description, $instructorId, $type, $maxScore, $dueDate, $timeLimit, $openTime, $closeTime, $guideFile, $questions, $createdAt);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM assessments WHERE id = ?');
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

    $allowed = ['courseId'=>'i','title'=>'s','description'=>'s','instructorId'=>'i','type'=>'s','maxScore'=>'i','dueDate'=>'s','timeLimit'=>'i','openTime'=>'s','closeTime'=>'s','guideFile'=>'s','questions'=>'s'];
    foreach ($allowed as $camel => $type2) {
        if (array_key_exists($camel, $b)) {
            $sets[]   = toSnake($camel) . ' = ?';
            $val      = $camel === 'questions' ? json_encode($b[$camel]) : $b[$camel];
            $params[] = $val;
            $types   .= $type2;
        }
    }
    if (!$sets) respondError('Nothing to update');
    $params[] = $id; $types .= 'i';
    $stmt = $db->prepare('UPDATE assessments SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM assessments WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row));
}

if ($method === 'DELETE' && $id !== null) {
    $stmt = $db->prepare('DELETE FROM assessments WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->close();
    respond(['success' => true]);
}

$db->close();
respondError('Method not allowed', 405);
