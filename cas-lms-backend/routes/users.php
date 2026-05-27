<?php
$db     = getDB();
$method = getMethod();

// GET /users  or  GET /users?role=student  or  GET /users?email=x
if ($method === 'GET' && $id === null) {
    $where  = [];
    $params = [];
    $types  = '';

    if (!empty($_GET['role'])) {
        $where[]  = 'role = ?';
        $params[] = $_GET['role'];
        $types   .= 's';
    }
    if (!empty($_GET['email'])) {
        $where[]  = 'email = ?';
        $params[] = $_GET['email'];
        $types   .= 's';
    }

    $sql = 'SELECT * FROM users';
    if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);
    $sql .= ' ORDER BY id ASC';

    $stmt = $db->prepare($sql);
    if ($params) $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();

    // Remove passwords
    $rows = array_map(function($r) { unset($r['password']); return toCamel($r); }, $rows);
    respond($rows);
}

// GET /users/:id
if ($method === 'GET' && $id !== null) {
    $stmt = $db->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row) respondError('User not found', 404);
    unset($row['password']);
    respond(toCamel($row));
}

// POST /users/:id/reset-password
if ($method === 'POST' && $id !== null && $action === 'reset-password') {
    $b = getBody();
    $password = trim($b['password'] ?? '');
    if (strlen($password) < 4) {
        respondError('Password must be at least 4 characters', 400);
    }
    $stmt = $db->prepare('UPDATE users SET password = ? WHERE id = ?');
    $stmt->bind_param('si', $password, $id);
    $stmt->execute();
    if ($stmt->affected_rows === 0) {
        $stmt->close();
        respondError('User not found', 404);
    }
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM users WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    if (!$row) respondError('User not found', 404);
    unset($row['password']);
    respond(toCamel($row));
}

// POST /users
if ($method === 'POST' && $id === null) {
    $b = getBody();

    $name       = $b['name'] ?? '';
    $email      = $b['email'] ?? '';
    $password   = $b['password'] ?? '';
    $role       = $b['role'] ?? 'student';
    $avatar     = $b['avatar'] ?? '';
    $dept       = $b['department'] ?? null;
    $gradeLevel = $b['gradeLevel'] ?? null;
    $strand     = $b['strand'] ?? null;
    $enrolledAt = $b['enrolledAt'] ?? null;
    $flagged    = (int)($b['flagged'] ?? 0);
    $flagReason = $b['flagReason'] ?? '';
    $tags       = json_encode($b['tags'] ?? []);
    $createdAt  = $b['createdAt'] ?? date('Y-m-d H:i:s');

    // Auto-generate IDs if not provided
    $studentId  = $b['studentId']  ?? null;
    $employeeId = $b['employeeId'] ?? null;

    if (!$studentId && !$employeeId) {
        // Count existing users of this role to generate next sequential ID
        $countStmt = $db->prepare('SELECT COUNT(*) as cnt FROM users WHERE role = ?');
        $countStmt->bind_param('s', $role);
        $countStmt->execute();
        $cnt = (int)$countStmt->get_result()->fetch_assoc()['cnt'] + 1;
        $countStmt->close();

        if ($role === 'student') {
            $studentId  = 'STU-' . str_pad($cnt, 3, '0', STR_PAD_LEFT);
        } elseif ($role === 'teacher') {
            $employeeId = 'TCH-' . str_pad($cnt, 3, '0', STR_PAD_LEFT);
        } elseif ($role === 'admin') {
            $employeeId = 'ADM-' . str_pad($cnt, 3, '0', STR_PAD_LEFT);
        }
    }

    $stmt = $db->prepare('INSERT INTO users (name, email, password, role, avatar, student_id, employee_id, department, grade_level, strand, enrolled_at, flagged, flag_reason, tags, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
    $stmt->bind_param('sssssssssssisss', $name, $email, $password, $role, $avatar, $studentId, $employeeId, $dept, $gradeLevel, $strand, $enrolledAt, $flagged, $flagReason, $tags, $createdAt);
    $stmt->execute();
    $newId = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM users WHERE id = ?');
    $stmt2->bind_param('i', $newId);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    unset($row['password']);
    respond(toCamel($row), 201);
}

// PATCH /users/:id
if (($method === 'PATCH' || $method === 'PUT') && $id !== null) {
    $b      = getBody();
    $sets   = [];
    $params = [];
    $types  = '';

    $allowed = [
        'name'        => 's',
        'email'       => 's',
        'password'    => 's',
        'role'        => 's',
        'avatar'      => 's',
        'studentId'   => 's',
        'employeeId'  => 's',
        'department'  => 's',
        'gradeLevel'  => 's',
        'strand'      => 's',
        'enrolledAt'  => 's',
        'flagged'     => 'i',
        'flagReason'  => 's',
        'tags'        => 's',
    ];

    foreach ($allowed as $camel => $type) {
        if (array_key_exists($camel, $b)) {
            $col      = toSnake($camel);
            $sets[]   = "$col = ?";
            $val      = $camel === 'tags' ? json_encode($b[$camel]) : $b[$camel];
            $params[] = $val;
            $types   .= $type;
        }
    }

    if (!$sets) respondError('Nothing to update');

    $params[] = $id;
    $types   .= 'i';
    $sql      = 'UPDATE users SET ' . implode(', ', $sets) . ' WHERE id = ?';
    $stmt     = $db->prepare($sql);
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM users WHERE id = ?');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    if (!$row) respondError('User not found', 404);
    unset($row['password']);
    respond(toCamel($row));
}

// DELETE /users/:id
if ($method === 'DELETE' && $id !== null) {
    $stmt = $db->prepare('DELETE FROM users WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt->close();
    respond(['success' => true]);
}

$db->close();
respondError('Method not allowed', 405);
