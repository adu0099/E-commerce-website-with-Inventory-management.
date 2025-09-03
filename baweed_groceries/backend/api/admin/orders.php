<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();
$pdo = db();
$stmt = $pdo->query('SELECT o.id, o.created_at, o.full_name, o.email, o.address_line1, o.city, o.postcode,
  (SELECT SUM(oi.quantity*oi.price_each) FROM order_items oi WHERE oi.order_id=o.id) as total
  FROM orders o ORDER BY o.id DESC');
echo json_encode($stmt->fetchAll());
?>