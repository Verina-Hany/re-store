<?php
require 'db_connect.php';

$user_id = $_SESSION['user_id'];

$query = "
SELECT 
    orders.id AS order_id,
    orders.created_at,
    orders.total_amount,
    orders.status,
    products.name AS product_name
FROM orders
JOIN order_items ON orders.id = order_items.order_id
JOIN products ON order_items.product_id = products.id
WHERE orders.user_id = ?
ORDER BY orders.created_at DESC
";

$stmt = $pdo->prepare($query);
$stmt->execute([$user_id]);

while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    echo "
    <tr>
        <td>#{$row['order_id']}</td>
        <td>{$row['product_name']}</td>
        <td>{$row['created_at']}</td>
        <td>{$row['total_amount']}</td>
        <td>{$row['status']}</td>
    </tr>
    ";
}
?>