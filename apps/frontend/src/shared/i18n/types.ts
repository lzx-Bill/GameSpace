export type SupportedLocale = "zh-CN" | "en-US";

export interface LocaleInfo {
  code: SupportedLocale;
  label: string;
  shortLabel: string;
  flag: string;
}

export interface TranslationDictionary {
  common: {
    appName: string;
    tagline: string;
    loading: string;
    save: string;
    saving: string;
    saved: string;
    cancel: string;
    confirm: string;
    close: string;
    back: string;
    retry: string;
    delete: string;
    edit: string;
    create: string;
    success: string;
    failed: string;
    noData: string;
    comingSoon: string;
    all: string;
    guest: string;
    loginRequired: string;
    loginToContinue: string;
    goToLogin: string;
    themeDark: string;
    themeLight: string;
    switchLanguage: string;
  };
  nav: {
    arcade: string;
    projects: string;
    profile: string;
    login: string;
    register: string;
    logout: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    username: string;
    password: string;
    loginButton: string;
    registerButton: string;
    noAccount: string;
    hasAccount: string;
    registerNow: string;
    goToLogin: string;
    loginSuccess: string;
    registerSuccess: string;
    loginFailed: string;
    registerFailed: string;
  };
  gamesPage: {
    heroBadge: string;
    heroTitlePrefix: string;
    heroTitleHighlight: string;
    heroDesc: string;
    playNow: string;
    viewSource: string;
    sectionCategory: string;
    sectionTitle: string;
    availableCount: string; // e.g. "{count} 款可玩" / "{count} Available"
    playButton: string;
    comingSoon: string;
  };
  difficulty: {
    EASY: string;
    MEDIUM: string;
    HARD: string;
  };
  categories: {
    arcade: string;
    puzzle: string;
    action: string;
    music: string;
  };
  controlsGuide: Record<string, string>;
  gameContainer: {
    duration: string;
    guide: string;
    fullscreen: string;
    windowed: string;
    pause: string;
    resume: string;
    arcade: string;
    dossier: string;
    singlePlayerMode: string;
    cloudSyncAuto: string;
    tipsTitle: string;
    tipsDesc: string;
    score: string;
    currentScore: string;
    highScore: string;
    telemetry: string;
    keyGuide: string;
    keyDetail: string;
    fullControlsGuide: string;
    gotItStart: string;
    pausedTitle: string;
    pausedDesc: string;
    resumeGameButton: string;
    gameOverTitle: string;
    matchSummary: string;
    finalScore: string;
    syncingScore: string;
    syncSuccess: string;
    guestNotice: string;
    guestLoginLink: string;
    guestNoticeSuffix: string;
    playAgain: string;
    backToHall: string;
  };
  games: {
    snake: {
      name: string;
      description: string;
      category: string;
      controls: {
        up: string;
        down: string;
        left: string;
        right: string;
        pause: string;
      };
      stats: {
        length: string;
        food: string;
        combo: string;
        speed: string;
      };
    };
    tetris: {
      name: string;
      description: string;
      category: string;
      controls: {
        move: string;
        rotate: string;
        softDrop: string;
        hardDrop: string;
        hold: string;
        pause: string;
      };
    };
    "2048": {
      name: string;
      description: string;
      category: string;
      controls: {
        up: string;
        down: string;
        left: string;
        right: string;
        pause: string;
      };
    };
    "flappy-bird": {
      name: string;
      description: string;
      category: string;
      controls: {
        jump: string;
        tap: string;
        pause: string;
      };
    };
    sudoku: {
      name: string;
      description: string;
      category: string;
      controls: {
        select: string;
        input: string;
        clear: string;
        pause: string;
      };
    };
    "piano-tiles": {
      name: string;
      description: string;
      category: string;
      controls: {
        lanes: string;
        tap: string;
        pause: string;
      };
    };
    sokoban: {
      name: string;
      description: string;
      category: string;
      controls: {
        move: string;
        restart: string;
        undo: string;
        pause: string;
      };
    };
    pacman: {
      name: string;
      description: string;
      category: string;
      controls: {
        up: string;
        down: string;
        left: string;
        right: string;
        pause: string;
      };
    };
  };
  profile: {
    title: string;
    subtitle: string;
    tabGames: string;
    tabStats: string;
    editProfile: string;
    guestUser: string;
    bioPlaceholder: string;
    noPlayedGames: string;
    noPlayedGamesDesc: string;
    browseArcade: string;
    bestScoreLabel: string;
    totalPlaysLabel: string;
    totalDurationLabel: string;
    lastPlayedLabel: string;
    viewDetail: string;
    prevPage: string;
    nextPage: string;
    saveSuccess: string;
    saveFailed: string;
    editModal: {
      title: string;
      nickname: string;
      nicknamePlaceholder: string;
      bio: string;
      bioPlaceholder: string;
      avatarUrl: string;
      avatarUrlPlaceholder: string;
      saveButton: string;
      cancelButton: string;
    };
    detailModal: {
      title: string;
      recordListTitle: string;
      score: string;
      duration: string;
      playedAt: string;
      close: string;
      noRecords: string;
    };
    stats: {
      totalGamesPlayed: string;
      totalScoreAccumulated: string;
      totalTimeSpent: string;
      favoriteGame: string;
      statsSummary: string;
    };
  };
  projects: {
    title: string;
    newPlan: string;
    allTab: string;
    planningTab: string;
    inProgressTab: string;
    completedTab: string;
    filterByTag: string;
    noPlansTitle: string;
    noPlansDesc: string;
    noDescription: string;
    viewDetails: string;
    createTitle: string;
    nameInput: string;
    descInput: string;
    statusLabel: string;
    tagInputPlaceholder: string;
    tagInputAdd: string;
    createSubmit: string;
    detailTitle: string;
    statusSection: string;
    statusHint: string;
    gameEntrance: string;
    gameEntranceDesc: string;
    updateSuccess: string;
    updateFailed: string;
    projectNotFound: string;
  };
}

export type NestedKeyOf<ObjectType extends object> = {
  [Key in keyof ObjectType & (string | number)]: ObjectType[Key] extends object
    ? `${Key}` | `${Key}.${NestedKeyOf<ObjectType[Key]>}`
    : `${Key}`;
}[keyof ObjectType & (string | number)];

export type TranslationKey = NestedKeyOf<TranslationDictionary>;
