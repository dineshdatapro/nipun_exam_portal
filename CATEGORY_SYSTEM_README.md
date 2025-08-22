# Hetero Nipuna Training Center - Category System

## Overview
This document explains the standardized category system used in the Hetero Nipuna Training Center portal to ensure consistency between admin question creation and assessment selection.

## Category Structure

### Main Categories (Admin Form)
1. **Programming** - Core programming languages and concepts
2. **Web Development** - Frontend and backend web technologies
3. **Database** - Database systems and SQL
4. **General Knowledge** - Soft skills and general knowledge
5. **Mathematics** - Mathematical concepts and problem solving

### Technology/Sub-categories (Specific Skills)

#### Programming
- Python, Java, JavaScript, C++, C#, PHP, Ruby, Go, Rust, Swift

#### Web Development
- HTML, CSS, JavaScript, React, Angular, Vue.js, Node.js, Express.js, Django, Flask

#### Database
- MySQL, PostgreSQL, MongoDB, SQLite, Oracle, SQL Server, Redis, Cassandra, Elasticsearch

#### General Knowledge
- Problem Solving, Critical Thinking, Communication, Leadership, Project Management

#### Mathematics
- Algebra, Calculus, Statistics, Discrete Math, Linear Algebra, Number Theory

## Database Schema

### Questions Table Structure
```sql
CREATE TABLE questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer ENUM('A', 'B', 'C', 'D') NOT NULL,
    category VARCHAR(100) NOT NULL,        -- Main category
    technology VARCHAR(100) NOT NULL,      -- Specific technology/skill
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## How It Works

### 1. Admin Question Creation
- Admin selects a **Main Category** (e.g., Programming)
- Admin selects a **Technology/Skill Area** from the dropdown (e.g., Python)
- Questions are stored with both category and technology values

### 2. Assessment Selection
- Users see **Main Category tabs** (Programming, Web Development, etc.)
- Clicking a tab shows **Technology cards** for that category
- Users select a specific technology to start assessment

### 3. Question Fetching
- System first tries to fetch questions by **technology** (specific skill)
- If no questions found, falls back to **category** (broader scope)
- If still no questions, uses fallback questions

## Benefits

1. **Consistency** - Admin and assessment pages use the same category system
2. **Flexibility** - Questions can be organized by both broad category and specific skill
3. **Scalability** - Easy to add new categories and technologies
4. **User Experience** - Clear navigation from broad categories to specific skills
5. **Data Integrity** - Proper database structure with indexes for performance

## Implementation Files

- **Admin Page**: `admin.html` - Uses dropdown for category selection
- **Assessment Page**: `exam.html` - Uses tab system for category navigation
- **Admin JavaScript**: `admin.js` - Handles category-technology mapping
- **Assessment JavaScript**: `exam.js` - Handles category switching and question loading
- **CSS**: `styles.css` - Styles for category tabs and technology grids
- **Database**: `database_update.sql` - SQL script to update database structure

## Usage Examples

### Adding a New Question
1. Admin selects "Programming" as Main Category
2. Admin selects "Python" as Technology/Skill Area
3. Question is stored with category="Programming", technology="Python"

### Taking an Assessment
1. User clicks "Programming" tab
2. User sees Python, Java, JavaScript cards
3. User clicks "Python" card
4. System fetches questions where technology="Python" or category="Programming"

## Migration Notes

- Existing questions will be automatically categorized based on their current values
- The system is backward compatible with old category structures
- New questions should use the standardized category system
- Database indexes ensure fast querying by both category and technology
