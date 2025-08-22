from flask import Flask, request, jsonify, session, render_template_string
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
import os
from datetime import datetime
import hashlib

app = Flask(__name__, static_folder='.', static_url_path='')
app.secret_key = 'nipuna_secret_key_2024'  # In production, use environment variable
# Allow credentialed requests from same origin; if serving from another origin, set origins explicitly
CORS(app, supports_credentials=True)

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',  # Change as per your MySQL setup
    'password': '',  # Change as per your MySQL setup
    'database': 'nipuna_exam_portal'
}

def get_db_connection():
    """Create and return database connection"""
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def init_database():
    """Initialize database and create tables if they don't exist"""
    connection = mysql.connector.connect(
        host=DB_CONFIG['host'],
        user=DB_CONFIG['user'],
        password=DB_CONFIG['password']
    )
    
    if connection.is_connected():
        cursor = connection.cursor()
        
        # Create database if it doesn't exist
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_CONFIG['database']}")
        cursor.execute(f"USE {DB_CONFIG['database']}")
        
        # Create questions table
        create_questions_table = """
        CREATE TABLE IF NOT EXISTS questions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            question_text TEXT NOT NULL,
            option_a VARCHAR(255) NOT NULL,
            option_b VARCHAR(255) NOT NULL,
            option_c VARCHAR(255) NOT NULL,
            option_d VARCHAR(255) NOT NULL,
            correct_answer CHAR(1) NOT NULL,
            category VARCHAR(100) NOT NULL,
            technology VARCHAR(100) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
        
        # Create admin users table
        create_admin_table = """
        CREATE TABLE IF NOT EXISTS admin_users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
        
        cursor.execute(create_questions_table)
        cursor.execute(create_admin_table)
        
        # Insert default admin user if not exists
        default_admin_query = """
        INSERT IGNORE INTO admin_users (username, password_hash) 
        VALUES ('admin', %s)
        """
        default_password = hashlib.sha256('admin123'.encode()).hexdigest()
        cursor.execute(default_admin_query, (default_password,))
        
        connection.commit()
        cursor.close()
        connection.close()
        print("Database initialized successfully!")

def hash_password(password):
    """Hash password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_admin(username, password):
    """Verify admin credentials"""
    connection = get_db_connection()
    if not connection:
        return False
    
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT * FROM admin_users WHERE username = %s", (username,))
    user = cursor.fetchone()
    
    cursor.close()
    connection.close()
    
    if user and user['password_hash'] == hash_password(password):
        return True
    return False

@app.route('/')
def index():
    """Serve the main index page"""
    return app.send_static_file('index.html')

@app.route('/exam')
def exam():
    """Serve the exam page"""
    return app.send_static_file('exam.html')

@app.route('/admin')
def admin():
    """Serve the admin page"""
    return app.send_static_file('admin.html')

@app.route('/about')
def about():
    """Serve the about page"""
    return app.send_static_file('about.html')

@app.route('/api/login', methods=['POST'])
def admin_login():
    """Admin login endpoint"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if verify_admin(username, password):
        session['admin_logged_in'] = True
        session['admin_username'] = username
        return jsonify({'success': True, 'message': 'Login successful'})
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
def admin_logout():
    """Admin logout endpoint"""
    session.clear()
    return jsonify({'success': True, 'message': 'Logout successful'})

@app.route('/api/add_question', methods=['POST'])
def add_question():
    """Add a new question to the database"""
    if not session.get('admin_logged_in'):
        return jsonify({'success': False, 'message': 'Unauthorized'}), 401
    
    data = request.get_json()
    
    # Validate required fields
    required_fields = ['question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'category', 'technology']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'success': False, 'message': f'Missing required field: {field}'}), 400
    
    # Validate correct answer
    if data['correct_answer'] not in ['A', 'B', 'C', 'D']:
        return jsonify({'success': False, 'message': 'Correct answer must be A, B, C, or D'}), 400
    
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    try:
        cursor = connection.cursor()
        
        insert_query = """
        INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer, category, technology)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """
        
        cursor.execute(insert_query, (
            data['question_text'],
            data['option_a'],
            data['option_b'],
            data['option_c'],
            data['option_d'],
            data['correct_answer'],
            data['category'],
            data['technology']
        ))
        
        connection.commit()
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'message': 'Question added successfully'})
        
    except Error as e:
        if connection.is_connected():
            connection.close()
        return jsonify({'success': False, 'message': f'Database error: {str(e)}'}), 500

@app.route('/api/questions', methods=['GET'])
def get_questions():
    """Get all questions from the database"""
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute("SELECT * FROM questions ORDER BY created_at DESC")
        questions = cursor.fetchall()
        
        # Convert to the format expected by the frontend
        formatted_questions = []
        for q in questions:
            options = [q['option_a'], q['option_b'], q['option_c'], q['option_d']]
            answer_map = {'A': 0, 'B': 1, 'C': 2, 'D': 3}
            
            formatted_questions.append({
                'id': q['id'],
                'text': q['question_text'],
                'options': options,
                'answerIndex': answer_map[q['correct_answer']],
                'category': q['category'],
                'technology': q['technology']
            })
        
        cursor.close()
        connection.close()
        
        return jsonify({'success': True, 'questions': formatted_questions})
        
    except Error as e:
        if connection.is_connected():
            connection.close()
        return jsonify({'success': False, 'message': f'Database error: {str(e)}'}), 500

@app.route('/api/exam_questions', methods=['GET'])
def get_exam_questions():
    """Get questions for exam with optional category/technology filtering"""
    category = request.args.get('category', '')
    technology = request.args.get('technology', '')
    
    connection = get_db_connection()
    if not connection:
        return jsonify({'success': False, 'message': 'Database connection failed'}), 500
    
    try:
        cursor = connection.cursor(dictionary=True)
        
        # Build query with optional filters
        query = "SELECT * FROM questions WHERE 1=1"
        params = []
        
        if category:
            query += " AND category = %s"
            params.append(category)
        
        if technology:
            query += " AND technology = %s"
            params.append(technology)
        
        query += " ORDER BY RAND()"  # Randomize order
        
        cursor.execute(query, params)
        questions = cursor.fetchall()
        
        if not questions:
            return jsonify({
                'success': False, 
                'message': f'No questions found for category: {category}, technology: {technology}'
            }), 404
        
        # Convert to the format expected by the frontend
        formatted_questions = []
        for q in questions:
            options = [q['option_a'], q['option_b'], q['option_c'], q['option_d']]
            answer_map = {'A': 0, 'B': 1, 'C': 2, 'D': 3}
            
            formatted_questions.append({
                'id': q['id'],
                'text': q['question_text'],
                'options': options,
                'answerIndex': answer_map[q['correct_answer']],
                'category': q['category'],
                'technology': q['technology']
            })
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'success': True, 
            'questions': formatted_questions,
            'total': len(formatted_questions),
            'category': category,
            'technology': technology
        })
        
    except Error as e:
        if connection.is_connected():
            connection.close()
        return jsonify({'success': False, 'message': f'Database error: {str(e)}'}), 500

@app.route('/api/admin/status', methods=['GET'])
def admin_status():
    """Check if admin is logged in"""
    return jsonify({
        'logged_in': session.get('admin_logged_in', False),
        'username': session.get('admin_username', '')
    })

if __name__ == '__main__':
    init_database()
    app.run(debug=True, host='0.0.0.0', port=5000)
