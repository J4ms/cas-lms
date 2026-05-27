<?php
$db     = getDB();
$method = getMethod();

if ($method === 'GET' && $id === null) {
    $where  = [];
    $params = [];
    $types  = '';

    if (!empty($_GET['date'])) {
        $where[]  = 'date = ?';
        $params[] = $_GET['date'];
        $types   .= 's';
    }

    if (!empty($_GET['role'])) {
        $where[]  = 'role = ?';
        $params[] = $_GET['role'];
        $types   .= 's';
    }

    $sql = 'SELECT * FROM attendance';
    if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);
    $sql .= ' ORDER BY date ASC, name ASC';

    $stmt = $db->prepare($sql);
    if ($params) $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    respond(rowsToCamel($rows));
}

if ($method === 'GET' && $id !== null) {
    $stmt = $db->prepare('SELECT * FROM attendance WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('Attendance record not found', 404);
    respond(toCamel($row));
}

if ($method === 'POST') {
    $b = getBody();
    $name   = $b['name'] ?? '';
    $role   = $b['role'] ?? 'student';
    $date   = $b['date'] ?? date('Y-m-d');
    $time   = $b['time'] ?? '';
    $status = $b['status'] ?? 'present';

    $stmt = $db->prepare('INSERT INTO attendance (name, role, date, time, status) VALUES (?,?,?,?,?)');
    $stmt->bind_param('sssss', $name, $role, $date, $time, $status);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM attendance WHERE id = ? LIMIT 1');
    $stmt2->bind_param('i', $newId);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    if (!$row) respondError('Failed to create attendance record', 500);
    respond(toCamel($row), 201);
}

if (($method === 'PATCH' || $method === 'PUT') && $id !== null) {
    $b      = getBody();
    $sets   = [];
    $params = [];
    $types  = '';

    $allowed = [
        'name'   => 's',
        'role'   => 's',
        'date'   => 's',
        'time'   => 's',
        'status' => 's',
    ];

    foreach ($allowed as $camel => $type) {
        if (array_key_exists($camel, $b)) {
            $col      = toSnake($camel);
            $sets[]   = "$col = ?";
            $params[] = $b[$camel];
            $types   .= $type;
        }
    }

    if (!$sets) respondError('Nothing to update');

    $params[] = $id;
    $types   .= 'i';

    $sql = 'UPDATE attendance SET ' . implode(', ', $sets) . ' WHERE id = ?';
    $stmt = $db->prepare($sql);
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM attendance WHERE id = ? LIMIT 1');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    if (!$row) respondError('Attendance record not found', 404);
    respond(toCamel($row));
}

$db->close();
respondError('Method not allowed', 405);
