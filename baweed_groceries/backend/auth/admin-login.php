<?php
require_once __DIR__ . '/../config.php';
header('Content-Type: application/json');

$input = json_decode(file_get_contents('php://input'), true);
$username = trim($input['username'] ?? '');
$password = $input['password'] ?? '';

if (!$username || !$password) {
    http_response_code(400);
    echo json_encode(['error' => 'Username and password are required']);
    exit;
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id, password_hash FROM admins WHERE username = ?');
$stmt->execute([$username]);
$admin = $stmt->fetch();

if (!$admin || hash('sha256', $password) !== $admin['password_hash']) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid admin credentials']);
    exit;
}

$_SESSION['admin_id'] = $admin['id'];
$_SESSION['admin_username'] = $username;

echo json_encode(['ok' => true, 'admin' => ['username' => $username]]);
?>