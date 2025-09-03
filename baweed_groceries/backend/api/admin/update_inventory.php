<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();

$input = json_decode(file_get_contents('php://input'), true);
$product_id = (int)($input['product_id'] ?? 0);
$quantity = (int)($input['quantity'] ?? 0);

if ($product_id <= 0 || $quantity < 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid product ID or quantity']);
    exit;
}

$pdo = db();

try {
    // Check if inventory record exists
    $stmt = $pdo->prepare('SELECT id FROM inventory WHERE product_id = ?');
    $stmt->execute([$product_id]);
    
    if ($stmt->fetch()) {
        // Update existing inventory
        $stmt = $pdo->prepare('UPDATE inventory SET quantity = ? WHERE product_id = ?');
        $stmt->execute([$quantity, $product_id]);
    } else {
        // Create new inventory record
        $stmt = $pdo->prepare('INSERT INTO inventory (product_id, quantity) VALUES (?, ?)');
        $stmt->execute([$product_id, $quantity]);
    }
    
    echo json_encode(['ok' => true]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>
