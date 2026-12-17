/**
 * Structured Educational Anatomy Dataset
 * Contains system definitions, detailed organ/structure profiles,
 * camera focus targets, and interactive student quiz banks.
 */
(function (global) {
  'use strict';

  const SYSTEMS = [
    {
      id: 'shell',
      name: 'Body Surface',
      color: '#94a3b8',
      defaultVisible: true,
      defaultOpacity: 0.24,
      description: 'Translucent anatomical reference silhouette showing external proportions and landmarks.'
    },
    {
      id: 'skeletal',
      name: 'Skeletal System',
      color: '#e2dcc8',
      defaultVisible: true,
      defaultOpacity: 0.88,
      description: 'Structural framework of bones and cartilage that supports the body and protects vital organs.'
    },
    {
      id: 'muscular',
      name: 'Muscular System',
      color: '#dc5c5c',
      defaultVisible: false,
      defaultOpacity: 0.72,
      description: 'Skeletal muscle groups responsible for posture, joint stability, and voluntary movement.'
    },
    {
      id: 'nervous',
      name: 'Nervous System',
      color: '#facc15',
      defaultVisible: true,
      defaultOpacity: 1.0,
      description: 'Central and peripheral command network coordinating sensory input, cognition, and motor output.'
    },
    {
      id: 'circulatory',
      name: 'Circulatory System',
      color: '#ef4444',
      defaultVisible: true,
      defaultOpacity: 1.0,
      description: 'Heart and vascular network transporting oxygen, nutrients, hormones, and waste products.'
    },
    {
      id: 'respiratory',
      name: 'Respiratory System',
      color: '#60a5fa',
      defaultVisible: true,
      defaultOpacity: 0.85,
      description: 'Airways and lungs responsible for gas exchange—delivering oxygen and removing carbon dioxide.'
    },
    {
      id: 'digestive',
      name: 'Digestive System',
      color: '#fb923c',
      defaultVisible: true,
      defaultOpacity: 1.0,
      description: 'Gastrointestinal tract and accessory organs that break down food and absorb nutrients.'
    },
    {
      id: 'urinary',
      name: 'Urinary System',
      color: '#c084fc',
      defaultVisible: true,
      defaultOpacity: 1.0,
      description: 'Kidneys, ureters, and bladder that filter blood, balance electrolytes, and excrete liquid waste.'
    }
  ];

  const ORGANS = {
    brain: {
      id: 'brain',
      name: 'Brain',
      latin: 'Encephalon',
      system: 'nervous',
      region: 'Cranial Cavity (Head)',
      focusTarget: [0, 3.18, 0],
      cameraOffset: [0, 0.2, 2.0],
      summary: 'Primary control center of the human nervous system responsible for thought, memory, emotion, and motor control.',
      functionText: 'Processes sensory information from the entire body, coordinates voluntary and involuntary actions, regulates homeostasis, and enables higher cognitive functions.',
      facts: [
        'Contains approximately 86 billion neurons connected by trillions of synapses.',
        'Consumes roughly 20% of the body’s total oxygen and energy despite being only ~2% of body weight.',
        'Divided into the cerebrum (two hemispheres), cerebellum (balance & coordination), and brainstem (vital reflexes).'
      ],
      related: ['spinal_cord', 'skull', 'heart']
    },
    spinal_cord: {
      id: 'spinal_cord',
      name: 'Spinal Cord',
      latin: 'Medulla spinalis',
      system: 'nervous',
      region: 'Vertebral Canal (Posterior Torso)',
      focusTarget: [0, 1.85, -0.18],
      cameraOffset: [0, 0.2, -2.8],
      summary: 'Cylindrical bundle of nerve tissue extending from the brainstem down through the vertebral column.',
      functionText: 'Transmits motor commands from the brain to muscles, relays sensory signals back to the brain, and coordinates rapid spinal reflex arcs.',
      facts: [
        'Protected by the bony vertebrae, meninges, and cerebrospinal fluid.',
        'Gives rise to 31 pairs of spinal nerves branching out to the torso and limbs.',
        'Reflex arcs (like pulling away from heat) are processed directly in the spinal cord for speed.'
      ],
      related: ['brain', 'spine']
    },
    skull: {
      id: 'skull',
      name: 'Skull (Cranium & Mandible)',
      latin: 'Cranium',
      system: 'skeletal',
      region: 'Head',
      focusTarget: [0, 3.16, 0.04],
      cameraOffset: [0.5, 0.15, 2.1],
      summary: 'Bony protective enclosure of the brain and structural foundation of the face.',
      functionText: 'Shields the brain from mechanical trauma, houses the sensory organs (eyes, ears, nose), and supports the jaw for chewing and speech.',
      facts: [
        'Composed of 22 bones fused together by fibrous joints called sutures (except the movable mandible).',
        'The mandible (lower jaw) is the largest and strongest bone of the human face.'
      ],
      related: ['brain', 'spine']
    },
    spine: {
      id: 'spine',
      name: 'Vertebral Column (Spine)',
      latin: 'Columna vertebralis',
      system: 'skeletal',
      region: 'Axial Skeleton (Back)',
      focusTarget: [0, 1.75, -0.2],
      cameraOffset: [1.6, 0.2, -2.4],
      summary: 'Flexible central column of stacked vertebrae supporting the head and torso.',
      functionText: 'Bears upper-body weight, enables trunk flexion and rotation, absorbs shock via intervertebral discs, and encases the spinal cord.',
      facts: [
        'Divided into 7 cervical, 12 thoracic, 5 lumbar vertebrae, plus the fused sacrum and coccyx.',
        'Its natural S-shaped curvature acts like a spring to distribute mechanical stress.'
      ],
      related: ['spinal_cord', 'ribcage', 'pelvis']
    },
    ribcage: {
      id: 'ribcage',
      name: 'Ribcage & Sternum',
      latin: 'Cavea thoracis',
      system: 'skeletal',
      region: 'Thorax (Chest)',
      focusTarget: [0, 2.02, 0.05],
      cameraOffset: [0.6, 0.15, 2.6],
      summary: 'Protective bony cage formed by 12 pairs of ribs, the sternum, and thoracic vertebrae.',
      functionText: 'Protects the heart and lungs while expanding and contracting with intercostal muscles to assist breathing.',
      facts: [
        'Pairs 1–7 are true ribs (attach directly to the sternum), 8–10 are false ribs, and 11–12 are floating ribs.',
        'Costal cartilage gives the ribcage elasticity during inhalation.'
      ],
      related: ['lungs', 'heart', 'spine']
    },
    pelvis: {
      id: 'pelvis',
      name: 'Pelvic Girdle',
      latin: 'Cingulum pelvicum',
      system: 'skeletal',
      region: 'Lower Torso / Hips',
      focusTarget: [0, 0.85, 0],
      cameraOffset: [0.4, 0.1, 2.5],
      summary: 'Basin-shaped ring of bones connecting the spine to the lower limbs.',
      functionText: 'Transfers weight from the upper body to the legs, anchors hip and core muscles, and protects pelvic organs including the bladder.',
      facts: [
        'Each hip bone is formed by the fusion of three bones: the ilium, ischium, and pubis.',
        'The acetabulum forms a deep ball-and-socket joint with the head of the femur.'
      ],
      related: ['spine', 'femur', 'bladder']
    },
    humerus: {
      id: 'humerus',
      name: 'Arm Bones (Humerus, Radius & Ulna)',
      latin: 'Humerus, Radius et Ulna',
      system: 'skeletal',
      region: 'Upper Limbs',
      focusTarget: [0.95, 1.8, 0],
      cameraOffset: [1.5, 0.2, 2.4],
      summary: 'Long bones forming the upper arm and forearm.',
      functionText: 'Act as levers for arm movement, connecting the shoulder joint to the elbow and wrist for lifting, reaching, and fine manipulation.',
      facts: [
        'The radius rotates around the ulna to allow pronation and supination of the hand.',
        'The shoulder (glenohumeral) joint is the most mobile joint in the human body.'
      ],
      related: ['deltoids', 'biceps', 'ribcage']
    },
    femur: {
      id: 'femur',
      name: 'Leg Bones (Femur, Tibia & Fibula)',
      latin: 'Femur, Tibia et Fibula',
      system: 'skeletal',
      region: 'Lower Limbs',
      focusTarget: [0.35, -0.45, 0],
      cameraOffset: [0.9, 0.1, 3.0],
      summary: 'Load-bearing long bones of the thigh and lower leg.',
      functionText: 'Support total body weight during standing, walking, and running while anchoring powerful thigh and calf muscles.',
      facts: [
        'The femur (thigh bone) is the longest, heaviest, and strongest bone in the human body.',
        'The tibia bears nearly all lower-leg weight, while the fibula stabilizes the ankle.'
      ],
      related: ['pelvis', 'quadriceps']
    },
    pectorals: {
      id: 'pectorals',
      name: 'Pectoralis Major',
      latin: 'Musculus pectoralis major',
      system: 'muscular',
      region: 'Anterior Thorax (Chest)',
      focusTarget: [0, 2.18, 0.25],
      cameraOffset: [0.4, 0.1, 2.4],
      summary: 'Large fan-shaped chest muscles covering the upper front of the ribcage.',
      functionText: 'Adducts, flexes, and medially rotates the humerus—key for pushing motions and hugging movements.',
      facts: [
        'Has both clavicular (upper) and sternocostal (lower) heads that pull at different angles.',
        'Works closely with the anterior deltoids and triceps during pressing exercises.'
      ],
      related: ['deltoids', 'ribcage', 'biceps']
    },
    deltoids: {
      id: 'deltoids',
      name: 'Deltoid Muscles',
      latin: 'Musculus deltoideus',
      system: 'muscular',
      region: 'Shoulders',
      focusTarget: [0.72, 2.42, 0],
      cameraOffset: [1.2, 0.2, 2.4],
      summary: 'Triangular muscles capping the shoulder joints.',
      functionText: 'Abducts the arm away from the torso and assists in forward flexion and backward extension of the shoulder.',
      facts: [
        'Named after the Greek letter Delta (Δ) due to its triangular shape.',
        'Divided into anterior, lateral, and posterior fibers.'
      ],
      related: ['pectorals', 'biceps', 'humerus']
    },
    biceps: {
      id: 'biceps',
      name: 'Biceps Brachii',
      latin: 'Musculus biceps brachii',
      system: 'muscular',
      region: 'Anterior Upper Arm',
      focusTarget: [0.88, 1.9, 0.08],
      cameraOffset: [1.4, 0.1, 2.2],
      summary: 'Two-headed muscle located on the front of the upper arm.',
      functionText: 'Flexes the elbow joint and supinates the forearm (turning the palm upward).',
      facts: [
        'Crosses both the shoulder and elbow joints, making it a biarticular muscle.',
        'Works as an antagonist to the triceps brachii on the back of the arm.'
      ],
      related: ['humerus', 'deltoids']
    },
    abdominals: {
      id: 'abdominals',
      name: 'Rectus Abdominis',
      latin: 'Musculus rectus abdominis',
      system: 'muscular',
      region: 'Anterior Abdomen',
      focusTarget: [0, 1.38, 0.24],
      cameraOffset: [0.3, 0.1, 2.4],
      summary: 'Paired strap-like core muscles running vertically along the front of the abdomen.',
      functionText: 'Flexes the lumbar spine, stabilizes the pelvis and core, and protects internal abdominal organs.',
      facts: [
        'Tendinous intersections divide the muscle into distinct segments ("six-pack" appearance).',
        'Assists in forced exhalation and maintaining intra-abdominal pressure.'
      ],
      related: ['stomach', 'pelvis', 'pectorals']
    },
    quadriceps: {
      id: 'quadriceps',
      name: 'Quadriceps Femoris',
      latin: 'Musculus quadriceps femoris',
      system: 'muscular',
      region: 'Anterior Thigh',
      focusTarget: [0.34, -0.05, 0.12],
      cameraOffset: [0.8, 0.1, 2.6],
      summary: 'Four-part muscle group on the front of the thigh.',
      functionText: 'Extends the knee joint and assists in hip flexion—essential for walking, jumping, climbing stairs, and standing up.',
      facts: [
        'Composed of four muscles: rectus femoris, vastus lateralis, vastus medialis, and vastus intermedius.',
        'Together they form one of the strongest muscle groups in the human body.'
      ],
      related: ['femur', 'pelvis']
    },
    heart: {
      id: 'heart',
      name: 'Heart',
      latin: 'Cor',
      system: 'circulatory',
      region: 'Mediastinum (Slightly Left of Center Chest)',
      focusTarget: [0.09, 2.02, 0.08],
      cameraOffset: [0.3, 0.1, 1.9],
      summary: 'Four-chambered muscular pump driving blood through the pulmonary and systemic circuits.',
      functionText: 'Pumps deoxygenated blood to the lungs for oxygenation and propels oxygen-rich blood through the aorta to every tissue in the body.',
      facts: [
        'Beats roughly 100,000 times per day, pumping around 7,000 liters of blood.',
        'Contains four chambers (right/left atria and right/left ventricles) separated by one-way valves.',
        'Generates its own electrical rhythm starting at the sinoatrial (SA) node.'
      ],
      related: ['aorta', 'lungs', 'ribcage']
    },
    aorta: {
      id: 'aorta',
      name: 'Aorta & Major Vessels',
      latin: 'Aorta et Vena Cava',
      system: 'circulatory',
      region: 'Thorax, Abdomen & Limbs',
      focusTarget: [0, 1.8, 0],
      cameraOffset: [0.5, 0.1, 2.6],
      summary: 'Primary arterial highway (red) and venous return trunks (blue) of the systemic circulation.',
      functionText: 'Arteries carry high-pressure oxygenated blood away from the heart; veins return deoxygenated blood back to the right atrium.',
      facts: [
        'The aorta is the largest artery in the body, arching over the heart before descending through the torso.',
        'If laid end to end, all human blood vessels would stretch over 95,000 km.'
      ],
      related: ['heart', 'kidneys', 'brain']
    },
    trachea: {
      id: 'trachea',
      name: 'Trachea & Bronchi',
      latin: 'Trachea et Bronchi',
      system: 'respiratory',
      region: 'Neck & Upper Thorax',
      focusTarget: [0, 2.48, 0.03],
      cameraOffset: [0.3, 0.1, 1.9],
      summary: 'Cartilage-reinforced airway tube conducting air between the larynx and lungs.',
      functionText: 'Maintains an open passage for inhaled and exhaled air, warms and humidifies airflow, and traps dust particles with mucus and cilia.',
      facts: [
        'Reinforced by 16–20 C-shaped rings of hyaline cartilage that prevent the airway from collapsing.',
        'Splits at the carina into the left and right primary bronchi.'
      ],
      related: ['lungs', 'diaphragm']
    },
    lungs: {
      id: 'lungs',
      name: 'Lungs',
      latin: 'Pulmones',
      system: 'respiratory',
      region: 'Thoracic Cavity (Left & Right)',
      focusTarget: [0, 2.08, 0.02],
      cameraOffset: [0.35, 0.1, 2.3],
      summary: 'Spongy, air-filled paired organs where oxygen enters the blood and carbon dioxide exits.',
      functionText: 'Facilitate gas exchange across millions of microscopic air sacs called alveoli wrapped in dense capillary beds.',
      facts: [
        'The right lung has 3 lobes; the left lung has 2 lobes and a cardiac notch to make room for the heart.',
        'Total internal surface area of the alveoli is roughly 70 square meters—about the size of a tennis court.'
      ],
      related: ['trachea', 'diaphragm', 'heart']
    },
    diaphragm: {
      id: 'diaphragm',
      name: 'Diaphragm',
      latin: 'Diaphragma',
      system: 'respiratory',
      region: 'Base of Thoracic Cavity',
      focusTarget: [0, 1.72, 0.02],
      cameraOffset: [0.4, 0.05, 2.2],
      summary: 'Dome-shaped sheet of skeletal muscle separating the chest from the abdominal cavity.',
      functionText: 'Contracts and flattens during inhalation to create negative chest pressure that draws air into the lungs; relaxes during exhalation.',
      facts: [
        'Responsible for roughly 70–80% of the work of quiet breathing.',
        'Hiccups are caused by sudden involuntary spasms of the diaphragm.'
      ],
      related: ['lungs', 'liver', 'stomach']
    },
    liver: {
      id: 'liver',
      name: 'Liver & Gallbladder',
      latin: 'Hepar et Vesica biliaris',
      system: 'digestive',
      region: 'Right Upper Abdomen',
      focusTarget: [-0.18, 1.56, 0.08],
      cameraOffset: [-0.4, 0.1, 2.1],
      summary: 'Largest internal organ and metabolic powerhouse, paired with the bile-storing gallbladder.',
      functionText: 'Detoxifies blood, synthesizes essential proteins, stores glycogen and vitamins, and produces bile to emulsify dietary fats.',
      facts: [
        'Performs over 500 distinct biochemical functions.',
        'Uniquely capable of regenerating lost tissue from as little as 25% of its original mass.'
      ],
      related: ['stomach', 'small_intestine', 'diaphragm']
    },
    stomach: {
      id: 'stomach',
      name: 'Stomach',
      latin: 'Gaster',
      system: 'digestive',
      region: 'Left Upper Abdomen',
      focusTarget: [0.16, 1.5, 0.08],
      cameraOffset: [0.4, 0.1, 2.1],
      summary: 'J-shaped muscular organ that churns food with acid and digestive enzymes.',
      functionText: 'Breaks down proteins using hydrochloric acid and pepsin while mechanically mixing food into semi-liquid chyme.',
      facts: [
        'A thick protective mucus layer prevents stomach acid (pH ~1.5–2) from digesting the stomach wall.',
        'Can expand from ~75 mL when empty to over 1.5 liters after a large meal.'
      ],
      related: ['liver', 'small_intestine', 'abdominals']
    },
    small_intestine: {
      id: 'small_intestine',
      name: 'Small Intestine',
      latin: 'Intestinum tenue',
      system: 'digestive',
      region: 'Central Abdomen',
      focusTarget: [0, 1.15, 0.09],
      cameraOffset: [0.2, 0.05, 2.2],
      summary: 'Long, coiled tubular organ where the majority of chemical digestion and nutrient absorption occurs.',
      functionText: 'Absorbs carbohydrates, amino acids, fatty acids, vitamins, and minerals into the bloodstream via millions of finger-like villi.',
      facts: [
        'Measures approximately 6 meters (20 feet) long in adults.',
        'Divided into three segments: duodenum, jejunum, and ileum.'
      ],
      related: ['stomach', 'large_intestine', 'liver']
    },
    large_intestine: {
      id: 'large_intestine',
      name: 'Large Intestine (Colon)',
      latin: 'Intestinum crassum',
      system: 'digestive',
      region: 'Peripheral Abdomen',
      focusTarget: [0, 1.18, 0.06],
      cameraOffset: [0.3, 0.05, 2.3],
      summary: 'Wider framing segment of the GI tract surrounding the small intestine.',
      functionText: 'Reabsorbs water and electrolytes from indigestible food matter, houses beneficial gut bacteria, and forms solid waste for elimination.',
      facts: [
        'Home to trillions of commensal bacteria that synthesize vitamin K and certain B vitamins.',
        'Consists of the cecum, ascending, transverse, descending, and sigmoid colon, plus the rectum.'
      ],
      related: ['small_intestine', 'pelvis']
    },
    kidneys: {
      id: 'kidneys',
      name: 'Kidneys & Ureters',
      latin: 'Renes et Ureteres',
      system: 'urinary',
      region: 'Retroperitoneal Posterior Abdomen',
      focusTarget: [0, 1.42, -0.1],
      cameraOffset: [0.4, 0.1, -2.2],
      summary: 'Paired bean-shaped filtration organs located on either side of the lower spine.',
      functionText: 'Filter metabolic wastes from blood to produce urine, regulate blood pressure, maintain fluid-electrolyte balance, and stimulate red blood cell production.',
      facts: [
        'Each kidney contains about 1 million microscopic filtering units called nephrons.',
        'Together they filter roughly 180 liters of blood plasma every 24 hours.',
        'The right kidney sits slightly lower than the left to accommodate the liver.'
      ],
      related: ['bladder', 'aorta', 'spine']
    },
    bladder: {
      id: 'bladder',
      name: 'Urinary Bladder',
      latin: 'Vesica urinaria',
      system: 'urinary',
      region: 'Pelvic Cavity',
      focusTarget: [0, 0.82, 0.08],
      cameraOffset: [0.3, 0.05, 2.1],
      summary: 'Expandable hollow muscular sac at the base of the pelvis.',
      functionText: 'Temporarily stores urine delivered from the kidneys via the ureters until voluntary urination.',
      facts: [
        'Comfortably holds 300–500 mL of urine before stretch receptors signal the brain.',
        'Lined with transitional epithelium that stretches smoothly without leaking.'
      ],
      related: ['kidneys', 'pelvis']
    }
  };

  // Interactive Quiz Bank (both Find-on-Model and Multiple-Choice questions)
  const QUIZ_QUESTIONS = [
    {
      type: 'locate',
      targetId: 'heart',
      prompt: 'Click on the four-chambered muscular organ that pumps blood through the pulmonary and systemic circuits.',
      hint: 'Look slightly to the left of center inside the ribcage (Circulatory System).'
    },
    {
      type: 'locate',
      targetId: 'liver',
      prompt: 'Locate the largest internal organ, which detoxifies blood and produces bile for fat digestion.',
      hint: 'Check the upper right side of the abdomen (viewer’s left, Digestive System).'
    },
    {
      type: 'locate',
      targetId: 'lungs',
      prompt: 'Click on the paired organs responsible for exchanging oxygen and carbon dioxide across alveoli.',
      hint: 'They fill most of the chest cavity on either side of the heart (Respiratory System).'
    },
    {
      type: 'locate',
      targetId: 'brain',
      prompt: 'Find the central command organ containing ~86 billion neurons.',
      hint: 'Located inside the cranial cavity at the top of the model (Nervous System).'
    },
    {
      type: 'locate',
      targetId: 'stomach',
      prompt: 'Locate the J-shaped organ that uses hydrochloric acid and pepsin to break down proteins.',
      hint: 'Tucked on the upper left side of the abdomen, next to the liver (Digestive System).'
    },
    {
      type: 'locate',
      targetId: 'kidneys',
      prompt: 'Click on the bean-shaped organs that filter ~180 liters of blood plasma daily.',
      hint: 'Rotate to the back view! They sit against the posterior abdominal wall (Urinary System).'
    },
    {
      type: 'locate',
      targetId: 'femur',
      prompt: 'Locate the longest and strongest bone in the human body.',
      hint: 'Look at the upper leg in the Skeletal System.'
    },
    {
      type: 'locate',
      targetId: 'diaphragm',
      prompt: 'Click on the dome-shaped muscle that drives 70–80% of quiet breathing.',
      hint: 'Located right beneath the lungs, separating chest from abdomen (Respiratory System).'
    },
    {
      type: 'mcq',
      targetId: 'lungs',
      prompt: 'Why does the left lung have two lobes instead of three?',
      options: [
        'To leave space for the cardiac notch where the heart sits',
        'Because the liver pushes upward on the left side',
        'Because the left bronchus is narrower than the trachea',
        'To make room for the stomach in the chest cavity'
      ],
      correctIndex: 0,
      explanation: 'The heart tilts toward the left side of the chest, so the left lung has two lobes and a cardiac notch.'
    },
    {
      type: 'mcq',
      targetId: 'kidneys',
      prompt: 'What are the microscopic functional filtering units inside each kidney called?',
      options: ['Alveoli', 'Nephrons', 'Villi', 'Neurons'],
      correctIndex: 1,
      explanation: 'Each kidney contains roughly 1 million nephrons that filter blood plasma and form urine.'
    },
    {
      type: 'mcq',
      targetId: 'small_intestine',
      prompt: 'Which structure absorbs the vast majority of digested nutrients into the bloodstream?',
      options: ['Stomach', 'Large Intestine', 'Small Intestine', 'Esophagus'],
      correctIndex: 2,
      explanation: 'The small intestine is lined with millions of villi and microvilli specialized for nutrient absorption.'
    },
    {
      type: 'mcq',
      targetId: 'spine',
      prompt: 'How many cervical (neck) vertebrae does a typical human spine have?',
      options: ['5', '7', '12', '24'],
      correctIndex: 1,
      explanation: 'Humans have 7 cervical, 12 thoracic, and 5 lumbar vertebrae.'
    }
  ];

  global.AnatomyData = {
    SYSTEMS,
    ORGANS,
    QUIZ_QUESTIONS,
    getSystemById(id) {
      return SYSTEMS.find((s) => s.id === id) || null;
    },
    getOrganById(id) {
      return ORGANS[id] || null;
    },
    getOrgansBySystem(systemId) {
      return Object.values(ORGANS).filter((o) => o.system === systemId);
    }
  };
})(window);
