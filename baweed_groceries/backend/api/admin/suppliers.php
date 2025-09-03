<?php
require_once __DIR__ . '/../../config.php';
header('Content-Type: application/json');
require_admin();
$pdo = db();

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'GET') {
  $rows = $pdo->query('SELECT * FROM suppliers ORDER BY id DESC')->fetchAll();
  echo json_encode($rows);
  exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'POST') {
  $name = trim($input['name'] ?? '');
  if (!$name) { http_response_code(400); echo json_encode(['error'=>'name required']); exit; }
  $stmt = $pdo->prepare('INSERT INTO suppliers (name, contact_email, phone) VALUES (?, ?, ?)');
  $stmt->execute([$name, $input['contact_email'] ?? null, $input['phone'] ?? null]);
  echo json_encode(['ok'=>true, 'id'=>$pdo->lastInsertId()]);
  exit;
}

if ($method === 'PUT') {
  $id = (int)($input['id'] ?? 0);
  if ($id<=0) { http_response_code(400); echo json_encode(['error'=>'id required']); exit; }
  $stmt = $pdo->prepare('UPDATE suppliers SET name=?, contact_email=?, phone=? WHERE id=?');
  $stmt->execute([$input['name'] ?? '', $input['contact_email'] ?? null, $input['phone'] ?? null, $id]);
  echo json_encode(['ok'=>true]);
  exit;
}

if ($method === 'DELETE') {
  parse_str($_SERVER['QUERY_STRING'] ?? '', $q);
  $id = isset($q['id']) ? (int)$q['id'] : 0;
  if ($id<=0) { http_response_code(400); echo json_encode(['error'=>'id required']); exit; }
  $stmt = $pdo->prepare('DELETE FROM suppliers WHERE id=?');
  $stmt->execute([$id]);
  echo json_encode(['ok'=>true]);
  exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
?>