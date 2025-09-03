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

if (!isset($input['order_id']) || !isset($input['full_name']) || !isset($input['email']) || 
    !isset($input['address_line1']) || !isset($input['city']) || !isset($input['postcode']) || !isset($input['country'])) {
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

try {
    $pdo = db();
    
    // Update order
    $stmt = $pdo->prepare('UPDATE orders SET full_name = ?, email = ?, address_line1 = ?, address_line2 = ?, city = ?, postcode = ?, country = ? WHERE id = ?');
    $stmt->execute([
        $input['full_name'],
        $input['email'],
        $input['address_line1'],
        $input['address_line2'] ?? null,
        $input['city'],
        $input['postcode'],
        $input['country'],
        $input['order_id']
    ]);
    
    echo json_encode(['ok' => true]);
} catch (Exception $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
