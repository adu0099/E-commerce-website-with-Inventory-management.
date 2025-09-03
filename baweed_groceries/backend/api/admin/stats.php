<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();

$pdo = db();

try {
    // Get total products
    $stmt = $pdo->query('SELECT COUNT(*) as count FROM products');
    $totalProducts = $stmt->fetch()['count'];
    
    // Get total orders
    $stmt = $pdo->query('SELECT COUNT(*) as count FROM orders');
    $totalOrders = $stmt->fetch()['count'];
    
    // Get total suppliers
    $stmt = $pdo->query('SELECT COUNT(*) as count FROM suppliers');
    $totalSuppliers = $stmt->fetch()['count'];
    
    // Get low stock items (less than 20)
    $stmt = $pdo->query('SELECT COUNT(*) as count FROM inventory WHERE quantity < 20');
    $lowStock = $stmt->fetch()['count'];
    
    echo json_encode([
        'totalProducts' => $totalProducts,
        'totalOrders' => $totalOrders,
        'totalSuppliers' => $totalSuppliers,
        'lowStock' => $lowStock
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error']);
}
?>
