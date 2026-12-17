# 3D Human Anatomy Explorer — Interactive Student Atlas

An interactive, modular 3D human body web application built with **Three.js** for classroom teaching and self-paced student study.

## Features for Teachers & Students
- **7 Anatomical Systems + Translucent Body Shell**:
  - **Skeletal System**: Skull, Segmented Spine, Ribcage & Sternum, Pelvis, Arm Bones, Leg Bones
  - **Muscular System**: Pectoralis Major, Deltoids, Biceps Brachii, Rectus Abdominis, Quadriceps Femoris
  - **Nervous System**: Brain (cerebrum, cerebellum, brainstem), Spinal Cord & major nerve trunks
  - **Circulatory System**: Beating Heart (live ~72 BPM animation), Aorta, Vena Cava, Carotid & Femoral vessels
  - **Respiratory System**: Trachea & Bronchi, Animated Breathing Lungs, Animated Diaphragm
  - **Digestive System**: Liver & Gallbladder, Stomach, Small Intestine, Large Intestine (Colon)
  - **Urinary System**: Kidneys & Ureters, Urinary Bladder
- **X-Ray & Layer Opacity Controls**: Independently toggle any system ON/OFF and adjust transparency from 8% to 100%.
- **Dissection / Exploded View**: Smoothly separate overlapping systems in 3D space to inspect deep structures clearly.
- **Click-to-Inspect Study Panel**: Clicking any structure smoothly focuses the camera and displays its medical/Latin name, anatomical region, primary function, key facts, and clickable related structures.
- **3D Callout Labels**: Toggle live floating 3D-to-2D anatomical pins.
- **Interactive Student Quiz Mode**:
  - *3D Locate Challenges*: Students rotate the model and click the matching organ directly in 3D (with optional hints).
  - *Knowledge Checks*: Multiple-choice questions linked to highlighted 3D structures.

## Project Architecture
```text
human-anatomy-3d/
├── index.html                  # Semantic entry page
├── README.md                   # Documentation & usage guide
├── css/
│   ├── variables.css           # Design tokens & clinical dark palette
│   ├── layout.css              # Responsive 3-panel studio layout
│   └── components.css          # Cards, sliders, switches, quiz & callout pins
└── js/
    ├── data/
    │   └── anatomyData.js      # Structured educational dataset & quiz bank
    ├── scene/
    │   ├── sceneManager.js     # Three.js renderer, lighting, raycasting, animations
    │   ├── bodyShell.js        # Translucent anatomical surface silhouette
    │   ├── skeletalSystem.js   # Skeletal 3D geometry
    │   ├── muscularSystem.js   # Muscular 3D geometry
    │   ├── nervousSystem.js    # Brain & spinal cord 3D geometry
    │   ├── circulatorySystem.js# Heart & vascular 3D geometry
    │   ├── respiratorySystem.js# Airways, lungs & diaphragm 3D geometry
    │   ├── digestiveSystem.js  # GI tract, liver & stomach 3D geometry
    │   └── urinarySystem.js    # Kidneys, ureters & bladder 3D geometry
    ├── ui/
    │   ├── sidebarController.js    # Layer toggles, opacity, exploded view & search
    │   ├── inspectorController.js  # Educational organ details panel
    │   ├── labelsController.js     # 3D-to-2D projected callout pins
    │   └── quizController.js       # Student quiz engine
    └── app.js                  # Application bootstrap & keyboard shortcuts
```

## How to Run
1. **Direct Open**: Double-click `human-anatomy-3d/index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
2. **Local Server (optional)**:
   ```powershell
   cd human-anatomy-3d
   npx serve .
   ```
   Or using Python:
   ```powershell
   python -m http.server 8080
   ```
   Then open `http://localhost:8080`.

## Keyboard Shortcuts
- `R` — Reset camera to Front view
- `L` — Toggle 3D callout labels
- `Space` — Pause / resume physiological heartbeat & breathing animations
