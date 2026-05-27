<?php
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/config/helpers.php';

$segments = parseRequestSegments();
$resource = $segments[0] ?? '';
$id       = null;
$action   = null;

// POST /upload/avatar/:userId
if ($resource === 'upload' && ($segments[1] ?? '') === 'avatar') {
    $id = isset($segments[2]) && is_numeric($segments[2]) ? (int)$segments[2] : null;
}
// GET /media/avatar/:filename
elseif ($resource === 'media' && ($segments[1] ?? '') === 'avatar') {
    $action = 'avatar-file';
}
// /notifications/read-all/:userId
elseif ($resource === 'notifications' && ($segments[1] ?? '') === 'read-all') {
    $id     = isset($segments[2]) && is_numeric($segments[2]) ? (int)$segments[2] : null;
    $action = 'read-all';
}
else {
    $id     = isset($segments[1]) && is_numeric($segments[1]) ? (int)$segments[1] : null;
    $action = $segments[2] ?? null;
}

switch ($resource) {
    case 'ping':
        $db = getDB();
        $tableCheck = $db->query("SHOW TABLES LIKE 'users'");
        $hasTable = $tableCheck->num_rows > 0;
        $userCount = 0;
        if ($hasTable) {
            $r = $db->query('SELECT COUNT(*) as cnt FROM users');
            $userCount = (int)$r->fetch_assoc()['cnt'];
        }
        $db->close();
        respond([
            'status'     => 'ok',
            'db'         => DB_NAME,
            'usersTable' => $hasTable,
            'userCount'  => $userCount,
            'basePath'   => getApiBasePath(),
        ]);
        break;
    case 'auth':
        require __DIR__ . '/routes/auth.php';
        break;
    case 'users':
        require __DIR__ . '/routes/users.php';
        break;
    case 'upload':
        require __DIR__ . '/routes/upload.php';
        break;
    case 'media':
        require __DIR__ . '/routes/media.php';
        break;
    case 'courses':
        require __DIR__ . '/routes/courses.php';
        break;
    case 'enrollments':
        require __DIR__ . '/routes/enrollments.php';
        break;
    case 'lessons':
        require __DIR__ . '/routes/lessons.php';
        break;
    case 'assessments':
        require __DIR__ . '/routes/assessments.php';
        break;
    case 'assessmentSubmissions':
        require __DIR__ . '/routes/assessment_submissions.php';
        break;
    case 'grades':
        require __DIR__ . '/routes/grades.php';
        break;
    case 'messages':
        require __DIR__ . '/routes/messages.php';
        break;
    case 'notifications':
        require __DIR__ . '/routes/notifications.php';
        break;
    case 'announcements':
        require __DIR__ . '/routes/announcements.php';
        break;
    case 'events':
        require __DIR__ . '/routes/events.php';
        break;
    case 'attendance':
        require __DIR__ . '/routes/attendance.php';
        break;
    case 'gradeWeights':
        require __DIR__ . '/routes/grade_weights.php';
        break;
    default:
        respondError('Not found', 404);
}
