import type { Language } from '../types/lesson';

export interface UiStrings {
  brandName: string;
  navHub: string;
  navLesson: string;
  navGlossary: string;
  navShortcuts: string;
  openStudio: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDeck: string;
  bilingualTag: string;
  startLesson: string;
  continueLesson: string;
  extendedPracticeLink: string;
  courseProgress: string;
  stepsCompleted: string;
  runtimeLoading: string;
  runtimeReady: string;
  runtimeRunning: string;
  runtimeError: string;
  runtimeRetry: string;
  modulesHeading: string;
  modulesCountLabel: string;
  modulePrefix: string;
  statusAvailable: string;
  statusExtended: string;
  comingSoon: string;
  lessonUnit: string;
  lessonsPlural: string;
  minutesShort: string;
  stepsUnit: string;
  peekOtherLang: string;
  hideOtherLang: string;
  tabs: {
    predict: string;
    examples: string;
    parsons: string;
    practice: string;
    bonus: string;
  };
  predictTitle: string;
  predictPromptLabel: string;
  predictLockedHint: string;
  predictCorrect: string;
  predictTryAgain: string;
  predictExplanation: string;
  loadInEditor: string;
  openPythonTutor: string;
  parsonsCheck: string;
  parsonsReset: string;
  parsonsPassed: string;
  parsonsNeedsWork: string;
  parsonsDistractorRemoved: string;
  parsonsWrongIndent: string;
  parsonsWrongPosition: string;
  parsonsMoveToTrash: string;
  parsonsRestoreFromTrash: string;
  parsonsExcludedBox: string;
  parsonsSpacesLabel: string;
  parsonsOutdent: string;
  parsonsIndent: string;
  parsonsMoveUp: string;
  parsonsMoveDown: string;
  runCode: string;
  runAndCheck: string;
  stopCode: string;
  resetCode: string;
  showHint: string;
  hideHint: string;
  nextHint: string;
  showSolution: string;
  hideSolution: string;
  copyTelegram: string;
  copiedTelegram: string;
  testInputsLabel: string;
  testInputsHint: string;
  consoleTitle: string;
  consoleEmpty: string;
  autoCheckTitle: string;
  allTestsPassed: string;
  testsPassedCount: string;
  clearConsole: string;
  glossaryTitle: string;
  glossarySearchPlaceholder: string;
  glossaryAll: string;
  glossaryConcepts: string;
  glossaryTracebacks: string;
  glossaryFunctions: string;
  instructorBadge: string;
  projectorMode: string;
  exitProjector: string;
  showQr: string;
  instructorNotes: string;
  peerInstructionTitle: string;
  pauseTimer: string;
  startTimer: string;
  resetTimer: string;
  hidePollAnswer: string;
  revealPollAnswer: string;
  silentVote: string;
  neighborDebate: string;
  qrModalTitle: string;
  qrModalSubtitle: string;
  copyStudentLink: string;
  copiedStudentLink: string;
  notesHook: string;
  notesIntentionalError: string;
  notesPacing: string;
  notesCommonQuestions: string;
  lightTheme: string;
  darkTheme: string;
  close: string;
  shortcutsTitle: string;
  mathBridgeHeading: string;
  objectivesHeading: string;
  bonusTitle: string;
  exerciseLabel: string;
  difficultyLabels: {
    foundation: string;
    applied: string;
    faded: string;
  };
  /* Lesson 0 Live Board & Controls */
  lessonZero: {
    stepOf: string;
    prevStep: string;
    nextStep: string;
    swapLines: string;
    replay: string;
    pauseScene: string;
    resumeScene: string;
    stepNextFrame: string;
    coffeeBoardTitle: string;
    coffeeBoardSubtitle: string;
    cloakroomBoardTitle: string;
    cloakroomBoardSubtitle: string;
    boardWaiting: string;
    boardEmptyOutput: string;
    boardErrorState: string;
    staleBanner: string;
    truncatedNotice: string;
    lineBadge: string;
    ambiguousOutput: string;
    clickEntryToFocus: string;
    goalHeading: string;
    anatomyCodeLabel: string;
    anatomyBoardLabel: string;
    stepCompleteBadge: string;
    continueToExtended: string;
    consoleToggle: string;
    pauseBetweenLinesHint: string;
  };
  footerText: string;
  safeguardsHeading: string;
  safeguard1: string;
  safeguard2: string;
  safeguard3: string;
}

export const UI_COPY: Record<Language, UiStrings> = {
  en: {
    brandName: 'PyStudio UDEA',
    navHub: 'Curriculum',
    navLesson: 'Lesson 0',
    navGlossary: 'Glossary',
    navShortcuts: 'Shortcuts',
    openStudio: 'Start Lesson 0',
    heroEyebrow: 'Python 3.12 · In-Browser CPython · Zero Backend',
    heroTitle: 'Learn Python from Absolute Zero — One Live Line at a Time',
    heroDeck:
      'Write and run real Python 3.12 right in your browser with bilingual EN / UZ guidance, a live coffee shop order board, instant error clues, and an 8-module path built for UDEA × Coventry University students.',
    bilingualTag: 'Bilingual EN / UZ',
    startLesson: 'Start Lesson 0',
    continueLesson: 'Continue Lesson 0',
    extendedPracticeLink: 'Extended Practice: Variables & Compound Interest',
    courseProgress: 'Course Progress',
    stepsCompleted: 'milestones completed',
    runtimeLoading: 'Loading Python 3.12...',
    runtimeReady: 'Python 3.12 Ready',
    runtimeRunning: 'Running...',
    runtimeError: 'Python failed to load',
    runtimeRetry: 'Retry',
    modulesHeading: '8-Module Course Roadmap',
    modulesCountLabel: 'modules',
    modulePrefix: 'Module',
    statusAvailable: 'Available now',
    statusExtended: 'Extended practice',
    comingSoon: 'Coming soon',
    lessonUnit: 'Lesson',
    lessonsPlural: 'lessons',
    minutesShort: 'min',
    stepsUnit: 'steps',
    peekOtherLang: 'Peek UZ',
    hideOtherLang: 'Hide UZ',
    tabs: {
      predict: '1. Predict',
      examples: '2. Examples',
      parsons: '3. Parsons',
      practice: '4. Practice',
      bonus: '5. Bonus',
    },
    predictTitle: 'PRIMM — Predict Before You Run',
    predictPromptLabel: 'Read the code carefully and predict what Python prints:',
    predictLockedHint: 'Instructor has locked the answer while the class votes.',
    predictCorrect: 'Spot on! You predicted the exact behavior.',
    predictTryAgain:
      'Not quite — check how Python handles types and order of operations, or try another option.',
    predictExplanation: 'Why this happens',
    loadInEditor: 'Load into Editor',
    openPythonTutor: 'Open in Python Tutor',
    parsonsCheck: 'Check Order & Indents',
    parsonsReset: 'Shuffle Again',
    parsonsPassed: 'Exact order and 4-space indentation verified!',
    parsonsNeedsWork: 'Some lines are misplaced or have the wrong indentation.',
    parsonsDistractorRemoved: 'Distractor line — move it to the Unused Tray below.',
    parsonsWrongIndent: 'Right position, wrong indentation',
    parsonsWrongPosition: 'Line is in the wrong order',
    parsonsMoveToTrash: 'Move to unused tray',
    parsonsRestoreFromTrash: 'Add back to solution',
    parsonsExcludedBox: 'Unused / Distractor Tray',
    parsonsSpacesLabel: 'spaces',
    parsonsOutdent: 'Outdent (-4 spaces)',
    parsonsIndent: 'Indent (+4 spaces)',
    parsonsMoveUp: 'Move line up',
    parsonsMoveDown: 'Move line down',
    runCode: 'Run',
    runAndCheck: 'Run & Check',
    stopCode: 'Stop',
    resetCode: 'Reset',
    showHint: 'Hint',
    hideHint: 'Hide Hint',
    nextHint: 'Next Hint',
    showSolution: 'Solution',
    hideSolution: 'Hide Solution',
    copyTelegram: 'Ask for Help',
    copiedTelegram: 'Copied for Telegram!',
    testInputsLabel: 'Test Inputs (one per line)',
    testInputsHint: 'Feeds each input() call in order — no browser popups.',
    consoleTitle: 'Console Output',
    consoleEmpty: 'Click Run (Ctrl+Enter) to execute Python 3.12 locally in your browser.',
    autoCheckTitle: 'Auto-Grader Checks',
    allTestsPassed: 'All checks passed! Exercise complete.',
    testsPassedCount: 'checks passed',
    clearConsole: 'Clear',
    glossaryTitle: 'Bilingual Python & Error Glossary',
    glossarySearchPlaceholder: 'Search terms or errors (e.g. print, SyntaxError)...',
    glossaryAll: 'All',
    glossaryConcepts: 'Concepts',
    glossaryTracebacks: 'Errors',
    glossaryFunctions: 'Functions',
    instructorBadge: 'Instructor Mode',
    projectorMode: 'Projector Mode',
    exitProjector: 'Exit Projector',
    showQr: 'Lesson QR',
    instructorNotes: 'Cue Notes',
    peerInstructionTitle: 'Peer Instruction',
    pauseTimer: 'Pause timer',
    startTimer: 'Start timer',
    resetTimer: 'Reset timer',
    hidePollAnswer: 'Lock Answer',
    revealPollAnswer: 'Reveal Answer',
    silentVote: '45s Silent Vote',
    neighborDebate: '90s Peer Debate',
    qrModalTitle: 'Join Current Lesson',
    qrModalSubtitle: 'Students scan to open this exact lesson page directly.',
    copyStudentLink: 'Copy Student Link',
    copiedStudentLink: 'Link Copied',
    notesHook: 'Opening Classroom Hook',
    notesIntentionalError: 'Intentional Live Demo Error',
    notesPacing: 'Pacing & Timing Cue',
    notesCommonQuestions: 'Common Student Questions',
    lightTheme: 'Light',
    darkTheme: 'Dark',
    close: 'Close',
    shortcutsTitle: 'Keyboard Shortcuts',
    mathBridgeHeading: 'From Economics & Math to Python',
    objectivesHeading: 'What you will master',
    bonusTitle: 'Stretch Challenge',
    exerciseLabel: 'Exercise',
    difficultyLabels: {
      foundation: 'Foundation',
      applied: 'Applied Finance',
      faded: 'Faded Example',
    },
    lessonZero: {
      stepOf: 'Step',
      prevStep: 'Previous',
      nextStep: 'Next Step',
      swapLines: 'Swap lines',
      replay: 'Replay',
      pauseScene: 'Pause',
      resumeScene: 'Resume',
      stepNextFrame: 'Next Line',
      coffeeBoardTitle: 'Coffee Shop Order Board',
      coffeeBoardSubtitle: 'Live output from Python 3.12',
      cloakroomBoardTitle: 'Cloakroom Ticket Board',
      cloakroomBoardSubtitle: 'Ticket number first · message second',
      boardWaiting: 'Press Run to send Python output to this board.',
      boardEmptyOutput: 'Your code ran without errors, but printed nothing.',
      boardErrorState: 'Python stopped on an error before finishing.',
      staleBanner: 'Code edited since last run — press Run to update the board.',
      truncatedNotice: 'Output shortened to keep the board responsive',
      lineBadge: 'Line',
      ambiguousOutput: 'Combined output (no single source line)',
      clickEntryToFocus: 'Click any item to focus its Python line',
      goalHeading: 'Target Board Order',
      anatomyCodeLabel: 'In Python code',
      anatomyBoardLabel: 'On the board',
      stepCompleteBadge: 'Step complete',
      continueToExtended: 'Try Extended Practice (Variables & Compound Interest)',
      consoleToggle: 'Raw Console',
      pauseBetweenLinesHint: 'Projector step mode: pause between lines to ask the class what prints next.',
    },
    footerText: 'PyStudio · UDEA × Coventry University Tashkent · Zero-Backend Python 3.12',
    safeguardsHeading: 'Built for Classrooms & Self-Study',
    safeguard1: '• 5-second Web Worker watchdog stops infinite loops without losing your code',
    safeguard2: '• Switching EN ↔ UZ keeps your step, draft code, and last run intact',
    safeguard3: '• Works offline-friendly in browser storage — no accounts or installs',
  },
  uz: {
    brandName: 'PyStudio UDEA',
    navHub: 'Dastur',
    navLesson: '0-dars',
    navGlossary: "Lug'at",
    navShortcuts: 'Tugmalar',
    openStudio: '0-darsni boshlash',
    heroEyebrow: 'Python 3.12 · Brauzerda CPython · Serversiz',
    heroTitle: "Python'ni Mutlaq Noldan O'rganing — Har Bir Qator Jonli Ekranda",
    heroDeck:
      "Brauzeringizda haqiqiy Python 3.12 kodini yozing va ishga tushiring: ikki tilli EN / UZ qo'llanma, jonli qahvaxona tablosi, tushunarli xato ishoralari va UDEA × Coventry University talabalari uchun 8 modulli yo'l xaritasi.",
    bilingualTag: 'Ikki tilli EN / UZ',
    startLesson: '0-darsni boshlash',
    continueLesson: '0-darsni davom ettirish',
    extendedPracticeLink: "Kengaytirilgan amaliyot: O'zgaruvchilar va Murakkab Foiz",
    courseProgress: "Kurs bo'yicha natija",
    stepsCompleted: 'bosqich yakunlandi',
    runtimeLoading: 'Python 3.12 yuklanmoqda...',
    runtimeReady: 'Python 3.12 Tayyor',
    runtimeRunning: 'Ishlamoqda...',
    runtimeError: 'Python yuklanmadi',
    runtimeRetry: 'Qayta urinish',
    modulesHeading: '8 modulli kurs dasturi',
    modulesCountLabel: 'modul',
    modulePrefix: 'Modul',
    statusAvailable: 'Hozir mavjud',
    statusExtended: 'Kengaytirilgan amaliyot',
    comingSoon: 'Tez kunda',
    lessonUnit: 'Dars',
    lessonsPlural: 'dars',
    minutesShort: 'daq',
    stepsUnit: 'bosqich',
    peekOtherLang: 'EN ko‘rish',
    hideOtherLang: 'EN yashirish',
    tabs: {
      predict: '1. Bashorat',
      examples: '2. Misollar',
      parsons: '3. Parsons',
      practice: '4. Amaliyot',
      bonus: '5. Bonus',
    },
    predictTitle: 'PRIMM — Ishga tushirishdan oldin bashorat qiling',
    predictPromptLabel: "Kodni diqqat bilan o'qing va Python nima chiqarishini toping:",
    predictLockedHint: "O'qituvchi ovoz berish vaqtida javobni yashirib qo'ydi.",
    predictCorrect: "Ajoyib! Kod natijasini aniq topdingiz.",
    predictTryAgain:
      "Biroz adashdingiz — Python turlari va amallar tartibini tekshirib, yana urinib ko'ring.",
    predictExplanation: 'Nima uchun shunday?',
    loadInEditor: 'Muharrirga yuklash',
    openPythonTutor: 'Python Tutor da ochish',
    parsonsCheck: 'Tartib va surishni tekshirish',
    parsonsReset: 'Qayta aralashtirish',
    parsonsPassed: "Tartib va 4 probelli surish to'liq to'g'ri!",
    parsonsNeedsWork: "Ba'zi qatorlar o'rni yoki bo'sh joy (surish) darajasi noto'g'ri.",
    parsonsDistractorRemoved:
      "Chalg'ituvchi qator — pastdagi keraksiz qatorlar bo'limiga o'tkazing.",
    parsonsWrongIndent: "O'rni to'g'ri, lekin surish (indent) noto'g'ri",
    parsonsWrongPosition: "Qator noto'g'ri tartibda joylashgan",
    parsonsMoveToTrash: "Keraksizlar qutisiga o'tkazish",
    parsonsRestoreFromTrash: 'Yechimga qaytarish',
    parsonsExcludedBox: "Keraksiz / Chalg'ituvchi qatorlar",
    parsonsSpacesLabel: 'probel',
    parsonsOutdent: 'Surishni kamaytirish (-4 probel)',
    parsonsIndent: 'Surishni oshirish (+4 probel)',
    parsonsMoveUp: 'Qatorni yuqoriga surish',
    parsonsMoveDown: 'Qatorni pastga surish',
    runCode: 'Ishga tushirish',
    runAndCheck: 'Ishga tushirish va Tekshirish',
    stopCode: "To'xtatish",
    resetCode: 'Tiklash',
    showHint: 'Maslahat',
    hideHint: 'Maslahatni yashirish',
    nextHint: 'Keyingi maslahat',
    showSolution: 'Yechim',
    hideSolution: 'Yechimni yashirish',
    copyTelegram: "Yordam so'rash",
    copiedTelegram: 'Telegram uchun nusxalandi!',
    testInputsLabel: 'Test kiritmalari (har qatorda bitta)',
    testInputsHint: 'Har bir input() chaqiruviga navbat bilan qiymat beradi.',
    consoleTitle: 'Konsol natijasi',
    consoleEmpty: 'Brauzeringizda Python 3.12 ni ishga tushirish uchun Ctrl+Enter bosing.',
    autoCheckTitle: 'Avtotekshiruv natijalari',
    allTestsPassed: 'Barcha tekshiruvlar muvaffaqiyatli! Topshiriq bajarildi.',
    testsPassedCount: "tekshiruv o'tdi",
    clearConsole: 'Tozalash',
    glossaryTitle: "Ikki tilli Python va Xatolar lug'ati",
    glossarySearchPlaceholder: 'Atama yoki xatoni qidiring (masalan: print, SyntaxError)...',
    glossaryAll: 'Barchasi',
    glossaryConcepts: 'Tushunchalar',
    glossaryTracebacks: 'Xatolar',
    glossaryFunctions: 'Funksiyalar',
    instructorBadge: "O'qituvchi rejimi",
    projectorMode: 'Proyektor rejimi',
    exitProjector: 'Proyektordan chiqish',
    showQr: 'Dars QR-kodi',
    instructorNotes: 'Eslatmalar',
    peerInstructionTitle: 'Juftlik muhokamasi',
    pauseTimer: "Taymerni to'xtatish",
    startTimer: 'Taymerni boshlash',
    resetTimer: 'Taymerni tiklash',
    hidePollAnswer: 'Javobni yashirish',
    revealPollAnswer: "Javobni ko'rsatish",
    silentVote: '45s Mustaqil ovoz',
    neighborDebate: '90s Juftlik muhokamasi',
    qrModalTitle: 'Joriy darsga kirish',
    qrModalSubtitle: "Talabalar skanerlab to'g'ridan-to'g'ri shu dars sahifasiga o'tadi.",
    copyStudentLink: 'Talaba havolasini nusxalash',
    copiedStudentLink: 'Havola nusxalandi',
    notesHook: 'Darsni boshlash savoli',
    notesIntentionalError: "Ataylab ko'rsatiladigan xato",
    notesPacing: 'Vaqt taqsimoti',
    notesCommonQuestions: "Talabalar ko'p beradigan savollar",
    lightTheme: "Yorug'",
    darkTheme: "Qorong'i",
    close: 'Yopish',
    shortcutsTitle: 'Klaviatura qisqartmalari',
    mathBridgeHeading: 'Iqtisodiyot va Matematikadan Python ga',
    objectivesHeading: "Nimalarni o'rganasiz",
    bonusTitle: "Qo'shimcha vazifa",
    exerciseLabel: 'Topshiriq',
    difficultyLabels: {
      foundation: 'Asosiy',
      applied: 'Amaliy moliya',
      faded: 'Chala namuna',
    },
    lessonZero: {
      stepOf: 'Bosqich',
      prevStep: 'Oldingi',
      nextStep: 'Keyingi bosqich',
      swapLines: 'Qatorlarni almashtirish',
      replay: 'Qayta ko‘rsatish',
      pauseScene: 'Pauza',
      resumeScene: 'Davom ettirish',
      stepNextFrame: 'Keyingi qator',
      coffeeBoardTitle: 'Qahvaxona buyurtmalar tablosi',
      coffeeBoardSubtitle: 'Python 3.12 jonli natijasi',
      cloakroomBoardTitle: 'Garderob talonlar tablosi',
      cloakroomBoardSubtitle: 'Avval talon raqami · keyin xabar',
      boardWaiting: "Python natijasini tabloda ko'rish uchun Ishga tushirish ni bosing.",
      boardEmptyOutput: "Kod xatosiz ishladi, lekin hech narsa chop etmadi.",
      boardErrorState: "Python yakunlashdan oldin xatoda to'xtadi.",
      staleBanner: "Kod oxirgi ishga tushirishdan keyin o'zgardi — yangilash uchun Ishga tushirish ni bosing.",
      truncatedNotice: 'Tablo tez ishlashi uchun chiqish qisqartirildi',
      lineBadge: 'Qator',
      ambiguousOutput: "Birlashtirilgan chiqish (yagona qator aniqlanmadi)",
      clickEntryToFocus: 'Python qatoriga o‘tish uchun yozuvni bosing',
      goalHeading: 'Kerakli tablo tartibi',
      anatomyCodeLabel: 'Python kodida',
      anatomyBoardLabel: 'Tablo ekranida',
      stepCompleteBadge: 'Bosqich bajarildi',
      continueToExtended: "Kengaytirilgan amaliyotga o'tish (O'zgaruvchilar va Foizlar)",
      consoleToggle: 'Xom konsol',
      pauseBetweenLinesHint: "Proyektor qadam rejimi: keyingi qatorni muhokama qilish uchun pauza qiling.",
    },
    footerText: 'PyStudio · UDEA × Coventry University Toshkent · Serversiz Python 3.12',
    safeguardsHeading: 'Auditoriya va mustaqil o‘rganish uchun',
    safeguard1: '• 5 soniyalik Web Worker himoyasi cheksiz sikllarni kodingizni yo‘qotmasdan to‘xtatadi',
    safeguard2: '• EN ↔ UZ almashtirganda bosqich, qoralama kod va oxirgi natija saqlanib qoladi',
    safeguard3: '• Hisob va o‘rnatishlarsiz brauzer xotirasida saqlanadi',
  },
};
