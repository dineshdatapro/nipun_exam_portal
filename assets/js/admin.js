// Nipuna Exam Portal - Admin Console Logic
(function () {
  const API_BASE = '/api';
  
  // Category to Technology mapping
  const CATEGORY_TECHNOLOGIES = {
    'Programming': ['Python', 'Java', 'JavaScript', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift'],
    'Web Development': ['HTML', 'CSS', 'JavaScript', 'React', 'Angular', 'Vue.js', 'Node.js', 'Express.js', 'Django', 'Flask'],
    'Database': ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Oracle', 'SQL Server', 'Redis', 'Cassandra', 'Elasticsearch'],
    'General Knowledge': ['Problem Solving', 'Critical Thinking', 'Communication', 'Leadership', 'Project Management'],
    'Mathematics': ['Algebra', 'Calculus', 'Statistics', 'Discrete Math', 'Linear Algebra', 'Number Theory']
  };
  
  // DOM elements
  const loginPanel = document.getElementById('loginPanel');
  const adminDashboard = document.getElementById('adminDashboard');
  const questionBankPanel = document.getElementById('questionBankPanel');
  const loginForm = document.getElementById('loginForm');
  const questionForm = document.getElementById('questionForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const adminUsername = document.getElementById('adminUsername');
  const questionList = document.getElementById('questionList');

  // Check admin status on page load
  checkAdminStatus();

  // Event listeners
  loginForm.addEventListener('submit', handleLogin);
  questionForm.addEventListener('submit', handleAddQuestion);
  logoutBtn.addEventListener('click', handleLogout);

  // Global function to update technology options
  window.updateTechnologyOptions = function() {
    const categorySelect = document.getElementById('category');
    const technologySelect = document.getElementById('technology');
    
    // Clear current options
    technologySelect.innerHTML = '<option value="">Select technology</option>';
    
    const selectedCategory = categorySelect.value;
    if (selectedCategory && CATEGORY_TECHNOLOGIES[selectedCategory]) {
      CATEGORY_TECHNOLOGIES[selectedCategory].forEach(tech => {
        const option = document.createElement('option');
        option.value = tech;
        option.textContent = tech;
        technologySelect.appendChild(option);
      });
    }
  };

  async function checkAdminStatus() {
    try {
      const response = await fetch(`${API_BASE}/admin/status`);
      const data = await response.json();
      
      if (data.logged_in) {
        showAdminDashboard(data.username);
        loadQuestions();
      } else {
        showLoginPanel();
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      showLoginPanel();
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    
    const formData = new FormData(loginForm);
    const username = formData.get('username');
    const password = formData.get('password');
    
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
        credentials: 'include'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showAdminDashboard(username);
        loadQuestions();
        loginForm.reset();
      } else {
        alert('Login failed: ' + data.message);
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please check your connection.');
    }
  }

  async function handleAddQuestion(event) {
    event.preventDefault();
    
    const formData = new FormData(questionForm);
    const questionData = {
      question_text: formData.get('question_text'),
      option_a: formData.get('option_a'),
      option_b: formData.get('option_b'),
      option_c: formData.get('option_c'),
      option_d: formData.get('option_d'),
      correct_answer: formData.get('correct_answer'),
      category: formData.get('category'),
      technology: formData.get('technology')
    };
    
    try {
      const response = await fetch(`${API_BASE}/add_question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(questionData),
        credentials: 'include'
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Question added successfully!');
        questionForm.reset();
        loadQuestions(); // Refresh the question list
      } else {
        alert('Failed to add question: ' + data.message);
      }
    } catch (error) {
      console.error('Add question error:', error);
      alert('Failed to add question. Please check your connection.');
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      
      const data = await response.json();
      
      if (data.success) {
        showLoginPanel();
        questionList.innerHTML = '';
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  async function loadQuestions() {
    try {
      const response = await fetch(`${API_BASE}/questions`);
      const data = await response.json();
      
      if (data.success) {
        displayQuestions(data.questions);
      } else {
        questionList.innerHTML = '<p class="hint">Failed to load questions: ' + data.message + '</p>';
      }
    } catch (error) {
      console.error('Load questions error:', error);
      questionList.innerHTML = '<p class="hint">Failed to load questions. Please check your connection.</p>';
    }
  }

  function displayQuestions(questions) {
    if (questions.length === 0) {
      questionList.innerHTML = '<p class="hint">No questions added yet.</p>';
      return;
    }
    
    questionList.innerHTML = '';
    
    questions.forEach((question, index) => {
      const questionCard = document.createElement('div');
      questionCard.className = 'card';
      
      questionCard.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
          <h4>Q${index + 1}: ${question.text}</h4>
          <span class="badge">${question.category}</span>
        </div>
        <p class="muted" style="margin-bottom: 8px;">Technology: ${question.technology}</p>
        <div style="margin-bottom: 8px;">
          <div class="muted">A: ${question.options[0]}</div>
          <div class="muted">B: ${question.options[1]}</div>
          <div class="muted">C: ${question.options[2]}</div>
          <div class="muted">D: ${question.options[3]}</div>
        </div>
        <div class="hint">Correct Answer: ${String.fromCharCode(65 + question.answerIndex)}</div>
      `;
      
      questionList.appendChild(questionCard);
    });
  }

  function showAdminDashboard(username) {
    loginPanel.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
    questionBankPanel.classList.remove('hidden');
    adminUsername.textContent = username;
  }

  function showLoginPanel() {
    loginPanel.classList.remove('hidden');
    adminDashboard.classList.add('hidden');
    questionBankPanel.classList.add('hidden');
  }
})();
