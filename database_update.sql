-- Database Update Script for Hetero Nipuna Training Center
-- This script updates the database structure to support the new category system

-- Update existing questions table if it exists
-- If table doesn't exist, this will create it with the proper structure

CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer ENUM('A', 'B', 'C', 'D') NOT NULL,
    category VARCHAR(100) NOT NULL COMMENT 'Main category: Programming, Web Development, Database, General Knowledge, Mathematics',
    technology VARCHAR(100) NOT NULL COMMENT 'Specific technology/skill: Python, Java, JavaScript, MySQL, React, etc.',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_category ON questions(category);
CREATE INDEX IF NOT EXISTS idx_technology ON questions(technology);
CREATE INDEX IF NOT EXISTS idx_category_technology ON questions(category, technology);

-- Insert sample questions for testing
INSERT IGNORE INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer, category, technology) VALUES
-- Programming Questions
('What is the primary purpose of Python?', 'Web development only', 'General-purpose programming', 'Database management only', 'Mobile app development only', 'B', 'Programming', 'Python'),
('Which of the following is NOT a Java keyword?', 'public', 'class', 'python', 'static', 'C', 'Programming', 'Java'),
('What does "var" keyword do in JavaScript?', 'Declares a constant', 'Declares a variable', 'Declares a function', 'Declares a class', 'B', 'Programming', 'JavaScript'),

-- Web Development Questions
('What does HTML stand for?', 'Hypertext Markup Language', 'High Tech Modern Language', 'Hyperlink Text Management', 'Home Tool Markup Language', 'A', 'Web Development', 'HTML'),
('Which CSS property controls text size?', 'font-size', 'text-size', 'size', 'font', 'A', 'Web Development', 'CSS'),
('What is React?', 'A database system', 'A JavaScript library for building UIs', 'A programming language', 'An operating system', 'B', 'Web Development', 'React'),

-- Database Questions
('What is SQL?', 'A programming language', 'A database query language', 'A web framework', 'An operating system', 'B', 'Database', 'MySQL'),
('Which database is NoSQL?', 'MySQL', 'PostgreSQL', 'MongoDB', 'Oracle', 'C', 'Database', 'MongoDB'),
('What does ACID stand for in databases?', 'Atomicity, Consistency, Isolation, Durability', 'Access, Control, Input, Data', 'Application, Code, Interface, Design', 'Analysis, Creation, Implementation, Deployment', 'A', 'Database', 'PostgreSQL'),

-- General Knowledge Questions
('What is the capital of France?', 'London', 'Berlin', 'Paris', 'Madrid', 'C', 'General Knowledge', 'Problem Solving'),
('Which planet is closest to the Sun?', 'Venus', 'Mercury', 'Earth', 'Mars', 'B', 'General Knowledge', 'Communication'),
('What is the largest ocean on Earth?', 'Atlantic', 'Indian', 'Arctic', 'Pacific', 'D', 'General Knowledge', 'Leadership'),

-- Mathematics Questions
('What is 2 + 2?', '3', '4', '5', '6', 'B', 'Mathematics', 'Algebra'),
('What is the square root of 16?', '2', '4', '8', '16', 'B', 'Mathematics', 'Statistics'),
('What is the value of π (pi)?', '2.14', '3.14', '4.14', '5.14', 'B', 'Mathematics', 'Calculus');

-- Update existing questions if they have old category values
UPDATE questions SET category = 'Programming' WHERE category IN ('Python', 'Java', 'JavaScript', 'C++', 'C#');
UPDATE questions SET category = 'Web Development' WHERE category IN ('HTML', 'CSS', 'React', 'Angular', 'Vue.js');
UPDATE questions SET category = 'Database' WHERE category IN ('MySQL', 'PostgreSQL', 'MongoDB', 'SQL');

-- Show the updated structure
DESCRIBE questions;

-- Show sample questions
SELECT id, category, technology, LEFT(question_text, 50) as question_preview FROM questions LIMIT 10;
