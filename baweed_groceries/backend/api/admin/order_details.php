<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();

$order_id = (int)($_GET['id'] ?? 0);

if ($order_id <= 0) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid order ID']);
    exit;
}

$pdo = db();

try {
    // Get order details
    $stmt = $pdo->prepare('SELECT * FROM orders WHERE id = ?');
    $stmt->execute([$order_id]);
    $order = $stmt->fetch();
    
    if (!$order) {
        http_response_code(404);
        echo json_encode(['error' => 'Order not found']);
        exit;
    }
    
    // Get order items
    $stmt = $pdo->prepare('
        SELECT oi.*, p.name 
        FROM order_items oi 
        JOIN products p ON p.id = oi.product_id 
        WHERE oi.order_id = ?
    ');
    $stmt->execute([$order_id]);
    $items = $stmt->fetchAll();
    
    $order['items'] = $items;
    
    echo json_encode($order);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>
