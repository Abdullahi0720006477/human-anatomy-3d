/**
 * Interactive Student Quiz Controller
 * Supports both "Locate on 3D Model" challenges and "Knowledge Check" multiple-choice questions.
 */
(function (global) {
  'use strict';

  class QuizController {
    constructor(sceneManager, sidebarController) {
      this.sceneManager = sceneManager;
      this.sidebarController = sidebarController;
      this.containerEl = document.getElementById('quiz-panel');

      this.active = false;
      this.questions = [];
      this.currentIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.answeredCurrent = false;
      this.showHint = false;
      this.lastFeedback = null;
    }

    start() {
      this.active = true;
      // Shuffle questions for replayability
      this.questions = [...global.AnatomyData.QUIZ_QUESTIONS].sort(() => Math.random() - 0.5);
      this.currentIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.answeredCurrent = false;
      this.showHint = false;
      this.lastFeedback = null;
      this._prepareQuestionScene();
      this.render();
    }

    stop() {
      this.active = false;
    }

    handleModelClick(organId) {
      if (!this.active || this.answeredCurrent) return false;
      const q = this.questions[this.currentIndex];
      if (!q || q.type !== 'locate') return false;

      const clickedOrgan = global.AnatomyData.getOrganById(organId);
      if (organId === q.targetId) {
        this.score += 1;
        this.streak += 1;
        this.answeredCurrent = true;
        this.sceneManager.selectOrgan(organId, true);
        this.lastFeedback = {
          kind: 'success',
          text: `Correct! That is the ${clickedOrgan.name} (${clickedOrgan.latin}).`
        };
      } else {
        this.streak = 0;
        this.lastFeedback = {
          kind: 'error',
          text: `Not quite — you clicked the ${clickedOrgan ? clickedOrgan.name : organId}. Try again or reveal a hint!`
        };
      }

      this.render();
      return true;
    }

    _prepareQuestionScene() {
      const q = this.questions[this.currentIndex];
      if (!q) return;

      const targetOrgan = global.AnatomyData.getOrganById(q.targetId);
      if (targetOrgan) {
        this.sidebarController.syncSystemState(targetOrgan.system, true);
      }

      if (q.type === 'mcq') {
        // Highlight the organ being asked about in MCQ mode
        this.sceneManager.selectOrgan(q.targetId, true);
      } else {
        // Clear selection for Locate mode so student must find it
        this.sceneManager.selectOrgan(null, false);
      }
    }

    _handleMcqChoice(index) {
      if (this.answeredCurrent) return;
      const q = this.questions[this.currentIndex];
      this.answeredCurrent = true;
      this.selectedMcqIndex = index;

      if (index === q.correctIndex) {
        this.score += 1;
        this.streak += 1;
        this.lastFeedback = {
          kind: 'success',
          text: `Correct! ${q.explanation}`
        };
      } else {
        this.streak = 0;
        this.lastFeedback = {
          kind: 'error',
          text: `Incorrect. ${q.explanation}`
        };
      }
      this.render();
    }

    _nextQuestion() {
      this.currentIndex += 1;
      this.answeredCurrent = false;
      this.showHint = false;
      this.lastFeedback = null;
      this.selectedMcqIndex = null;

      if (this.currentIndex < this.questions.length) {
        this._prepareQuestionScene();
      }
      this.render();
    }

    render() {
      if (this.currentIndex >= this.questions.length) {
        const pct = Math.round((this.score / this.questions.length) * 100);
        this.containerEl.innerHTML = `
          <div class="quiz-card">
            <span class="organ-system-pill">Quiz Complete</span>
            <h2 class="organ-title">${this.score} / ${this.questions.length} (${pct}%)</h2>
            <p class="quiz-subtext">
              ${
                pct >= 80
                  ? 'Excellent mastery of human anatomy!'
                  : pct >= 50
                  ? 'Good progress! Review the missed organs in Study Mode and try again.'
                  : 'Keep practicing! Explore each system in Study Mode to build familiarity.'
              }
            </p>
            <button type="button" class="btn btn-primary" id="quiz-restart-btn">Restart Quiz</button>
          </div>
        `;
        document.getElementById('quiz-restart-btn').addEventListener('click', () => this.start());
        return;
      }

      const q = this.questions[this.currentIndex];
      const isLocate = q.type === 'locate';

      let bodyHtml = '';
      if (isLocate) {
        bodyHtml = `
          <p class="quiz-subtext">
            Rotate the 3D body, adjust layer opacity if needed, and <strong>click the matching structure</strong> directly on the 3D model.
          </p>
          ${this.showHint ? `<div class="quiz-feedback info"><strong>Hint:</strong> ${q.hint}</div>` : ''}
        `;
      } else {
        const opts = q.options
          .map((opt, idx) => {
            let cls = 'quiz-option-btn';
            if (this.answeredCurrent) {
              if (idx === q.correctIndex) cls += ' correct';
              else if (idx === this.selectedMcqIndex) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" data-opt="${idx}" ${
              this.answeredCurrent ? 'disabled' : ''
            }>${opt}</button>`;
          })
          .join('');
        bodyHtml = `<div class="quiz-options">${opts}</div>`;
      }

      const feedbackHtml = this.lastFeedback
        ? `<div class="quiz-feedback ${this.lastFeedback.kind}">${this.lastFeedback.text}</div>`
        : '';

      this.containerEl.innerHTML = `
        <div class="quiz-stats">
          <div class="stat-box">
            <strong>${this.currentIndex + 1}/${this.questions.length}</strong>
            <span>Question</span>
          </div>
          <div class="stat-box">
            <strong>${this.score}</strong>
            <span>Score</span>
          </div>
          <div class="stat-box">
            <strong>${this.streak}</strong>
            <span>Streak</span>
          </div>
        </div>

        <div class="quiz-card">
          <span class="organ-system-pill">${isLocate ? '3D Locate Challenge' : 'Knowledge Check'}</span>
          <div class="quiz-prompt">${q.prompt}</div>
          ${bodyHtml}
          ${feedbackHtml}
          <div style="display:flex; gap:8px; margin-top:4px;">
            ${
              isLocate && !this.answeredCurrent
                ? `<button type="button" class="btn" id="quiz-hint-btn" style="flex:1;">${
                    this.showHint ? 'Hint Shown' : 'Show Hint'
                  }</button>`
                : ''
            }
            ${
              this.answeredCurrent
                ? `<button type="button" class="btn btn-primary" id="quiz-next-btn" style="flex:1;">Next Question →</button>`
                : `<button type="button" class="btn btn-ghost" id="quiz-skip-btn">Skip</button>`
            }
          </div>
        </div>
      `;

      // Bind MCQ choices
      this.containerEl.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => this._handleMcqChoice(parseInt(btn.dataset.opt, 10)));
      });

      const hintBtn = document.getElementById('quiz-hint-btn');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          this.showHint = true;
          this.render();
        });
      }

      const nextBtn = document.getElementById('quiz-next-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => this._nextQuestion());
      }

      const skipBtn = document.getElementById('quiz-skip-btn');
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          this.streak = 0;
          this._nextQuestion();
        });
      }
    }
  }

  global.QuizController = QuizController;
})(window);
