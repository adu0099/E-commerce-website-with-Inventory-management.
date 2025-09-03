<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();
$pdo = db();
$stmt = $pdo->query('SELECT p.id as product_id, p.name, p.description, p.price, p.image, i.quantity FROM products p LEFT JOIN inventory i ON i.product_id = p.id ORDER BY p.id');
echo json_encode($stmt->fetchAll());
?>