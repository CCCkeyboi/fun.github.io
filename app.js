import { questions } from './data_questions.js';
import { results } from './data_results.js';

class App {
    constructor() {
        this.currentQuestionIndex = 0;
        this.answers = new Array(questions.length).fill(null);
        

        this.views = {
            start: document.getElementById('view-start'),
            quiz: document.getElementById('view-quiz'),
            result: document.getElementById('view-result')
        };
        
        this.elements = {
            btnStart: document.getElementById('btn-start'),
            btnNext: document.getElementById('btn-next'),
            btnPrev: document.getElementById('btn-prev'),
            btnRestart: document.getElementById('btn-restart'),
            progressText: document.getElementById('progress-text'),
            progressBar: document.getElementById('progressBar'),
            questionText: document.getElementById('question-text'),
            optionsContainer: document.getElementById('options-container')
        };

        this.init();
    }

    init() {
        lucide.createIcons();
        this.bindEvents();
    }

    bindEvents() {
        this.elements.btnStart.addEventListener('click', () => this.switchView('quiz', () => this.renderQuestion()));
        this.elements.btnNext.addEventListener('click', () => this.handleNext());
        this.elements.btnPrev.addEventListener('click', () => this.handlePrev());
        this.elements.btnRestart.addEventListener('click', () => this.resetQuiz());
    }

    switchView(viewName, callback) {
        Object.values(this.views).forEach(view => view.classList.remove('active'));
        setTimeout(() => {
            Object.values(this.views).forEach(view => view.classList.add('hidden'));
            this.views[viewName].classList.remove('hidden');
            

            void this.views[viewName].offsetWidth;
            
            this.views[viewName].classList.add('active');
            if (callback) callback();
        }, 400); // Wait for fade out
    }

    renderQuestion() {
        const q = questions[this.currentQuestionIndex];
        

        this.elements.progressText.textContent = `${this.currentQuestionIndex + 1} / ${questions.length}`;
        const progressPercentage = ((this.currentQuestionIndex + 1) / questions.length) * 100;
        document.getElementById('progress-bar').style.width = `${progressPercentage}%`;


        this.elements.questionText.textContent = q.text;


        this.elements.optionsContainer.innerHTML = '';
        q.options.forEach((opt, index) => {
            const btn = document.createElement('button');
            btn.className = `option-btn ${this.answers[this.currentQuestionIndex] === opt.score ? 'selected' : ''}`;
            btn.innerHTML = `
                <div class="radio-circle"></div>
                <span class="text-sm sm:text-base leading-snug">${opt.text}</span>
            `;
            btn.addEventListener('click', () => this.selectOption(opt.score, btn));
            this.elements.optionsContainer.appendChild(btn);
        });


        this.elements.btnPrev.disabled = this.currentQuestionIndex === 0;
        this.updateNextButtonState();
    }

    selectOption(score, btnElement) {
        this.answers[this.currentQuestionIndex] = score;
        

        Array.from(this.elements.optionsContainer.children).forEach(child => {
            child.classList.remove('selected');
        });
        btnElement.classList.add('selected');
        
        this.updateNextButtonState();
    }

    updateNextButtonState() {
        const hasAnswered = this.answers[this.currentQuestionIndex] !== null;
        this.elements.btnNext.disabled = !hasAnswered;
    }

    handleNext() {
        if (this.currentQuestionIndex < questions.length - 1) {
            this.currentQuestionIndex++;
            this.renderQuestion();
        } else {
            this.calculateAndShowResult();
        }
    }

    handlePrev() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.renderQuestion();
        }
    }

    calculateAndShowResult() {
        const totalScore = this.answers.reduce((sum, score) => sum + (score || 0), 0);
        
        let resultData = results.find(r => totalScore >= r.minScore && totalScore <= r.maxScore);
        if (!resultData) resultData = results[results.length - 1]; // Fallback

        document.getElementById('result-title').textContent = resultData.title;
        document.getElementById('result-definition').textContent = resultData.definition;
        document.getElementById('result-personality').textContent = resultData.personality;
        document.getElementById('result-cause').textContent = resultData.cause;

        this.switchView('result');
    }

    resetQuiz() {
        this.currentQuestionIndex = 0;
        this.answers = new Array(questions.length).fill(null);
        this.switchView('start');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new App();
});
