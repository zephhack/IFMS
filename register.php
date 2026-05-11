<?php
// register.php

// Enable error reporting for debugging
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

include 'db_connect.php';

// Get POST data
$name = isset($_POST['name']) ? $_POST['name'] : '';
$email = isset($_POST['email']) ? $_POST['email'] : '';
$password = isset($_POST['password']) ? $_POST['password'] : '';
$phone = isset($_POST['phone']) ? $_POST['phone'] : '';
$salary = isset($_POST['salary']) ? $_POST['salary'] : null;
$dob = isset($_POST['dob']) ? $_POST['dob'] : null;
$occupation = isset($_POST['occupation']) ? $_POST['occupation'] : '';


if (!$name || !$email || !$password) {
    echo json_encode(['success' => false, 'error' => 'Missing required fields', 'debug' => [
        'name' => $name,
        'email' => $email,
        'password' => $password
    ]]);
    exit;
}

// Hash the password
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO users (name, email, phone, salary, dob, occupation, password) VALUES (?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("sssssss", $name, $email, $phone, $salary, $dob, $occupation, $hashedPassword);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'user_id' => $stmt->insert_id]);
} else {
    echo json_encode([
        'success' => false,
        'error' => $stmt->error,
        'debug' => [
            'sqlstate' => $stmt->sqlstate,
            'errno' => $stmt->errno,
            'params' => [
                'name' => $name,
                'email' => $email,
                'phone' => $phone,
                'salary' => $salary,
                'dob' => $dob,
                'occupation' => $occupation,
                'hashedPassword' => $hashedPassword
            ]
        ]
    ]);
}
$stmt->close();
$conn->close();
?>