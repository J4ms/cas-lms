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
    if (!empty($_GET['assessmentId'])) {
        $where[]  = 'assessment_id = ?';
        $params[] = (int)$_GET['assessmentId'];
        $types   .= 'i';
    }

    $sql = 'SELECT * FROM assessment_submissions';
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
    $stmt = $db->prepare('SELECT * FROM assessment_submissions WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Submission not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $stmt = $db->prepare('INSERT INTO assessment_submissions (assessment_id, student_id, answers, score, submitted_at, graded_at, auto_graded) VALUES (?,?,?,?,?,?,?)');
    $assessmentId = (int)($b['assessmentId'] ?? 0);
    $studentId    = (int)($b['studentId'] ?? 0);
    $answers      = json_encode($b['answers'] ?? []);
    $score        = (float)($b['score'] ?? 0);
    $submittedAt  = $b['submittedAt'] ?? date('Y-m-d H:i:s');
    $gradedAt     = $b['gradedAt'] ?? null;
    $autoGraded   = (int)($b['autoGraded'] ?? 0);
    $stmt->bind_param('iisdssi', $assessmentId, $studentId, $answers, $score, $submittedAt, $gradedAt, $autoGraded);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM assessment_submissions WHERE id = ?');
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

    $allowed = ['assessmentId'=>'i','studentId'=>'i','answers'=>'s','score'=>'d','submittedAt'=>'s','gradedAt'=>'s','autoGraded'=>'i'];
    foreach ($allowed as $camel => $type2) {
        if (array_key_exists($camel, $b)) {
            $sets[]   = toSnake($camel) . ' = ?';
            $val      = $camel === 'answers' ? json_encode($b[$camel]) : $b[$camel];
            $params[] = $val;
            $types   .= $type2;
        }
    }
    if (!$sets) respondError('Nothing to update');
    $params[] = $id; $types .= 'i';
    $stmt = $db->prepare('UPDATE assessment_submissions SET ' . implode(', ', $sets) . ' WHERE id = ?');
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM assessment_submissions WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    respond(toCamel($row));
}

$db->close();
respondError('Method not allowed', 405);
