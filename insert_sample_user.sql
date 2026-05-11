-- Sample user for IFMS users table
INSERT INTO users (name, email, phone, salary, dob, occupation, password)
VALUES (
    'Test User',
    'testuser@example.com',
    '+260 123 456 789',
    10000.00,
    '1990-01-01',
    'Software Engineer',
    '$2y$10$examplehashforpassword' -- Replace with a real hash
);