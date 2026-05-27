<?php
$db     = getDB();
$method = getMethod();

// GET /gradeWeights
if ($method === 'GET' && $id === null) {
    $stmt = $db->prepare('SELECT * FROM grade_weights ORDER BY level_type ASC, grade_level ASC, period_key ASC');
    $stmt->execute();
    $rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
    respond(rowsToCamel($rows));
}

// PATCH /gradeWeights/:id
if (($method === 'PATCH' || $method === 'PUT') && $id !== null) {
    $b = getBody();

    if (!array_key_exists('weight', $b)) {
        respondError('Missing weight', 400);
    }

    $weight = (float)$b['weight'];
    if ($weight < 0 || $weight > 100) {
        respondError('Weight must be between 0 and 100', 400);
    }

    $stmt = $db->prepare('UPDATE grade_weights SET weight = ? WHERE id = ?');
    $stmt->bind_param('di', $weight, $id);
    $stmt->execute();
    $stmt->close();

    $stmt2 = $db->prepare('SELECT * FROM grade_weights WHERE id = ? LIMIT 1');
    $stmt2->bind_param('i', $id);
    $stmt2->execute();
    $row = $stmt2->get_result()->fetch_assoc();
    $stmt2->close();
    if (!$row) respondError('Weight not found', 404);
    respond(toCamel($row));
}

$db->close();
respondError('Method not allowed', 405);

