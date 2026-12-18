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

    // 3. Initialize UI Controllers & Mobile Sheet Helpers
    const panelLeftEl = document.getElementById('panel-left');
    const panelRightEl = document.getElementById('panel-right');
    const sheetBackdropEl = document.getElementById('sheet-backdrop');
    const mobileLayersBtn = document.getElementById('mobile-layers-btn');
    const mobileInfoBtn = document.getElementById('mobile-info-btn');
    const mobileInfoLabel = document.getElementById('mobile-info-label');
    const mobileRightSheetTitle = document.getElementById('mobile-right-sheet-title');

    function closeMobileSheets() {
      panelLeftEl.classList.remove('open');
      panelRightEl.classList.remove('open');
      if (sheetBackdropEl) sheetBackdropEl.classList.remove('visible');
      if (mobileLayersBtn) mobileLayersBtn.classList.remove('active');
      if (mobileInfoBtn) mobileInfoBtn.classList.remove('active');
    }

    function openMobileSheet(which) {
      if (window.innerWidth > 880) return;
      const isLeft = which === 'left';
      const targetPanel = isLeft ? panelLeftEl : panelRightEl;
      const alreadyOpen = targetPanel.classList.contains('open');
      closeMobileSheets();
      if (!alreadyOpen) {
        targetPanel.classList.add('open');
        if (sheetBackdropEl) sheetBackdropEl.classList.add('visible');
        if (isLeft && mobileLayersBtn) mobileLayersBtn.classList.add('active');
        if (!isLeft && mobileInfoBtn) mobileInfoBtn.classList.add('active');
      }
    }

    function selectAndInspectOrgan(organId) {
      const organ = global.AnatomyData.getOrganById(organId);
      if (organ && sidebarController) {
        sidebarController.syncSystemState(organ.system, true);
      }
      sceneManager.selectOrgan(organId, true);
      inspectorController.renderOrgan(organId);

      // On mobile screens, close Layers sheet and slide up the Study bottom sheet
      if (window.innerWidth <= 880) {
        closeMobileSheets();
        panelRightEl.classList.add('open');
        if (sheetBackdropEl) sheetBackdropEl.classList.add('visible');
        if (mobileInfoBtn) mobileInfoBtn.classList.add('active');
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
    const labelsBtn = document.getElementById('toggle-labels-btn');
    const mobileLabelsBtn = document.getElementById('mobile-labels-btn');
    const rotateBtn = document.getElementById('toggle-rotate-btn');
    const mobileRotateBtn = document.getElementById('mobile-rotate-btn');
    const animBtn = document.getElementById('toggle-anim-btn');
    const mobilePulseBtn = document.getElementById('mobile-pulse-btn');

    function setLabelsState(enabled) {
      labelsController.setEnabled(enabled);
      labelsBtn.classList.toggle('active', enabled);
      if (mobileLabelsBtn) mobileLabelsBtn.classList.toggle('active', enabled);
    }

    function setRotateState(enabled) {
      sceneManager.isAutoRotating = enabled;
      rotateBtn.classList.toggle('active', enabled);
      if (mobileRotateBtn) mobileRotateBtn.classList.toggle('active', enabled);
    }

    function setPulseState(enabled) {
      sceneManager.isAnimatingPhysiology = enabled;
      animBtn.classList.toggle('active', enabled);
      animBtn.textContent = enabled ? 'Pulse: ON' : 'Pulse: OFF';
      if (mobilePulseBtn) mobilePulseBtn.classList.toggle('active', enabled);
    }

    function setMode(nextMode) {
      mode = nextMode;
      const isQuiz = nextMode === 'quiz';
      modeStudyBtn.classList.toggle('active', !isQuiz);
      modeStudyBtn.setAttribute('aria-selected', String(!isQuiz));
      modeQuizBtn.classList.toggle('active', isQuiz);
      modeQuizBtn.setAttribute('aria-selected', String(isQuiz));
      studyPanelEl.classList.toggle('hidden', isQuiz);
      quizPanelEl.classList.toggle('hidden', !isQuiz);

      if (mobileInfoLabel) mobileInfoLabel.textContent = isQuiz ? 'Quiz' : 'Study';
      if (mobileRightSheetTitle) mobileRightSheetTitle.textContent = isQuiz ? 'Student Quiz' : 'Structure Study Guide';

      if (isQuiz) {
        // Turn off floating labels during quiz so students actually identify parts
        setLabelsState(false);
        quizController.start();
        if (window.innerWidth <= 880) {
          closeMobileSheets();
          panelRightEl.classList.add('open');
          if (sheetBackdropEl) sheetBackdropEl.classList.add('visible');
          if (mobileInfoBtn) mobileInfoBtn.classList.add('active');
        }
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

    labelsBtn.addEventListener('click', () => setLabelsState(!labelsController.enabled));
    if (mobileLabelsBtn) {
      mobileLabelsBtn.addEventListener('click', () => setLabelsState(!labelsController.enabled));
    }

    rotateBtn.addEventListener('click', () => setRotateState(!sceneManager.isAutoRotating));
    if (mobileRotateBtn) {
      mobileRotateBtn.addEventListener('click', () => setRotateState(!sceneManager.isAutoRotating));
    }

    animBtn.addEventListener('click', () => setPulseState(!sceneManager.isAnimatingPhysiology));
    if (mobilePulseBtn) {
      mobilePulseBtn.addEventListener('click', () => setPulseState(!sceneManager.isAnimatingPhysiology));
    }

    // Mobile bottom-sheet controls
    if (mobileLayersBtn) {
      mobileLayersBtn.addEventListener('click', () => openMobileSheet('left'));
    }
    if (mobileInfoBtn) {
      mobileInfoBtn.addEventListener('click', () => openMobileSheet('right'));
    }
    if (sheetBackdropEl) {
      sheetBackdropEl.addEventListener('click', closeMobileSheets);
    }
    document.querySelectorAll('[data-close-sheets]').forEach((btn) => {
      btn.addEventListener('click', closeMobileSheets);
    });

    // Update hint text on touch or compact mobile screens
    const hintEl = document.querySelector('.viewport-hint');
    function updateViewportHint() {
      if (!hintEl) return;
      const isCompact = window.innerWidth <= 880 || 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      hintEl.textContent = isCompact
        ? '1 finger rotate • Pinch zoom • Tap any organ'
        : 'Drag to rotate • Scroll to zoom • Right-drag to pan • Click any organ to inspect';
    }
    updateViewportHint();
    window.addEventListener('resize', updateViewportHint);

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
