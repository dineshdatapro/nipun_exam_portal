// Hetero Nipuna Training Center - Assessment Logic
(function () {
  const FALLBACK_QUESTIONS = [
    {
      id: 1,
      text: 'Which language runs in a web browser?',
      options: ['Java', 'C', 'Python', 'JavaScript'],
      answerIndex: 3,
      category: 'Programming',
      technology: 'JavaScript'
    },
    {
      id: 2,
      text: 'What does CSS stand for?',
      options: [
        'Central Style Sheets',
        'Cascading Style Sheets',
        'Cascading Simple Sheets',
        'Cars SUVs Sailboats',
      ],
      answerIndex: 1,
      category: 'Web Development',
      technology: 'CSS'
    },
    {
      id: 3,
      text: 'What does HTML stand for?',
      options: [
        'Hypertext Markup Language',
        'Hyperloop Machine Language',
        'Hyperlink and Text Markup Language',
        'Helicopters Terminals Motorboats Lamborginis',
      ],
      answerIndex: 0,
      category: 'Web Development',
      technology: 'HTML'
    },
    {
      id: 4,
      text: 'Inside which HTML element do we put the JavaScript?',
      options: ['<javascript>', '<scripting>', '<js>', '<script>'],
      answerIndex: 3,
      category: 'Web Development',
      technology: 'JavaScript'
    },
    {
      id: 5,
      text: 'Which company developed the React library?',
      options: ['Google', 'Facebook/Meta', 'Microsoft', 'Twitter'],
      answerIndex: 1,
      category: 'Web Development',
      technology: 'React'
    },
    {
      id: 6,
      text: 'What is the primary purpose of a database?',
      options: ['Store and organize data', 'Create websites', 'Send emails', 'Play games'],
      answerIndex: 0,
      category: 'Database',
      technology: 'MySQL'
    },
    {
      id: 7,
      text: 'Which of the following is a NoSQL database?',
      options: ['MySQL', 'PostgreSQL', 'MongoDB', 'Oracle'],
      answerIndex: 2,
      category: 'Database',
      technology: 'MongoDB'
    },
    {
      id: 8,
      text: 'What is the capital of France?',
      options: ['London', 'Berlin', 'Paris', 'Madrid'],
      answerIndex: 2,
      category: 'General Knowledge',
      technology: 'Problem Solving'
    },
    {
      id: 9,
      text: 'What is 2 + 2?',
      options: ['3', '4', '5', '6'],
      answerIndex: 1,
      category: 'Mathematics',
      technology: 'Algebra'
    }
  ];

  // New DOM elements
  const examSelection = document.querySelector('.exam-selection');
  const examInterface = document.getElementById('examInterface');
  const resultsSummary = document.getElementById('resultsSummary');
  
  const examTitle = document.getElementById('examTitle');
  const currentQuestionSpan = document.getElementById('currentQuestion');
  const totalQuestionsSpan = document.getElementById('totalQuestions');
  const progressFill = document.getElementById('progressFill');
  const questionText = document.getElementById('questionText');
  const optionsContainer = document.getElementById('optionsContainer');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const submitBtn = document.getElementById('submitBtn');

  // Results elements
  const scorePercentage = document.getElementById('scorePercentage');
  const correctAnswers = document.getElementById('correctAnswers');
  const totalQuestionsResult = document.getElementById('totalQuestionsResult');
  const questionReview = document.getElementById('questionReview');

  let currentIndex = 0;
  let QUESTIONS = FALLBACK_QUESTIONS.slice();
  let selectedAnswers = [];
  let currentCategory = '';

  // Global functions for HTML onclick
  window.startExam = function(category) {
    currentCategory = category;
    loadQuestionsByCategory(category);
  };

  window.showCategory = function(categoryName) {
    // Hide all technology grids
    const allGrids = document.querySelectorAll('.technology-grid');
    allGrids.forEach(grid => {
      grid.style.display = 'none';
      grid.classList.remove('active-category');
    });
    
    // Show selected category grid
    const selectedGrid = document.getElementById(categoryName);
    if (selectedGrid) {
      selectedGrid.style.display = 'grid';
      selectedGrid.classList.add('active-category');
    }
    
    // Update tab states
    const allTabs = document.querySelectorAll('.category-tab');
    allTabs.forEach(tab => {
      tab.classList.remove('active');
      tab.style.background = 'var(--surface-200)';
      tab.style.color = 'var(--text-600)';
    });
    
    // Activate selected tab
    const activeTab = event.target;
    activeTab.classList.add('active');
    activeTab.style.background = 'var(--brand-100)';
    activeTab.style.color = 'var(--brand-700)';
  };

  window.backToSelection = function() {
    examSelection.style.display = 'block';
    examInterface.style.display = 'none';
    resultsSummary.style.display = 'none';
    currentIndex = 0;
    selectedAnswers = [];
  };

  window.retakeExam = function() {
    currentIndex = 0;
    selectedAnswers = [];
    showQuestion(0);
    examInterface.style.display = 'block';
    resultsSummary.style.display = 'none';
  };

  async function loadQuestionsByCategory(category) {
    try {
      // First try to fetch questions by technology (specific skill)
      let response = await fetch(`/api/exam_questions?technology=${encodeURIComponent(category)}`);
      let data = await response.json();
      
      if (data.success && data.questions.length > 0) {
        QUESTIONS = data.questions;
      } else {
        // If no questions found by technology, try by main category
        response = await fetch(`/api/exam_questions?category=${encodeURIComponent(category)}`);
        data = await response.json();
        
        if (data.success && data.questions.length > 0) {
          QUESTIONS = data.questions;
        } else {
          // Use fallback questions if API fails
          QUESTIONS = FALLBACK_QUESTIONS.filter(q => 
            q.category === category || 
            q.technology === category ||
            q.category === getMainCategory(category) ||
            q.technology === category
          );
          
          if (QUESTIONS.length === 0) {
            QUESTIONS = FALLBACK_QUESTIONS.slice(0, 3); // Use first 3 questions as fallback
          }
        }
      }
      
      startExam();
    } catch (error) {
      console.error('Error loading questions:', error);
      // Use fallback questions
      QUESTIONS = FALLBACK_QUESTIONS.slice(0, 3);
      startExam();
    }
  }

  // Helper function to get main category from technology
  function getMainCategory(technology) {
    const categoryMap = {
      'Python': 'Programming',
      'Java': 'Programming', 
      'JavaScript': 'Programming',
      'HTML': 'Web Development',
      'CSS': 'Web Development',
      'React': 'Web Development',
      'Node.js': 'Web Development',
      'MySQL': 'Database',
      'PostgreSQL': 'Database',
      'MongoDB': 'Database',
      'Problem Solving': 'General Knowledge',
      'Communication': 'General Knowledge',
      'Leadership': 'General Knowledge',
      'Algebra': 'Mathematics',
      'Statistics': 'Mathematics',
      'Calculus': 'Mathematics'
    };
    
    return categoryMap[technology] || 'Programming';
  }

  function startExam() {
    if (QUESTIONS.length === 0) {
      alert('No questions available for this category.');
      return;
    }

    // Shuffle questions
    QUESTIONS = shuffleArray(QUESTIONS);
    
    currentIndex = 0;
    selectedAnswers = new Array(QUESTIONS.length).fill(null);
    
    examSelection.style.display = 'none';
    examInterface.style.display = 'block';
    resultsSummary.style.display = 'none';
    
    updateExamHeader();
    showQuestion(0);
  }

  function showQuestion(index) {
    if (index < 0 || index >= QUESTIONS.length) return;
    
    const question = QUESTIONS[index];
    currentIndex = index;
    
    // Update question text
    questionText.textContent = question.text;
    
    // Update options
    optionsContainer.innerHTML = '';
    question.options.forEach((option, optionIndex) => {
      const optionDiv = document.createElement('div');
      optionDiv.className = 'option';
      if (selectedAnswers[index] === optionIndex) {
        optionDiv.classList.add('selected');
      }
      
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `question-${index}`;
      radio.value = optionIndex;
      radio.checked = selectedAnswers[index] === optionIndex;
      radio.addEventListener('change', () => selectOption(optionIndex));
      
      const label = document.createElement('span');
      label.className = 'label';
      label.textContent = option;
      
      optionDiv.appendChild(radio);
      optionDiv.appendChild(label);
      optionsContainer.appendChild(optionDiv);
    });
    
    // Update navigation buttons
    prevBtn.disabled = index === 0;
    nextBtn.style.display = index === QUESTIONS.length - 1 ? 'none' : 'inline-flex';
    submitBtn.style.display = index === QUESTIONS.length - 1 ? 'inline-flex' : 'none';
    
    // Update progress
    updateProgress();
  }

  function selectOption(optionIndex) {
    selectedAnswers[currentIndex] = optionIndex;
    
    // Update option styling
    const options = optionsContainer.querySelectorAll('.option');
    options.forEach((option, index) => {
      option.classList.toggle('selected', index === optionIndex);
    });
  }

  function nextQuestion() {
    if (currentIndex < QUESTIONS.length - 1) {
      showQuestion(currentIndex + 1);
    }
  }

  function previousQuestion() {
    if (currentIndex > 0) {
      showQuestion(currentIndex - 1);
    }
  }

  function submitExam() {
    const answeredCount = selectedAnswers.filter(answer => answer !== null).length;
    if (answeredCount < QUESTIONS.length) {
      if (!confirm(`You have ${QUESTIONS.length - answeredCount} unanswered questions. Are you sure you want to submit?`)) {
        return;
      }
    }
    
    showResults();
  }

  function showResults() {
    let correctCount = 0;
    const reviewItems = [];
    
    QUESTIONS.forEach((question, index) => {
      const userAnswer = selectedAnswers[index];
      const isCorrect = userAnswer === question.answerIndex;
      if (isCorrect) correctCount++;
      
      reviewItems.push({
        question: question.text,
        userAnswer: userAnswer !== null ? question.options[userAnswer] : 'Not answered',
        correctAnswer: question.options[question.answerIndex],
        isCorrect: isCorrect
      });
    });
    
    const percentage = Math.round((correctCount / QUESTIONS.length) * 100);
    
    // Update results display
    scorePercentage.textContent = `${percentage}%`;
    correctAnswers.textContent = correctCount;
    totalQuestionsResult.textContent = QUESTIONS.length;
    
    // Build question review
    questionReview.innerHTML = '';
    reviewItems.forEach((item, index) => {
      const reviewItem = document.createElement('div');
      reviewItem.className = `summary-item ${item.isCorrect ? 'correct' : 'incorrect'}`;
      reviewItem.innerHTML = `
        <strong>Question ${index + 1}:</strong> ${item.question}<br>
        <strong>Your Answer:</strong> ${item.userAnswer}<br>
        <strong>Correct Answer:</strong> ${item.correctAnswer}
      `;
      questionReview.appendChild(reviewItem);
    });
    
    // Show results
    examInterface.style.display = 'none';
    resultsSummary.style.display = 'block';
  }

  function updateExamHeader() {
    const mainCategory = getMainCategory(currentCategory);
    examTitle.textContent = `${currentCategory} Assessment (${mainCategory})`;
    totalQuestionsSpan.textContent = QUESTIONS.length;
  }

  function updateProgress() {
    const progress = ((currentIndex + 1) / QUESTIONS.length) * 100;
    progressFill.style.width = `${progress}%`;
    currentQuestionSpan.textContent = currentIndex + 1;
  }

  function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Initialize if DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      // DOM is ready, but we don't need to do anything here
      // The exam will start when user clicks a category
    });
  }
})();


