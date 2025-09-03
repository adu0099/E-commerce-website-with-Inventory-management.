<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();

$input = json_decode(file_get_contents('php://input'), true);
$supplier_id = (int)($input['supplier_id'] ?? 0);

if ($supplier_id <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid supplier ID']);
    exit;
}

$pdo = db();

try {
    // Check if supplier exists
    $stmt = $pdo->prepare('SELECT id FROM suppliers WHERE id = ?');
    $stmt->execute([$supplier_id]);
    
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['error' => 'Supplier not found']);
        exit;
    }
    
    // Delete supplier
    $stmt = $pdo->prepare('DELETE FROM suppliers WHERE id = ?');
    $stmt->execute([$supplier_id]);
    
    echo json_encode(['ok' => true]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>
