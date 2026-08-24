import { TranslationDictionary } from "../types";

export const zhCN: TranslationDictionary = {
  common: {
    appName: "GameSpace",
    tagline: "开源网页游戏大厅",
    loading: "正在加载...",
    save: "保存",
    saving: "保存中...",
    saved: "已保存",
    cancel: "取消",
    confirm: "确认",
    close: "关闭",
    back: "返回",
    retry: "重试",
    delete: "删除",
    edit: "编辑",
    create: "创建",
    success: "操作成功",
    failed: "操作失败",
    noData: "暂无数据",
    comingSoon: "即将开放",
    all: "全部",
    guest: "游客",
    loginRequired: "请先登录",
    loginToContinue: "登录后才能使用完整功能与保存战绩。",
    goToLogin: "去登录",
    themeDark: "暗色模式",
    themeLight: "明色模式",
    switchLanguage: "切换语言"
  },
  nav: {
    arcade: "游戏大厅",
    projects: "项目",
    profile: "个人中心",
    login: "登录",
    register: "注册",
    logout: "退出登录"
  },
  auth: {
    loginTitle: "登录",
    loginSubtitle: "欢迎回到 GameSpace。",
    registerTitle: "注册账号",
    registerSubtitle: "开启你的 GameSpace 之旅。",
    username: "用户名",
    password: "密码",
    loginButton: "登录",
    registerButton: "注册",
    noAccount: "没有账号？",
    hasAccount: "已有账号？",
    registerNow: "立即注册",
    goToLogin: "去登录",
    loginSuccess: "登录成功！",
    registerSuccess: "注册成功！",
    loginFailed: "登录失败，请检查用户名或密码",
    registerFailed: "注册失败，请稍后重试"
  },
  gamesPage: {
    heroBadge: "Open-source web arcade",
    heroTitlePrefix: "打开浏览器，",
    heroTitleHighlight: "马上开玩。",
    heroDesc: "GameSpace 是一个可扩展的开源网页游戏大厅。游客直接试玩，登录后同步战绩与个人成就。",
    playNow: "立即试玩",
    viewSource: "查看源码 ↗",
    sectionCategory: "Choose your game",
    sectionTitle: "游戏大厅",
    availableCount: "{count} 款可玩",
    playButton: "开始游戏",
    comingSoon: "🔒 即将开放"
  },
  difficulty: {
    EASY: "简单",
    MEDIUM: "中等",
    HARD: "困难"
  },
  categories: {
    arcade: "街机",
    puzzle: "益智",
    action: "动作",
    music: "音乐"
  },
  controlsGuide: {
    "向上移动": "向上移动",
    "向下移动": "向下移动",
    "向左移动": "向左移动",
    "向右移动": "向右移动",
    "向上操作": "向上操作",
    "向下操作": "向下操作",
    "向左操作": "向左操作",
    "向右操作": "向右操作",
    "暂停 / 继续": "暂停 / 继续",
    "左右移动方块": "左右移动方块",
    "旋转方块": "旋转方块",
    "加速下落 (软降)": "加速下落 (软降)",
    "瞬间降落 (硬降)": "瞬间降落 (硬降)",
    "暂存方块 (Hold)": "暂存方块 (Hold)",
    "拍打翅膀 / 向上跳跃": "拍打翅膀 / 向上跳跃",
    "点击屏幕任意区域起飞": "点击屏幕任意区域起飞",
    "点击选中单元格": "点击选中单元格",
    "选择填入位置": "选择填入位置",
    "输入数字 1-9": "输入数字 1-9",
    "清除当前数字": "清除当前数字",
    "清除当前单元格": "清除当前单元格",
    "对应四列琴键": "对应四列琴键",
    "四轨道极速击打 (D / F / J / K)": "四轨道极速击打 (D / F / J / K)",
    "点击对应黑块": "点击对应黑块",
    "鼠标点击或触控对应琴键": "鼠标点击或触控对应琴键",
    "控制工人移动与推箱": "控制工人移动与推箱",
    "控制角色移动与推箱": "控制角色移动与推箱",
    "重新开始当前关卡": "重新开始当前关卡",
    "重置本关": "重置本关",
    "撤回上一步操作": "撤回上一步操作",
    "撤回上一步": "撤回上一步"
  },
  gameContainer: {
    duration: "时长:",
    guide: "指南",
    fullscreen: "全屏",
    windowed: "窗口",
    pause: "暂停 (P)",
    resume: "继续 (P)",
    arcade: "大厅",
    dossier: "游戏档案",
    singlePlayerMode: "模式: 标准单人",
    cloudSyncAuto: "云端同步: 自动",
    tipsTitle: "快捷贴士",
    tipsDesc: "随时按 P 键暂停；方向键与 WSAD 均可操作。",
    score: "得分:",
    currentScore: "Current Score",
    highScore: "个人最高分:",
    telemetry: "实时遥测指标",
    keyGuide: "操作按键指南",
    keyDetail: "详解",
    fullControlsGuide: "完整操作指南",
    gotItStart: "我知道了，开始游戏",
    pausedTitle: "游戏已暂停",
    pausedDesc: "按 P 键或点击下方按钮继续",
    resumeGameButton: "继续游戏 (Resume)",
    gameOverTitle: "游戏结束",
    matchSummary: "本局结算",
    finalScore: "最终得分",
    syncingScore: "正在同步战绩到云端档案...",
    syncSuccess: "战绩已成功持久化至个人云端档案！",
    guestNotice: "当前为游客试玩模式。",
    guestLoginLink: "登录",
    guestNoticeSuffix: "后可永久保存高分与个人战绩。",
    playAgain: "再来一局",
    backToHall: "返回大厅"
  },
  games: {
    snake: {
      name: "贪吃蛇",
      description: "经典贪吃蛇游戏，控制蛇吃食物，避免撞墙和咬到自己",
      category: "街机",
      controls: {
        up: "向上移动",
        down: "向下移动",
        left: "向左移动",
        right: "向右移动",
        pause: "暂停 / 继续"
      },
      stats: {
        length: "当前蛇长",
        food: "吃到食物",
        combo: "最大连击",
        speed: "移动速度"
      }
    },
    tetris: {
      name: "俄罗斯方块",
      description: "旋转、堆叠并消除方块，挑战更高等级与连击",
      category: "益智",
      controls: {
        move: "左右移动方块",
        rotate: "旋转方块",
        softDrop: "加速下落 (软降)",
        hardDrop: "瞬间降落 (硬降)",
        hold: "暂存方块 (Hold)",
        pause: "暂停 / 继续"
      }
    },
    "2048": {
      name: "2048",
      description: "滑动方块合并相同数字，冲击 2048 极限高分！",
      category: "益智",
      controls: {
        up: "向上滑动",
        down: "向下滑动",
        left: "向左滑动",
        right: "向右滑动",
        pause: "暂停 / 继续"
      }
    },
    "flappy-bird": {
      name: "Flappy Bird",
      description: "经典像素鸟冒险！控制小鸟穿梭在层层高低水管之间，挑战无尽极限高分！",
      category: "街机",
      controls: {
        jump: "拍打翅膀 / 向上跳跃",
        tap: "点击屏幕任意区域起飞",
        pause: "暂停 / 继续"
      }
    },
    sudoku: {
      name: "数独",
      description: "基于逻辑推理的经典数字填空游戏，锻炼大脑思维",
      category: "益智",
      controls: {
        select: "点击选中单元格",
        input: "输入数字 1-9",
        clear: "清除当前数字",
        pause: "暂停 / 继续"
      }
    },
    "piano-tiles": {
      name: "别踩白块儿",
      description: "极速节拍黑白块音乐挑战，跟随旋律尽情点击！",
      category: "音乐",
      controls: {
        lanes: "四轨道极速击打 (D / F / J / K)",
        tap: "鼠标点击或触控对应琴键",
        pause: "暂停 / 继续"
      }
    },
    sokoban: {
      name: "推箱子",
      description: "经典推箱子解谜游戏，将所有箱子准确推入目标位置",
      category: "益智",
      controls: {
        move: "控制角色移动与推箱",
        restart: "重置本关",
        undo: "撤回上一步",
        pause: "暂停 / 继续"
      }
    },
    pacman: {
      name: "吃豆人",
      description: "迷宫冒险吃豆人！躲避幽灵追捕，吃掉所有能量豆！",
      category: "街机",
      controls: {
        up: "向上移动",
        down: "向下移动",
        left: "向左移动",
        right: "向右移动",
        pause: "暂停 / 继续"
      }
    }
  },
  profile: {
    title: "个人中心",
    subtitle: "查看与管理你的游戏档案、生涯战绩及账户信息。",
    tabGames: "已玩游戏",
    tabStats: "数据统计",
    editProfile: "编辑资料",
    guestUser: "游客玩家",
    bioPlaceholder: "这个人很神秘，什么都没写...",
    noPlayedGames: "暂无游玩记录",
    noPlayedGamesDesc: "快去游戏大厅畅玩一局吧！",
    browseArcade: "前往游戏大厅",
    bestScoreLabel: "最高分",
    totalPlaysLabel: "游玩次数",
    totalDurationLabel: "累计时长",
    lastPlayedLabel: "最近游玩",
    viewDetail: "查看详情",
    prevPage: "上一页",
    nextPage: "下一页",
    saveSuccess: "保存成功！",
    saveFailed: "保存失败，请重试",
    editModal: {
      title: "编辑个人信息",
      nickname: "昵称",
      nicknamePlaceholder: "输入昵称",
      bio: "个人简介",
      bioPlaceholder: "介绍一下自己...",
      avatarUrl: "头像 URL",
      avatarUrlPlaceholder: "输入头像图片链接",
      saveButton: "保存",
      cancelButton: "取消"
    },
    detailModal: {
      title: "游戏详细记录",
      recordListTitle: "历史记录",
      score: "得分",
      duration: "时长",
      playedAt: "游玩时间",
      close: "关闭",
      noRecords: "暂无记录"
    },
    stats: {
      totalGamesPlayed: "累计游戏次数",
      totalScoreAccumulated: "累计总得分",
      totalTimeSpent: "累计游玩时间",
      favoriteGame: "最常玩游戏",
      statsSummary: "生涯综合统计看板"
    }
  },
  projects: {
    title: "项目管理",
    newPlan: "新建 Plan",
    allTab: "全部",
    planningTab: "规划中",
    inProgressTab: "进行中",
    completedTab: "已完成",
    filterByTag: "按标签筛选",
    noPlansTitle: "暂无 Plan",
    noPlansDesc: "创建你的第一个 Plan 开始使用。",
    noDescription: "暂无描述",
    viewDetails: "查看详情 →",
    createTitle: "新建 Plan",
    nameInput: "游戏名称",
    descInput: "游戏简介",
    statusLabel: "状态",
    tagInputPlaceholder: "输入标签按回车添加",
    tagInputAdd: "添加",
    createSubmit: "创建 Plan",
    detailTitle: "Plan 详情",
    statusSection: "状态",
    statusHint: "状态由用户手动调整。",
    gameEntrance: "游戏入口",
    gameEntranceDesc: "游戏模块将在这里展示。",
    updateSuccess: "修改成功",
    updateFailed: "修改失败",
    projectNotFound: "项目不存在。"
  }
};
