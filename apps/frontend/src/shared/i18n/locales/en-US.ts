import { TranslationDictionary } from "../types";

export const enUS: TranslationDictionary = {
  common: {
    appName: "GameSpace",
    tagline: "Open-source Web Arcade",
    loading: "Loading...",
    save: "Save",
    saving: "Saving...",
    saved: "Saved",
    cancel: "Cancel",
    confirm: "Confirm",
    close: "Close",
    back: "Back",
    retry: "Retry",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    success: "Success",
    failed: "Failed",
    noData: "No data available",
    comingSoon: "Coming Soon",
    all: "All",
    guest: "Guest",
    loginRequired: "Please Sign In",
    loginToContinue: "Sign in to access all features and save your game stats.",
    goToLogin: "Sign In",
    themeDark: "Dark Mode",
    themeLight: "Light Mode",
    switchLanguage: "Language"
  },
  nav: {
    arcade: "Arcade Hall",
    projects: "Projects",
    profile: "Profile",
    login: "Sign In",
    register: "Sign Up",
    logout: "Sign Out"
  },
  auth: {
    loginTitle: "Sign In",
    loginSubtitle: "Welcome back to GameSpace.",
    registerTitle: "Create Account",
    registerSubtitle: "Start your journey in GameSpace.",
    username: "Username",
    password: "Password",
    loginButton: "Sign In",
    registerButton: "Sign Up",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    registerNow: "Sign up now",
    goToLogin: "Sign In",
    loginSuccess: "Signed in successfully!",
    registerSuccess: "Account registered successfully!",
    loginFailed: "Sign in failed, please check your credentials",
    registerFailed: "Registration failed, please try again"
  },
  gamesPage: {
    heroBadge: "Open-source web arcade",
    heroTitlePrefix: "Open your browser, ",
    heroTitleHighlight: "play instantly.",
    heroDesc: "GameSpace is an extensible open-source web arcade. Play instantly as a guest or sign in to sync high scores and career stats.",
    playNow: "Play Now",
    viewSource: "View Source ↗",
    sectionCategory: "Choose your game",
    sectionTitle: "Arcade Hall",
    availableCount: "{count} Available",
    playButton: "Play Now",
    comingSoon: "🔒 Coming Soon"
  },
  difficulty: {
    EASY: "Easy",
    MEDIUM: "Medium",
    HARD: "Hard"
  },
  categories: {
    arcade: "Arcade",
    puzzle: "Puzzle",
    action: "Action",
    music: "Music"
  },
  controlsGuide: {
    "向上移动": "Move Up",
    "向下移动": "Move Down",
    "向左移动": "Move Left",
    "向右移动": "Move Right",
    "向上操作": "Slide Up",
    "向下操作": "Slide Down",
    "向左操作": "Slide Left",
    "向右操作": "Slide Right",
    "暂停 / 继续": "Pause / Resume",
    "左右移动方块": "Move Left / Right",
    "旋转方块": "Rotate Piece",
    "加速下落 (软降)": "Soft Drop (Speed up)",
    "瞬间降落 (硬降)": "Hard Drop (Instant)",
    "暂存方块 (Hold)": "Hold Piece",
    "拍打翅膀 / 向上跳跃": "Flap Wings / Jump",
    "点击屏幕任意区域起飞": "Tap Screen to Fly",
    "点击选中单元格": "Select Cell",
    "选择填入位置": "Select Cell Position",
    "输入数字 1-9": "Input Numbers 1-9",
    "清除当前数字": "Clear Digit",
    "清除当前单元格": "Clear Cell",
    "对应四列琴键": "4 Lanes Keys",
    "四轨道极速击打 (D / F / J / K)": "4 Lanes Strike (D / F / J / K)",
    "点击对应黑块": "Click Matching Black Tiles",
    "鼠标点击或触控对应琴键": "Click or Tap Piano Tiles",
    "控制工人移动与推箱": "Move Worker & Push Crates",
    "控制角色移动与推箱": "Move Character & Push Crates",
    "重新开始当前关卡": "Restart Current Level",
    "重置本关": "Restart Level",
    "撤回上一步操作": "Undo Last Move",
    "撤回上一步": "Undo Move"
  },
  gameContainer: {
    duration: "Time:",
    guide: "Guide",
    fullscreen: "Fullscreen",
    windowed: "Window",
    pause: "Pause (P)",
    resume: "Resume (P)",
    arcade: "Arcade",
    dossier: "Game Dossier",
    singlePlayerMode: "Mode: Standard Solo",
    cloudSyncAuto: "Cloud Sync: Auto",
    tipsTitle: "Pro Tips",
    tipsDesc: "Press P to pause anytime; both Arrow Keys and WSAD are supported.",
    score: "Score:",
    currentScore: "Current Score",
    highScore: "Personal Best:",
    telemetry: "Live Telemetry",
    keyGuide: "Controls Guide",
    keyDetail: "Details",
    fullControlsGuide: "Complete Controls Guide",
    gotItStart: "Got it, start game!",
    pausedTitle: "Game Paused",
    pausedDesc: "Press P or click below to resume",
    resumeGameButton: "Resume Game",
    gameOverTitle: "Game Over",
    matchSummary: "Match Summary",
    finalScore: "Final Score",
    syncingScore: "Syncing score to cloud archive...",
    syncSuccess: "Score saved to personal cloud archive!",
    guestNotice: "Currently in Guest Mode.",
    guestLoginLink: "Sign in",
    guestNoticeSuffix: "to save your records and high scores permanently.",
    playAgain: "Play Again",
    backToHall: "Back to Arcade"
  },
  games: {
    snake: {
      name: "Retro Snake",
      description: "Classic retro snake game. Eat food, grow longer, avoid walls and your own tail!",
      category: "Arcade",
      controls: {
        up: "Move Up",
        down: "Move Down",
        left: "Move Left",
        right: "Move Right",
        pause: "Pause / Resume"
      },
      stats: {
        length: "Snake Length",
        food: "Food Eaten",
        combo: "Max Combo",
        speed: "Speed"
      }
    },
    tetris: {
      name: "Tetris Neo",
      description: "Rotate, stack and clear lines! Challenge your speed, levels and combos.",
      category: "Puzzle",
      controls: {
        move: "Move Left / Right",
        rotate: "Rotate Piece",
        softDrop: "Soft Drop",
        hardDrop: "Hard Drop",
        hold: "Hold Piece",
        pause: "Pause / Resume"
      }
    },
    "2048": {
      name: "2048",
      description: "Slide tiles and merge matching numbers to reach the legendary 2048 tile!",
      category: "Puzzle",
      controls: {
        up: "Slide Up",
        down: "Slide Down",
        left: "Slide Left",
        right: "Slide Right",
        pause: "Pause / Resume"
      }
    },
    "flappy-bird": {
      name: "Flappy Bird",
      description: "Classic pixel bird adventure! Navigate through pipes and reach high scores!",
      category: "Arcade",
      controls: {
        jump: "Flap Wings / Jump",
        tap: "Click screen to flap",
        pause: "Pause / Resume"
      }
    },
    sudoku: {
      name: "Sudoku",
      description: "Logic-based number-placement puzzle to train your brain.",
      category: "Puzzle",
      controls: {
        select: "Select Cell",
        input: "Input 1-9",
        clear: "Clear Digit",
        pause: "Pause / Resume"
      }
    },
    "piano-tiles": {
      name: "Piano Tiles",
      description: "High-speed rhythm arcade challenge! Tap black keys to the beat.",
      category: "Music",
      controls: {
        lanes: "4 Lanes Keyboard (D / F / J / K)",
        tap: "Click or tap keys",
        pause: "Pause / Resume"
      }
    },
    sokoban: {
      name: "Sokoban",
      description: "Classic warehouse puzzle game! Push all crates onto their destinations.",
      category: "Puzzle",
      controls: {
        move: "Move & Push",
        restart: "Restart Level",
        undo: "Undo Move",
        pause: "Pause / Resume"
      }
    },
    pacman: {
      name: "Pac-Man",
      description: "Maze runner arcade! Dodge ghosts, eat power pellets and clear the board!",
      category: "Arcade",
      controls: {
        up: "Move Up",
        down: "Move Down",
        left: "Move Left",
        right: "Move Right",
        pause: "Pause / Resume"
      }
    }
  },
  profile: {
    title: "Profile & Career",
    subtitle: "View and manage your game records, career telemetry, and account settings.",
    tabGames: "Played Games",
    tabStats: "Career Stats",
    editProfile: "Edit Profile",
    guestUser: "Guest Player",
    bioPlaceholder: "This player prefers to stay mysterious...",
    noPlayedGames: "No games played yet",
    noPlayedGamesDesc: "Head over to the Arcade Hall to start your first game!",
    browseArcade: "Go to Arcade Hall",
    bestScoreLabel: "Best Score",
    totalPlaysLabel: "Total Plays",
    totalDurationLabel: "Total Playtime",
    lastPlayedLabel: "Last Played",
    viewDetail: "View Details",
    prevPage: "Prev",
    nextPage: "Next",
    saveSuccess: "Saved successfully!",
    saveFailed: "Failed to save, please try again",
    editModal: {
      title: "Edit Profile",
      nickname: "Nickname",
      nicknamePlaceholder: "Enter your nickname",
      bio: "Bio",
      bioPlaceholder: "Tell the world about yourself...",
      avatarUrl: "Avatar URL",
      avatarUrlPlaceholder: "Enter avatar image link",
      saveButton: "Save",
      cancelButton: "Cancel"
    },
    detailModal: {
      title: "Game History Records",
      recordListTitle: "Match Records",
      score: "Score",
      duration: "Duration",
      playedAt: "Played At",
      close: "Close",
      noRecords: "No match records yet"
    },
    stats: {
      totalGamesPlayed: "Total Matches Played",
      totalScoreAccumulated: "Total Score Accumulated",
      totalTimeSpent: "Total Time Spent",
      favoriteGame: "Favorite Game",
      statsSummary: "Lifetime Career Statistics"
    }
  },
  projects: {
    title: "Project Management",
    newPlan: "New Plan",
    allTab: "All",
    planningTab: "Planning",
    inProgressTab: "In Progress",
    completedTab: "Completed",
    filterByTag: "Filter by tag",
    noPlansTitle: "No Plans Yet",
    noPlansDesc: "Create your first Plan to get started.",
    noDescription: "No description provided",
    viewDetails: "View Details →",
    createTitle: "Create Plan",
    nameInput: "Game / Plan Name",
    descInput: "Description",
    statusLabel: "Status",
    tagInputPlaceholder: "Type tag and press Enter",
    tagInputAdd: "Add",
    createSubmit: "Create Plan",
    detailTitle: "Plan Details",
    statusSection: "Status",
    statusHint: "Status is manually updated by the user.",
    gameEntrance: "Game Module Entrance",
    gameEntranceDesc: "Game components will be displayed here.",
    updateSuccess: "Updated successfully",
    updateFailed: "Update failed",
    projectNotFound: "Project not found."
  }
};
