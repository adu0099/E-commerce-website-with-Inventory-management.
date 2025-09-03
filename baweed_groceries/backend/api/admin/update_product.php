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

if (!isset($input['product_id']) || !isset($input['name']) || !isset($input['description']) || 
    !isset($input['price']) || !isset($input['image']) || !isset($input['quantity'])) {
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

try {
    $pdo = db();
    
    // Update product
    $stmt = $pdo->prepare('UPDATE products SET name = ?, description = ?, price = ?, image = ? WHERE id = ?');
    $stmt->execute([
        $input['name'],
        $input['description'],
        $input['price'],
        $input['image'],
        $input['product_id']
    ]);
    
    // Update inventory
    $stmt = $pdo->prepare('UPDATE inventory SET quantity = ? WHERE product_id = ?');
    $stmt->execute([
        $input['quantity'],
        $input['product_id']
    ]);
    
    echo json_encode(['ok' => true]);
} catch (Exception $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
