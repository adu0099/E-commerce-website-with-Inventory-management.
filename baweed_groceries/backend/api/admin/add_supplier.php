<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();

$input = json_decode(file_get_contents('php://input'), true);
$name = trim($input['name'] ?? '');
$email = trim($input['email'] ?? '');
$phone = trim($input['phone'] ?? '');

if (!$name || !$email || !$phone) {
    http_response_code(400);
    echo json_encode(['error' => 'Name, email, and phone are required']);
    exit;
}

$pdo = db();

try {
    $stmt = $pdo->prepare('INSERT INTO suppliers (name, contact_email, phone) VALUES (?, ?, ?)');
    $stmt->execute([$name, $email, $phone]);
    
    echo json_encode(['ok' => true, 'id' => $pdo->lastInsertId()]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>
