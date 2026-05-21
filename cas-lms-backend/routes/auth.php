<?php
// POST /auth/login
if (getMethod() !== 'POST') respondError('Method not allowed', 405);

$body  = getBody();
$email = trim($body['email'] ?? '');
$pass  = $body['password'] ?? '';

if (!$email || !$pass) respondError('Email and password are required');

$db = getDB();

// Test DB connection and table existence
$tableCheck = $db->query("SHOW TABLES LIKE 'users'");
if ($tableCheck->num_rows === 0) {
    $db->close();
    respondError('Database not set up. Please run schema.sql and seed.sql.', 500);
}

// Check if users table has any rows
$countResult = $db->query('SELECT COUNT(*) as cnt FROM users');
$countRow = $countResult->fetch_assoc();
if ((int)$countRow['cnt'] === 0) {
    $db->close();
    respondError('No users found. Please run seed.sql to populate the database.', 500);
}

$stmt = $db->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();
$user   = $result->fetch_assoc();
$stmt->close();
$db->close();

// User not found
if (!$user) {
    respondError('Invalid credentials', 401);
}

// Password column is NULL or doesn't match
$storedPassword = $user['password'] ?? '';
if ($storedPassword === '' || $storedPassword !== $pass) {
    respondError('Invalid credentials', 401);
}

// Don't send password back
unset($user['password']);
respond(toCamel($user));
