import type {
  Announcement,
  Assignment,
  AuditLog,
  BoardType,
  CommunityPost,
  CommunityReport,
  Course,
  Examination,
  Flashcard,
  Lesson,
  LibraryResource,
  Note,
  PlatformSettings,
  StudyPlan,
  TimetableSlot,
  UserAccount,
} from '../types/soul';

export const BOARDS: BoardType[] = ['WBBSE', 'CBSE', 'ICSE'];

export const CLASS_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const SUBJECTS_LIST = [
  'Mathematics',
  'Physical Science',
  'Life Science',
  'General Science',
  'English',
  'Bengali',
  'Hindi',
  'History',
  'Geography',
  'Computer Science',
];

export const SAMPLE_COURSES: Course[] = [
  {
    id: 'course_wbbse_10_physci',
    title: 'Physical Science Foundations (Class 10)',
    description:
      'Original sample lessons covering Optics, Current Electricity, and Periodic Properties tailored for WBBSE Madhyamik learners.',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    teacherUid: 'teacher_sample_1',
    teacherName: 'Ananya Chatterjee',
    coverImage: '/src/assets/images/subject_physics_prism_1796035966908.jpg',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-06-01T08:00:00Z',
  },
  {
    id: 'course_wbbse_10_lifesci',
    title: 'Life Science & Cellular Biology (Class 10)',
    description:
      'Original sample demonstrations on Plant Tropism, Cellular Respiration, and Vascular Transport for Class 10.',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Life Science',
    teacherUid: 'teacher_sample_2',
    teacherName: 'Dr. Subhajit Roy',
    coverImage: '/src/assets/images/subject_biology_cell_1796035967537.jpg',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-02T08:00:00Z',
    updatedAt: '2026-06-02T08:00:00Z',
  },
  {
    id: 'course_cbse_10_math',
    title: 'Quadratic Equations & Coordinate Geometry (Class 10)',
    description:
      'Structured problem-solving modules with step-by-step derivations for CBSE Class 10 Mathematics.',
    board: 'CBSE',
    classLevel: 10,
    subject: 'Mathematics',
    teacherUid: 'teacher_sample_1',
    teacherName: 'Raghavendra Iyer',
    coverImage: '/src/assets/images/subject_math_geometry_1796035967001.jpg',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-03T08:00:00Z',
    updatedAt: '2026-06-03T08:00:00Z',
  },
  {
    id: 'course_icse_9_cs',
    title: 'Structured Web & Logic Computing (Class 9)',
    description:
      'Hands-on introduction to algorithmic thinking, HTML/CSS structure, and clean logic building for ICSE students.',
    board: 'ICSE',
    classLevel: 9,
    subject: 'Computer Science',
    teacherUid: 'teacher_sample_3',
    teacherName: 'Soumadip Lab Faculty',
    coverImage: '/src/assets/images/coding_lab_preview_1796035968183.jpg',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-04T08:00:00Z',
    updatedAt: '2026-06-04T08:00:00Z',
  },
  {
    id: 'course_cbse_6_sci',
    title: 'Curiosity in Everyday Science (Class 6)',
    description:
      'Bilingual conceptual introduction to Matter, Magnets, and Living Habitats for middle school students.',
    board: 'CBSE',
    classLevel: 6,
    subject: 'General Science',
    teacherUid: 'teacher_sample_2',
    teacherName: 'Meera Nair',
    coverImage: '/src/assets/images/subject_biology_cell_1796035967537.jpg',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-05T08:00:00Z',
    updatedAt: '2026-06-05T08:00:00Z',
  },
  {
    id: 'course_wbbse_8_bengali',
    title: 'বাংলা সাহিত্য ও ব্যাকরণ চর্চা (Class 8)',
    description:
      'Original sample essays, grammar exercises, and comprehension practice designed for WBBSE Class 8.',
    board: 'WBBSE',
    classLevel: 8,
    subject: 'Bengali',
    teacherUid: 'teacher_sample_1',
    teacherName: 'Ananya Chatterjee',
    coverImage: '/src/assets/images/hero_soul_campus_1796035965874.jpg',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-06T08:00:00Z',
    updatedAt: '2026-06-06T08:00:00Z',
  },
];

export const SAMPLE_LESSONS: Lesson[] = [
  {
    id: 'lesson_prism_dispersion',
    courseId: 'course_wbbse_10_physci',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    chapterTitle: 'Chapter 5: Light & Optics',
    topicTitle: 'Refraction and Dispersion',
    title: 'Dispersion of White Light Through a Glass Prism',
    titleBn: 'কাঁচের প্রিজমের মধ্য দিয়ে সাদা আলোর বিচ্ছুরণ',
    orderIndex: 1,
    durationMinutes: 18,
    objectives: [
      'Understand why white light splits into seven constituent colours in a glass prism.',
      'Compare deviation angles of red (700 nm) and violet (400 nm) wavelengths.',
      'Distinguish between monochromatic and polychromatic light beams.',
    ],
    summary:
      'When a narrow beam of polychromatic white light enters a triangular glass prism, each wavelength travels at a slightly different speed inside glass. Because refractive index varies inversely with wavelength, violet bends the most and red bends the least, producing the visible spectrum (VIBGYOR). Note: Original sample content prepared for demonstration on SOUL Learn.',
    contentEn: `1. What is Dispersion?
Dispersion is the phenomenon in which composite white light separates into its component colours when passing through a refracting medium such as a triangular glass prism.

2. Why Do Different Colours Bend Differently?
In vacuum, all colours of light travel at the same speed c = 3 × 10^8 m/s. Inside glass, shorter wavelengths (violet, ~400 nm) interact more strongly with atomic electrons and slow down more than longer wavelengths (red, ~700 nm). By Snell's Law, a higher refractive index produces a larger angle of deviation.

3. Key Mathematical Relation (Cauchy Dispersion Idea)
Refractive index n decreases as wavelength λ increases. Therefore:
• n_violet > n_red
• Deviation δ_violet > δ_red

4. Everyday Observation
Rainbows form through dispersion and internal reflection of sunlight inside millions of suspended water droplets after rain.`,
    contentBn: `১. আলোর বিচ্ছুরণ (Dispersion) কী?
যখন সাদা যৌগিক আলো একটি কাঁচের প্রিজমের মধ্য দিয়ে প্রতিসৃত হয়, তখন তা সাতটি মূল রঙে বিভক্ত হয়ে যায়। এই ঘটনাকে আলোর বিচ্ছুরণ বলে।

২. কেন বিভিন্ন রঙের চ্যুতি ভিন্ন হয়?
শূন্য মাধ্যমে সব রঙের আলোর বেগ সমান। কিন্তু কাঁচের মতো ঘন মাধ্যমে বেগুনি আলোর (তরঙ্গদৈর্ঘ্য ~৪০০ ন্যানোমিটার) বেগ সবচেয়ে বেশি কমে যায় এবং লাল আলোর (তরঙ্গদৈর্ঘ্য ~৭০০ ন্যানোমিটার) বেগ তুলনামূলকভাবে বেশি থাকে। তাই বেগুনি আলোর প্রতিসরাঙ্ক ও চ্যুতি সর্বাধিক, এবং লাল আলোর চ্যুতি সর্বনিম্ন।

৩. মনে রাখার বিষয়
• বেগুনি থেকে লাল (VIBGYOR / বেনীআসহকলা) ক্রমে তরঙ্গদৈর্ঘ্য বাড়ে।
• বৃষ্টির পর আকাশে রামধনু তৈরি হওয়া আলোর বিচ্ছুরণ ও অভ্যন্তরীণ পূর্ণ প্রতিফলনের ফল।`,
    importantPoints: [
      'Red light has the longest visible wavelength (~700 nm) and minimum deviation.',
      'Violet light has the shortest visible wavelength (~400 nm) and maximum deviation.',
      'A rectangular glass slab produces lateral displacement, not permanent angular dispersion, because its opposite faces are parallel.',
    ],
    diagramImage: '/src/assets/images/subject_physics_prism_1796035966908.jpg',
    diagramCaption: 'Sample Diagram: Dispersion of white light beam into VIBGYOR spectrum.',
    videoLabel: 'Interactive Optics Walkthrough · 6 min',
    practiceQuestions: [
      {
        id: 'pq_1',
        question: 'Which colour of visible light undergoes the maximum deviation in a glass prism?',
        questionBn: 'কাঁচের প্রিজমে দৃশ্যমান আলোর কোন রঙের চ্যুতি সর্বাধিক?',
        options: ['Red', 'Yellow', 'Green', 'Violet'],
        correctIndex: 3,
        explanation: 'Violet has the shortest wavelength in the visible spectrum, giving glass a higher refractive index for violet light.',
      },
      {
        id: 'pq_2',
        question: 'Why does a parallel-sided glass slab not show a wide spectrum like a prism?',
        options: [
          'Glass slabs absorb all colours',
          'The second parallel face reverses the angular dispersion produced at the first face',
          'White light cannot refract in a flat slab',
          'Only convex lenses refract light',
        ],
        correctIndex: 1,
        explanation: 'Because the emergent face is parallel to the incident face, rays emerge parallel to the original beam.',
      },
    ],
    createdBy: 'teacher_sample_1',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-01T09:00:00Z',
    updatedAt: '2026-06-01T09:00:00Z',
  },
  {
    id: 'lesson_spherical_lenses',
    courseId: 'course_wbbse_10_physci',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    chapterTitle: 'Chapter 5: Light & Optics',
    topicTitle: 'Spherical Lenses & Optical Instruments',
    title: 'Convex Lenses, Focal Length & Real Images',
    titleBn: 'উত্তল লেন্স, ফোকাস দূরত্ব ও সদবিম্ব গঠন',
    orderIndex: 2,
    durationMinutes: 20,
    objectives: [
      'Identify optical centre, principal focus, and focal length of a convex lens.',
      'Apply the thin lens equation 1/v − 1/u = 1/f with Cartesian sign convention.',
      'Compare convex lens correction for hypermetropia with concave lens correction for myopia.',
    ],
    summary:
      'A convex (converging) lens is thicker at the middle than at the edges and converges parallel rays to its principal focus. By changing object distance u, it forms real inverted images or a magnified virtual image when held within focal length. (Original sample material.)',
    contentEn: `1. Anatomy of a Converging Lens
A biconvex lens has two spherical refracting surfaces bulging outward. Rays parallel to the principal axis meet at the second principal focus F2.

2. Thin Lens Formula & Power
The relationship between object distance (u), image distance (v), and focal length (f) is:
1/v − 1/u = 1/f
Optical power P = 1 / f(in metres), expressed in Dioptres (D). Convex lenses have positive power; concave lenses have negative power.

3. Human Eye Correction
• Myopia (short-sightedness): Corrected using a concave lens.
• Hypermetropia (long-sightedness): Corrected using a convex lens.`,
    contentBn: `১. উত্তল লেন্সের মূল অংশ
উত্তল লেন্সের মাঝখান মোটা এবং দুই প্রান্ত সরু হয়। প্রধান অক্ষের সমান্তরাল আলোকরশ্মিগুচ্ছ প্রতিসরণের পর ফোকাস বিন্দুতে মিলিত হয়।

২. লেন্সের সূত্র ও ক্ষমতা
বস্তু দূরত্ব (u), প্রতিবিম্ব দূরত্ব (v) এবং ফোকাস দূরত্ব (f)-এর সম্পর্ক: 1/v − 1/u = 1/f।
লেন্সের ক্ষমতা P = 1 / f (মিটার এককে), একক ডায়প্টার (D)।`,
    importantPoints: [
      'Optical power of a convex lens is positive (+D).',
      'Magnification m = v / u for thin lenses.',
      'When an object is placed between optical centre O and focus F1, a convex lens acts as a simple magnifying glass.',
    ],
    practiceQuestions: [
      {
        id: 'pq_l2_1',
        question: 'A convex lens has a focal length of 0.5 m. What is its optical power?',
        options: ['+0.5 D', '+2.0 D', '-2.0 D', '+5.0 D'],
        correctIndex: 1,
        explanation: 'Power P = 1 / f(m) = 1 / 0.5 = +2.0 D.',
      },
    ],
    createdBy: 'teacher_sample_1',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-01T10:00:00Z',
    updatedAt: '2026-06-01T10:00:00Z',
  },
  {
    id: 'lesson_plant_vascular',
    courseId: 'course_wbbse_10_lifesci',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Life Science',
    chapterTitle: 'Chapter 3: Plant Physiology',
    topicTitle: 'Cellular Organelles & Vascular Bundles',
    title: 'Chloroplasts, Xylem & Phloem Transport in Plants',
    titleBn: 'উদ্ভিদ কোষে ক্লোরোপ্লাস্ট এবং জাইলেম ও ফ্লোয়েম পরিবহণ',
    orderIndex: 1,
    durationMinutes: 16,
    objectives: [
      'Distinguish water transport (xylem) from sucrose translocation (phloem).',
      'Identify chloroplast thylakoids and stroma in photosynthesis.',
      'Explain transpiration pull as the upward driving force in tall trees.',
    ],
    summary:
      'Vascular plants rely on two specialized tissues: xylem vessels carry water and dissolved minerals upward from roots via transpiration pull, while phloem sieve tubes transport synthesized sugars bidirectionally from leaves to growing tissues. (Original sample material.)',
    contentEn: `1. Chloroplasts — Solar Factories of the Leaf
Chloroplasts contain stacked thylakoid membranes (grana) where light-dependent reactions capture photons, surrounded by the stroma where the Calvin cycle fixes carbon dioxide into glucose.

2. Xylem vs. Phloem
• Xylem: Unidirectional upward flow of water and minerals; reinforced with lignin walls.
• Phloem: Bidirectional translocation of sucrose and amino acids through living sieve tube elements assisted by companion cells.`,
    contentBn: `১. ক্লোরোপ্লাস্ট
উদ্ভিদ কোষের ক্লোরোপ্লাস্টের গ্রানা অঞ্চলে আলোক বিক্রিয়া এবং স্ট্রোমা অঞ্চলে অন্ধকার বিক্রিয়া ঘটে শর্করা তৈরি হয়।

২. জাইলেম ও ফ্লোয়েম
• জাইলেম: মূল থেকে পাতায় জল ও খনিজ লবণ ঊর্ধ্বমুখী পরিবহণ করে।
• ফ্লোয়েম: পাতায় তৈরি খাদ্য উদ্ভিদের বিভিন্ন অংশে উভমুখী পরিবহণ করে।`,
    importantPoints: [
      'Xylem transport is driven passively by root pressure and transpiration pull.',
      'Phloem loading requires ATP energy and involves companion cells.',
    ],
    diagramImage: '/src/assets/images/subject_biology_cell_1796035967537.jpg',
    diagramCaption: 'Sample Diagram: Botanical cellular structure showing chloroplasts, xylem vessels, and phloem sieve tubes.',
    practiceQuestions: [
      {
        id: 'pq_bio_1',
        question: 'Which vascular tissue transports synthesized sugars from leaves to roots and fruits?',
        options: ['Xylem', 'Phloem', 'Sclerenchyma', 'Epidermis'],
        correctIndex: 1,
        explanation: 'Phloem sieve tubes translocate organic nutrients throughout the plant.',
      },
    ],
    createdBy: 'teacher_sample_2',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-02T09:00:00Z',
    updatedAt: '2026-06-02T09:00:00Z',
  },
  {
    id: 'lesson_quadratic_roots',
    courseId: 'course_cbse_10_math',
    board: 'CBSE',
    classLevel: 10,
    subject: 'Mathematics',
    chapterTitle: 'Chapter 4: Quadratic Equations',
    topicTitle: 'Discriminant & Nature of Roots',
    title: 'Solving Quadratic Equations & Analyzing Discriminant Δ',
    orderIndex: 1,
    durationMinutes: 22,
    objectives: [
      'Write any quadratic equation in standard form ax² + bx + c = 0 (a ≠ 0).',
      'Compute the discriminant Δ = b² − 4ac to classify real vs. non-real roots.',
      'Apply the quadratic formula x = (−b ± √Δ) / 2a accurately.',
    ],
    summary:
      'Every quadratic equation ax² + bx + c = 0 forms a parabola on the coordinate plane. Its discriminant Δ = b² − 4ac tells us immediately whether the parabola crosses the x-axis twice, touches it once, or stays entirely above/below it. (Original sample material.)',
    contentEn: `1. Standard Form
A quadratic equation in variable x has degree 2: ax² + bx + c = 0, where a, b, c are real numbers and a ≠ 0.

2. The Discriminant Rule (Δ = b² − 4ac)
• If Δ > 0: Two distinct real roots.
• If Δ = 0: Two equal real roots (x = −b / 2a).
• If Δ < 0: No real roots exist in the real number system.

3. Worked Example
Solve x² − 5x + 6 = 0:
Here a = 1, b = −5, c = 6.
Δ = (−5)² − 4(1)(6) = 25 − 24 = 1 > 0.
Roots: x = (5 ± 1) / 2 → x = 3 or x = 2.`,
    importantPoints: [
      'Always check a ≠ 0 before applying the quadratic formula.',
      'Sum of roots α + β = −b/a and product of roots αβ = c/a.',
    ],
    diagramImage: '/src/assets/images/subject_math_geometry_1796035967001.jpg',
    diagramCaption: 'Sample Visual: Geometric solids and parabolic curve models.',
    practiceQuestions: [
      {
        id: 'pq_math_1',
        question: 'For 2x² − 4x + 2 = 0, what is the value of the discriminant Δ?',
        options: ['16', '0', '8', '-8'],
        correctIndex: 1,
        explanation: 'Δ = (-4)² - 4(2)(2) = 16 - 16 = 0, meaning two equal real roots.',
      },
    ],
    createdBy: 'teacher_sample_1',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-03T09:00:00Z',
    updatedAt: '2026-06-03T09:00:00Z',
  },
  {
    id: 'lesson_semantic_web',
    courseId: 'course_icse_9_cs',
    board: 'ICSE',
    classLevel: 9,
    subject: 'Computer Science',
    chapterTitle: 'Chapter 2: Web Architecture',
    topicTitle: 'Semantic HTML & CSS Layout Grids',
    title: 'Building Accessible Web Interfaces with HTML5 & CSS Grid',
    orderIndex: 1,
    durationMinutes: 18,
    objectives: [
      'Structure pages with semantic elements (<header>, <main>, <article>, <footer>).',
      'Separate visual styling in CSS from interactive logic in JavaScript.',
      'Test live HTML/CSS/JS experiments safely inside the SOUL Coding Lab.',
    ],
    summary:
      'Modern web pages separate structure (HTML), presentation (CSS), and behavior (JavaScript). Using semantic landmarks makes sites readable for both browsers and screen readers. (Original sample material.)',
    contentEn: `1. Three Pillars of Frontend Code
• HTML defines meaning and document structure.
• CSS controls typography, colour contrast, and responsive grid alignment.
• JavaScript responds to user interactions such as clicks and form validation.

2. Try It in SOUL Coding Lab
Open the Coding Lab from your sidebar to edit a live calculator or science card using HTML, CSS, and JavaScript inside a safe sandboxed preview.`,
    importantPoints: [
      'Always attach <label> elements to form inputs for accessibility.',
      'Use CSS Grid (display: grid) for clean multi-column layouts.',
    ],
    diagramImage: '/src/assets/images/coding_lab_preview_1796035968183.jpg',
    diagramCaption: 'Sample Visual: Structured grid layout and web development studio.',
    practiceQuestions: [
      {
        id: 'pq_cs_1',
        question: 'Which HTML element should wrap the primary unique content of a webpage?',
        options: ['<div>', '<main>', '<span>', '<br>'],
        correctIndex: 1,
        explanation: 'The <main> landmark identifies the central content of the document for accessibility tools.',
      },
    ],
    createdBy: 'teacher_sample_3',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-04T09:00:00Z',
    updatedAt: '2026-06-04T09:00:00Z',
  },
];

export const SAMPLE_EXAMS: Examination[] = [
  {
    id: 'exam_wbbse_10_light',
    title: 'Sample Chapter Test: Light, Refraction & Lenses',
    description:
      'Original demonstration test combining MCQs, True/False, Fill-in-the-Blanks, and a Short Descriptive question.',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    examType: 'chapter',
    durationMinutes: 15,
    totalMarks: 10,
    createdBy: 'teacher_sample_1',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-05T08:00:00Z',
    updatedAt: '2026-06-05T08:00:00Z',
    questions: [
      {
        id: 'eq_1',
        type: 'mcq',
        prompt: 'Which colour deviates the least when white light passes through a glass prism?',
        options: ['Violet', 'Blue', 'Green', 'Red'],
        correctAnswer: 'Red',
        marks: 2,
        explanation: 'Red light has the longest visible wavelength (~700 nm), so glass has a lower refractive index for red light.',
      },
      {
        id: 'eq_2',
        type: 'true_false',
        prompt: 'A convex lens has a positive optical power in Dioptres.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        marks: 2,
        explanation: 'Because focal length f of a converging (convex) lens is positive, P = 1/f is positive.',
      },
      {
        id: 'eq_3',
        type: 'fill_blank',
        prompt: 'The SI unit of optical power of a lens is ____.',
        correctAnswer: 'Dioptre',
        marks: 2,
        explanation: 'Optical power is measured in Dioptres (D), where 1 D = 1 m⁻¹.',
      },
      {
        id: 'eq_4',
        type: 'short_answer',
        prompt: 'Explain in 2–3 sentences why a rainbow forms in the sky after a rain shower.',
        marks: 4,
        explanation: 'Sunlight enters suspended water droplets, undergoes refraction and dispersion into seven colours, reflects internally, and exits toward the observer.',
      },
    ],
  },
  {
    id: 'exam_cbse_10_quad',
    title: 'Sample Subject Quiz: Quadratic Equations & Geometry',
    description: 'Practice objective assessment for CBSE Class 10 Mathematics.',
    board: 'CBSE',
    classLevel: 10,
    subject: 'Mathematics',
    examType: 'subject',
    durationMinutes: 12,
    totalMarks: 6,
    createdBy: 'teacher_sample_1',
    isPublished: true,
    isSample: true,
    createdAt: '2026-06-06T08:00:00Z',
    updatedAt: '2026-06-06T08:00:00Z',
    questions: [
      {
        id: 'mq_1',
        type: 'mcq',
        prompt: 'If the discriminant b² − 4ac of a quadratic equation equals zero, its roots are:',
        options: ['Imaginary', 'Real and equal', 'Real and distinct', 'Undefined'],
        correctAnswer: 'Real and equal',
        marks: 2,
        explanation: 'When Δ = 0, both roots equal −b / 2a.',
      },
      {
        id: 'mq_2',
        type: 'true_false',
        prompt: 'Every linear equation in one variable is also a quadratic equation.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        marks: 2,
        explanation: 'A quadratic equation requires the coefficient of x² (a) to be non-zero.',
      },
      {
        id: 'mq_3',
        type: 'fill_blank',
        prompt: 'For x² − 7x + 12 = 0, the sum of the two roots is ____.',
        correctAnswer: '7',
        marks: 2,
        explanation: 'Sum of roots = −b / a = −(−7) / 1 = 7.',
      },
    ],
  },
];

export const SAMPLE_LIBRARY_RESOURCES: LibraryResource[] = [
  {
    id: 'lib_optics_workbook',
    title: 'Optics & Ray Diagrams Reference Sheet (Sample)',
    description: 'Concise ray-tracing summary for convex/concave lenses, sign conventions, and prism dispersion.',
    subject: 'Physical Science',
    classLevel: 10,
    board: 'WBBSE',
    author: 'SOUL Academic Lab',
    fileType: 'Diagram',
    licenseType: 'CC BY-SA 4.0 · Original Educational Sample',
    previewContent:
      'Key Ray Rules: (1) Ray parallel to principal axis passes through F2 after refraction. (2) Ray passing through optical centre O goes undeviated. (3) Ray passing through F1 emerges parallel to the principal axis.',
    uploadedBy: 'teacher_sample_1',
    isPublished: true,
    createdAt: '2026-06-01T08:00:00Z',
    updatedAt: '2026-06-01T08:00:00Z',
  },
  {
    id: 'lib_algebra_handbook',
    title: 'Quadratic & Polynomial Identities Compendium',
    description: 'Essential algebraic identities, factoring patterns, and discriminant checklist for Classes 8–10.',
    subject: 'Mathematics',
    classLevel: 10,
    board: 'CBSE',
    author: 'SOUL Math Studio',
    fileType: 'PDF',
    licenseType: 'Open Educational Resource (CC BY 4.0)',
    previewContent:
      '(a+b)² = a² + 2ab + b² | (a−b)² = a² − 2ab + b² | a² − b² = (a+b)(a−b) | (a+b)³ = a³ + b³ + 3ab(a+b).',
    uploadedBy: 'teacher_sample_1',
    isPublished: true,
    createdAt: '2026-06-02T08:00:00Z',
    updatedAt: '2026-06-02T08:00:00Z',
  },
  {
    id: 'lib_bengali_grammar',
    title: 'বাংলা সন্ধি ও সমাস সংক্ষিপ্ত নির্দেশিকা (Sample)',
    description: 'Easy-to-revise examples of Swara Sandhi, Byanjan Sandhi, and Samas for school students.',
    subject: 'Bengali',
    classLevel: 8,
    board: 'WBBSE',
    author: 'SOUL Language Faculty',
    fileType: 'Notes',
    licenseType: 'Open Educational Resource (CC BY 4.0)',
    previewContent:
      'স্বরসন্ধির উদাহরণ: বিদ্যা + আলয় = বিদ্যালয়, সূর্য + উদয় = সূর্যোদয়। সমাস হলো পরস্পর অর্থসঙ্গতিবিশিষ্ট দুই বা ততোধিক পদের একপদে মিলন।',
    uploadedBy: 'teacher_sample_1',
    isPublished: true,
    createdAt: '2026-06-03T08:00:00Z',
    updatedAt: '2026-06-03T08:00:00Z',
  },
  {
    id: 'lib_biology_atlas',
    title: 'Plant Cell & Vascular Tissue Visual Guide',
    description: 'Annotated diagram study guide contrasting chloroplasts, xylem vessels, and phloem sieve tubes.',
    subject: 'Life Science',
    classLevel: 10,
    board: 'WBBSE',
    author: 'Dr. Subhajit Roy',
    fileType: 'Book',
    licenseType: 'CC BY-NC 4.0 · Sample Study Guide',
    previewContent:
      'Xylem consists of tracheids and vessels transporting water upward; Phloem consists of sieve tubes and companion cells translocating sugars.',
    uploadedBy: 'teacher_sample_2',
    isPublished: true,
    createdAt: '2026-06-04T08:00:00Z',
    updatedAt: '2026-06-04T08:00:00Z',
  },
];

export const SAMPLE_ASSIGNMENTS: Assignment[] = [
  {
    id: 'assign_optics_1',
    title: 'Draw 4 Ray Diagrams for Convex Lens Image Formation',
    description: 'Sketch object positions at infinity, beyond 2F, at 2F, and between F and O with magnification notes.',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    dueDate: '2026-12-08',
    maxMarks: 20,
    teacherUid: 'teacher_sample_1',
    teacherName: 'Ananya Chatterjee',
    isPublished: true,
    createdAt: '2026-11-28T09:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'assign_quad_2',
    title: 'Discriminant Classification Worksheet (10 Problems)',
    description: 'Determine the nature of roots for ten quadratic equations and verify two using factorisation.',
    board: 'CBSE',
    classLevel: 10,
    subject: 'Mathematics',
    dueDate: '2026-12-10',
    maxMarks: 25,
    teacherUid: 'teacher_sample_1',
    teacherName: 'Raghavendra Iyer',
    isPublished: true,
    createdAt: '2026-11-29T09:00:00Z',
    updatedAt: '2026-11-29T09:00:00Z',
  },
];

export const SAMPLE_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post_1',
    authorUid: 'student_sample_1',
    authorDisplayName: 'Aarav (Class 10)',
    authorRole: 'student',
    board: 'WBBSE',
    classLevel: 10,
    subject: 'Physical Science',
    category: 'question',
    title: 'Why is the danger signal red instead of violet?',
    body: 'We studied dispersion today and saw violet bends more than red. Does that also relate to why red is used in traffic signals?',
    replies: [
      {
        id: 'rep_1',
        authorDisplayName: 'Ananya Chatterjee (Teacher)',
        authorRole: 'teacher',
        body: 'Great connection! Yes—Rayleigh scattering is inversely proportional to λ⁴. Because red has the longest visible wavelength, it scatters the least in fog and dust, remaining visible from far away.',
        createdAt: '2026-11-29T10:15:00Z',
      },
    ],
    isHidden: false,
    createdAt: '2026-11-29T09:30:00Z',
    updatedAt: '2026-11-29T10:15:00Z',
  },
  {
    id: 'post_2',
    authorUid: 'student_sample_2',
    authorDisplayName: 'Diya (Class 9)',
    authorRole: 'student',
    board: 'ICSE',
    classLevel: 9,
    subject: 'Computer Science',
    category: 'project',
    title: 'Built a Periodic Table Element Card in Coding Lab!',
    body: 'I used CSS Grid and a simple JavaScript click toggle in SOUL Coding Lab to show atomic numbers and electron shells for the first 10 elements.',
    replies: [],
    isHidden: false,
    createdAt: '2026-11-28T16:20:00Z',
    updatedAt: '2026-11-28T16:20:00Z',
  },
];

export const SAMPLE_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_1',
    title: 'Winter Revision Schedule for Classes 9–12',
    body: 'New chapter tests for Physical Science, Life Science, and Mathematics are now open in the SOUL Exam Centre.',
    targetRole: 'all',
    authorUid: 'admin_1',
    authorName: 'SOUL Academic Council',
    isPublished: true,
    createdAt: '2026-11-29T08:00:00Z',
  },
  {
    id: 'ann_2',
    title: 'Guardian Privacy & DPDP Controls Active',
    body: 'Parents and guardians can link student accounts using verified consent controls in Settings.',
    targetRole: 'parent',
    authorUid: 'admin_1',
    authorName: 'SOUL Safety Team',
    isPublished: true,
    createdAt: '2026-11-27T08:00:00Z',
  },
];

export const SAMPLE_NOTES: Note[] = [
  {
    id: 'note_sample_1',
    userId: 'sandbox_student',
    title: 'Prism Dispersion Key Values',
    content: 'Red wavelength ~700 nm (min deviation). Violet wavelength ~400 nm (max deviation). Order: VIBGYOR.',
    folder: 'Physics',
    subject: 'Physical Science',
    pinned: true,
    createdAt: '2026-11-29T08:00:00Z',
    updatedAt: '2026-11-29T08:00:00Z',
  },
];

export const SAMPLE_FLASHCARDS: Flashcard[] = [
  {
    id: 'fc_1',
    userId: 'sandbox_student',
    front: 'What is the thin lens formula relating u, v, and f?',
    back: '1/v − 1/u = 1/f (using standard Cartesian sign convention).',
    subject: 'Physical Science',
    reviewCount: 2,
    createdAt: '2026-11-28T08:00:00Z',
    updatedAt: '2026-11-29T08:00:00Z',
  },
  {
    id: 'fc_2',
    userId: 'sandbox_student',
    front: 'What does Δ = b² − 4ac < 0 indicate for ax² + bx + c = 0?',
    back: 'The quadratic equation has no real roots.',
    subject: 'Mathematics',
    reviewCount: 1,
    createdAt: '2026-11-28T08:00:00Z',
    updatedAt: '2026-11-29T08:00:00Z',
  },
  {
    id: 'fc_3',
    userId: 'sandbox_student',
    front: 'Difference between Xylem and Phloem transport direction?',
    back: 'Xylem transports water unidirectionally upward; Phloem translocates sugars bidirectionally.',
    subject: 'Life Science',
    reviewCount: 3,
    createdAt: '2026-11-28T08:00:00Z',
    updatedAt: '2026-11-29T08:00:00Z',
  },
];

export const SAMPLE_STUDY_PLANS: StudyPlan[] = [
  {
    id: 'sp_1',
    userId: 'sandbox_student',
    title: 'Revise Prism Dispersion & Snell’s Law',
    subject: 'Physical Science',
    scheduledDate: new Date().toISOString().slice(0, 10),
    durationMinutes: 25,
    completed: false,
    reminderTime: '17:30',
    createdAt: '2026-11-30T06:00:00Z',
    updatedAt: '2026-11-30T06:00:00Z',
  },
  {
    id: 'sp_2',
    userId: 'sandbox_student',
    title: 'Solve 5 Quadratic Discriminant Problems',
    subject: 'Mathematics',
    scheduledDate: new Date().toISOString().slice(0, 10),
    durationMinutes: 30,
    completed: false,
    reminderTime: '19:00',
    createdAt: '2026-11-30T06:00:00Z',
    updatedAt: '2026-11-30T06:00:00Z',
  },
];

export const SAMPLE_TIMETABLE: TimetableSlot[] = [
  { id: 'tt_1', userId: 'sandbox_student', dayOfWeek: 'Monday', startTime: '16:30', endTime: '17:30', subject: 'Mathematics', note: 'Algebra practice' },
  { id: 'tt_2', userId: 'sandbox_student', dayOfWeek: 'Tuesday', startTime: '16:30', endTime: '17:30', subject: 'Physical Science', note: 'Optics & diagrams' },
  { id: 'tt_3', userId: 'sandbox_student', dayOfWeek: 'Wednesday', startTime: '17:00', endTime: '18:00', subject: 'Life Science', note: 'Plant physiology' },
  { id: 'tt_4', userId: 'sandbox_student', dayOfWeek: 'Thursday', startTime: '16:30', endTime: '17:30', subject: 'English', note: 'Essay & grammar' },
  { id: 'tt_5', userId: 'sandbox_student', dayOfWeek: 'Friday', startTime: '17:00', endTime: '18:00', subject: 'Computer Science', note: 'Coding Lab project' },
  { id: 'tt_6', userId: 'sandbox_student', dayOfWeek: 'Saturday', startTime: '10:00', endTime: '11:30', subject: 'Bengali', note: 'Mock revision test' },
];

export const FORMULA_BOOK_ENTRIES = [
  { category: 'Mathematics', title: 'Quadratic Formula', formula: 'x = (−b ± √(b² − 4ac)) / 2a', note: 'Valid for ax² + bx + c = 0, a ≠ 0' },
  { category: 'Mathematics', title: 'Pythagoras Theorem', formula: 'a² + b² = c²', note: 'Right-angled triangle with hypotenuse c' },
  { category: 'Mathematics', title: 'Area & Circumference of Circle', formula: 'A = πr²  |  C = 2πr', note: 'r = radius of circle' },
  { category: 'Mathematics', title: 'Simple & Compound Interest', formula: 'SI = PRT / 100  |  A = P(1 + R/100)ⁿ', note: 'Principal P, Rate R%, Time T or n years' },
  { category: 'Physics', title: 'Ohm’s Law', formula: 'V = I × R', note: 'Voltage (V) = Current (A) × Resistance (Ω)' },
  { category: 'Physics', title: 'Thin Lens Equation', formula: '1/v − 1/u = 1/f', note: 'Optical power P = 1 / f(m) in Dioptres' },
  { category: 'Physics', title: 'Snell’s Law of Refraction', formula: 'n₁ sin(i) = n₂ sin(r)', note: 'Ratio sin(i)/sin(r) is constant for a media pair' },
  { category: 'Physics', title: 'Newton’s Second Law', formula: 'F = m × a', note: '1 Newton = 1 kg·m/s²' },
  { category: 'Chemistry & Science', title: 'Ideal Gas Law', formula: 'PV = nRT', note: 'Pressure P, Volume V, moles n, Temperature T (K)' },
  { category: 'Chemistry & Science', title: 'Photosynthesis Balanced Equation', formula: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', note: 'Occurs in chlorophyll in presence of sunlight' },
];

export const DICTIONARY_ENTRIES = [
  { word: 'Refraction', bengali: 'প্রতিসরণ (Protisaron)', pos: 'Noun · Physics', definition: 'Bending of a light ray when it passes obliquely from one transparent medium into another of different optical density.', example: 'Refraction causes a straight pencil in a glass of water to appear bent.' },
  { word: 'Dispersion', bengali: 'বিচ্ছুরণ (Bichchhuron)', pos: 'Noun · Physics', definition: 'Splitting of composite white light into its constituent colours when passing through a prism.', example: 'Newton demonstrated dispersion of sunlight using a triangular glass prism.' },
  { word: 'Photosynthesis', bengali: 'সালোকসংশ্লেষ (Saloksongshlesh)', pos: 'Noun · Biology', definition: 'Process by which green plants convert light energy, water, and carbon dioxide into glucose and oxygen.', example: 'Chloroplasts inside leaf mesophyll cells carry out photosynthesis.' },
  { word: 'Discriminant', bengali: 'নিরূপক (Nirupok)', pos: 'Noun · Mathematics', definition: 'The expression Δ = b² − 4ac under the radical in the quadratic formula that determines the nature of roots.', example: 'When the discriminant is positive, the quadratic equation has two distinct real roots.' },
  { word: 'Transpiration', bengali: 'বাষ্পমোচন (Bashpomochan)', pos: 'Noun · Biology', definition: 'Loss of water vapour from aerial parts of a plant, mainly through leaf stomata.', example: 'Transpiration creates the suction pull that draws water up xylem vessels.' },
  { word: 'Algorithm', bengali: 'অ্যালগরিদম / ধাপসমষ্টি', pos: 'Noun · Computer Science', definition: 'A finite, step-by-step set of unambiguous instructions designed to solve a problem.', example: 'Binary search is an efficient algorithm for finding an item in a sorted list.' },
  { word: 'Hypothesis', bengali: 'অনুমান / প্রকল্প (Prokolpo)', pos: 'Noun · Science', definition: 'A testable proposed explanation made on the basis of limited evidence as a starting point for investigation.', example: 'We designed an experiment to test our hypothesis about lens focal length.' },
];

export const CODING_LAB_STARTERS = [
  {
    id: 'starter_optics_card',
    title: 'Interactive Science Formula Card',
    language: 'web' as const,
    html: `<div class="card">
  <h2>SOUL Science Lab: Lens Power</h2>
  <p>Enter focal length in metres (f) to calculate optical power (D):</p>
  <input id="focal" type="number" step="0.1" value="0.5" />
  <button onclick="calcPower()">Calculate Power</button>
  <p id="result" class="out">Power: +2.00 D</p>
</div>`,
    css: `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; }
.card { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 20px; max-width: 420px; }
input { padding: 8px 12px; border-radius: 8px; border: 1px solid #475569; background: #0f172a; color: #fff; margin-right: 8px; }
button { padding: 8px 14px; border-radius: 8px; border: none; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }
.out { margin-top: 14px; font-family: monospace; color: #60a5fa; font-size: 16px; }`,
    js: `function calcPower() {
  const f = parseFloat(document.getElementById('focal').value);
  const out = document.getElementById('result');
  if (!f || f === 0) {
    out.textContent = 'Please enter a non-zero focal length.';
    return;
  }
  const p = (1 / f).toFixed(2);
  out.textContent = 'Power: ' + (p > 0 ? '+' : '') + p + ' D';
}`,
  },
  {
    id: 'starter_quadratic_solver',
    title: 'Quadratic Discriminant Explorer',
    language: 'web' as const,
    html: `<div class="box">
  <h3>Quadratic Discriminant (b² - 4ac)</h3>
  <div class="row">
    <label>a <input id="a" type="number" value="1"></label>
    <label>b <input id="b" type="number" value="-5"></label>
    <label>c <input id="c" type="number" value="6"></label>
  </div>
  <button onclick="solve()">Check Roots</button>
  <p id="ans"></p>
</div>`,
    css: `body { font-family: system-ui, sans-serif; padding: 20px; background: #f8fafc; color: #0f172a; }
.box { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; }
.row { display: flex; gap: 10px; margin: 12px 0; }
input { width: 64px; padding: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }
button { background: #2563eb; color: #fff; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; }`,
    js: `function solve() {
  const a = +document.getElementById('a').value;
  const b = +document.getElementById('b').value;
  const c = +document.getElementById('c').value;
  const d = b*b - 4*a*c;
  const msg = d > 0 ? 'Two distinct real roots (Δ=' + d + ')' : d === 0 ? 'Two equal real roots (Δ=0)' : 'No real roots (Δ=' + d + ')';
  document.getElementById('ans').textContent = msg;
}
solve();`,
  },
];

export const SAMPLE_ADMIN_USERS: UserAccount[] = [
  { uid: 'u_stu_1', email: 'aarav.student@example.in', displayName: 'Aarav Sen', role: 'student', status: 'active', createdAt: '2026-10-12T08:00:00Z', updatedAt: '2026-11-28T08:00:00Z' },
  { uid: 'u_tea_1', email: 'ananya.edu@example.in', displayName: 'Ananya Chatterjee', role: 'teacher', status: 'active', createdAt: '2026-10-05T08:00:00Z', updatedAt: '2026-11-20T08:00:00Z' },
  { uid: 'u_tea_2', email: 'deb.physics@example.in', displayName: 'Debashis Mondal', role: 'teacher', status: 'pending_approval', createdAt: '2026-11-29T08:00:00Z', updatedAt: '2026-11-29T08:00:00Z' },
  { uid: 'u_par_1', email: 'sanjay.guardian@example.in', displayName: 'Sanjay Sen', role: 'parent', status: 'active', createdAt: '2026-10-15T08:00:00Z', updatedAt: '2026-11-20T08:00:00Z' },
];

export const SAMPLE_REPORTS: CommunityReport[] = [
  {
    id: 'rep_sample_1',
    postId: 'post_1',
    postTitle: 'Why is the danger signal red instead of violet?',
    reporterUid: 'u_stu_1',
    reason: 'Duplicate question posted in two channels (sample review item).',
    status: 'open',
    createdAt: '2026-11-29T12:00:00Z',
    updatedAt: '2026-11-29T12:00:00Z',
  },
];

export const SAMPLE_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit_1',
    actorUid: 'admin_1',
    actorEmail: 'soumadipbiswas2007@gmail.com',
    action: 'APPROVE_TEACHER',
    targetCollection: 'users',
    targetId: 'u_tea_1',
    summary: 'Verified qualification and approved Ananya Chatterjee as WBBSE Physical Science faculty.',
    createdAt: '2026-10-06T09:15:00Z',
  },
  {
    id: 'audit_2',
    actorUid: 'admin_1',
    actorEmail: 'soumadipbiswas2007@gmail.com',
    action: 'UPDATE_SETTINGS',
    targetCollection: 'platformSettings',
    targetId: 'global',
    summary: 'Enabled DPDP minor privacy defaults and community moderation queue.',
    createdAt: '2026-11-01T11:30:00Z',
  },
];

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  allowRegistrations: true,
  allowCommunityPosting: true,
  aiTutorEnabled: true,
  defaultBoard: 'WBBSE',
  updatedBy: 'admin_1',
  updatedAt: '2026-11-01T11:30:00Z',
};
