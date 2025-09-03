<?php
require_once '../../config.php';

// Ensure admin is logged in
require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['supplier_id']) || !isset($input['name']) || !isset($input['email']) || !isset($input['phone'])) {
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

try {
    $pdo = db();
    
    // Update supplier
    $stmt = $pdo->prepare('UPDATE suppliers SET name = ?, contact_email = ?, phone = ? WHERE id = ?');
    $stmt->execute([
        $input['name'],
        $input['email'],
        $input['phone'],
        $input['supplier_id']
    ]);
    
    echo json_encode(['ok' => true]);
} catch (Exception $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
