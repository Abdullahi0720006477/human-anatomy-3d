/**
 * Application Entry Point
 * Bootstraps the 3D scene, registers all 8 anatomical systems,
 * connects UI controllers, camera presets, tooltips, and study/quiz modes.
 */
(function (global) {
  'use strict';

  function initApp() {
    const canvas = document.getElementById('anatomy-canvas');
    const tooltipEl = document.getElementById('hover-tooltip');
    const studyPanelEl = document.getElementById('study-panel');
    const quizPanelEl = document.getElementById('quiz-panel');
    const modeStudyBtn = document.getElementById('mode-study-btn');
    const modeQuizBtn = document.getElementById('mode-quiz-btn');

    let mode = 'study';
    let labelsController = null;
    let inspectorController = null;
    let sidebarController = null;
    let quizController = null;

    // 1. Initialize 3D Scene Manager
    const sceneManager = new global.SceneManager(canvas, {
      onHover(organId, x, y) {
        if (!organId) {
          tooltipEl.classList.remove('visible');
          return;
        }
        // In quiz locate mode, hide organ name in hover tooltip so students aren't given the answer!
        if (mode === 'quiz' && quizController && quizController.active) {
          const q = quizController.questions[quizController.currentIndex];
          if (q && q.type === 'locate' && !quizController.answeredCurrent) {
            tooltipEl.innerHTML = `<span class="tooltip-sys">Quiz Mode</span>Click to identify structure`;
            tooltipEl.style.left = `${x}px`;
            tooltipEl.style.top = `${y}px`;
            tooltipEl.classList.add('visible');
            return;
          }
        }

        const organ = global.AnatomyData.getOrganById(organId);
        if (!organ) return;
        const sys = global.AnatomyData.getSystemById(organ.system);
        tooltipEl.innerHTML = `<span class="tooltip-sys">${sys ? sys.name : ''}</span>${organ.name}`;
        tooltipEl.style.left = `${x}px`;
        tooltipEl.style.top = `${y}px`;
        tooltipEl.classList.add('visible');
      },

      onSelect(organId) {
        if (mode === 'quiz' && quizController && quizController.active) {
          const handled = quizController.handleModelClick(organId);
          if (handled) return;
        }
        selectAndInspectOrgan(organId);
      },

      onFrame() {
        if (labelsController) labelsController.update();
      }
    });

    // 2. Build and Register All 8 Anatomical Systems with Exploded View Vectors
    const explodeVectors = {
      shell: new THREE.Vector3(0, 0, -0.55),
      skeletal: new THREE.Vector3(-1.35, 0, -0.15),
      muscular: new THREE.Vector3(1.45, 0, 0.25),
      nervous: new THREE.Vector3(0, 0.55, -0.85),
      circulatory: new THREE.Vector3(0.65, 0.12, 0.45),
      respiratory: new THREE.Vector3(-0.55, 0.15, 0.55),
      digestive: new THREE.Vector3(0, -0.35, 0.72),
      urinary: new THREE.Vector3(0, -0.25, -0.45)
    };

    const systemBuilders = {
      shell: () => global.AnatomyBuilders.buildBodyShell(),
      skeletal: () => global.AnatomyBuilders.buildSkeletalSystem(sceneManager),
      muscular: () => global.AnatomyBuilders.buildMuscularSystem(sceneManager),
      nervous: () => global.AnatomyBuilders.buildNervousSystem(sceneManager),
      circulatory: () => global.AnatomyBuilders.buildCirculatorySystem(sceneManager),
      respiratory: () => global.AnatomyBuilders.buildRespiratorySystem(sceneManager),
      digestive: () => global.AnatomyBuilders.buildDigestiveSystem(sceneManager),
      urinary: () => global.AnatomyBuilders.buildUrinarySystem(sceneManager)
    };

    global.AnatomyData.SYSTEMS.forEach((sys) => {
      const builder = systemBuilders[sys.id];
      if (!builder) return;
      const group = builder();
      sceneManager.registerSystem(sys.id, group, {
        defaultVisible: sys.defaultVisible,
        defaultOpacity: sys.defaultOpacity,
        explodeVec: explodeVectors[sys.id] || new THREE.Vector3()
      });
    });

    // 3. Initialize UI Controllers
    function selectAndInspectOrgan(organId) {
      const organ = global.AnatomyData.getOrganById(organId);
      if (organ && sidebarController) {
        sidebarController.syncSystemState(organ.system, true);
      }
      sceneManager.selectOrgan(organId, true);
      inspectorController.renderOrgan(organId);

      // On mobile screens, open inspector drawer automatically
      if (window.innerWidth <= 880) {
        document.getElementById('panel-right').classList.add('open');
      }
    }

    sidebarController = new global.SidebarController(sceneManager, {
      onSelectOrgan: selectAndInspectOrgan
    });

    inspectorController = new global.InspectorController({
      onSelectOrgan: selectAndInspectOrgan
    });

    labelsController = new global.LabelsController(sceneManager, {
      onSelectOrgan: selectAndInspectOrgan
    });

    quizController = new global.QuizController(sceneManager, sidebarController);

    // 4. Mode Switching (Study Atlas vs. Student Quiz)
    function setMode(nextMode) {
      mode = nextMode;
      const isQuiz = nextMode === 'quiz';
      modeStudyBtn.classList.toggle('active', !isQuiz);
      modeStudyBtn.setAttribute('aria-selected', String(!isQuiz));
      modeQuizBtn.classList.toggle('active', isQuiz);
      modeQuizBtn.setAttribute('aria-selected', String(isQuiz));
      studyPanelEl.classList.toggle('hidden', isQuiz);
      quizPanelEl.classList.toggle('hidden', !isQuiz);

      if (isQuiz) {
        // Turn off floating labels during quiz so students actually identify parts
        labelsController.setEnabled(false);
        document.getElementById('toggle-labels-btn').classList.remove('active');
        quizController.start();
      } else {
        quizController.stop();
      }
    }

    modeStudyBtn.addEventListener('click', () => setMode('study'));
    modeQuizBtn.addEventListener('click', () => setMode('quiz'));

    // 5. Viewport Camera & Animation Controls
    document.querySelectorAll('[data-camera]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sceneManager.setCameraPreset(btn.dataset.camera);
      });
    });

    const labelsBtn = document.getElementById('toggle-labels-btn');
    labelsBtn.addEventListener('click', () => {
      const next = !labelsController.enabled;
      labelsController.setEnabled(next);
      labelsBtn.classList.toggle('active', next);
    });

    const rotateBtn = document.getElementById('toggle-rotate-btn');
    rotateBtn.addEventListener('click', () => {
      sceneManager.isAutoRotating = !sceneManager.isAutoRotating;
      rotateBtn.classList.toggle('active', sceneManager.isAutoRotating);
    });

    const animBtn = document.getElementById('toggle-anim-btn');
    animBtn.addEventListener('click', () => {
      sceneManager.isAnimatingPhysiology = !sceneManager.isAnimatingPhysiology;
      animBtn.classList.toggle('active', sceneManager.isAnimatingPhysiology);
      animBtn.textContent = sceneManager.isAnimatingPhysiology ? 'Pulse: ON' : 'Pulse: OFF';
    });

    // Mobile drawer toggles
    document.getElementById('mobile-layers-btn').addEventListener('click', () => {
      document.getElementById('panel-left').classList.toggle('open');
      document.getElementById('panel-right').classList.remove('open');
    });

    document.getElementById('mobile-info-btn').addEventListener('click', () => {
      document.getElementById('panel-right').classList.toggle('open');
      document.getElementById('panel-left').classList.remove('open');
    });

    // Keyboard shortcuts (R = reset camera, L = labels, Space = pause heartbeat/breathing)
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (e.key === 'r' || e.key === 'R') {
        sceneManager.setCameraPreset('front');
      } else if (e.key === 'l' || e.key === 'L') {
        labelsBtn.click();
      } else if (e.code === 'Space') {
        e.preventDefault();
        animBtn.click();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window);
