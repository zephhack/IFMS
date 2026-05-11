<?php
// login.php
include 'db_connect.php';

// Get POST data
$email = isset($_POST['email']) ? $_POST['email'] : '';
$password = isset($_POST['password']) ? $_POST['password'] : '';

if (!$email || !$password) {
    echo json_encode(['success' => false, 'error' => 'Missing email or password']);
    exit;
}

$stmt = $conn->prepare("SELECT id, name, email, password FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    // For demo: compare plain text (replace with password_verify for real hashes)
    if ($row['password'] === $password || password_verify($password, $row['password'])) {
        echo json_encode(['success' => true, 'user' => [
            'id' => $row['id'],
            'name' => $row['name'],
            'email' => $row['email']
        ]]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Invalid password']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'User not found']);
}
$stmt->close();
$conn->close();
?>