/* =========================================================================
   showToast 提示訊息功能
   ========================================================================= */
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) {
    console.log("Toast: " + message);
    return;
  }
  toast.innerText = message;
  toast.classList.add("show");

  if (window.toastTimeout) {
    clearTimeout(window.toastTimeout);
  }

  window.toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* =========================================================================
   1. 遊戲資料庫與全域狀態 (Game State)
   ========================================================================= */

const CHINESE_FIRST_NAMES = ["陳", "李", "張", "黃", "林", "何", "周", "吳", "梁", "鄭", "孫", "馮", "沈", "韓", "楊", "朱", "秦", "許", "何", "呂", "張", "孔", "曹", "嚴", "華", "金", "魏", "陶", "姜", "謝", "鄒"];
const CHINESE_LAST_NAMES = ["文豪", "俊傑", "浩然", "梓軒", "家豪", "子朗", "逸天", "冠廷", "柏豪", "卓嵐", "智軒", "健吾", "嘉熙", "天宇", "啟泰", "思聰", "耀庭", "振宇", "國威", "浩宇", "澤林", "耀邦", "建安", "家謙", "正德", "學謙", "浩天", "承德"];

const WESTERN_FIRST_NAMES = ["Lucas", "Mateo", "Alex", "Marcus", "David", "Sandro", "Kylian", "Kai", "Leo", "Mateus", "Erling", "Jude", "Bruno", "Kevin", "Cole", "Declan", "Bukayo", "Harry", "Jack", "Mason", "Raheem", "Reece", "Trent", "Jadon", "Phil", "Jordan", "Conor", "Ollie", "Harvey", "Curtis", "James"];
const WESTERN_LAST_NAMES = ["Silva", "Santos", "Kane", "Mount", "Davies", "Modric", "Diaz", "Haaland", "Gavi", "Bellingham", "Mané", "Fernandes", "De Bruyne", "Rodri", "Palmer", "Rice", "Saka", "Shaw", "Stones", "Walker", "Pickford", "Pope", "Trippier", "Maguire", "Maddison", "Bowen", "Watkins", "Grealish", "Rashford", "Sterling", "Henderson"];

const TRAITS = [
  "⚡ 邊路快馬 (突破速度加成)",
  "🎯 致命終結 (射門轉化率極高)",
  "🛡️ 禁區鐵閘 (攔截解圍成功率高)",
  "🫀 跑不死 (體能消耗減少 30%)",
  "🪄 組織大腦 (傳球視野加成)",
  "🧤 神級撲救 (撲救救險幾率加倍)",
  "🥊 精神領袖 (落後時全隊戰力提升)"
];

const DETAILED_POSITIONS = {
  GK: ["GK"],
  DF: ["CB", "LB", "RB", "CB/LB", "CB/RB"],
  MF: ["CM", "CDM", "CAM", "LM", "RM"],
  FW: ["ST", "LW", "RW", "ST/LW", "ST/RW"]
};

const OPPONENTS_DATA = [
  { id: 1, name: "曼市天藍", badge: "💎", color: "#38bdf8", style: "極致傳控", stadium: "阿提哈德之光", desc: "以短傳滲透與全場控球著稱的高技術球會。", squad: [] },
  { id: 2, name: "利物紅軍", badge: "🔴", color: "#f43f5e", style: "搖滾重金屬反擊", stadium: "安菲爾德高地", desc: "擁有恐怖的高位壓迫節奏與閃電快攻反擊。", squad: [] },
  { id: 3, name: "倫敦兵工廠", badge: "🔴⚪", color: "#ef4444", style: "流暢團隊推進", stadium: "酋長榮耀球場", desc: "陣容年輕、行雲流水的傳遞風格令人生畏。", squad: [] },
  { id: 4, name: "車路士藍獅", badge: "🦁", color: "#2563eb", style: "高位身體對抗", stadium: "史丹福橋堡壘", desc: "防守體系極其硬朗，擅長角球與高空轟炸。", squad: [] },
  { id: 5, name: "紐卡素喜鵲", badge: "⚫⚪", color: "#94a3b8", style: "強硬邊路突破", stadium: "聖占士公園", desc: "陣容體能充沛，中後場攔截凶狠快捷。", squad: [] },
  { id: 6, name: "熱刺白百合", badge: "⚪", color: "#e2e8f0", style: "高位快速轉換", stadium: "托定咸巨蛋", desc: "擅長在攻防轉移瞬間製造致命單刀。", squad: [] },
  { id: 7, name: "阿士東維拉", badge: "🟣", color: "#c084fc", style: "嚴密越位陷阱", stadium: "維拉公園球場", desc: "整體防線高度緊湊，極難被直接撕破。", squad: [] },
  { id: 8, name: "曼聯紅魔", badge: "👹", color: "#ef4444", style: "快速防守反擊", stadium: "夢劇院球場", desc: "具有深厚的紅魔傳統，以永不言敗與快攻突襲聞名。", squad: [] },
  { id: 9, name: "韋斯咸鐵鎚", badge: "⚒️", color: "#800020", style: "鐵血重裝大巴", stadium: "倫敦碗大球場", desc: "身體對抗能力極強，擅長高空轟炸與定位球防守。", squad: [] },
  { id: 10, name: "白禮頓海鷗", badge: "🐦", color: "#0057b8", style: "精緻後場推進", stadium: "運通社區球場", desc: "善於利用小範圍傳切擺脫壓迫，培養出許多新星。", squad: [] },
  { id: 11, name: "狼隊黑狼", badge: "🐺", color: "#fdb913", style: "防守反擊邊路", stadium: "莫利紐克斯", desc: "打法極其強悍，擅長邊路反擊與強硬的中場搶斷。", squad: [] },
  { id: 12, name: "水晶宮老鷹", badge: "🦅", color: "#1b458f", style: "個人天賦反擊", stadium: "塞爾赫斯特公園", desc: "陣中擁有多位邊路突破好手，反擊速度極快。", squad: [] },
  { id: 13, name: "愛華頓太妃", badge: "🍬", color: "#00008b", style: "高位身體壓迫", stadium: "古迪遜公園", desc: "歷史悠久的球隊，以永不言退的拼勁和強硬防守著稱。", squad: [] },
  { id: 14, name: "富咸農莊", badge: "🏡", color: "#ffffff", style: "邊路傳中搶點", stadium: "克拉文農場", desc: "擅長在邊路製造人數優勢，通過精準傳中尋求機會。", squad: [] },
  { id: 15, name: "般尼茅夫櫻桃", badge: "🍒", color: "#b50e12", style: "高位快節奏壓迫", stadium: "活力球場", desc: "陣容拼搏精神十足，主場擅長打出瘋狂對攻戰。", squad: [] },
  { id: 16, name: "賓福特蜜蜂", badge: "🐝", color: "#e30613", style: "手球流定位球", stadium: "格里芬社區球場", desc: "定位球配合極具創意，戰術靈活且侵略性高。", squad: [] },
  { id: 17, name: "森林綠樹", badge: "🌲", color: "#dd0000", style: "快速低平反擊", stadium: "城市球場", desc: "善於深蹲防守，在對手立造防守體系。", squad: [] },
  { id: 18, name: "李斯特狐狸", badge: "🦊", color: "#003090", style: "中場硬實力滲透", stadium: "皇權球場", desc: "曾在英超締造藍狐奇蹟，擅長高效率 of 攻防轉換。", squad: [] },
  { id: 19, name: "葉士域治拖拉機", badge: "🚜", color: "#0000ff", style: "全員跑動高壓", stadium: "波特曼路球場", desc: "新晉升的升班馬，體能充沛且踢法極具侵略性。", squad: [] }
];

let gameState = {
  custom: { country: "英格蘭", league: "超級冠軍聯賽", club: "維多利亞皇家 FC", badge: "🦁" },
  cash: 300000,
  reputation: 1200,
  scoutTokens: 3, // 開局贈送 3 枚球探勳章體驗！
  currentRound: 1,
  totalRounds: 19,
  currentYear: 2026,
  squad: [],
  reserves: [],
  youthAcademy: [],
  freeAgents: [],
  schedule: [],
  leagueTable: [],
  pricingMode: "normal", // normal vs high (建議 1)
  leakageWeeks: 0,       // 漏水突發事件倒數週數
  boardRetentionRate: 0.75, // ✅ 新增：董事會轉會分成比例 (75% 撥入球會可用資金，25% 留作球會發展儲備)
  commercial: [ // 建議 4: 商業版圖
    { id: "megastore", name: "官方旗艦店 (Club Megastore)", level: 0, cost: 20000, desc: "建造並升級旗艦官方商店。每週收入與「球迷聲望」直接掛鈎（聲望x4x等級，最高$50,000）。" },
    { id: "foodcourt", name: "餐飲美食廣場 (Food Court)", level: 0, cost: 15000, desc: "在球場旁投資餐飲、熱狗攤。每週被動收入與「球場容量等級（主場設施等級）」掛鈎（主場等級x$4,000x等級）。" },
    { id: "museum", name: "俱樂部歷史博物館 (Club Museum)", level: 0, cost: 25000, desc: "投資球會博物館。不直接增加資金，但會將長期榮譽轉化為每週球迷聲望穩定增長（每週聲望 +100x等級）。" }
  ],
  staff: [], // 目前已僱用教練
  staffMarket: [ // 建議 3: 招聘市場
    { id: "staff_def", name: "防守教頭 (Defender Coach)", role: "coach", star: 3, wage: 3000, desc: "專注後防線打磨。每週所有後衛防守屬性成長額外 +15%。" },
    { id: "staff_youth", name: "青訓總監 (Youth Scout Director)", role: "youth", star: 4, wage: 4000, desc: "提升青訓初始天賦。每年 10 月新產出青訓生 OVR 初始值額外 +4。" },
    { id: "staff_pr", name: "公關經理 (PR Manager)", role: "pr", star: 3, wage: 3500, desc: "優化球會與贊助商關係。每週門票與合約贊助收入額外 +15%。" }
  ],
  facilities: [
    { id: "stadium", name: "球隊主場擴建", level: 1, maxLevel: 5, cost: 25000, desc: "擴大球場容量，每場主場聯賽可額外賺取門票收入 +$6,000。Lv.3 解鎖「票價定價權」" },
    { id: "training", name: "頂級訓練中心", level: 1, maxLevel: 5, cost: 20000, desc: "現代化器械，所有球員訓練與比賽成長 +20%。Lv.3 解鎖「位置專項加練」，Lv.5 解鎖「特技覺醒」機率+5%" },
    { id: "medical", name: "水療醫療中心", level: 1, maxLevel: 5, cost: 18000, desc: "降低全隊水療費用，並減少比賽體能消耗。Lv.3 解鎖「傷病康復診所」可花錢瞬間恢復球員體力" },
    { id: "sponsor", name: "商業合約夥伴", level: 1, maxLevel: 5, cost: 15000, desc: "簽署每週被動贊助，每週額外發放 +$4,000 球會資金。" }
  ],
  youthFacilities: [
    { id: "youth_scout", name: "青訓球探網絡 (Scout Network)", level: 1, maxLevel: 5, cost: 12000, weeklyExpense: 1500, desc: "擴大青少年人才網絡，招募時獲得高潛力 (POT 85+) 妖星的機率大幅增加。" },
    { id: "youth_coaching", name: "梯隊教練組 (Youth Coaching)", level: 1, maxLevel: 5, cost: 10000, weeklyExpense: 1200, desc: "頂級青訓教頭駐場，提高新入學小將的初始即戰力屬性 (OVR +3~+5)。" },
    { id: "youth_medical", name: "青年發育醫療 (Development Center)", level: 1, maxLevel: 5, cost: 8000, weeklyExpense: 800, desc: "保障小將骨骼肌肉科學發育，顯著降低青年時期傷病並加速心智成熟。" }
  ],
  transferMarket: [],
  transferHistory: [],
  // 任務中心系統數據庫
  tasks: [
    { id: "first_win", type: "weekly", title: "旗開得勝", desc: "在聯賽正式比賽中取得勝仗", progress: 0, target: 1, rewardTokens: 1, rewardCash: 8000, claimed: false },
    { id: "clean_sheet", type: "weekly", title: "鋼鐵防線", desc: "在聯賽中完成零封（失球為 0）", progress: 0, target: 1, rewardTokens: 1, rewardCash: 5000, claimed: false },
    { id: "field_youth", type: "weekly", title: "提拔青年軍", desc: "派出至少 1 名青訓學徒或預備隊小將正選出賽", progress: 0, target: 1, rewardTokens: 1, rewardCash: 6000, claimed: false },
    { id: "win_streak", type: "milestone", title: "連戰連勝", desc: "累計贏得 3 場聯賽勝仗", progress: 0, target: 3, rewardTokens: 2, rewardCash: 15000, claimed: false },
    { id: "scout_sign", type: "milestone", title: "伯樂識千里馬", desc: "透過球探網絡成功簽約加盟 1 名潛力新星", progress: 0, target: 1, rewardTokens: 2, rewardCash: 10000, claimed: false },
    { id: "top_four", type: "milestone", title: "洲際盃席位", desc: "在聯賽積分榜挺進前四名", progress: 0, target: 1, rewardTokens: 5, rewardCash: 50000, claimed: false }
  ]
};


/* =========================================================================
   2. 戰術陣型佈局與 2D 卡通風格頭像生成 (依國籍與年齡調配)
   ========================================================================= */

const FORMATIONS = {
  "4-3-3": [
    { role: "GK", top: 82, left: 50 },
    { role: "LB", top: 62, left: 16 },
    { role: "CB", top: 65, left: 38 },
    { role: "CB", top: 65, left: 62 },
    { role: "RB", top: 62, left: 84 },
    { role: "CM", top: 44, left: 28 },
    { role: "CDM", top: 48, left: 50 },
    { role: "CM", top: 44, left: 72 },
    { role: "LW", top: 20, left: 20 },
    { role: "ST", top: 16, left: 50 },
    { role: "RW", top: 20, left: 80 }
  ],
  "4-4-2": [
    { role: "GK", top: 82, left: 50 },
    { role: "LB", top: 62, left: 16 },
    { role: "CB", top: 65, left: 38 },
    { role: "CB", top: 65, left: 62 },
    { role: "RB", top: 62, left: 84 },
    { role: "LM", top: 42, left: 16 },
    { role: "CM", top: 45, left: 38 },
    { role: "CM", top: 45, left: 62 },
    { role: "RM", top: 42, left: 84 },
    { role: "ST", top: 18, left: 38 },
    { role: "ST", top: 18, left: 62 }
  ],
  "3-5-2": [
    { role: "GK", top: 82, left: 50 },
    { role: "CB", top: 66, left: 26 },
    { role: "CB", top: 68, left: 50 },
    { role: "CB", top: 66, left: 74 },
    { role: "LWB", top: 44, left: 12 },
    { role: "CM", top: 46, left: 34 },
    { role: "CAM", top: 38, left: 50 },
    { role: "CM", top: 46, left: 66 },
    { role: "RWB", top: 44, left: 88 },
    { role: "ST", top: 18, left: 38 },
    { role: "ST", top: 18, left: 62 }
  ]
};

let currentFormationKey = "4-3-3";
let draggedPlayerId = null;

function getRoleColor(role) {
  if (role === "GK") return { bg: "#eab308", text: "#000", border: "#eab308" };
  if (role.includes("B")) return { bg: "#3b82f6", text: "#fff", border: "#3b82f6" };
  if (role.includes("M") || role.includes("DM") || role.includes("AM")) return { bg: "#10b981", text: "#000", border: "#10b981" };
  return { bg: "#ef4444", text: "#fff", border: "#ef4444" };
}

function getPlayerAvatarSrc(p) {
  const seed = encodeURIComponent(p.id || p.name || "player");
  const isAsian = p.nationality === "亞洲/華人" || /[\u4e00-\u9fa5]/.test(p.name);
  let skinColor = isAsian ? "f8d25c" : (p.skinTone || "ecad80");
  let hairColor = isAsian ? "0e0e10" : "4a312c";
  const isVeteran = (p.age || 24) >= 28;
  const beardProb = isVeteran ? "60" : "10";
  return `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&skinColor=${skinColor}&hairColor=${hairColor}&featuresProbability=${beardProb}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}

function getPlayerStamina(p) {
  if (p.energy !== undefined) return p.energy;
  if (p.stamina !== undefined) return p.stamina;
  if (p.fit !== undefined) return p.fit;
  return 100;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* =========================================================================
   3. FM 20 點多維屬性與球員實體生成器
   ========================================================================= */

function generateFMAttributes(ovr, broadPos) {
  const base = Math.max(5, Math.min(18, Math.round((ovr / 100) * 18)));
  const jitter = (bias = 0) => Math.min(20, Math.max(1, base + randomInt(-3, 3) + bias));

  let isFW = broadPos === "FW";
  let isDF = broadPos === "DF" || broadPos === "GK";
  let isMF = broadPos === "MF";

  return {
    aerial: jitter(isDF ? 2 : -1),
    crossing: jitter(isMF || isFW ? 2 : -1),
    dribbling: jitter(isFW || isMF ? 3 : -2),
    passing: jitter(isMF ? 3 : 0),
    shooting: jitter(isFW ? 4 : -3),
    tackling: jitter(isDF ? 4 : -3),
    technique: jitter(isMF || isFW ? 2 : 0),
    aggression: jitter(0),
    vision: jitter(isMF ? 3 : -1),
    decisions: jitter(1),
    leadership: jitter(randomInt(-2, 2)),
    offTheBall: jitter(isFW ? 3 : 0),
    positioning: jitter(isDF ? 3 : -1),
    teamwork: jitter(1),
    pace: jitter(isFW ? 2 : 0),
    stamina: jitter(1),
    strength: jitter(isDF ? 2 : 0)
  };
}

function createSinglePlayer(broadPos, minOvr, maxOvr, minPot, customNumber = null, clubOwner = null, customAge = null) {
  const isChinese = Math.random() < 0.45;
  let name = "";
  let nationality = "";
  let skinTone = "ecad80";

  if (isChinese) {
    const fn = CHINESE_FIRST_NAMES[randomInt(0, CHINESE_FIRST_NAMES.length - 1)];
    const ln = CHINESE_LAST_NAMES[randomInt(0, CHINESE_LAST_NAMES.length - 1)];
    name = `${fn} ${ln}`;
    nationality = "亞洲/華人";
    skinTone = "f8d25c";
  } else {
    const fn = WESTERN_FIRST_NAMES[randomInt(0, WESTERN_FIRST_NAMES.length - 1)];
    const ln = WESTERN_LAST_NAMES[randomInt(0, WESTERN_LAST_NAMES.length - 1)];
    name = `${fn} ${ln}`;
    nationality = "葡萄牙 / 歐美";
    const tones = ["ecad80", "f2d3b1", "a47551", "71472f"];
    skinTone = tones[randomInt(0, tones.length - 1)];
  }

  const ovr = randomInt(minOvr, maxOvr);
  const pot = Math.max(ovr, randomInt(minPot, 96));
  const trait = TRAITS[randomInt(0, TRAITS.length - 1)];

  const posChoices = DETAILED_POSITIONS[broadPos] || [broadPos];
  const detailedPos = posChoices[randomInt(0, posChoices.length - 1)];

  let att = randomInt(ovr - 5, ovr + 5);
  let def = randomInt(ovr - 5, ovr + 5);
  if (broadPos === "FW") att = Math.min(99, att + 6);
  if (broadPos === "DF" || broadPos === "GK") def = Math.min(99, def + 6);

  const age = customAge || randomInt(18, 32);
  const isFreeAgent = clubOwner === "FREE_AGENT";
  const marketVal = isFreeAgent ? Math.round((ovr * ovr * 200) / 10000) * 10000 : Math.round((ovr * ovr * (pot / 80) * 450) / 10000) * 10000;
  const wage = Math.round((ovr * 85 + (pot - ovr) * 35) / 100) * 100;
  const contractExpiryYear = isFreeAgent ? "自由身 (無約)" : `${gameState.currentYear + randomInt(2, 5)}.06.30`;

  let squadRole = "輪換球員";
  if (ovr >= 78) squadRole = "關鍵主力";
  else if (ovr >= 73) squadRole = "正選主力";
  else if (ovr <= 66) squadRole = "邊緣後備";
  if (age <= 17) squadRole = "青訓學徒";

  const num = customNumber || randomInt(1, 99);

  return {
    id: "p_" + Math.random().toString(36).substr(2, 9),
    number: num,
    name: name,
    pos: broadPos,
    detailPos: detailedPos,
    age: age,
    birthDate: `2007.${randomInt(1, 12)}.${randomInt(1, 28)}`,
    nationality: nationality,
    skinTone: skinTone,
    ovr: ovr,
    pot: pot,
    att: Math.max(40, att),
    def: Math.max(40, def),
    energy: 100,
    isStarter: false,
    starter: false,
    trait: trait,
    focus: "balanced",
    marketValue: marketVal,
    wage: wage,
    contractExpiry: contractExpiryYear,
    squadRole: squadRole,
    morale: "高昂",
    recentForm: "7.25",
    caps: `${randomInt(0, 12)}次入選青年國家隊 / ${randomInt(0, 5)}球`,
    attributes: generateFMAttributes(ovr, broadPos),
    contractPatience: randomInt(2, 4),
    contractLocked: false,
    ownerClub: isFreeAgent ? "自由身" : (clubOwner || gameState.custom.club),
    isFreeAgent: isFreeAgent,
    isYouth: age <= 17,
    scouted: clubOwner === null || clubOwner === gameState.custom.club || isFreeAgent
  };
}

/* =========================================================================
   4. 開局與資料庫初始化
   ========================================================================= */

function confirmSetup() {
  const country = document.getElementById("setup-country").value.trim() || "英格蘭";
  const league = document.getElementById("setup-league").value.trim() || "超級冠軍聯賽";
  const club = document.getElementById("setup-club").value.trim() || "維多利亞皇家 FC";
  const badge = document.getElementById("setup-badge").value.trim() || "🦁";

  gameState.custom = { country, league, club, badge };

  document.getElementById("custom-modal").style.display = "none";
  document.getElementById("main-ui").style.display = "flex";

  initGameData();
}

function initGameData() {
  document.getElementById("display-club").innerText = gameState.custom.club;
  document.getElementById("display-badge").innerText = gameState.custom.badge;
  document.getElementById("display-league-tag").innerText = `${gameState.custom.country} · ${gameState.custom.league}`;
  document.getElementById("league-table-title").innerText = `${gameState.custom.league} 即時積分榜`;

  initMilestoneAndDailyTasks(); // <--- Initialize 100 Milestones and Daily Tasks dynamically!

  generateStandardSquad();
  generateOpponentsSquads();
  generateInitialFreeAgents();
  generateYouthIntake(false);
  generateSeasonSchedule();
  initLeagueTable();
  renderOpponentsTab();
  renderGlobalMarket();
  renderFacilities();
  renderYouthTab();
  updateHeaderUI();

  renderSquad();
  setupCurrentMatchUI();
}

function generateStandardSquad() {
  gameState.squad = [];
  gameState.squad.push(createSinglePlayer("GK", 68, 76, 78, 1));
  gameState.squad.push(createSinglePlayer("GK", 62, 70, 74, 13));
  for (let i = 0; i < 6; i++) gameState.squad.push(createSinglePlayer("DF", 65, 78, 80, i + 2));
  for (let i = 0; i < 6; i++) gameState.squad.push(createSinglePlayer("MF", 66, 79, 82, i + 8));
  for (let i = 0; i < 4; i++) gameState.squad.push(createSinglePlayer("FW", 68, 80, 84, i + 14));

  for (let i = 0; i < 11; i++) {
    gameState.squad[i].isStarter = true;
    gameState.squad[i].starter = true;
  }
}

function generateOpponentsSquads() {
  OPPONENTS_DATA.forEach(opp => {
    opp.squad = [];

    // GK (2 total: 1 starter, 1 sub)
    const gk1 = createSinglePlayer("GK", 72, 84, 82, 1, opp.name);
    gk1.isStarter = true; gk1.starter = true;
    opp.squad.push(gk1);
    opp.squad.push(createSinglePlayer("GK", 62, 72, 74, 12, opp.name));

    // DF (7 total: 4 starters, 3 subs)
    for (let i = 0; i < 4; i++) {
      const p = createSinglePlayer("DF", 70, 83, 85, i + 2, opp.name);
      p.isStarter = true; p.starter = true;
      opp.squad.push(p);
    }
    for (let i = 0; i < 3; i++) {
      opp.squad.push(createSinglePlayer("DF", 60, 72, 75, i + 13, opp.name));
    }

    // MF (7 total: 4 starters, 3 subs)
    for (let i = 0; i < 4; i++) {
      const p = createSinglePlayer("MF", 72, 85, 88, i + 6, opp.name);
      p.isStarter = true; p.starter = true;
      opp.squad.push(p);
    }
    for (let i = 0; i < 3; i++) {
      opp.squad.push(createSinglePlayer("MF", 62, 74, 78, i + 16, opp.name));
    }

    // FW (4 total: 2 starters, 2 subs)
    for (let i = 0; i < 2; i++) {
      const p = createSinglePlayer("FW", 73, 86, 89, i + 10, opp.name);
      p.isStarter = true; p.starter = true;
      opp.squad.push(p);
    }
    for (let i = 0; i < 2; i++) {
      opp.squad.push(createSinglePlayer("FW", 63, 75, 80, i + 18, opp.name));
    }
  });
}

function generateInitialFreeAgents() {
  gameState.freeAgents = [];
  const positions = ["GK", "DF", "DF", "MF", "MF", "FW", "FW"];
  positions.forEach(pos => {
    const fa = createSinglePlayer(pos, 65, 76, 78, null, "FREE_AGENT", randomInt(19, 33));
    gameState.freeAgents.push(fa);
  });
}

/* =========================================================================
   5. 獨立青訓系統、設施升級與預備隊機制 (Youth Academy & Reserves)
   ========================================================================= */

function renderYouthTab() {
  renderYouthFacilities();
  renderYouthAndReservesLists();
}

function renderYouthFacilities() {
  const container = document.getElementById("youth-facilities-container");
  if (!container || !gameState.youthFacilities) return;

  container.innerHTML = gameState.youthFacilities.map(f => `
    <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: 10px; padding: 12px; display: flex; flex-direction: column; justify-content: space-between;">
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <b style="color: #fff; font-size: 13px;">${f.name}</b>
          <span class="badge-pos" style="background: rgba(0,230,118,0.15); color: var(--accent-green);">Lv.${f.level} / ${f.maxLevel}</span>
        </div>
        <p style="font-size: 11px; color: var(--text-muted); line-height: 1.4; margin-bottom: 8px;">${f.desc}</p>
        <div style="font-size: 11px; color: var(--accent-gold); margin-bottom: 8px;">
          每週維護支出: <b>$${f.weeklyExpense.toLocaleString()}</b>
        </div>
      </div>
      <button class="btn btn-secondary" style="width: 100%; font-size: 11px; padding: 6px;"
              onclick="upgradeYouthFacility('${f.id}')" ${f.level >= f.maxLevel ? 'disabled' : ''}>
        ${f.level >= f.maxLevel ? '已升至最高規格' : `升級設施 ($${f.cost.toLocaleString()})`}
      </button>
    </div>
  `).join("");
}

function upgradeYouthFacility(id) {
  const f = gameState.youthFacilities.find(x => x.id === id);
  if (!f || f.level >= f.maxLevel) return;

  if (gameState.cash < f.cost) {
    showToast("⚠️ 球會資金不足以支付青訓工程費用！");
    return;
  }

  gameState.cash -= f.cost;
  f.level++;
  f.cost = Math.round(f.cost * 1.45);
  f.weeklyExpense = Math.round(f.weeklyExpense * 1.25);

  // ✅ 【新增】貼在 upgradeYouthFacility (第469行)、upgradeFacility (第2896行)、upgradeCommercial (第4291行) 的 updateHeaderUI() 上方
  ensureCareerStats().facilityUpgrades++;
  updateTaskProgress();

  updateHeaderUI();
  renderYouthFacilities();
  showToast(`🏗️ ${f.name} 順利升級至 Lv.${f.level}！青訓招募質量顯著提升！`);
}

function renderYouthAndReservesLists() {
  const intakeList = document.getElementById("youth-intake-list");
  const reservesList = document.getElementById("reserves-squad-list");
  const youthBadge = document.getElementById("youth-count-badge");
  const reservesBadge = document.getElementById("reserves-count-badge");

  if (youthBadge) youthBadge.innerText = `${gameState.youthAcademy.length} 名在校學徒`;
  if (reservesBadge) reservesBadge.innerText = `${gameState.reserves.length} 名預備隊球員`;

  if (intakeList) {
    if (gameState.youthAcademy.length === 0) {
      intakeList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px 10px; font-size: 12px;">目前學院沒有在讀學徒。可點擊右上角「專項特招」或靜候每年 10 月新一批苗子！</div>`;
    } else {
      intakeList.innerHTML = gameState.youthAcademy.map(y => {
        const photo = getPlayerAvatarSrc(y);
        return `
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-glass); border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick="openPlayerModal('${y.id}')">
              <div style="width: 40px; height: 40px; border-radius: 50%; overflow: hidden; border: 1px solid var(--accent-gold); flex-shrink: 0;">
                <img src="${photo}" style="width: 100%; height: 100%; object-fit: cover;" />
              </div>
              <div>
                <div style="font-weight: bold; color: #fff; font-size: 12px;">${y.name} (${y.age}歲)</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 1px;">
                  位置: <b style="color: #38bdf8;">${y.detailPos}</b> · 評分: <b style="color: var(--accent-gold); font-size: 12px;">${y.ovr}</b> / 潛力天賦: <b style="color: var(--accent-green); font-size: 12px;">${y.pot}</b>
                </div>
              </div>
            </div>
            <button class="btn btn-primary" style="font-size: 10px; padding: 6px 10px; white-space: nowrap;" onclick="signYouthToProfessional('${y.id}')">
              ✍️ 簽職業約 (升至預備隊)
            </button>
          </div>
        `;
      }).join("");
    }
  }

  if (reservesList) {
    if (gameState.reserves.length === 0) {
      reservesList.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 40px 10px; font-size: 12px;">預備隊目前無球員。將簽署職業合約的青年球員提拔至此，可鍛鍊後晉升一隊！</div>`;
    } else {
      reservesList.innerHTML = gameState.reserves.map(p => {
        const photo = getPlayerAvatarSrc(p);
        return `
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-glass); border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; cursor: pointer;" onclick="openPlayerModal('${p.id}')">
              <div style="width: 40px; height: 40px; border-radius: 50%; overflow: hidden; border: 1px solid var(--accent-blue); flex-shrink: 0;">
                <img src="${photo}" style="width: 100%; height: 100%; object-fit: cover;" />
              </div>
              <div>
                <div style="font-weight: bold; color: #fff; font-size: 12px;">${p.name} (${p.age}歲)</div>
                <div style="font-size: 11px; color: var(--text-muted); margin-top: 1px;">
                  位置: <b style="color: #38bdf8;">${p.detailPos}</b> · 評分: <b style="color: var(--accent-gold); font-size: 12px;">${p.ovr}</b> / POT: <b style="color: var(--accent-green);">${p.pot}</b>
                </div>
              </div>
            </div>
            <div style="display: flex; gap: 6px;">
              <button class="btn btn-primary" style="font-size: 10px; padding: 5px 8px; white-space: nowrap;" onclick="promoteReserveToFirstTeam('${p.id}')">
                🚀 升上一隊
              </button>
            </div>
          </div>
        `;
      }).join("");
    }
  }
}


function generateYouthIntake(showModal = true) {
  const scoutLvl = (gameState.youthFacilities.find(f => f.id === "youth_scout") || { level: 1 }).level;
  const coachLvl = (gameState.youthFacilities.find(f => f.id === "youth_coaching") || { level: 1 }).level;

  const newIntake = [];
  const positions = ["GK", "DF", "MF", "FW"];

  // 建議 3: 青訓總監 (Youth Scout Director)
  const scoutDirector = gameState.staff.find(s => s.id === "staff_youth");
  let directorBonus = 0;
  if (scoutDirector) {
    directorBonus = 4; // 青訓總監星級加成
  }

  for (let i = 0; i < 3; i++) {
    const pos = positions[randomInt(0, positions.length - 1)];
    const minOvr = 58 + (coachLvl - 1) * 3 + directorBonus;
    const maxOvr = 67 + (coachLvl - 1) * 3 + directorBonus;
    const minPot = 80 + (scoutLvl - 1) * 3;

    const youth = createSinglePlayer(pos, minOvr, maxOvr, minPot, randomInt(35, 60), gameState.custom.club, randomInt(15, 17));
    youth.isYouth = true;
    youth.squadRole = "青訓學徒";
    youth.scouted = true;
    newIntake.push(youth);
  }

  gameState.youthAcademy = newIntake;
  renderYouthTab();

  if (showModal) {
    let listHtml = newIntake.map(y => `
      <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-glass); border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span class="pitch-role-badge" style="position: static; font-size: 10px;">${y.detailPos}</span>
          <div>
            <div style="font-weight: bold; color: #fff;">\${y.name} (\${y.age}歲)</div>
            <div style="font-size: 11px; color: var(--text-muted);">評分: <b style="color: var(--accent-gold);">\${y.ovr}</b> / 潛力天賦: <b style="color: var(--accent-green);">\${y.pot}</b></div>
          </div>
        </div>
        <button class="btn btn-primary" style="font-size: 11px; padding: 6px 10px;" onclick="signYouthToProfessional('${y.id}')">
          ✍️ 簽職業約升至預備隊
        </button>
      </div>
    `).join("");

    const modal = document.getElementById("player-modal");
    const body = document.getElementById("modal-player-body");
    const title = document.getElementById("modal-player-title");
    if (modal && body) {
      if (title) title.innerText = "🌱 10月份青訓學院年度新星報告";
      body.innerHTML = `
        <div style="padding: 16px;">
          <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 12px;">
            青訓學院已完成本年度學徒考核！受設施等級影響，今年產出的學徒素質極為優異，可直接簽約晉升至預備隊：
          </p>
          ${listHtml}
          <button class="btn btn-secondary" style="width: 100%; margin-top: 10px;" onclick="closePlayerModal()">
            前往青訓學院檢視
          </button>
        </div>
      `;
      modal.style.display = "flex";
    }
  }
}

// ✅ 全新平衡：專項特招天才學徒（對齊你原本嘅生成邏輯，並加入先看面板、後決策機制）
function scoutSpecialYouthTalent() {
  const RECRUIT_COST = 120000; // 費用平衡提高至 $120,000，符合高潛力球員身價

  // 1. 檢查可用資金 (你原本使用的是 gameState.cash)
  if (gameState.cash < RECRUIT_COST) {
    showToast(`❌ 資金不足！專項特招天才需要 $${RECRUIT_COST.toLocaleString()}，你目前只有 $${gameState.cash.toLocaleString()}`, "error");
    return;
  }

  // 2. 獲取你原本的青訓設施等級，並生成球員 (保留你原本第 619-628 行的所有核心邏輯)
  const scoutLvl = (gameState.youthFacilities?.find(f => f.id === "youth_scout") || { level: 1 }).level;
  const coachLvl = (gameState.youthFacilities?.find(f => f.id === "youth_coaching") || { level: 1 }).level;

  const positions = ["GK", "DF", "MF", "FW"];
  const pos = positions[randomInt(0, positions.length - 1)];

  // 生成一個高潛力球員對象 (先不直接推進 U17 名單，存為臨時變數)
  const youth = createSinglePlayer(pos, 62 + coachLvl * 2, 72 + coachLvl * 2, 85 + scoutLvl * 2, randomInt(35, 60), gameState.custom);
  youth.isYouth = true;
  youth.squadRole = "青訓學徒";
  youth.scouted = true;

  // 3. 彈出精緻的「招募決策」彈窗，讓玩家看清面板再決定
  const modalHtml = `
        <div class="modal-overlay" id="recruit-decision-modal">
            <div class="modal-card" style="border: 2px solid #eab308; max-width: 480px; background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(10px); box-shadow: 0 0 20px rgba(0,0,0,0.8); border-radius: 12px; padding: 20px; color: #fff;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <span style="font-size: 40px;">🌟</span>
                    <h3 style="margin: 10px 0 5px 0; color: #eab308; font-size: 20px;">發現天才球員！</h3>
                    <p style="font-size: 13px; color: #94a3b8;">球探已為你鎖定一名極具天賦的青訓小將：</p>
                </div>

                <div style="background: rgba(255,255,255,0.05); padding: 15px; border-radius: 8px; margin-bottom: 20px; border: 1px solid rgba(255,255,255,0.1);">
                    <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 12px;">
                        <span style="font-size: 32px;">👦</span>
                        <div>
                            <strong style="font-size: 18px; color: #f8fafc;">${youth.name} (${youth.age}歲)</strong>
                            <span class="badge" style="background: #10b981; color:#fff; padding: 2px 8px; border-radius: 4px; font-size: 12px; margin-left: 8px; font-weight: bold;">${youth.pos}</span>
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px; color: #cbd5e1;">
                        <div>⚡ 初始評分 (OVR)：<strong style="color: #38bdf8; font-size: 16px;">${youth.ovr}</strong></div>
                        <div>🔥 潛力天賦 (POT)：<strong style="color: #34d399; font-size: 16px;">${youth.pot}</strong></div>
                    </div>
                </div>

                <div style="font-size: 13px; text-align: center; margin-bottom: 20px; color: #94a3b8;">
                    招募此球員需支付培訓補貼：<strong style="color: #f59e0b; font-size: 15px;">$${RECRUIT_COST.toLocaleString()}</strong>
                </div>

                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-secondary" style="flex: 1; padding: 10px; border-radius: 6px; cursor: pointer;" onclick="rejectRecruit()">❌ 放棄 (Skip)</button>
                    <button class="btn btn-primary" style="flex: 1; padding: 10px; border-radius: 6px; cursor: pointer; background: #eab308; color: #000; font-weight: bold;" onclick="confirmRecruit(${JSON.stringify(youth).replace(/"/g, '&quot;')})">✍️ 簽署招募</button>
                </div>
            </div>
        </div>
    `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// ✅ 4. 點擊「簽署招募」時執行的函數（扣除 cash、推進青訓名單、自動彈出詳細檔案）
function confirmRecruit(youthPlayer) {
  const RECRUIT_COST = 120000;
  gameState.cash -= RECRUIT_COST;

  // 將新球員加入你的青訓名單
  if (!gameState.youthAcademy) gameState.youthAcademy = [];
  gameState.youthAcademy.unshift(youthPlayer);

  // 關閉決策彈窗
  const decModal = document.getElementById("recruit-decision-modal");
  if (decModal) decModal.remove();

  // 更新頭部與青訓介面
  updateHeaderUI();
  renderYouthTab();

  // 彈出成功提示，並自動幫你打開剛才簽下球員的「球員詳細檔案」！
  showToast(`🎉 成功特招超級新星 【${youthPlayer.name}】（評分 ${youthPlayer.ovr} / 潛力 ${youthPlayer.pot}）入學！`, "success");
  openPlayerModal(youthPlayer.id);
}

// ✅ 5. 點擊「放棄」時執行的函數
function rejectRecruit() {
  const decModal = document.getElementById("recruit-decision-modal");
  if (decModal) decModal.remove();
  showToast("已放棄該球員，資金已全額保留。", "info");
}


function signYouthToProfessional(youthId) {
  const idx = gameState.youthAcademy.findIndex(y => y.id === youthId);
  if (idx === -1) return;

  const p = gameState.youthAcademy.splice(idx, 1)[0];
  p.squadRole = "預備隊新秀";
  p.wage = Math.max(1200, Math.round(p.ovr * 25));
  p.contractExpiry = `${gameState.currentYear + 4}.06.30`;
  p.contractPatience = 3;
  p.scouted = true;

  gameState.reserves.push(p);

  // ✅ 【新增】累計青訓提拔人數並更新里程碑
  ensureCareerStats().youthSigned++;
  updateTaskProgress();

  closePlayerModal();
  updateHeaderUI();
  renderYouthTab();
  renderGlobalMarket();
  alert(`🎉 【職業合約簽署完畢！】\n${p.name} 正式簽署個人首份職業足球員合約，並已納入【預備隊 (Reserves)】！`);
  showToast(`✍️ ${p.name} 晉升至預備隊！`);
}


function promoteReserveToFirstTeam(playerId) {
  const idx = gameState.reserves.findIndex(p => p.id === playerId);
  if (idx === -1) return;

  const p = gameState.reserves.splice(idx, 1)[0];
  p.squadRole = "一隊輪換";
  p.isStarter = false;
  p.starter = false;
  gameState.squad.push(p);

  closePlayerModal();
  updateHeaderUI();
  renderSquad();
  renderYouthTab();
  renderGlobalMarket();
  showToast(`🚀 ${p.name} 已正式調升至一線主力隊伍！`);
}

function demoteFirstTeamToReserves(playerId) {
  if (gameState.squad.length <= 11) {
    showToast("⚠️ 一隊名冊至少需保留 11 人！無法繼續下放。");
    return;
  }

  const idx = gameState.squad.findIndex(p => p.id === playerId);
  if (idx === -1) return;

  const p = gameState.squad.splice(idx, 1)[0];
  p.isStarter = false;
  p.starter = false;
  p.squadRole = "預備隊球員";
  gameState.reserves.push(p);

  closePlayerModal();
  updateHeaderUI();
  renderSquad();
  renderYouthTab();
  renderGlobalMarket();
  showToast(`🛡️ ${p.name} 已下放至預備隊磨練。`);
}

/* =========================================================================
   預備隊聯賽模擬與以賽代練成長 (Reserves League Match & Growth)
   ========================================================================= */

function simulateReservesWeeklyMatch() {
  if (!gameState || !gameState.reserves || gameState.reserves.length === 0) return null;

  const coachLvl = (gameState.youthFacilities.find(f => f.id === "youth_coaching") || { level: 1 }).level;
  const devLvl = (gameState.youthFacilities.find(f => f.id === "youth_medical") || { level: 1 }).level;

  const myGoals = randomInt(1, 4);
  const oppGoals = randomInt(0, 3);

  let growthLog = [];

  gameState.reserves.forEach(p => {
    const fatigueReduction = (devLvl - 1) * 2;
    p.energy = Math.max(15, (p.energy || 100) - Math.max(10, randomInt(14, 22) - fatigueReduction));

    if (p.ovr < p.pot) {
      if (Math.random() < 0.70) {
        const gain = Math.random() < 0.35 ? 2 : 1;
        if (p.pos === "FW" || p.focus === "attack") {
          p.att = Math.min(p.pot, (p.att || p.ovr) + gain);
        } else if (p.pos === "DF" || p.pos === "GK" || p.focus === "defense") {
          p.def = Math.min(p.pot, (p.def || p.ovr) + gain);
        } else {
          p.att = Math.min(p.pot, (p.att || p.ovr) + 1);
          p.def = Math.min(p.pot, (p.def || p.ovr) + 1);
        }
        p.ovr = Math.min(p.pot, Math.round(((p.att || p.ovr) + (p.def || p.ovr)) / 2));
        growthLog.push(`${p.name} (${p.detailPos || p.pos}) 能力升至 ${p.ovr}`);
      }
    }
  });

  return {
    score: `預備隊聯賽：皇家預備隊 ${myGoals} - ${oppGoals} 對手預備隊`,
    growthLog: growthLog
  };
}

/* =========================================================================
   6. 全域球員市場與自由身 (篩選、排序、考察與詢問轉會意願)
   ========================================================================= */

function getAllGlobalPlayers() {
  let all = [];

  gameState.squad.forEach(p => all.push({ ...p, category: "MY_SQUAD" }));
  gameState.reserves.forEach(p => all.push({ ...p, category: "MY_RESERVES", ownerClub: `${gameState.custom.club} (預備隊)` }));

  OPPONENTS_DATA.forEach(opp => {
    if (opp.squad) {
      opp.squad.forEach(p => all.push({ ...p, category: "OPPONENT", ownerClub: opp.name }));
    }
  });

  gameState.freeAgents.forEach(p => all.push({ ...p, category: "FREE_AGENT", ownerClub: "自由身 (無合約)" }));
  gameState.youthAcademy.forEach(p => all.push({ ...p, category: "YOUTH", ownerClub: "青訓學院學徒" }));

  return all;
}

function renderGlobalMarket() {
  const container = document.getElementById("global-market-grid");
  const countLabel = document.getElementById("market-result-count");
  if (!container) return;
  if (typeof renderTransferRumorsBox === "function") renderTransferRumorsBox();


  const posFilter = document.getElementById("market-filter-pos") ? document.getElementById("market-filter-pos").value : "ALL";
  const clubFilter = document.getElementById("market-filter-club") ? document.getElementById("market-filter-club").value : "ALL";
  const sortBy = document.getElementById("market-sort-by") ? document.getElementById("market-sort-by").value : "ovr-desc";

  let list = getAllGlobalPlayers();

  if (posFilter !== "ALL") {
    list = list.filter(p => p.pos === posFilter);
  }

  if (clubFilter === "FREE") {
    list = list.filter(p => p.category === "FREE_AGENT");
  } else if (clubFilter === "CLUBS") {
    list = list.filter(p => p.category === "OPPONENT");
  } else if (clubFilter === "YOUTH") {
    list = list.filter(p => p.category === "YOUTH" || p.category === "MY_RESERVES");
  }

  list.sort((a, b) => {
    if (sortBy === "ovr-desc") return b.ovr - a.ovr;
    if (sortBy === "ovr-asc") return a.ovr - b.ovr;
    if (sortBy === "val-desc") return (b.marketValue || 0) - (a.marketValue || 0);
    if (sortBy === "val-asc") return (a.marketValue || 0) - (b.marketValue || 0);
    if (sortBy === "age-asc") return a.age - b.age;
    return 0;
  });

  if (countLabel) countLabel.innerText = `符合條件：${list.length} 名球員`;

  container.innerHTML = list.map(p => {
    const photo = getPlayerAvatarSrc(p);
    const isScouted = p.scouted !== false;
    const isFree = p.category === "FREE_AGENT";
    const isMy = p.category === "MY_SQUAD";
    const isRes = p.category === "MY_RESERVES";
    const isYouth = p.category === "YOUTH";
    const valFormatted = p.marketValue ? (p.marketValue >= 100000000 ? (p.marketValue / 100000000).toFixed(2) + " 億" : (p.marketValue / 10000).toFixed(0) + " 萬") : "50 萬";
    const potDisplay = isScouted ? (isMy || isRes || isYouth ? p.pot : `${Math.max(p.ovr, p.pot - 3)} ~ ${Math.min(99, p.pot + 3)}`) : "??";

    let badgeText = p.ownerClub;
    let badgeColor = "#3b82f6";
    if (isFree) { badgeText = "🟢 自由身免轉會費"; badgeColor = "var(--accent-green)"; }
    else if (isMy) { badgeText = "🦁 我方一隊"; badgeColor = "var(--accent-gold)"; }
    else if (isRes) { badgeText = "🛡️ 預備隊"; badgeColor = "#38bdf8"; }
    else if (isYouth) { badgeText = "🌱 青訓學徒"; badgeColor = "#c084fc"; }

    return `
      <div class="player-card" style="cursor: pointer; padding: 12px; display: flex; flex-direction: column; justify-content: space-between;" onclick="openPlayerModal('${p.id}')">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span class="badge-pos pos-${p.pos}">${p.detailPos || p.pos} · ${p.age}歲</span>
            <span style="font-size: 10px; font-weight: bold; color: ${badgeColor};">${badgeText}</span>
          </div>

          <div style="display: flex; gap: 10px; align-items: center;">
            <div style="width: 44px; height: 44px; border-radius: 50%; overflow: hidden; border: 2px solid var(--border-glass); background: #111; flex-shrink: 0;">
              <img src="${photo}" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
            </div>
            <div style="flex: 1; overflow: hidden;">
              <div style="font-weight: 700; color: #fff; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</div>
              <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
                評分: <b style="color: var(--accent-gold); font-size: 13px;">${isScouted ? p.ovr : '??'}</b> / 潛力: <b>${potDisplay}</b>
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.06); display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
          <span style="color: var(--text-muted);">身價: ${typeof getFormTrendBadgeHtml === "function" ? getFormTrendBadgeHtml(p) : ""}</span>
          <span style="color: var(--accent-purple); font-size: 10px;">點擊查看詳情 / 談判 ➔</span>
        </div>
      </div>
    `;
  }).join("");
}


function inquirePlayerTransferStance(playerId) {
  const res = findPlayerGlobally(playerId);
  if (!res) return;
  const p = res.player;

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  const title = document.getElementById("modal-player-title");
  if (!modal || !body) return;

  if (title) title.innerText = "💬 轉會意願官方商談";

  const reqReputation = p.ovr * 18;
  const isWilling = gameState.reputation >= reqReputation;
  const isFree = p.isFreeAgent || p.ownerClub === "自由身";

  let stanceTitle = "💬 【轉會意向官方回覆】";
  let stanceText = "";
  let borderCol = "var(--accent-gold)";
  let bgCol = "rgba(255, 209, 92, 0.08)";

  if (res.isMySquad || res.isReserves) {
    stanceTitle = "🦁 【球員內部表態】";
    stanceText = `「領隊，我隨時為球會傾盡全力！能為 ${gameState.custom.club} 出戰是我的榮幸，我會努力在訓練中向你證明我有實力爭取一線隊主力席位！」`;
    borderCol = "var(--accent-green)";
    bgCol = "rgba(0, 230, 118, 0.08)";
  } else if (isFree) {
    stanceTitle = "🟢 【自由身加盟意向】";
    stanceText = `「球員目前是自由身（無約在身），我們隨時準備簽署職業合約加盟！只要貴會提供一份合理的週薪，我的委託人 <b>${p.name}</b> 很樂意立刻前來報到！」`;
    borderCol = "var(--accent-green)";
    bgCol = "rgba(0, 230, 118, 0.08)";
  } else if (isWilling) {
    stanceTitle = "🤝 【轉會意願回覆】";
    stanceText = `「我非常渴望加盟貴會！我的委託人 <b>${p.name}</b> 認爲貴會擁有極佳的發展前景。只要兩間球會能就轉會費達成協議，我對加盟持完全開放的態度！」`;
    borderCol = "var(--accent-blue)";
    bgCol = "rgba(0, 176, 255, 0.08)";
  } else {
    stanceTitle = "❌ 【禮貌性謝絕回覆】";
    stanceText = `「球員目前在所屬球會過得很開心。實話實說，我的委託人 <b>${p.name}</b> 認為貴會目前在聯賽的聲望與球迷基礎尚未達到其生涯規劃的期待，暫時沒有意願加盟。」`;
    borderCol = "var(--accent-red)";
    bgCol = "rgba(255, 82, 82, 0.08)";
  }

  const photo = getPlayerAvatarSrc(p);

  body.innerHTML = `
    <div style="padding: 16px; max-width: 580px; margin: 0 auto;">
      <div style="display: flex; align-items: center; gap: 14px; background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px; margin-bottom: 14px;">
        <div style="width: 56px; height: 56px; border-radius: 50%; overflow: hidden; border: 2px solid ${borderCol}; flex-shrink: 0; background: #111;">
          <img src="${photo}" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
        </div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <h2 style="margin: 0; font-size: 17px; color: #fff;">${p.name}</h2>
            <span class="pitch-role-badge" style="position: static; font-size: 10px;">${p.detailPos || p.pos}</span>
            <span style="font-size: 11px; color: var(--text-muted);">${p.age} 歲</span>
          </div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 3px;">
            所屬球會：<b>${p.ownerClub || "自由身"}</b> · 評分：<b>OVR ${p.ovr}</b>
          </div>
        </div>
      </div>

      <div style="background: ${bgCol}; border-left: 4px solid ${borderCol}; border-radius: 8px; padding: 14px; margin-bottom: 20px;">
        <div style="font-size: 12px; font-weight: bold; color: ${borderCol}; margin-bottom: 6px;">${stanceTitle}</div>
        <div style="font-size: 13px; color: #f1f5f9; line-height: 1.5; font-style: italic;">
          ${stanceText}
        </div>
      </div>

      <div style="display: flex; gap: 10px;">
        <button class="btn btn-secondary" style="width: 100%; padding: 10px;" onclick="openPlayerModal('${p.id}')">
          ⬅ 返回球員詳細檔案
        </button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

function signFreeAgent(playerId) {
  const idx = gameState.freeAgents.findIndex(p => p.id === playerId);
  if (idx === -1) return;

  const p = gameState.freeAgents[idx];
  const signOnFee = p.ovr * 150;

  if (gameState.cash < signOnFee) {
    showToast(`⚠️ 球會資金不足以支付免簽獎勵金 ($${signOnFee.toLocaleString()})！`);
    return;
  }

  gameState.cash -= signOnFee;
  gameState.freeAgents.splice(idx, 1);

  p.ownerClub = gameState.custom.club;
  p.isFreeAgent = false;
  p.isStarter = false;
  p.starter = false;
  p.contractExpiry = `${gameState.currentYear + 3}.06.30`;
  p.contractPatience = 3;
  p.scouted = true;
  gameState.squad.push(p);

  closePlayerModal();
  updateHeaderUI();
  renderSquad();
  renderGlobalMarket();
  alert(`🎉 【免簽加盟完成！】\n成功簽入 ${p.name}！已正式歸入一隊名冊。`);
  showToast(`🎉 ${p.name} 正式加盟！`);
}

/* =========================================================================
   7. 查找球員輔助函數與 FM 詳情彈窗
   ========================================================================= */

function findPlayerGlobally(playerId) {
  let p = gameState.squad.find(x => x.id === playerId);
  if (p) return { player: p, isMySquad: true };

  let res = gameState.reserves.find(x => x.id === playerId);
  if (res) return { player: res, isMySquad: false, isReserves: true };

  let yt = gameState.youthAcademy.find(x => x.id === playerId);
  if (yt) return { player: yt, isMySquad: false, isYouth: true };

  for (let opp of OPPONENTS_DATA) {
    if (opp.squad) {
      let oppP = opp.squad.find(x => x.id === playerId);
      if (oppP) return { player: oppP, isMySquad: false, club: opp.name };
    }
  }

  let fa = gameState.freeAgents.find(x => x.id === playerId);
  if (fa) return { player: fa, isMySquad: false, isFreeAgent: true };

  // 支援正在等待簽約的球探發掘候選人
  if (typeof currentScoutedCandidate !== "undefined" && currentScoutedCandidate && currentScoutedCandidate.id === playerId) {
    return { player: currentScoutedCandidate, isMySquad: false, isScoutedCandidate: true };
  }

  return null;
}

// 屬性三色分級：0-10 橙底、11-15 藍底、16-20 綠底
function fmtAttrBadge(val, isScouted = true) {
  if (!isScouted) {
    return `<span style="display: inline-block; width: 22px; text-align: center; font-weight: 800; font-size: 11px; padding: 1px 0; border-radius: 4px; background: rgba(255,255,255,0.06); color: #64748b;">??</span>`;
  }

  let bg = "#f97316"; // 0 - 10: 橙色底
  let color = "#000";

  if (val >= 16) {
    bg = "#16a34a";   // 16 - 20: 綠色底
    color = "#fff";
  } else if (val >= 11) {
    bg = "#2563eb";   // 11 - 15: 藍色底
    color = "#fff";
  } else {
    bg = "#f97316";   // 0 - 10: 橙色底
    color = "#000";
  }

  return `<span style="display: inline-block; width: 22px; text-align: center; font-weight: 800; font-size: 11px; padding: 1px 0; border-radius: 4px; background: ${bg}; color: ${color};">${val}</span>`;
}


// 屬性三色分級：0-10 橙底、11-15 藍底、16-20 綠底
function fmtAttrBadge(val, isScouted = true) {
  if (!isScouted) {
    return `<span style="display: inline-block; width: 22px; text-align: center; font-weight: 800; font-size: 11px; padding: 1px 0; border-radius: 4px; background: rgba(255,255,255,0.06); color: #64748b;">??</span>`;
  }

  let bg = "#f97316"; // 0 - 10: 橙色底
  let color = "#000";

  if (val >= 16) {
    bg = "#16a34a";   // 16 - 20: 綠色底
    color = "#fff";
  } else if (val >= 11) {
    bg = "#2563eb";   // 11 - 15: 藍色底
    color = "#fff";
  } else {
    bg = "#f97316";   // 0 - 10: 橙色底
    color = "#000";
  }

  return `<span style="display: inline-block; width: 22px; text-align: center; font-weight: 800; font-size: 11px; padding: 1px 0; border-radius: 4px; background: ${bg}; color: ${color};">${val}</span>`;
}


function openPlayerModal(playerId) {
  const res = findPlayerGlobally(playerId);
  if (!res) return;

  const p = res.player;
  const isMySquad = res.isMySquad;
  const isReserves = res.isReserves;
  const isYouth = res.isYouth;
  const isFreeAgent = res.isFreeAgent || p.isFreeAgent;
  const isScoutedCandidate = res.isScoutedCandidate;

  const isScouted = (isMySquad || isReserves || isYouth || isFreeAgent || isScoutedCandidate) ? true : (p.scouted !== false);

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  const title = document.getElementById("modal-player-title");
  if (!modal || !body) return;
  if (title) title.innerText = "球員詳細檔案";

  const stamina = getPlayerStamina(p);
  const photo = getPlayerAvatarSrc(p);
  const a = p.attributes || generateFMAttributes(p.ovr, p.pos);

  const valFormatted = p.marketValue ? (p.marketValue >= 100000000 ? (p.marketValue / 100000000).toFixed(2) + " 億" : (p.marketValue / 10000).toFixed(0) + " 萬") : "8,500 萬";
  const wageFormatted = p.wage ? (p.wage / 10000).toFixed(1) + " 萬" : "1.2 萬";

  let patienceHtml = "";
  if (isMySquad || isReserves) {
    let hearts = "";
    for (let i = 0; i < (p.contractPatience || 3); i++) hearts += "💚 ";
    if (p.contractLocked) hearts = "💔 (談判破裂)";
    patienceHtml = `<span style="font-size: 11px; color: ${p.contractLocked ? 'var(--accent-red)' : 'var(--accent-green)'};">談判耐性：${hearts}</span>`;
  }

  let potDisplay = isScouted ? (typeof getDisplayPotential === "function" ? getDisplayPotential(p, isMySquad || isReserves || isYouth || isScoutedCandidate) : p.pot) : '??';

  // 掛牌狀態頂部抬頭膠囊標籤
  let listingBadgesHtml = "";
  if (p.isTransferListed) {
    listingBadgesHtml += `<span style="font-size: 10px; font-weight: 800; background: rgba(249, 115, 22, 0.2); color: #f97316; border: 1px solid #f97316; padding: 2px 6px; border-radius: 4px;">🏷️ 掛牌出售中</span> `;
  }
  if (p.isLoanListed) {
    listingBadgesHtml += `<span style="font-size: 10px; font-weight: 800; background: rgba(14, 165, 233, 0.2); color: #38bdf8; border: 1px solid #38bdf8; padding: 2px 6px; border-radius: 4px;">✈️ 掛牌出租中</span> `;
  }

  body.innerHTML = `
    <div style="padding: 16px; max-height: 85vh; overflow-y: auto;">
      <div style="background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px; margin-bottom: 14px;">
        <div style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
          <div style="position: relative; width: 68px; height: 68px; border-radius: 50%; overflow: hidden; border: 2px solid ${isMySquad ? 'var(--accent-green)' : isReserves ? '#38bdf8' : isYouth ? '#c084fc' : 'var(--accent-blue)'}; background: #0f172a; flex-shrink: 0;">
            <img src="${photo}" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
            <span style="position: absolute; top: 0; left: 0; background: rgba(0,0,0,0.8); color: #fff; font-size: 10px; font-weight: 800; padding: 1px 4px; border-bottom-right-radius: 4px;">${p.number || 14}</span>
          </div>

          <div style="flex: 1; min-width: 180px;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <h2 style="margin: 0; font-size: 18px; color: #fff;">${p.number || 14}. ${p.name}</h2>
              <span class="pitch-role-badge" style="position: static; font-size: 10px;">${p.detailPos || p.pos}</span>
              ${listingBadgesHtml}
            </div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">
              ${p.age} 歲 · 所屬：<b>${p.ownerClub || gameState.custom.club}</b> · ${p.nationality}
            </div>
            <div style="font-size: 11px; color: #93c5fd; margin-top: 2px;">
              🌍 ${p.caps || '入選國家青年隊'}
            </div>
          </div>

          <div style="display: flex; gap: 16px; background: rgba(0,0,0,0.3); padding: 8px 14px; border-radius: 8px;">
            <div style="text-align: center;">
              <div style="font-size: 10px; color: var(--text-muted);">身價估值</div>
              <div style="font-size: 13px; font-weight: 800; color: var(--accent-gold);">$${valFormatted}</div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 10px; color: var(--text-muted);">週薪薪資</div>
              <div style="font-size: 13px; font-weight: 800; color: #38bdf8;">$${wageFormatted}</div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 10px; color: var(--text-muted);">合約狀態</div>
              <div style="font-size: 11px; font-weight: 700; color: #cbd5e1;">${p.contractExpiry || '合約有效'}</div>
            </div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.06); font-size: 11px;">
          <span style="color: var(--text-muted);">隊中地位：<b style="color: var(--accent-green);">🟢 ${p.squadRole || '常規主力'}</b></span>
          <span>評分 / 潛力：<b style="color: var(--accent-gold); font-size: 13px;">${isScouted ? p.ovr : '??'}</b> / POT <b>${potDisplay}</b></span>
          ${patienceHtml}
        </div>
      </div>

      <!-- FM 三維 20 點屬性表 -->
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; background: rgba(0, 0, 0, 0.4); border: 1px solid var(--border-glass); border-radius: 10px; padding: 12px; margin-bottom: 14px; font-size: 12px;">
        <div>
          <div style="font-size: 11px; font-weight: 800; color: #93c5fd; margin-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px;">🎯 技術屬性</div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between;"><span>制空 (Aerial)</span> ${fmtAttrBadge(a.aerial, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>傳中 (Crossing)</span> ${fmtAttrBadge(a.crossing, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>盤球 (Dribbling)</span> ${fmtAttrBadge(a.dribbling, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>傳球 (Passing)</span> ${fmtAttrBadge(a.passing, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>射門 (Shooting)</span> ${fmtAttrBadge(a.shooting, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>搶斷 (Tackling)</span> ${fmtAttrBadge(a.tackling, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>技術 (Technique)</span> ${fmtAttrBadge(a.technique, isScouted)}</div>
          </div>
        </div>

        <div>
          <div style="font-size: 11px; font-weight: 800; color: #c084fc; margin-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px;">🧠 精神屬性</div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between;"><span>侵略性 (Aggression)</span> ${fmtAttrBadge(a.aggression, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>創意 (Vision)</span> ${fmtAttrBadge(a.vision, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>決斷 (Decisions)</span> ${fmtAttrBadge(a.decisions, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>領導力 (Leadership)</span> ${fmtAttrBadge(a.leadership, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>無球跑 (Off Ball)</span> ${fmtAttrBadge(a.offTheBall, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>站位 (Positioning)</span> ${fmtAttrBadge(a.positioning, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>團隊合作 (Team)</span> ${fmtAttrBadge(a.teamwork, isScouted)}</div>
          </div>
        </div>

        <div>
          <div style="font-size: 11px; font-weight: 800; color: #4ade80; margin-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px;">⚡ 身體與體魄</div>
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between;"><span>速度 (Pace)</span> ${fmtAttrBadge(a.pace, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>耐力 (Stamina)</span> ${fmtAttrBadge(a.stamina, isScouted)}</div>
            <div style="display: flex; justify-content: space-between;"><span>力量 (Strength)</span> ${fmtAttrBadge(a.strength, isScouted)}</div>
            <div style="display: flex; justify-content: space-between; margin-top: 6px; padding-top: 4px; border-top: 1px dashed rgba(255,255,255,0.1);">
              <span>即時體力</span> <b style="color: var(--accent-green);">${stamina}%</b>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>當前士氣</span> <b style="color: var(--accent-gold);">${p.morale || '高昂'}</b>
            </div>
          </div>
        </div>
      </div>

      <!-- 出售與出租按鈕：支援顏色與文字動態翻轉 -->
      ${(isMySquad || isReserves) ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px;">
          <button class="btn" 
                  style="font-size: 11px; padding: 10px; font-weight: 800; transition: all 0.2s ease; ${p.isTransferListed ? 'background: linear-gradient(135deg, #f97316, #ea580c); color: #fff; box-shadow: 0 0 12px rgba(249, 115, 22, 0.4); border: 1px solid #ffedd5;' : 'background: rgba(255,255,255,0.06); color: #fff; border: 1px solid var(--border-glass);'}" 
                  onclick="toggleTransferList('${p.id}')">
            ${p.isTransferListed ? '🏷️ 已掛牌出售中 (點擊撤下)' : '🏷️ 掛牌出售該球員'}
          </button>
          <button class="btn" 
                  style="font-size: 11px; padding: 10px; font-weight: 800; transition: all 0.2s ease; ${p.isLoanListed ? 'background: linear-gradient(135deg, #0ea5e9, #0284c7); color: #fff; box-shadow: 0 0 12px rgba(14, 165, 233, 0.4); border: 1px solid #e0f2fe;' : 'background: rgba(255,255,255,0.06); color: #fff; border: 1px solid var(--border-glass);'}" 
                  onclick="toggleLoanList('${p.id}')">
            ${p.isLoanListed ? '✈️ 已掛牌外借中 (點擊撤下)' : '✈️ 掛牌外借出租'}
          </button>
        </div>
      ` : ''}

      ${isMySquad ? `
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn btn-secondary" style="flex: 1; padding: 9px;" onclick="promptOfferContract('${p.id}')">
            📄 提出合約 (續約談判)
          </button>
          <button class="btn btn-primary" style="flex: 1;" onclick="trainPlayerModal('${p.id}')">⚡ 專項訓練</button>
          ${(gameState.facilities.find(f => f.id === "medical").level >= 3) ? `
            <button class="btn" style="flex: 1; background: linear-gradient(135deg, #a855f7, #7c3aed); color: #fff; border: 1px solid #d8b4fe;" onclick="healPlayerClinic('${p.id}')">🏥 傷病加急康復 ($5,000)</button>
          ` : ''}
          <button class="btn btn-secondary" style="flex: 1;" onclick="toggleStarterModal('${p.id}')">
            ${p.isStarter ? '換為後備' : '換入正選'}
          </button>
          <button class="btn btn-secondary" style="padding: 9px;" onclick="demoteFirstTeamToReserves('${p.id}')" title="下放至預備隊磨練">
            🛡️ 下放預備隊
          </button>
        </div>
      ` : isReserves ? `
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" style="flex: 1; padding: 10px;" onclick="promoteReserveToFirstTeam('${p.id}')">
            🚀 提拔晉升至一線主力隊
          </button>
          <button class="btn btn-secondary" style="flex: 1; padding: 10px;" onclick="promptOfferContract('${p.id}')">
            📄 調整合約週薪
          </button>
        </div>
      ` : isYouth ? `
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-primary" style="width: 100%; padding: 10px;" onclick="signYouthToProfessional('${p.id}')">
            🌱 簽署職業合約 (晉升至預備隊)
          </button>
        </div>
      ` : isFreeAgent ? `
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-secondary" style="flex: 1; padding: 10px;" onclick="inquirePlayerTransferStance('${p.id}')">
            💬 詢問簽約意向
          </button>
          <button class="btn btn-primary" style="flex: 1; padding: 10px;" onclick="signFreeAgent('${p.id}')">
            ✍️ 免費簽約加盟 (Free Sign)
          </button>
        </div>
      ` : isScoutedCandidate ? `
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-primary" style="width: 100%; padding: 10px;" onclick="confirmSignScoutedPlayer(); closePlayerModal();">
            ✍️ 支付簽約金 ($${(p.signingFee || p.ovr * 650).toLocaleString()}) 並簽約加盟
          </button>
        </div>
      ` : `
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn btn-secondary" style="flex: 1; padding: 10px;" onclick="inquirePlayerTransferStance('${p.id}')">
            💬 詢問轉會意願
          </button>
          ${!isScouted ? `
            <button class="btn btn-secondary" style="flex: 1; padding: 10px;" onclick="scoutOpponentPlayer('${p.id}')">
              🔭 派遣球探考察 ($3,000)
            </button>
          ` : `
            <button class="btn btn-primary" style="flex: 1; padding: 10px;" onclick="negotiateBuyOpponentPlayer('${p.id}')">
              💼 提出轉會出價 ($${valFormatted})
            </button>
          `}
        </div>
      `}
    </div>
  `;

  modal.style.display = "flex";
}

function closePlayerModal() {
  const modal = document.getElementById("player-modal");
  if (modal) modal.style.display = "none";
}

/* =========================================================================
   掛牌出售、外借出租與多方報價管理系統 (支援兩者同時進行)
   ========================================================================= */
// 1. 切換掛牌出售狀態 (支援與外借出租同時並行，帶即時視覺刷新)
function toggleTransferList(playerId) {
  const res = findPlayerGlobally(playerId);
  if (!res || (!res.isMySquad && !res.isReserves)) {
    showToast("⚠️ 找不到該球員資料！");
    return;
  }
  const p = res.player;

  // 獨立翻轉出售狀態（絕不干擾 isLoanListed）
  p.isTransferListed = !p.isTransferListed;

  if (p.isTransferListed) {
    showToast(`🏷️ 已將 ${p.name} 列入出售掛牌名單！`);
  } else {
    showToast(`ℹ️ 已將 ${p.name} 從出售名單中撤下。`);
  }

  // 重新渲染彈窗更新按鈕顏色與文字
  openPlayerModal(playerId);

  // 同步更新下方球員名冊（即時顯示/隱藏 🏷️ 售 標籤）
  if (typeof renderRosterAvatarGrid === "function") {
    renderRosterAvatarGrid();
  }

  // 若轉會中心分頁存在，同步更新名冊
  if (typeof renderTransferHubTab === "function") {
    renderTransferHubTab();
  }
}

// 2. 切換外借出租狀態 (支援與出售同時並行，帶即時視覺刷新)
function toggleLoanList(playerId) {
  const res = findPlayerGlobally(playerId);
  if (!res || (!res.isMySquad && !res.isReserves)) {
    showToast("⚠️ 找不到該球員資料！");
    return;
  }
  const p = res.player;

  // 獨立翻轉外借狀態（絕不干擾 isTransferListed）
  p.isLoanListed = !p.isLoanListed;

  if (p.isLoanListed) {
    showToast(`✈️ 已將 ${p.name} 列入出租外借名單！`);
  } else {
    showToast(`ℹ️ 已將 ${p.name} 從外借名單中撤下。`);
  }

  // 重新渲染彈窗更新按鈕顏色與文字
  openPlayerModal(playerId);

  // 同步更新下方球員名冊（即時顯示/隱藏 ✈️ 租 標籤）
  if (typeof renderRosterAvatarGrid === "function") {
    renderRosterAvatarGrid();
  }

  // 若轉會中心分頁存在，同步更新名冊
  if (typeof renderTransferHubTab === "function") {
    renderTransferHubTab();
  }
}


/* =========================================================================
   現代化內嵌對話式合約談判工作台 (無 alert 彈窗，完全於介面內交互)
   ========================================================================= */

function promptOfferContract(playerId, statusMessage = null, messageType = "normal") {
  const res = findPlayerGlobally(playerId);
  if (!res || (!res.isMySquad && !res.isReserves)) return;
  const p = res.player;

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  const title = document.getElementById("modal-player-title");
  if (!modal || !body) return;

  if (title) title.innerText = "✍️ 球員職業合約續約商討中心";

  const currentWage = p.wage || (p.ovr * 120);
  const suggestedWage = Math.round(currentWage * 1.25);
  const newExpiryYear = gameState.currentYear + 4;
  const patience = p.contractPatience !== undefined ? p.contractPatience : 3;

  let hearts = "";
  for (let i = 0; i < patience; i++) hearts += "💚 ";
  if (p.contractLocked) hearts = "💔 (談判已徹底破裂)";

  const photo = getPlayerAvatarSrc(p);

  let dialogBorder = "var(--accent-gold)";
  let dialogBg = "rgba(0, 0, 0, 0.35)";
  let dialogHeader = "💬 球員經理人官方訴求：";

  if (messageType === "rejected") {
    dialogBorder = "var(--accent-red)";
    dialogBg = "rgba(239, 68, 68, 0.12)";
    dialogHeader = "❌ 【報價遭駁回】經理人嚴正回應：";
  } else if (messageType === "success") {
    dialogBorder = "var(--accent-green)";
    dialogBg = "rgba(0, 230, 118, 0.12)";
    dialogHeader = "🎉 【合約簽署圓滿達成】經理人欣然確認：";
  } else if (messageType === "locked") {
    dialogBorder = "var(--accent-red)";
    dialogBg = "rgba(239, 68, 68, 0.2)";
    dialogHeader = "🚨 【談判徹底破裂】經理人離席聲明：";
  }

  let dialogContent = statusMessage || (p.contractLocked
    ? "「由於早前的出價過低缺乏誠意，我們本賽季已徹底結束所有續約對話，請免開尊口！」"
    : `「我的委託人希望獲得一份續約至 <b>${newExpiryYear} 年</b> 的新合約。考量其在隊中的貢獻與市場行情，我們預期每週薪資至少為 <b style="color: var(--accent-gold);">$${suggestedWage.toLocaleString()}</b>。」`);

  body.innerHTML = `
    <div style="padding: 16px; max-width: 580px; margin: 0 auto;">
      <div style="display: flex; align-items: center; gap: 14px; background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px; margin-bottom: 14px;">
        <div style="width: 56px; height: 56px; border-radius: 50%; overflow: hidden; border: 2px solid var(--accent-gold); flex-shrink: 0; background: #111;">
          <img src="${photo}" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
        </div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <h2 style="margin: 0; font-size: 17px; color: #fff;">${p.name}</h2>
            <span class="pitch-role-badge" style="position: static; font-size: 10px;">${p.detailPos || p.pos}</span>
            <span style="font-size: 11px; color: var(--text-muted);">${p.age} 歲</span>
          </div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 3px;">
            目前狀態：<b>${p.contractExpiry} 到期</b> · 當前週薪：<b style="color: #38bdf8;">$${currentWage.toLocaleString()}</b>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 11px; color: var(--text-muted);">談判耐性</div>
          <div style="font-size: 13px; color: ${p.contractLocked ? 'var(--accent-red)' : 'var(--accent-green)'}; font-weight: bold; margin-top: 2px;">
            ${hearts}
          </div>
        </div>
      </div>

      <div style="background: \${dialogBg}; border-left: 4px solid \${dialogBorder}; border-radius: 8px; padding: 12px 14px; margin-bottom: 16px; transition: all 0.3s ease;">
        <div style="font-size: 11px; font-weight: bold; color: \${dialogBorder}; margin-bottom: 4px;">\${dialogHeader}</div>
        <div style="font-size: 12px; color: #e2e8f0; line-height: 1.5;">
          ${dialogContent}
        </div>
      </div>

      ${(!p.contractLocked && messageType !== "success") ? `
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-glass); border-radius: 10px; padding: 14px; margin-bottom: 16px;">
          <div style="font-size: 12px; font-weight: bold; color: #fff; margin-bottom: 10px;">📋 擬定新合約條款：</div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
            <div>
              <label style="font-size: 11px; color: var(--text-muted); display: block; margin-bottom: 4px;">提出的每週薪資 (\$ / 週)：</label>
              <input type="number" id="contract-offer-wage" value="${suggestedWage}" style="width: 100%; background: #0f172a; border: 1px solid var(--border-glass); color: #fff; padding: 8px; border-radius: 6px; font-weight: bold; font-size: 14px;">
            </div>
            <div>
              <label style="font-size: 11px; color: var(--text-muted); display: block; margin-bottom: 4px;">預期合約年限：</label>
              <div style="background: #0f172a; border: 1px solid var(--border-glass); color: var(--accent-green); padding: 8px; border-radius: 6px; font-weight: bold; font-size: 13px;">
                4 年 (至 ${newExpiryYear}.06.30)
              </div>
            </div>
          </div>

          <button class="btn btn-primary" style="width: 100%; padding: 10px; font-size: 13px;" onclick="submitContractNegotiation('${p.id}', ${suggestedWage}, ${newExpiryYear})">
            ✍️ 正式呈遞合約草案給經理人
          </button>
        </div>
      ` : ''}

      <div style="display: flex; gap: 10px;">
        <button class="btn btn-secondary" style="width: 100%; padding: 10px;" onclick="openPlayerModal('${p.id}')">
          ⬅ 返回球員詳細檔案
        </button>
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

function submitContractNegotiation(playerId, suggestedWage, newExpiryYear) {
  const res = findPlayerGlobally(playerId);
  if (!res) return;
  const p = res.player;

  const inputEl = document.getElementById("contract-offer-wage");
  if (!inputEl) return;

  const offeredWage = parseInt(inputEl.value);
  if (isNaN(offeredWage) || offeredWage <= 0) {
    showToast("⚠️ 請輸入有效的每週薪資！");
    return;
  }

  const patience = p.contractPatience !== undefined ? p.contractPatience : 3;

  // 觸發每日合約談判任務
  if (gameState.dailyTasks) {
    const dailyDeal = gameState.dailyTasks.find(t => t.id === "daily_deal");
    if (dailyDeal && !dailyDeal.claimed) {
      dailyDeal.progress = 1;
    }
  }

  if (offeredWage >= suggestedWage * 0.92) {
    p.wage = offeredWage;
    p.contractExpiry = `${newExpiryYear}.06.30`;
    p.morale = "極度高昂";
    p.contractPatience = 3;
    p.contractLocked = false;

    updateHeaderUI();
    showToast(`🎉 成功與 ${p.name} 續約！`);

    const successMsg = `「這是一份非常展現誠意的合約！我的委託人 <b>${p.name}</b> 欣然接納新條款。雙方已正式簽署合約至 <b>${newExpiryYear} 年</b>（每週薪資：<b style="color: var(--accent-green);">$${offeredWage.toLocaleString()}</b>）。我們期待在新賽季為球會贏得更多榮譽！」`;
    promptOfferContract(playerId, successMsg, "success");
  } else {
    p.contractPatience = Math.max(0, patience - 1);

    if (p.contractPatience <= 0) {
      p.contractLocked = true;
      p.morale = "低落沮喪";
      showToast(`❌ ${p.name} 的經理人終止談判！`);

      const lockedMsg = `「每週 <b>$${offeredWage.toLocaleString()}</b> 的出價完全低於球員身價，這簡直缺乏對球員基本貢獻的尊重！本賽季我們已徹底關閉談判大門，不再重啟對話！」`;
      promptOfferContract(playerId, lockedMsg, "locked");
    } else {
      showToast(`⚠️ 報價被拒，剩餘耐性: ${p.contractPatience}`);

      const rejectedMsg = `「每週 <b>\${offeredWage.toLocaleString()}</b> 的出價明顯低於我們的預期底線（預期至少 \${suggestedWage.toLocaleString()}）。委託人對此感到失望，剩餘耐性僅剩 <b>${p.contractPatience} 次機會</b>！請謹慎調高出價，否則我們將終止談判。」`;
      promptOfferContract(playerId, rejectedMsg, "rejected");
    }
  }
}

function ensurePlayerPositions() {
  if (!gameState.squad || gameState.squad.length === 0) return;

  gameState.squad.forEach((p, idx) => {
    if (!p.id) p.id = "p_" + idx + "_" + p.name;
    if (!p.detailPos) {
      const choices = DETAILED_POSITIONS[p.pos] || [p.pos];
      p.detailPos = choices[0];
    }
    if (!p.attributes) p.attributes = generateFMAttributes(p.ovr, p.pos);
    if (!p.wage) p.wage = p.ovr * 120;
    if (!p.marketValue) p.marketValue = p.ovr * 35000;
    if (!p.contractExpiry) p.contractExpiry = `${gameState.currentYear + 3}.06.30`;
    p.starter = !!p.isStarter;
    p.scouted = true;
  });

  let starters = gameState.squad.filter(p => p.isStarter);
  if (starters.length < 11) {
    let diff = 11 - starters.length;
    for (let p of gameState.squad) {
      if (!p.isStarter && diff > 0) {
        p.isStarter = true;
        p.starter = true;
        diff--;
      }
    }
  }
}

function renderSquad() {
  ensurePlayerPositions();
  renderTacticalBoard();
  renderRosterAvatarGrid();
  if (typeof saveGame === "function") saveGame();
}

function changeFormation(formKey) {
  if (!FORMATIONS[formKey]) return;
  currentFormationKey = formKey;
  renderTacticalBoard();
  showToast(`📋 戰術陣型切換為 ${formKey}`);
}

function renderTacticalBoard() {
  const container = document.getElementById("pitch-players-container");
  if (!container || !gameState.squad || gameState.squad.length === 0) return;

  const slots = FORMATIONS[currentFormationKey] || FORMATIONS["4-3-3"];
  const starters = gameState.squad.filter(p => p.isStarter);

  container.innerHTML = slots.map((slot, idx) => {
    const player = starters[idx];
    const roleStyle = getRoleColor(slot.role);

    if (!player) {
      return `
        <div class="pitch-node" style="top: ${slot.top}%; left: ${slot.left}%;"
             ondragover="handlePitchDragOver(event)"
             ondragleave="handlePitchDragLeave(event)"
             ondrop="handlePitchDrop(event, null)">
          <div class="pitch-avatar" style="border-style: dashed; border-color: ${roleStyle.border};">
            <span style="font-size: 11px; color: var(--text-muted);">${slot.role}</span>
          </div>
          <div class="pitch-label">待指派</div>
        </div>
      `;
    }

    const photo = getPlayerAvatarSrc(player);

    return `
      <div class="pitch-node" style="top: ${slot.top}%; left: ${slot.left}%; cursor: grab;"
           draggable="true"
           ondragstart="handleDragStart(event, '${player.id}')"
           onclick="openPlayerModal('${player.id}')"
           ondragover="handlePitchDragOver(event)"
           ondragleave="handlePitchDragLeave(event)"
           ondrop="handlePitchDrop(event, '${player.id}')"
           title="按住拖曳可與其他正選或後備對調 / 點擊查看詳細檔案">
        <div class="pitch-avatar" style="border: 2px solid ${roleStyle.border}; box-shadow: 0 0 8px ${roleStyle.border}88;">
          <img src="${photo}" alt="" />
          <span class="pitch-role-badge" style="background: ${roleStyle.bg}; color: ${roleStyle.text}; font-weight: 800; border: 1px solid #fff;">
            ${slot.role}
          </span>
        </div>
        <div class="pitch-label">
          ${player.name} <span style="color: var(--accent-gold);">(${player.ovr})</span>
        </div>
      </div>
    `;
  }).join("");
}

function renderRosterAvatarGrid() {
  const container = document.getElementById("roster-container");
  const counter = document.getElementById("squad-counter-badge");
  if (!container || !gameState.squad) return;

  const startersCount = gameState.squad.filter(p => p.isStarter).length;
  if (counter) counter.innerText = `${startersCount} / ${gameState.squad.length} 名正選`;

  let html = "";
  gameState.squad.forEach(p => {
    const photo = getPlayerAvatarSrc(p);
    const stamina = getPlayerStamina(p);
    const posColor = p.pos === 'GK' ? '#eab308' : p.pos === 'DF' ? '#3b82f6' : p.pos === 'MF' ? '#10b981' : '#ef4444';
    const staminaColor = stamina > 60 ? 'var(--accent-green)' : stamina > 35 ? 'var(--accent-gold)' : 'var(--accent-red)';

    let listBadgeHtml = "";
    if (p.isTransferListed) {
      listBadgeHtml = `<span style="position: absolute; bottom: 4px; right: 4px; font-size: 9px; background: rgba(249, 115, 22, 0.95); color: #fff; padding: 1px 4px; border-radius: 3px; font-weight: bold; border: 1px solid #ffd8a8; z-index: 10;">售</span>`;
    } else if (p.isLoanListed) {
      listBadgeHtml = `<span style="position: absolute; bottom: 4px; right: 4px; font-size: 9px; background: rgba(14, 165, 233, 0.95); color: #fff; padding: 1px 4px; border-radius: 3px; font-weight: bold; border: 1px solid #91d5ff; z-index: 10;">租</span>`;
    }

    html += `
      <div class="avatar-player-card ${p.isStarter ? 'is-starter' : ''}"
           draggable="true"
           ondragstart="handleDragStart(event, '${p.id}')"
           onclick="openPlayerModal('${p.id}')"
           ondragover="handlePitchDragOver(event)"
           ondragleave="handlePitchDragLeave(event)"
           ondrop="handlePitchDrop(event, '${p.id}')"
           title="點擊檢視詳細數據、合約與訓練 · 按住可拖至球場換人"
           style="min-width: 95px; padding: 8px 6px; position: relative;">
        <span class="card-pos-pill" style="background: \${posColor}; color: \${p.pos === 'MF' || p.pos === 'GK' ? '#000' : '#fff'};">${p.detailPos || p.pos}</span>
        <span class="card-status-dot ${p.isStarter ? 'active' : 'inactive'}"></span>

        <div class="avatar-img-box ${p.isStarter ? 'starter-border' : 'sub-border'}">
          <img src="${photo}" alt="" />
        </div>

        <div class="card-player-name" style="margin-top: 4px;">${p.name}</div>

        <div style="font-size: 11px; font-weight: 800; color: var(--accent-gold); margin-top: 2px;">
          ${p.ovr} <span style="font-size: 9px; color: var(--text-muted); font-weight: normal;">OVR</span>
        </div>

        <div style="display: flex; align-items: center; justify-content: center; gap: 3px; font-size: 10px; font-weight: 700; color: ${staminaColor}; margin-top: 2px;">
          <span>⚡</span><span>${stamina}%</span>
        </div>

        <div style="margin-top: 4px; font-size: 9px; font-weight: bold; padding: 1px 6px; border-radius: 4px; ${p.isStarter ? 'background: rgba(0,230,118,0.15); color: var(--accent-green);' : 'background: rgba(255,255,255,0.06); color: var(--text-muted);'}">
          ${p.isStarter ? '正選' : '後備'}
        </div>
        ${listBadgeHtml}
      </div>
    `;
  });

  container.innerHTML = html;
}

function handleDragStart(e, playerId) {
  draggedPlayerId = playerId;
  const player = gameState.squad.find(p => p.id === playerId);
  if (player && e.dataTransfer) {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", playerId);

    const badge = document.createElement("div");
    badge.style.cssText = "position: absolute; top: -1000px; padding: 6px 12px; background: #00e676; color: #000; font-weight: bold; border-radius: 8px; font-size: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.5); z-index: 99999;";
    badge.innerText = `[${player.detailPos || player.pos}] ${player.name} (${player.ovr})`;
    document.body.appendChild(badge);
    e.dataTransfer.setDragImage(badge, 15, 15);
    setTimeout(() => document.body.removeChild(badge), 100);
  }
}

function handlePitchDragOver(e) {
  e.preventDefault();
  if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
  const node = e.currentTarget;
  if (node) node.classList.add("drag-over");
}

function handlePitchDragLeave(e) {
  const node = e.currentTarget;
  if (node) node.classList.remove("drag-over");
}

function handlePitchDrop(e, targetStarterId) {
  e.preventDefault();
  const node = e.currentTarget;
  if (node) node.classList.remove("drag-over");

  const incomingId = draggedPlayerId || (e.dataTransfer ? e.dataTransfer.getData("text/plain") : null);
  if (!incomingId || incomingId === targetStarterId) return;

  const incomingPlayer = gameState.squad.find(p => p.id === incomingId);
  const targetPlayer = gameState.squad.find(p => p.id === targetStarterId);

  if (incomingPlayer && targetPlayer) {
    if (incomingPlayer.isStarter && targetPlayer.isStarter) {
      const idxA = gameState.squad.findIndex(p => p.id === incomingId);
      const idxB = gameState.squad.findIndex(p => p.id === targetStarterId);
      if (idxA !== -1 && idxB !== -1) {
        const temp = gameState.squad[idxA];
        gameState.squad[idxA] = gameState.squad[idxB];
        gameState.squad[idxB] = temp;
        showToast(`🔄 場上位置對調：${incomingPlayer.name} ⇄ ${targetPlayer.name}`);
      }
    } else {
      const tempStatus = incomingPlayer.isStarter;
      incomingPlayer.isStarter = targetPlayer.isStarter;
      incomingPlayer.starter = incomingPlayer.isStarter;
      targetPlayer.isStarter = tempStatus;
      targetPlayer.starter = tempStatus;

      const idxIn = gameState.squad.findIndex(p => p.id === incomingId);
      const idxTar = gameState.squad.findIndex(p => p.id === targetStarterId);
      if (idxIn !== -1 && idxTar !== -1) {
        const temp = gameState.squad[idxIn];
        gameState.squad[idxIn] = gameState.squad[idxTar];
        gameState.squad[idxTar] = temp;
      }
      if (!incomingPlayer.isStarter && !targetPlayer.isStarter) {
        showToast(`🔄 後備順序對調：${incomingPlayer.name} ⇄ ${targetPlayer.name}`);
      } else {
        showToast(`🔄 正選換人成功：${incomingPlayer.name} ⇄ ${targetPlayer.name}`);
      }
    }
  } else if (incomingPlayer && !targetPlayer) {
    incomingPlayer.isStarter = true;
    incomingPlayer.starter = true;
    showToast(`✅ ${incomingPlayer.name} 已指派上陣`);
  }

  renderSquad();
  setupCurrentMatchUI();
}

function toggleStarterModal(playerId) {
  const p = gameState.squad.find(item => item.id === playerId);
  if (!p) return;

  const currentStarters = gameState.squad.filter(item => item.isStarter);
  if (!p.isStarter && currentStarters.length >= 11) {
    showToast("⚠️ 正選已滿 11 人！請先將其他球員換為後備。");
    return;
  }

  p.isStarter = !p.isStarter;
  p.starter = p.isStarter;

  renderSquad();
  openPlayerModal(playerId);
  setupCurrentMatchUI();
  showToast(`${p.isStarter ? "✅" : "⏸️"} ${p.name} 已設為 ${p.isStarter ? "正選" : "後備"}`);
}

function trainPlayerModal(playerId) {
  const p = gameState.squad.find(item => item.id === playerId);
  if (!p) return;

  if (p.energy < 15) {
    showToast("⚠️ 球員過度疲倦，請先進行水療復原！");
    return;
  }

  if (p.ovr >= p.pot) {
    showToast("ℹ️ 球員已達到天賦潛力極限！");
    return;
  }

  p.energy = Math.max(0, p.energy - 15);
  const trainingLvl = gameState.facilities.find(f => f.id === "training").level;

  // 建議 1: 漏水突發事件扣減訓練效率
  let efficiency = 1.0;
  if (gameState.leakageWeeks > 0) {
    efficiency = 0.5;
    showToast("⚠️ 訓練中心漏水未修復，訓練效率降低 50%！");
  }

  let boost = 1 + (trainingLvl - 1) * 0.2;
  boost = boost * efficiency;

  // 建議 2: 頂級訓練中心 Lv.3 解鎖位置專項加練
  let focusBonus = 1.0;
  if (trainingLvl >= 3) {
    if ((p.pos === "FW" && p.focus === "attack") || ((p.pos === "DF" || p.pos === "GK") && p.focus === "defense")) {
      focusBonus = 2.0; // 位置專項加練，漲點速度加倍！
      showToast("🎯 觸發專業位置專項加練：漲點速度加倍！");
    }
  }

  if (p.focus === "attack") p.att = Math.min(p.pot, p.att + Math.round(2 * boost * focusBonus));
  else if (p.focus === "defense") p.def = Math.min(p.pot, p.def + Math.round(2 * boost * focusBonus));
  else {
    p.att = Math.min(p.pot, p.att + Math.round(1 * boost));
    p.def = Math.min(p.pot, p.def + Math.round(1 * boost));
  }

  // 建議 2: 頂級訓練中心 Lv.5 特技覺醒
  if (trainingLvl >= 5 && p.age <= 21 && !p.hasAwakened) {
    if (Math.random() < 0.05) {
      p.hasAwakened = true;
      const extraTraits = [
        "⚡ 邊路快馬 (突破速度加成)",
        "🎯 致命終結 (射門轉化率極高)",
        "🛡️ 禁區鐵閘 (攔截解圍成功率高)",
        "🫀 跑不死 (體能消耗減少 30%)",
        "🪄 組織大腦 (傳球視野加成)"
      ];
      const newTrait = extraTraits[Math.floor(Math.random() * extraTraits.length)];
      p.trait = newTrait;
      alert(`✨ 【年輕天才特技覺醒！】\n${p.name} 在皇家科技訓練中心覺醒了隨機特技：${newTrait}！`);
    }
  }

  p.ovr = Math.min(p.pot, Math.round((p.att + p.def) / 2));
  if (p.attributes) {
    p.attributes.technique = Math.min(20, p.attributes.technique + 1);
    p.attributes.stamina = Math.min(20, p.attributes.stamina + 1);
  }

  // 觸發每日特訓任務
  if (gameState.dailyTasks) {
    const dailyTrain = gameState.dailyTasks.find(t => t.id === "daily_train");
    if (dailyTrain && !dailyTrain.claimed) {
      dailyTrain.progress = 1;
    }
  }

  renderSquad();
  openPlayerModal(playerId);
  setupCurrentMatchUI();
  showToast(`⚡ ${p.name} 完成專項加練！能力提升至 ${p.ovr}`);
}

function autoSelectBestLineup() {
  if (!gameState.squad || gameState.squad.length === 0) return;

  gameState.squad.forEach(p => {
    p.isStarter = false;
    p.starter = false;
  });

  const slots = FORMATIONS[currentFormationKey] || FORMATIONS["4-3-3"];
  const unselected = [...gameState.squad];
  const selected = [];

  const gks = unselected.filter(p => p.pos === "GK").sort((a, b) => b.ovr - a.ovr);
  if (gks.length > 0) {
    selected.push(gks[0]);
    unselected.splice(unselected.indexOf(gks[0]), 1);
  }

  slots.slice(1).forEach(slot => {
    const broad = slot.role.includes("B") ? "DF" : slot.role.includes("M") ? "MF" : "FW";
    let matched = unselected.filter(p => p.pos === broad).sort((a, b) => b.ovr - a.ovr);
    const pick = matched.length > 0 ? matched[0] : unselected.sort((a, b) => b.ovr - a.ovr)[0];
    if (pick) {
      selected.push(pick);
      unselected.splice(unselected.indexOf(pick), 1);
    }
  });

  while (selected.length < 11 && unselected.length > 0) {
    selected.push(unselected.shift());
  }

  selected.forEach(p => {
    p.isStarter = true;
    p.starter = true;
  });

  renderSquad();
  setupCurrentMatchUI();
  showToast(`⚡ 已依【${currentFormationKey}】自動排入最強 11 人！`);
}

function healAllSquad() {
  if (gameState.cash < 2000) {
    showToast("⚠️ 球會資金不足以支付水療 (\$2,000)！");
    return;
  }
  gameState.cash -= 2000;
  gameState.squad.forEach(p => p.energy = 100);
  updateHeaderUI();
  renderSquad();
  showToast("🧘 全隊球員體能已完全恢復！");
}

/* =========================================================================
   10. 賽程模擬與財務收支扣除
   ========================================================================= */

function generateSeasonSchedule() {
  gameState.schedule = [];
  const baseDate = new Date(gameState.currentYear || 2026, 7, 15);

  const teams = [{ isUser: true, name: gameState.custom.club, badge: gameState.custom.badge }];
  OPPONENTS_DATA.forEach(opp => {
    teams.push({ isUser: false, id: opp.id, name: opp.name, badge: opp.badge });
  });

  const numTeams = teams.length;
  const numRounds = numTeams - 1;
  const matchesPerRound = numTeams / 2;

  const rounds = [];
  for (let r = 0; r < numRounds; r++) {
    rounds[r] = [];
    for (let m = 0; m < matchesPerRound; m++) {
      const home = (r + m) % (numTeams - 1);
      let away = (numTeams - 1 - m + r) % (numTeams - 1);
      if (m === 0) {
        away = numTeams - 1;
      }
      rounds[r].push({ home: teams[home], away: teams[away] });
    }
  }

  for (let r = 0; r < numRounds; r++) {
    const roundNumber = r + 1;
    const matchDate = new Date(baseDate);
    matchDate.setDate(baseDate.getDate() + r * 7);
    const dateStr = `${matchDate.getFullYear()}/${String(matchDate.getMonth() + 1).padStart(2, '0')}/${String(matchDate.getDate()).padStart(2, '0')}`;

    let userFixture = null;
    let otherFixtures = [];

    rounds[r].forEach(match => {
      if (match.home.isUser || match.away.isUser) {
        userFixture = match;
      } else {
        otherFixtures.push(match);
      }
    });

    const isHome = userFixture.home.isUser;
    const oppTeamObj = isHome ? userFixture.away : userFixture.home;
    const opponent = OPPONENTS_DATA.find(opp => opp.id === oppTeamObj.id);

    gameState.schedule.push({
      round: roundNumber,
      date: dateStr,
      opponent: opponent,
      isHome: isHome,
      played: false,
      homeScore: null,
      awayScore: null,
      fixtures: otherFixtures
    });
  }
}

function renderScheduleTimeline() {
  const container = document.getElementById("schedule-timeline-container");
  if (!container) return;
  container.innerHTML = "";

  // Apply calendar grid style dynamically
  container.style.display = "grid";
  container.style.gridTemplateColumns = "repeat(auto-fill, minmax(130px, 1fr))";
  container.style.gap = "10px";
  container.style.maxHeight = "480px";
  container.style.overflowY = "auto";

  gameState.schedule.forEach(item => {
    const isCur = item.round === gameState.currentRound && !item.played;
    const div = document.createElement("div");

    // Day Card styling
    div.style.background = isCur ? "rgba(255, 209, 92, 0.08)" : "rgba(255, 255, 255, 0.02)";
    div.style.border = isCur ? "1px solid var(--accent-gold)" : "1px solid var(--border-glass)";
    div.style.borderRadius = "10px";
    div.style.padding = "10px";
    div.style.display = "flex";
    div.style.flexDirection = "column";
    div.style.justifyContent = "space-between";
    div.style.aspectRatio = "1 / 1";
    div.style.transition = "all 0.2s ease";
    if (isCur) {
      div.style.boxShadow = "0 0 10px rgba(255, 209, 92, 0.2)";
    }

    let scoreTxt = `<span style="color: var(--text-muted); font-size: 11px;">未開賽</span>`;
    if (item.played) {
      const userScore = item.isHome ? item.homeScore : item.awayScore;
      const oppScore = item.isHome ? item.awayScore : item.homeScore;
      let outcomeText = "";
      let outcomeColor = "";

      if (userScore > oppScore) {
        outcomeText = "勝";
        outcomeColor = "var(--accent-green)";
      } else if (userScore < oppScore) {
        outcomeText = "負";
        outcomeColor = "var(--accent-red)";
      } else {
        outcomeText = "和";
        outcomeColor = "#8a99ad";
      }

      scoreTxt = `
        <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
          <span style="font-weight: 900; color: ${outcomeColor}; font-size: 14px;">${outcomeText} ${userScore}:${oppScore}</span>
          <span style="font-size: 9px; color: var(--text-muted);">(${item.homeScore}:${item.awayScore})</span>
        </div>
      `;
    } else if (isCur) {
      scoreTxt = `<span style="color: var(--accent-gold); font-weight: 800; font-size: 11px;">即將上演 🔥</span>`;
    }

    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-weight: 800; font-size: 12px; color: ${isCur ? 'var(--accent-gold)' : '#fff'};">W${item.round}</span>
        <span style="color: var(--text-muted); font-size: 10px;">${item.date.split('/')[1] + '/' + item.date.split('/')[2]}</span>
      </div>
      <div style="text-align: center; margin: 4px 0; font-size: 11px; font-weight: bold; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${item.opponent.badge} ${item.opponent.name}">
        <span>${item.isHome ? '🏠' : '✈️'} ${item.opponent.badge}${item.opponent.name}</span>
      </div>
      <div style="text-align: center; margin-top: auto;">
        ${scoreTxt}
      </div>
    `;
    container.appendChild(div);
  });
}

function initLeagueTable() {
  gameState.leagueTable = [];
  gameState.leagueTable.push({
    name: gameState.custom.club,
    isUser: true,
    p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0
  });

  OPPONENTS_DATA.forEach(opp => {
    gameState.leagueTable.push({
      name: opp.name,
      isUser: false,
      p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0
    });
  });
  renderLeagueTable();
}

function renderLeagueTable() {
  gameState.leagueTable.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    return b.gf - a.gf;
  });

  const tbody = document.getElementById("league-table-body");
  if (!tbody) return;
  tbody.innerHTML = "";

  gameState.leagueTable.forEach((row, idx) => {
    const tr = document.createElement("tr");
    if (row.isUser) tr.className = "user-row";

    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>${row.name} ${row.isUser ? '★' : ''}</td>
      <td>${row.p}</td>
      <td>${row.w}</td>
      <td>${row.d}</td>
      <td>${row.l}</td>
      <td>${row.gf}-${row.ga}</td>
      <td>${row.gd > 0 ? '+' + row.gd : row.gd}</td>
      <td style="font-weight: 800; color: var(--accent-gold);">${row.pts}</td>
    `;
    tbody.appendChild(tr);
  });
}


let simInterval = null;

function setupCurrentMatchUI() {
  const curMatch = gameState.schedule.find(m => m.round === gameState.currentRound);
  if (!curMatch) {
    const com = document.getElementById("match-commentary");
    if (com) com.innerText = `🏆 ${gameState.currentYear} 賽季已圓滿結束！請點擊下方按鈕結算並進入新賽季。`;
    const btn = document.getElementById("btn-play-match");
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = "🏆 結算本季並進入新賽季";
      btn.classList.add("btn-proceed-active");
    }
    return;
  }

  const dateBadge = document.getElementById("match-date-badge");
  if (dateBadge) dateBadge.innerText = curMatch.date;

  const starters = gameState.squad.filter(p => p.isStarter);
  const myPwr = starters.length > 0 ? Math.round(starters.reduce((acc, p) => acc + p.ovr, 0) / starters.length) : 0;
  const oppPwr = randomInt(72, 83);

  if (curMatch.isHome) {
    document.getElementById("match-home-badge").innerText = gameState.custom.badge;
    document.getElementById("match-home-name").innerText = gameState.custom.club;
    document.getElementById("match-home-pwr").innerText = `正選總評: ${myPwr}`;

    document.getElementById("match-away-badge").innerText = curMatch.opponent.badge;
    document.getElementById("match-away-name").innerText = curMatch.opponent.name;
    document.getElementById("match-away-pwr").innerText = `球隊實力: ${oppPwr}`;
  } else {
    document.getElementById("match-home-badge").innerText = curMatch.opponent.badge;
    document.getElementById("match-home-name").innerText = curMatch.opponent.name;
    document.getElementById("match-home-pwr").innerText = `球隊實力: ${oppPwr}`;

    document.getElementById("match-away-badge").innerText = gameState.custom.badge;
    document.getElementById("match-away-name").innerText = gameState.custom.club;
    document.getElementById("match-away-pwr").innerText = `正選總評: ${myPwr}`;
  }
}

// ✅ 1. 陣型相剋矩陣 (放喺函數出面)
const FORMATION_COUNTER = {
  "4-3-3": { "3-5-2": 1.10, "4-4-2": 0.95 },
  "4-4-2": { "4-3-3": 1.10, "3-5-2": 0.95 },
  "3-5-2": { "4-4-2": 1.10, "4-3-3": 0.95 }
};

// ✅ 1. 開賽儀式感短片（1.2秒自動淡出，讓玩家清楚知道比賽已正式開始）
function playMatchKickoffBanner(roundNum, opponentName) {
  const old = document.getElementById("kickoff-banner-overlay");
  if (old) old.remove();

  const banner = document.createElement("div");
  banner.id = "kickoff-banner-overlay";
  banner.style.cssText = `
    position: fixed; inset: 0; z-index: 9998;
    background: rgba(8, 15, 30, 0.88); backdrop-filter: blur(4px);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    color: #fff; transition: opacity 0.35s ease; pointer-events: none;
  `;
  banner.innerHTML = `
    <div style="font-size:13px; letter-spacing:3px; color:#38bdf8; font-weight:800;">MATCH DAY · 第 ${roundNum} 輪</div>
    <div style="font-size:28px; font-weight:900; color:#eab308; margin:8px 0;">⚔️ ${gameState.custom.club} VS ${opponentName}</div>
    <div style="font-size:14px; color:#4ade80; font-weight:700;">📢 裁判鳴哨，上半場正式開波！</div>
  `;
  document.body.appendChild(banner);

  setTimeout(() => {
    banner.style.opacity = "0";
    setTimeout(() => banner.remove(), 380);
  }, 1100);
}

// ✅ 2. 計算即時陣容實戰戰力（供上半場開賽 & 半場換人/改陣後重算）
function calcLiveTeamPower(starters, oppForm, isHome) {
  let total = 0;
  starters.forEach(player => {
    let eff = player.ovr || 50;
    const curEnergy = player.energy !== undefined ? player.energy : 100;
    const fitMult = curEnergy >= 70 ? 1.0 : Math.max(0.55, 1 - ((70 - curEnergy) / 100) * 0.75);
    eff *= fitMult;
    eff *= 1 + ((player.condition || 5) - 5) * 0.03;
    if (player.actualPlayedPos && player.pos !== player.actualPlayedPos) eff *= 0.7;
    if (player.age && player.age > 28) eff += 2;
    total += eff;
  });

  let pwr = total / Math.max(1, starters.length);
  const myForm = typeof currentFormationKey !== "undefined" ? currentFormationKey : "4-3-3";
  if (FORMATION_COUNTER[myForm] && FORMATION_COUNTER[myForm][oppForm]) {
    pwr *= FORMATION_COUNTER[myForm][oppForm];
  }
  if (isHome) pwr *= 1.05;
  return pwr;
}

// ✅ 3. 半場休息更衣室面板（支援即時換人最多 3 人 ＋ 切換陣型 ＋ 調整下半場戰術心態）
function openHalfTimeModal(userGoals, oppGoals, oppName, onResume) {
  const old = document.getElementById("halftime-tactics-modal");
  if (old) old.remove();

  let subsUsed = 0;
  const maxSubs = 3;
  let selectedMentality = "balanced";

  const overlay = document.createElement("div");
  overlay.id = "halftime-tactics-modal";
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 9999;
    background: rgba(5, 10, 22, 0.90); backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center; padding: 14px;
  `;

  const renderInner = () => {
    const curStarters = gameState.squad.filter(p => p.isStarter);
    const curSubs = gameState.squad.filter(p => !p.isStarter);

    const starterOpts = curStarters.map(p =>
      `<option value="${p.id}">[${p.detailPos || p.pos}] ${p.name} · OVR ${p.ovr} · ⚡${p.energy}%</option>`
    ).join("");

    const subOpts = curSubs.length > 0
      ? curSubs.map(p => `<option value="${p.id}">[${p.detailPos || p.pos}] ${p.name} · OVR ${p.ovr} · ⚡${p.energy}%</option>`).join("")
      : `<option value="">（無可用後備球員）</option>`;

    overlay.innerHTML = `
      <div style="background:#0f172a; border:2px solid #eab308; border-radius:14px; max-width:560px; width:100%; padding:20px; color:#fff; box-shadow:0 0 30px rgba(0,0,0,0.8);">
        <div style="text-align:center; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:12px; margin-bottom:14px;">
          <div style="font-size:12px; color:#38bdf8; font-weight:800;">☕ 半場休息 (45') · 更衣室戰術指令</div>
          <div style="font-size:22px; font-weight:900; color:#eab308; margin-top:4px;">
            ${gameState.custom.club} ${userGoals} - ${oppGoals} ${oppName}
          </div>
        </div>

        <!-- 1. 下半場陣型 & 心態 -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:14px;">
          <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:10px;">
            <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:6px;">📋 切換下半場陣型</label>
            <select id="ht-formation-select" style="width:100%; background:#1e293b; color:#fff; border:1px solid #334155; padding:7px; border-radius:6px; font-weight:bold;">
              <option value="4-3-3" ${currentFormationKey === "4-3-3" ? "selected" : ""}>4-3-3（剋 3-5-2）</option>
              <option value="4-4-2" ${currentFormationKey === "4-4-2" ? "selected" : ""}>4-4-2（剋 4-3-3）</option>
              <option value="3-5-2" ${currentFormationKey === "3-5-2" ? "selected" : ""}>3-5-2（剋 4-4-2）</option>
            </select>
          </div>
          <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:10px;">
            <label style="font-size:11px; color:#94a3b8; display:block; margin-bottom:6px;">🔥 下半場戰術心態</label>
            <select id="ht-mentality-select" style="width:100%; background:#1e293b; color:#fff; border:1px solid #334155; padding:7px; border-radius:6px; font-weight:bold;">
              <option value="attack" ${selectedMentality === "attack" ? "selected" : ""}>🔥 全力進攻（攻+30% / 守-15%）</option>
              <option value="balanced" ${selectedMentality === "balanced" ? "selected" : ""}>⚖️ 均衡控場（攻守平衡）</option>
              <option value="defend" ${selectedMentality === "defend" ? "selected" : ""}>🛡️ 穩守反擊（守+30% / 攻-15%）</option>
            </select>
          </div>
        </div>

        <!-- 2. 半場即時換人 -->
        <div style="background:rgba(0,230,118,0.05); border:1px solid rgba(0,230,118,0.25); border-radius:10px; padding:12px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:12px; font-weight:800; color:#4ade80;">🔄 半場換人調動（換入滿血後備可即時提升戰力）</span>
            <span style="font-size:11px; color:#eab308; font-weight:bold;">已換 ${subsUsed} / ${maxSubs} 人</span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
            <div>
              <label style="font-size:10px; color:#f87171;">⬇️ 換出正選：</label>
              <select id="ht-sub-out" style="width:100%; background:#0f172a; color:#fff; border:1px solid #334155; padding:6px; border-radius:6px; font-size:11px; margin-top:3px;">
                ${starterOpts}
              </select>
            </div>
            <div>
              <label style="font-size:10px; color:#4ade80;">⬆️ 換入後備：</label>
              <select id="ht-sub-in" style="width:100%; background:#0f172a; color:#fff; border:1px solid #334155; padding:6px; border-radius:6px; font-size:11px; margin-top:3px;">
                ${subOpts}
              </select>
            </div>
          </div>
          <button id="ht-btn-do-sub" class="btn btn-secondary" style="width:100%; padding:7px; font-size:12px;" ${subsUsed >= maxSubs || curSubs.length === 0 ? "disabled" : ""}>
            🔄 執行換人
          </button>
        </div>

        <button id="ht-btn-resume" class="btn btn-primary" style="width:100%; padding:12px; font-size:14px; font-weight:800;">
          ▶ 確認指令，開展下半場 (45' → 90')
        </button>
      </div>
    `;

    document.getElementById("ht-formation-select").onchange = (e) => {
      currentFormationKey = e.target.value;
      const mainSel = document.getElementById("formation-select");
      if (mainSel) mainSel.value = currentFormationKey;
      if (typeof renderSquad === "function") renderSquad();
    };

    document.getElementById("ht-mentality-select").onchange = (e) => {
      selectedMentality = e.target.value;
    };

    const subBtn = document.getElementById("ht-btn-do-sub");
    if (subBtn) {
      subBtn.onclick = () => {
        if (subsUsed >= maxSubs) return;
        const outId = document.getElementById("ht-sub-out").value;
        const inId = document.getElementById("ht-sub-in").value;
        const pOut = gameState.squad.find(p => p.id === outId);
        const pIn = gameState.squad.find(p => p.id === inId);
        if (!pOut || !pIn) return;

        pOut.isStarter = false; pOut.starter = false;
        pIn.isStarter = true; pIn.starter = true;
        subsUsed++;
        if (typeof renderSquad === "function") renderSquad();
        showToast(`🔄 半場換人：${pIn.name} (⚡${pIn.energy}%) 入替 ${pOut.name}！`);
        renderInner();
      };
    }

    document.getElementById("ht-btn-resume").onclick = () => {
      overlay.remove();
      onResume(selectedMentality);
    };
  };

  document.body.appendChild(overlay);
  renderInner();
}

// ✅ 全新 FM 2D 實戰跑位與三段式入球軌跡引擎 (v4)
function startMatchSimulation() {
  if (gameState.currentRound > gameState.totalRounds) {
    openSeasonSummaryModal();
    return;
  }

  const starters = gameState.squad.filter(p => p.isStarter);
  if (starters.length !== 11) {
    showToast(`⚠️ 正選名單必須剛好為 11 人！目前為 ${starters.length} 人。`, "error");
    return;
  }

  if (typeof resetWeeklyAndDailyTasks === "function") {
    resetWeeklyAndDailyTasks();
  }

  const btn = document.getElementById("btn-play-match");
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = "⏳ 比賽進行中...";
    btn.classList.remove("btn-proceed-active");
  }

  const commentary = document.getElementById("match-commentary");
  if (commentary) commentary.innerHTML = "📢 裁判一聲哨響，上半場正式開球！";

  const canvas = document.getElementById("pitch-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width || 500;
  const H = canvas.height || 150;

  // 1. 計算我方實戰戰力並扣減一次體力（保留完整數值系統）
  let myPwr = 0;
  const medLvl = gameState.facilities.find(f => f.id === "medical")?.level || 1;

  starters.forEach(player => {
    let playerEff = player.ovr || 50;
    const curEnergy = player.energy !== undefined ? player.energy : 100;
    const fitMult = curEnergy >= 70 ? 1.0 : Math.max(0.55, 1 - ((70 - curEnergy) / 100) * 0.75);
    playerEff *= fitMult;

    const conditionModifier = 1 + ((player.condition || 5) - 5) * 0.03;
    playerEff *= conditionModifier;

    if (player.actualPlayedPos && player.pos !== player.actualPlayedPos) playerEff *= 0.7;
    if (player.age && player.age > 28) playerEff += 2;
    myPwr += playerEff;

    const staminaAttr = (player.attributes && player.attributes.stamina) ? player.attributes.stamina : 10;
    const medReduction = (medLvl - 1) * 1.5;
    const loss = Math.max(6, Math.round(18 - staminaAttr * 0.4 - medReduction));
    player.energy = Math.max(10, curEnergy - loss);
  });
  myPwr = myPwr / 11;

  // 2. 取得本輪賽事與正確主客場方向（curMatch.isHome === true 代表我方在左邊！）
  const curMatch = gameState.schedule.find(m => m.round === gameState.currentRound);
  const isUserOnLeft = curMatch ? !!curMatch.isHome : true;

  let oppPwr = 75;
  if (curMatch && curMatch.opponent && curMatch.opponent.squad && curMatch.opponent.squad.length > 0) {
    const oppStarters = curMatch.opponent.squad.filter(p => p.isStarter);
    const pool = oppStarters.length >= 11 ? oppStarters.slice(0, 11) : curMatch.opponent.squad.slice(0, 11);
    oppPwr = pool.reduce((s, p) => s + (p.ovr || 75), 0) / pool.length;
  }

  const myForm = typeof currentFormationKey !== "undefined" ? currentFormationKey : "4-3-3";
  const oppForm = (curMatch && curMatch.opponent && curMatch.opponent.formation) ? curMatch.opponent.formation : "4-4-2";
  if (FORMATION_COUNTER[myForm] && FORMATION_COUNTER[myForm][oppForm]) {
    myPwr *= FORMATION_COUNTER[myForm][oppForm];
  }
  if (isUserOnLeft) myPwr *= 1.05;
  else oppPwr *= 1.05;

  // 3. 將 FORMATIONS 陣型精準映射到橫向 2D 球場（並綁定真實球員與號碼）
  function buildTeamDots(formationKey, onLeft, playerList) {
    const slots = FORMATIONS[formationKey] || FORMATIONS["4-3-3"];
    return slots.map((slot, idx) => {
      const p = playerList[idx] || { number: idx + 1, name: `球員 ${idx + 1}`, pos: slot.role === "GK" ? "GK" : "MF" };
      // slot.top: 82(龍門) -> 16(前鋒)；映射到左隊 x: 26 -> 238
      const rawX = slot.role === "GK" ? 26 : 45 + ((82 - slot.top) / 70) * 195;
      const rawY = 16 + (slot.left / 100) * (H - 32);
      const baseX = onLeft ? rawX : (W - rawX);
      const baseY = onLeft ? rawY : (H - rawY);
      return {
        idx,
        player: p,
        role: slot.role,
        isGK: slot.role === "GK",
        baseX,
        baseY,
        x: baseX,
        y: baseY,
        tx: baseX,
        ty: baseY
      };
    });
  }

  const oppPlayerPool = (curMatch && curMatch.opponent && curMatch.opponent.squad) ? curMatch.opponent.squad : [];
  const myDots = buildTeamDots(myForm, isUserOnLeft, starters);
  const oppDots = buildTeamDots(oppForm, !isUserOnLeft, oppPlayerPool);

  const leftDots = isUserOnLeft ? myDots : oppDots;
  const rightDots = isUserOnLeft ? oppDots : myDots;

  // 4. 比賽狀態與物理動畫變數
  let minute = 0;
  let userGoals = 0;
  let oppGoals = 0;
  window.lastMatchEvents = [];
  let matchEnded = false;
  let possession = "left"; // "left" | "right"
  let carrierDot = leftDots[6];

  const ball = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2 };

  // 入球三段式動畫狀態機：null -> "pass" (助攻傳波+射手插上) -> "shot" (弧線射門) -> "celebrate" (入網慶祝)
  let goalSeq = null;
  let goalBannerText = "";
  let goalBannerTimer = 0;

  // 繪製乾淨嘅 2D 綠茵草地與球網
  function drawCleanTurf() {
    ctx.fillStyle = "#1b4332";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#24553f";
    for (let i = 0; i < 10; i += 2) {
      ctx.fillRect((W / 10) * i, 0, W / 10, H);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(15, 10, W - 30, H - 20);

    // 中線與中圈
    ctx.beginPath();
    ctx.moveTo(W / 2, 10);
    ctx.lineTo(W / 2, H - 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 24, 0, Math.PI * 2);
    ctx.stroke();

    // 左右禁區
    ctx.strokeRect(15, H / 2 - 40, 48, 80);
    ctx.strokeRect(15, H / 2 - 22, 18, 44);
    ctx.strokeRect(W - 63, H / 2 - 40, 48, 80);
    ctx.strokeRect(W - 33, H / 2 - 22, 18, 44);

    // 左右球門網
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(15, H / 2 - 16); ctx.lineTo(8, H / 2 - 16); ctx.lineTo(8, H / 2 + 16); ctx.lineTo(15, H / 2 + 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W - 15, H / 2 - 16); ctx.lineTo(W - 8, H / 2 - 16); ctx.lineTo(W - 8, H / 2 + 16); ctx.lineTo(W - 15, H / 2 + 16);
    ctx.stroke();
  }

  // 每幀更新 22 名球員嘅真實戰術跑位（無原地亂震！）
  function updatePositions() {
    const ballProgress = (ball.x - W / 2) / (W / 2); // -1 (左禁區) ~ +1 (右禁區)

    const updateTeam = (dots, isLeft) => {
      const attacking = (possession === "left" && isLeft) || (possession === "right" && !isLeft);

      // 搵出最接近足球嘅防守球員去逼搶
      let presserIdx = -1;
      if (!attacking) {
        let bestDist = Infinity;
        dots.forEach((d, i) => {
          if (d.isGK) return;
          const dist = Math.hypot(d.x - ball.x, d.y - ball.y);
          if (dist < bestDist) { bestDist = dist; presserIdx = i; }
        });
      }

      dots.forEach((d, i) => {
        if (goalSeq && d === goalSeq.scorerDot) {
          // 射手衝入對手禁區接應射門！
          d.tx = goalSeq.shotX;
          d.ty = goalSeq.shotY;
        } else if (goalSeq && d === goalSeq.assisterDot) {
          // 助攻者喺禁區頂策應
          d.tx = goalSeq.passX;
          d.ty = goalSeq.passY;
        } else if (d.isGK) {
          // 龍門隨球上下封位，射門時飛身撲救
          d.tx = d.baseX;
          const targetY = (goalSeq && goalSeq.phase === "shot" && Math.abs(goalSeq.goalX - d.baseX) < 60)
            ? goalSeq.goalY
            : (H / 2 + (ball.y - H / 2) * 0.25);
          d.ty = Math.max(H / 2 - 14, Math.min(H / 2 + 14, targetY));
        } else if (i === presserIdx && !goalSeq) {
          // 最近波嘅防守球員主動上前逼搶
          d.tx = d.baseX + (ball.x - d.baseX) * 0.55;
          d.ty = d.baseY + (ball.y - d.baseY) * 0.55;
        } else {
          // 整體陣型隨控球權與球位平滑前壓／回防
          const pushShift = ballProgress * 85 + (attacking ? (isLeft ? 28 : -28) : (isLeft ? -18 : 18));
          const yShift = (ball.y - H / 2) * 0.22;
          d.tx = Math.max(36, Math.min(W - 36, d.baseX + pushShift));
          d.ty = Math.max(16, Math.min(H - 16, d.baseY + yShift));
        }

        // 平滑跑動插值（速度自然、絕不抽搐）
        const runSpeed = (goalSeq && d === goalSeq.scorerDot) ? 0.14 : 0.065;
        d.x += (d.tx - d.x) * runSpeed;
        d.y += (d.ty - d.y) * runSpeed;
      });
    };

    updateTeam(leftDots, true);
    updateTeam(rightDots, false);

    // 更新足球物理軌跡
    if (goalSeq) {
      if (goalSeq.phase === "pass") {
        // 階段 1：助攻者傳球到插上嘅射手腳下
        goalSeq.t += 0.055;
        const t = Math.min(1, goalSeq.t);
        ball.x = goalSeq.passX + (goalSeq.scorerDot.x - goalSeq.passX) * t;
        ball.y = goalSeq.passY + (goalSeq.scorerDot.y - goalSeq.passY) * t;
        if (t >= 1) {
          goalSeq.phase = "shot";
          goalSeq.t = 0;
          goalSeq.shotFromX = ball.x;
          goalSeq.shotFromY = ball.y;
        }
      } else if (goalSeq.phase === "shot") {
        // 階段 2：射手起腳，足球劃出弧線直飛對方網窩！
        goalSeq.t += 0.045;
        const t = Math.min(1, goalSeq.t);
        const cx = (goalSeq.shotFromX + goalSeq.goalX) / 2;
        const cy = (goalSeq.shotFromY + goalSeq.goalY) / 2 - 22;
        ball.x = (1 - t) * (1 - t) * goalSeq.shotFromX + 2 * (1 - t) * t * cx + t * t * goalSeq.goalX;
        ball.y = (1 - t) * (1 - t) * goalSeq.shotFromY + 2 * (1 - t) * t * cy + t * t * goalSeq.goalY;
        goalSeq.trail.push({ x: ball.x, y: ball.y });
        if (t >= 1) {
          goalSeq.phase = "celebrate";
          goalSeq.t = 0;
          goalBannerText = goalSeq.banner;
          goalBannerTimer = 65;
        }
      } else if (goalSeq.phase === "celebrate") {
        goalSeq.t += 0.03;
        if (goalSeq.t >= 1) {
          goalSeq = null;
          ball.x = W / 2; ball.y = H / 2;
          ball.tx = W / 2; ball.ty = H / 2;
        }
      }
    } else if (carrierDot) {
      // 正常傳切：足球飛向持球球員腳下
      ball.tx = carrierDot.x + (possession === "left" ? 6 : -6);
      ball.ty = carrierDot.y;
      ball.x += (ball.tx - ball.x) * 0.14;
      ball.y += (ball.ty - ball.y) * 0.14;
    }
  }

  function drawFrame() {
    drawCleanTurf();

    // 畫出助攻傳球虛線與金色射門弧線軌跡
    if (goalSeq) {
      if (goalSeq.phase === "pass") {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(goalSeq.passX, goalSeq.passY);
        ctx.lineTo(ball.x, ball.y);
        ctx.stroke();
        ctx.restore();
      }
      if (goalSeq.trail && goalSeq.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 215, 64, 0.9)";
        ctx.lineWidth = 3.5;
        ctx.shadowColor = "#ffd15c";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(goalSeq.trail[0].x, goalSeq.trail[0].y);
        for (let i = 1; i < goalSeq.trail.length; i++) {
          ctx.lineTo(goalSeq.trail[i].x, goalSeq.trail[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }
    }

    // 畫雙方 22 名球員（帶背號＋清晰邊框）
    const drawTeamDots = (dots, fillColor, textColor) => {
      dots.forEach(d => {
        const isHighlight = goalSeq && (d === goalSeq.scorerDot || d === goalSeq.assisterDot);
        ctx.save();
        ctx.fillStyle = d.isGK ? "#10b981" : fillColor;
        ctx.beginPath();
        ctx.arc(d.x, d.y, isHighlight ? 7.5 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isHighlight ? "#ffffff" : "rgba(0,0,0,0.85)";
        ctx.lineWidth = isHighlight ? 2 : 1.2;
        ctx.stroke();

        ctx.fillStyle = d.isGK ? "#000" : textColor;
        ctx.font = "bold 7.5px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(d.player.number || (d.idx + 1)), d.x, d.y + 0.5);
        ctx.restore();
      });
    };

    drawTeamDots(leftDots, "#ffd15c", "#000");  // 主隊（左）：金黃
    drawTeamDots(rightDots, "#38bdf8", "#000"); // 客隊（右）：天藍

    // 畫足球
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // 入球慶祝橫幅直接疊加於球場上
    if (goalBannerTimer > 0) {
      goalBannerTimer--;
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(W * 0.12, 12, W * 0.76, 26);
      ctx.strokeStyle = "#ffd15c";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(W * 0.12, 12, W * 0.76, 26);
      ctx.fillStyle = "#ffd15c";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(goalBannerText, W / 2, 25);
      ctx.restore();
    }
  }

  // 啟動 60fps 實時跑位循環
  function animLoop() {
    updatePositions();
    drawFrame();
    if (!matchEnded || goalSeq || goalBannerTimer > 0) {
      requestAnimationFrame(animLoop);
    } else {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = "⚔️ 開展本週賽事";
        btn.classList.add("btn-proceed-active");
      }
      if (typeof finishMatch === "function") {
        finishMatch(userGoals, oppGoals);
      }
    }
  }
  requestAnimationFrame(animLoop);

  // 5. 比賽事件與傳切調度（每 1.8 秒推進 15 分鐘，每 0.6 秒傳一次波）
  if (typeof clearInterval === "function") clearInterval(simInterval);
  let subTick = 0;

  simInterval = setInterval(() => {
    subTick++;

    // 非入球鏡頭時：球喺隊友之間流暢傳遞（模擬實戰滲透）
    if (!goalSeq && subTick % 3 !== 0) {
      const teamDots = possession === "left" ? leftDots : rightDots;
      const outfield = teamDots.slice(1);
      carrierDot = outfield[randomInt(0, outfield.length - 1)];
      if (Math.random() < 0.25) {
        possession = possession === "left" ? "right" : "left";
      }
      return;
    }

    if (goalSeq) return; // 等入球鏡頭播完先繼續推進時間

    minute += 15;

    // 入球事件判定
    if (Math.random() < 0.38) {
      const userScored = Math.random() * (myPwr + 10) > Math.random() * (oppPwr + 10);
      const scoringSide = userScored ? (isUserOnLeft ? "left" : "right") : (isUserOnLeft ? "right" : "left");
      const scoringDots = scoringSide === "left" ? leftDots : rightDots;
      possession = scoringSide;

      // 優先揀前鋒/中場入波、中場/翼鋒助攻
      const fwDots = scoringDots.filter(d => !d.isGK && (d.role.includes("ST") || d.role.includes("W")));
      const mfDots = scoringDots.filter(d => !d.isGK && d.role.includes("M"));
      const scorerPool = fwDots.length > 0 ? fwDots : scoringDots.slice(1);
      const scorerDot = scorerPool[randomInt(0, scorerPool.length - 1)];

      const assistPool = mfDots.filter(d => d !== scorerDot);
      const fallbackAssist = scoringDots.slice(1).filter(d => d !== scorerDot);
      const assisterDot = assistPool.length > 0
        ? assistPool[randomInt(0, assistPool.length - 1)]
        : fallbackAssist[randomInt(0, fallbackAssist.length - 1)];

      // 100% 射向【對方】龍門！（左隊射右網 W-11，右隊射左網 11）
      const targetGoalX = scoringSide === "left" ? (W - 11) : 11;
      const targetGoalY = H / 2 + randomInt(-11, 11);
      const shotX = scoringSide === "left" ? (W - 68) : 68;
      const shotY = H / 2 + randomInt(-26, 26);
      const passX = scoringSide === "left" ? (W - 145) : 145;
      const passY = H / 2 + randomInt(-38, 38);

      if (userScored) {
        userGoals++;
        window.lastMatchEvents.push({
          minute,
          isUser: true,
          scorerId: scorerDot.player.id,
          scorerName: scorerDot.player.name,
          assisterId: assisterDot.player.id,
          assisterName: assisterDot.player.name
        });
        if (commentary) {
          commentary.innerHTML = `⚽ <b>${minute}' GOAL!!</b> 【${scorerDot.player.name}】接應【${assisterDot.player.name}】妙傳插上禁區破網！ (${userGoals} - ${oppGoals})`;
        }
      } else {
        oppGoals++;
        window.lastMatchEvents.push({
          minute,
          isUser: false,
          scorerId: scorerDot.player.id,
          scorerName: scorerDot.player.name,
          assisterName: assisterDot.player.name
        });
        if (commentary) {
          commentary.innerHTML = `🚨 <b>${minute}' 對手破門！</b> 【${scorerDot.player.name}】接應【${assisterDot.player.name}】直線抽射入網！ (${userGoals} - ${oppGoals})`;
        }
      }

      goalSeq = {
        phase: "pass",
        t: 0,
        assisterDot,
        scorerDot,
        passX,
        passY,
        shotX,
        shotY,
        goalX: targetGoalX,
        goalY: targetGoalY,
        trail: [],
        banner: `⚽ ${minute}' GOAL! ${scorerDot.player.name} (助攻: ${assisterDot.player.name})`
      };
    } else {
      // 普通攻防拉鋸
      possession = Math.random() < (myPwr / (myPwr + oppPwr))
        ? (isUserOnLeft ? "left" : "right")
        : (isUserOnLeft ? "right" : "left");
      const activeDots = possession === "left" ? leftDots : rightDots;
      carrierDot = activeDots[randomInt(3, 10)];

      if (commentary) {
        const msgs = [
          `🏃 <b>${minute}'</b> 雙方陣型緊湊推進，中場展開短傳滲透！`,
          `🛡️ <b>${minute}'</b> 邊路傳中入禁區，被防守中堅搶先頭槌解圍。`,
          `⚡ <b>${minute}'</b> 中場攔截成功，全隊隨即壓上發動快速反擊！`
        ];
        commentary.innerHTML = msgs[randomInt(0, msgs.length - 1)];
      }
    }

    if (minute >= 90) {
      clearInterval(simInterval);
      matchEnded = true;
    }
  }, 600);
}


// ✅ 【HD 高清重繪 + 射門進球動畫】
function drawPitch(ctx, bx, by, showGoalText = false) {
  const canvas = ctx.canvas;

  // 1. 啟用 HD 像素適配（解決低清核突問題）
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
  }

  const w = rect.width;
  const h = rect.height;

  // 2. 繪製精美草地
  ctx.fillStyle = "#1e3f20"; // 暗綠色背景
  ctx.fillRect(0, 0, w, h);

  // 繪製草皮淺綠色條紋
  ctx.fillStyle = "#244b26";
  const stripeWidth = w / 6;
  for (let i = 0; i < 6; i += 2) {
    ctx.fillRect(i * stripeWidth, 0, stripeWidth, h);
  }

  // 3. 繪製球場白線
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 1.5;

  // 邊線
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // 中線與中圈
  ctx.beginPath();
  ctx.moveTo(w / 2, 10);
  ctx.lineTo(w / 2, h - 10);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 35, 0, Math.PI * 2);
  ctx.stroke();

  // 左側禁區 (我方球門)
  ctx.strokeRect(10, h / 2 - 40, 35, 80);
  // 右側禁區 (對方球門)
  ctx.strokeRect(w - 45, h / 2 - 40, 35, 80);

  // 4. 繪製兩隊球員位置 (不再使用粗糙圓點，改為高畫質有陰影的精緻小圓鈕)
  const starters = gameState.squad.filter(p => p.isStarter);
  starters.forEach((p, idx) => {
    // 簡單模擬球員在左半場
    const px = 40 + (idx % 4) * 35;
    const py = 25 + (idx % 3) * 50;

    ctx.save();
    ctx.shadowBlur = 4;
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.fillStyle = "#f59e0b"; // 我方亮黃色
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 模擬對手球員在右半場
  for (let i = 0; i < 11; i++) {
    const ox = w - 40 - (i % 4) * 35;
    const oy = 25 + (i % 3) * 50;
    ctx.save();
    ctx.shadowBlur = 4;
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.fillStyle = "#38bdf8"; // 對手亮藍色
    ctx.beginPath();
    ctx.arc(ox, oy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. 繪製足球（白球帶黑影）
  ctx.save();
  ctx.shadowBlur = 8;
  ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // 足球表皮細節
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.restore();

  // 6. 震撼的 「GOAL!!」 螢幕文字特效
  if (showGoalText) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(10, 10, w - 20, h - 20); // 背景微暗

    ctx.fillStyle = "#f59e0b"; // 閃耀黃金字
    ctx.font = "italic bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#f59e0b";

    // 每半秒閃爍一次
    if (Math.floor(Date.now() / 300) % 2 === 0) {
      ctx.fillText("⚽ GOAL !!!", w / 2, h / 2);
    } else {
      ctx.fillText("🔥 GOAL !!!", w / 2, h / 2);
    }
    ctx.restore();
  }
}


// ✅ 統一每週基礎收入公式（供比賽結算與財務頁共用）
function getWeeklyFinanceBreakdown(matchResult = "draw") {
  const stadiumLvl = gameState.facilities.find(f => f.id === "stadium")?.level || 1;
  const sponsorLvl = gameState.facilities.find(f => f.id === "sponsor")?.level || 1;
  const rep = gameState.reputation || 1200;

  // 聯賽轉播＋商業贊助（每週穩定入帳，開局約 $103,000）
  const tvSponsor = Math.round(65000 + rep * 25 + sponsorLvl * 8000);
  // 門票基礎收入（開局 $10,000，每升一級 +$8,000）
  const ticketIncome = 10000 + (stadiumLvl - 1) * 8000;
  // 賽果獎金
  let resultBonus = 0;
  if (matchResult === "win") resultBonus = 20000;
  else if (matchResult === "draw") resultBonus = 8000;

  return {
    tvSponsor,
    ticketIncome,
    resultBonus,
    totalIncome: tvSponsor + ticketIncome + resultBonus
  };
}


function finishMatch(userGoals, oppGoals) {
  const curMatch = gameState.schedule.find(m => m.round === gameState.currentRound);
  curMatch.played = true;

  if (curMatch.isHome) {
    curMatch.homeScore = userGoals;
    curMatch.awayScore = oppGoals;
  } else {
    curMatch.homeScore = oppGoals;
    curMatch.awayScore = userGoals;
  }

  const stadiumLvl = gameState.facilities.find(f => f.id === "stadium").level;

  // ✅ 【替換】賽後體力恢復（正選已在比賽中扣減，僅替補與未出賽球員恢復）
  // 建議 1: 票價定價權 (Stadium level >= 3)
  let ticketMultiplier = 1.0;
  let repMultiplier = 1.0;
  if (stadiumLvl >= 3) {
    if (gameState.pricingMode === "high") {
      ticketMultiplier = 1.8; // 門票收入大增
      repMultiplier = 0.5;    // 聲望增長速度變慢
      showToast("📢 本週實行高票價，門票收益大增，但主場士氣加成變低！");
      // 高票價導致主場大勝但士氣加成變低
      gameState.squad.forEach(p => { if (p.isStarter) p.morale = "一般"; });
    } else {
      ticketMultiplier = 0.7; // 門票收入略降
      repMultiplier = 1.5;    // 平民票價：每週聲望增長 +50%
      showToast("📢 本週平民票價：座無虛席！球迷聲望增長 +50%，且主場比賽勝率獲得額外士氣加成！");
      gameState.squad.forEach(p => { if (p.isStarter) p.morale = "極度高昂"; });
    }
  }

  // ✅ 替換原本嘅 matchReward 與 sponsorIncome，保留下面原有嘅票價/公關/商業計算
  const matchOutcome = userGoals > oppGoals ? "win" : (userGoals === oppGoals ? "draw" : "loss");
  const fin = getWeeklyFinanceBreakdown(matchOutcome);

  let matchReward = Math.round((fin.ticketIncome + fin.resultBonus) * ticketMultiplier);
  const sponsorIncome = fin.tvSponsor;

  // 建議 3: 公關經理 (PR Manager) 加成
  const prManager = gameState.staff.find(s => s.id === "staff_pr");
  let commercialMultiplier = 1.0;
  if (prManager) {
    commercialMultiplier += 0.15; // PR Manager bonus +15%
  }

  let totalMatchReward = Math.round(matchReward * commercialMultiplier);
  let totalSponsorIncome = Math.round(sponsorIncome * commercialMultiplier);

  // 建議 4: 商業副業被動收入與被動聲望
  let megastoreIncome = 0;
  let foodcourtIncome = 0;
  let museumRepGain = 0;

  const megastore = gameState.commercial.find(c => c.id === "megastore");
  if (megastore && megastore.level > 0) {
    megastoreIncome = Math.min(50000, gameState.reputation * 4 * megastore.level);
  }
  const foodcourt = gameState.commercial.find(c => c.id === "foodcourt");
  if (foodcourt && foodcourt.level > 0) {
    foodcourtIncome = stadiumLvl * 4000 * foodcourt.level;
  }
  const museum = gameState.commercial.find(c => c.id === "museum");
  if (museum && museum.level > 0) {
    museumRepGain = 100 * museum.level;
  }

  // 職員週薪扣減
  const totalStaffWage = gameState.staff.reduce((sum, s) => sum + s.wage, 0);

  const totalWeeklyWage = gameState.squad.reduce((sum, p) => sum + (p.wage || 1000), 0) + gameState.reserves.reduce((sum, p) => sum + (p.wage || 800), 0);
  const totalYouthExpense = gameState.youthFacilities.reduce((sum, f) => sum + f.weeklyExpense, 0);

  const netWeeklyCash = totalMatchReward + totalSponsorIncome + megastoreIncome + foodcourtIncome - totalWeeklyWage - totalYouthExpense - totalStaffWage;

  gameState.cash = Math.max(0, gameState.cash + netWeeklyCash);

  // ✅ 替補與未出賽球員賽後體力恢復（不需呼叫 getStarters）
  gameState.squad.forEach(p => {
    if (!p.isStarter) {
      p.energy = Math.min(100, (p.energy ?? 100) + randomInt(15, 25));
    }
  });


  // 每週聲望結算 (包括歷史博物館 & 票價政策)
  let reputationGain = 0;
  if (userGoals > oppGoals) reputationGain = 100;
  else if (userGoals === oppGoals) reputationGain = 30;
  else reputationGain = 10;

  reputationGain = Math.round((reputationGain + museumRepGain) * repMultiplier);
  gameState.reputation = Math.max(100, gameState.reputation + reputationGain);

  // 建議 1: 隨機突發基建事件 (每週結算後 20% 機率觸發)
  if (Math.random() < 0.40) {
    setTimeout(() => { triggerRandomEvent(); }, 2000);
  }

  // 隨機事件倒數計
  if (gameState.leakageWeeks > 0) {
    gameState.leakageWeeks--;
    if (gameState.leakageWeeks === 0) {
      showToast("🔧 訓練中心漏水問題已排除，加練效率恢復 100%！");
    }
  }

  updateTeamStats(gameState.custom.club, userGoals, oppGoals);
  updateTeamStats(curMatch.opponent.name, oppGoals, userGoals);
  // ✅ 【新增】累計生涯勝場、入球與零封
  const st = ensureCareerStats();
  if (userGoals > oppGoals) st.totalWins++;
  st.totalGoals += userGoals;
  if (oppGoals === 0) st.totalCleanSheets++;

  simulateOtherLeagueMatches(curMatch.opponent.name);
  processPostMatchGrowth(userGoals, oppGoals);

  // === 董事會任務自動推進 ===
  if (gameState.tasks) {
    // 1. 每週勝仗任務
    const winTask = gameState.tasks.find(t => t.id === "first_win");
    if (winTask && userGoals > oppGoals && !winTask.claimed) {
      winTask.progress = 1;
    }

    // 2. 零封對手任務
    const cleanTask = gameState.tasks.find(t => t.id === "clean_sheet");
    if (cleanTask && oppGoals === 0 && !cleanTask.claimed) {
      cleanTask.progress = 1;
    }

    // 3. 提拔青訓小將出戰正選
    const youthTask = gameState.tasks.find(t => t.id === "field_youth");
    const starters = gameState.squad.filter(p => p.isStarter);
    const hasYouthStarter = starters.some(p => p.age <= 18 || p.isYouth);
    if (youthTask && hasYouthStarter && !youthTask.claimed) {
      youthTask.progress = 1;
    }

    // 4. 累積勝場里程碑
    const streakTask = gameState.tasks.find(t => t.id === "win_streak");
    if (streakTask && userGoals > oppGoals && !streakTask.claimed) {
      streakTask.progress = Math.min(streakTask.target, streakTask.progress + 1);
    }

    // 5. 聯賽前四名里程碑
    const topFourTask = gameState.tasks.find(t => t.id === "top_four");
    const myRank = gameState.leagueTable.findIndex(t => t.name === gameState.custom.club);
    if (topFourTask && myRank !== -1 && myRank < 4 && !topFourTask.claimed) {
      topFourTask.progress = 1;
    }
  }

  gameState.currentRound++;

  if (gameState.currentRound === 9) {
    setTimeout(() => {
      generateYouthIntake(true);
      showToast("🌱 10月份青訓學院年度新星報告送達！");
    }, 1200);
  }

  const reservesReport = simulateReservesWeeklyMatch();
  if (reservesReport && reservesReport.growthLog.length > 0) {
    const reportList = document.getElementById("report-players-list");
    if (reportList) {
      const divider = document.createElement("div");
      divider.style.cssText = "margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--accent-gold); color: var(--accent-gold); font-weight: bold;";
      divider.innerText = `🛡️ ${reservesReport.score}`;
      reportList.appendChild(divider);

      reservesReport.growthLog.forEach(msg => {
        const item = document.createElement("div");
        item.style.cssText = "font-size: 12px; color: var(--accent-green); padding: 2px 0;";
        item.innerText = `📈 預備隊以賽代練：${msg}`;
        reportList.appendChild(item);
      });
    }
  }

  renderScheduleTimeline();
  renderLeagueTable();
  updateHeaderUI();
  setupCurrentMatchUI();

  // 喺 finishMatch() 最後加入：
  updateTaskProgress(); if (typeof recordWeeklyFinanceSnapshot === "function") recordWeeklyFinanceSnapshot();
  if (typeof updateWeeklyPlayerFormAndValues === "function") {
    updateWeeklyPlayerFormAndValues(userGoals, oppGoals);
  }
  if (typeof generateWeeklyTransferRumors === "function") {
    generateWeeklyTransferRumors();
  }

}



function updateTeamStats(teamName, myScore, oppScore) {
  const row = gameState.leagueTable.find(t => t.name === teamName);
  if (!row) return;

  row.p += 1;
  row.gf += myScore;
  row.ga += oppScore;
  row.gd = row.gf - row.ga;

  if (myScore > oppScore) {
    row.w += 1;
    row.pts += 3;
  } else if (myScore === oppScore) {
    row.d += 1;
    row.pts += 1;
  } else {
    row.l += 1;
  }
}

function simulateOtherLeagueMatches(playedOppName) {
  const curMatch = gameState.schedule.find(m => m.round === gameState.currentRound);
  if (!curMatch || !curMatch.fixtures) return;

  curMatch.fixtures.forEach(match => {
    const g1 = randomInt(0, 3);
    const g2 = randomInt(0, 3);

    match.homeScore = g1;
    match.awayScore = g2;

    updateTeamStats(match.home.name, g1, g2);
    updateTeamStats(match.away.name, g2, g1);
  });
}

// ✅ 完整版賽後報告：MVP + 入球助攻 + 全隊評分成長表 + 傷病與紅黃牌系統
function processPostMatchGrowth(uG, oG) {
  const reportList = document.getElementById("report-players-list");
  if (!reportList) return;
  reportList.innerHTML = "";

  // 稍微加寬賽後報告彈窗，令評分表格更易閱讀
  const reportCard = document.querySelector("#match-report-modal .modal-card");
  if (reportCard) reportCard.style.maxWidth = "640px";

  document.getElementById("report-match-score").innerText =
    `完賽比分：${uG} - ${oG} (${uG > oG ? "勝仗獲勝 🎉" : uG === oG ? "逼和對手 🤝" : "遺憾落敗 💔"})`;

  const events = Array.isArray(window.lastMatchEvents) ? window.lastMatchEvents : [];
  const starters = gameState.squad.filter(p => p.isStarter);
  const trainingLvl = (gameState.facilities?.find(f => f.id === "training") || { level: 1 }).level;
  const medicalLvl = (gameState.facilities?.find(f => f.id === "medical") || { level: 1 }).level;
  const growthMultiplier = 1 + (trainingLvl - 1) * 0.2;
  const defCoach = (gameState.staff || []).find(s => s.id === "staff_def");

  // 1. 先處理【原本已受傷／停賽】球員嘅本週康復倒數
  const recoveredNames = [];
  (gameState.squad || []).forEach(p => {
    if (!p.isStarter) {
      if (p.injuryWeeks > 0) {
        p.injuryWeeks--;
        if (p.injuryWeeks === 0) {
          p.injuryName = "";
          recoveredNames.push(`🏥 ${p.name} 傷癒復出`);
        }
      }
      if (p.suspendedWeeks > 0) {
        p.suspendedWeeks--;
        if (p.suspendedWeeks === 0) {
          recoveredNames.push(`✅ ${p.name} 停賽期滿解禁`);
        }
      }
    }
  });

  // 2. 計算今場 11 名正選嘅：入球、助攻、紅黃牌、受傷、評分與屬性成長
  const injuryPool = ["大腿拉傷", "腳踝輕微扭傷", "小腿抽筋勞損", "膝部撞傷", "腹股溝不適"];
  const disciplineLogs = [];
  const injuryLogs = [];

  const playerPerformances = starters.map(p => {
    const goals = events.filter(e => e.isUser && e.scorerId === p.id).length;
    const assists = events.filter(e => e.isUser && e.assisterId === p.id).length;

    // 2A. 紀律罰牌判定（黃牌／紅牌）
    let gotYellow = false;
    let gotRed = false;
    const cardRoll = Math.random();
    if (cardRoll < 0.022 && p.pos !== "GK") {
      gotRed = true;
      p.suspendedWeeks = (p.suspendedWeeks || 0) + 1;
      disciplineLogs.push(`🟥 <b>${p.name}</b> 嚴重犯規被直紅罰出場！（下場停賽 1 場）`);
    } else if (cardRoll < 0.125) {
      gotYellow = true;
      p.yellowCards = (p.yellowCards || 0) + 1;
      if (p.yellowCards >= 3) {
        p.yellowCards = 0;
        p.suspendedWeeks = (p.suspendedWeeks || 0) + 1;
        disciplineLogs.push(`🟨 <b>${p.name}</b> 領黃牌（累積滿 3 張黃牌 → 下場停賽 1 場！）`);
      } else {
        disciplineLogs.push(`🟨 <b>${p.name}</b> 領取黃牌一張（本季累積 ${p.yellowCards}/3 張）`);
      }
    }

    // 2B. 受傷判定（體力越低越易受傷，醫療中心等級降低風險）
    let gotInjured = false;
    const curEnergy = p.energy !== undefined ? p.energy : 100;
    let injuryChance = curEnergy < 50 ? 0.11 : curEnergy < 70 ? 0.05 : 0.018;
    injuryChance *= Math.max(0.45, 1 - (medicalLvl - 1) * 0.15);

    if (Math.random() < injuryChance) {
      gotInjured = true;
      const weeks = curEnergy < 50 ? randomInt(1, 2) : 1;
      const injName = injuryPool[randomInt(0, injuryPool.length - 1)];
      p.injuryWeeks = weeks;
      p.injuryName = injName;
      injuryLogs.push(`🏥 <b>${p.name}</b> 比賽中「${injName}」，需休戰 <b>${weeks} 週</b>！`);
    }

    // 2C. 計算今場實戰評分 (5.0 ~ 9.9)
    let rating = 6.4;
    if (uG > oG) rating += 0.6;
    else if (uG === oG) rating += 0.1;
    else rating -= 0.4;

    if (oG === 0 && (p.pos === "GK" || p.pos === "DF")) rating += 0.6;
    rating += goals * 1.1 + assists * 0.7;
    if (gotYellow) rating -= 0.3;
    if (gotRed) rating -= 1.4;
    rating += ((p.ovr || 70) - 70) * 0.02 + (Math.random() - 0.45) * 0.6;
    rating = Math.max(4.5, Math.min(9.9, Number(rating.toFixed(1))));
    p.recentForm = rating.toFixed(2);

    // 2D. 賽後屬性成長
    let defMultiplier = 1.0;
    if (p.pos === "DF" && defCoach) defMultiplier += 0.15;

    let statGainText = "平穩";
    let statGainColor = "#94a3b8";
    const oldOvr = p.ovr;

    if (p.ovr < p.pot && !gotInjured) {
      if (p.focus === "attack" && Math.random() < 0.65) {
        const gain = Math.max(1, Math.round(1 * growthMultiplier));
        p.att = Math.min(p.pot, p.att + gain);
        statGainText = `進攻 +${gain}`;
        statGainColor = "#4ade80";
      } else if (p.focus === "defense" && Math.random() < 0.65) {
        const gain = Math.max(1, Math.round(1 * growthMultiplier * defMultiplier));
        p.def = Math.min(p.pot, p.def + gain);
        statGainText = `防守 +${gain}`;
        statGainColor = "#4ade80";
      } else if (Math.random() < 0.5) {
        p.att = Math.min(p.pot, p.att + 1);
        statGainText = "綜合 +1";
        statGainColor = "#38bdf8";
      }
      p.ovr = Math.min(p.pot, Math.round((p.att + p.def) / 2));
      if (p.ovr > oldOvr) {
        statGainText += ` (OVR ${oldOvr}➔${p.ovr})`;
        statGainColor = "#eab308";
      }
    } else if (gotInjured) {
      statGainText = "受傷停訓";
      statGainColor = "#f87171";
    } else {
      statGainText = "已達上限";
    }

    return { player: p, goals, assists, gotYellow, gotRed, gotInjured, rating, statGainText, statGainColor };
  });

  // 3. 選出全場最佳球員 (MVP)
  const mvp = [...playerPerformances].sort((a, b) => {
    if (b.rating !== a.rating) return b.rating - a.rating;
    if (b.goals !== a.goals) return b.goals - a.goals;
    if (b.assists !== a.assists) return b.assists - a.assists;
    return (b.player.ovr || 0) - (a.player.ovr || 0);
  })[0];

  // --- 渲染區塊 1：🏅 全場最佳球員 (MVP) ---
  if (mvp) {
    reportList.insertAdjacentHTML("beforeend", `
      <div style="background:rgba(234,179,8,0.12); border:1px solid #eab308; border-radius:10px; padding:10px 14px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div style="font-size:11px; color:#eab308; font-weight:800;">🏅 全場最佳球員 (Man of the Match)</div>
          <div style="font-size:15px; color:#fff; font-weight:800; margin-top:2px;">
            ${mvp.player.name} <span style="font-size:11px; color:#38bdf8;">(${mvp.player.detailPos || mvp.player.pos} · OVR ${mvp.player.ovr})</span>
          </div>
          <div style="font-size:11px; color:#cbd5e1; margin-top:2px;">
            今場貢獻：<b>${mvp.goals}</b> 入球 · <b>${mvp.assists}</b> 助攻
          </div>
        </div>
        <div style="font-size:22px; font-weight:900; color:#4ade80; background:rgba(0,0,0,0.4); padding:6px 14px; border-radius:8px; border:1px solid rgba(74,222,128,0.4);">
          ${mvp.rating.toFixed(1)}
        </div>
      </div>
    `);
  }

  // --- 渲染區塊 2：⚽ 入球與助攻時間軸 ---
  const eventsHtml = events.length === 0
    ? `<div style="font-size:12px; color:var(--text-muted);">雙方今場互交白卷，未有入球紀錄。</div>`
    : events.map(e => e.isUser
      ? `<div style="font-size:12px; color:#4ade80; padding:2px 0;">⚽ <b>${e.minute}'</b> ${e.scorerName} <span style="color:#94a3b8;">(助攻: ${e.assisterName})</span></div>`
      : `<div style="font-size:12px; color:#f87171; padding:2px 0;">🚨 <b>${e.minute}'</b> 對手 ${e.scorerName} <span style="color:#94a3b8;">(助攻: ${e.assisterName})</span></div>`
    ).join("");

  reportList.insertAdjacentHTML("beforeend", `
    <div style="background:rgba(0,0,0,0.28); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:10px 12px; margin-bottom:10px;">
      <div style="font-size:11px; font-weight:800; color:#38bdf8; margin-bottom:5px;">⚽ 入球與助攻名單</div>
      ${eventsHtml}
    </div>
  `);

  // --- 渲染區塊 3：🏥 傷病與紀律（紅黃牌）紀錄 ---
  const allAlerts = [...injuryLogs, ...disciplineLogs, ...recoveredNames];
  const alertsHtml = allAlerts.length === 0
    ? `<div style="font-size:12px; color:#4ade80;">✅ 今場沒有球員受傷或領取紅黃牌，全隊紀律良好！</div>`
    : allAlerts.map(msg => `<div style="font-size:12px; color:#f1f5f9; padding:2px 0;">${msg}</div>`).join("");

  reportList.insertAdjacentHTML("beforeend", `
    <div style="background:rgba(239,68,68,0.07); border:1px solid rgba(239,68,68,0.28); border-radius:10px; padding:10px 12px; margin-bottom:12px;">
      <div style="font-size:11px; font-weight:800; color:#fca5a5; margin-bottom:5px;">🏥 傷病與紀律被罰紀錄</div>
      ${alertsHtml}
    </div>
  `);

  // --- 渲染區塊 4：📊 全場正選球員評分與成長明細表 ---
  const rowsHtml = playerPerformances
    .sort((a, b) => b.rating - a.rating)
    .map(item => {
      const p = item.player;
      const isMvp = mvp && mvp.player.id === p.id;
      const badges = [
        isMvp ? "🏅" : "",
        item.goals > 0 ? `⚽x${item.goals}` : "",
        item.assists > 0 ? `👟x${item.assists}` : "",
        item.gotYellow ? "🟨" : "",
        item.gotRed ? "🟥" : "",
        item.gotInjured ? "🏥" : ""
      ].filter(Boolean).join(" ");

      const rateColor = item.rating >= 7.8 ? "#4ade80" : item.rating >= 6.8 ? "#38bdf8" : item.rating >= 6.0 ? "#eab308" : "#f87171";
      const engColor = p.energy < 50 ? "#f87171" : p.energy < 75 ? "#eab308" : "#4ade80";

      return `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
          <td style="padding:6px 4px; font-weight:bold; color:#fff;">${p.name} <span style="font-size:10px; color:#94a3b8;">(${p.detailPos || p.pos})</span></td>
          <td style="padding:6px 4px; text-align:center; font-size:11px;">${badges || "-"}</td>
          <td style="padding:6px 4px; text-align:center; font-weight:900; color:${rateColor};">${item.rating.toFixed(1)}</td>
          <td style="padding:6px 4px; text-align:center; color:${engColor};">${p.energy}%</td>
          <td style="padding:6px 4px; text-align:right; color:${item.statGainColor}; font-weight:600;">${item.statGainText}</td>
        </tr>
      `;
    }).join("");

  reportList.insertAdjacentHTML("beforeend", `
    <div style="background:rgba(15,23,42,0.7); border:1px solid rgba(255,255,255,0.08); border-radius:10px; padding:10px; max-height:240px; overflow-y:auto;">
      <div style="font-size:11px; font-weight:800; color:var(--accent-gold); margin-bottom:6px;">📊 全場正選評分與成長明細</div>
      <table style="width:100%; border-collapse:collapse; font-size:11.5px;">
        <thead>
          <tr style="color:#94a3b8; border-bottom:1px solid rgba(255,255,255,0.12); text-align:left;">
            <th style="padding:4px;">球員</th>
            <th style="padding:4px; text-align:center;">事件</th>
            <th style="padding:4px; text-align:center;">評分</th>
            <th style="padding:4px; text-align:center;">體能</th>
            <th style="padding:4px; text-align:right;">成長數值</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `);

  document.getElementById("match-report-modal").style.display = "flex";
  renderSquad();
  if (typeof saveGame === "function") saveGame();
}

function closeReportModal() {
  document.getElementById("match-report-modal").style.display = "none";
}

/* =========================================================================
   11. 對手情報、設施管理與全局導航輔助
   ========================================================================= */

function renderOpponentsTab() {
  const container = document.getElementById("opponents-container");
  if (!container) return;
  container.innerHTML = "";

  OPPONENTS_DATA.forEach(opp => {
    const rel = getClubRelation(opp.name);
    const card = document.createElement("div");
    card.className = "opponent-card";
    card.style.borderLeftColor = opp.color;

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <span style="font-size: 24px;">${opp.badge}</span>
        <span style="font-size: 11px; font-weight: 800; color: ${opp.color}; background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 4px;">${opp.style}</span>
      </div>
      <div style="font-size: 15px; font-weight: 800; color: #fff;">${opp.name}</div>
      <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">🏟️ 主場：${opp.stadium}</div>
      <div style="font-size: 11px; font-weight: bold; color: ${rel.color}; margin-bottom: 6px;">外交關係：${rel.label} (${rel.score > 0 ? '+' + rel.score : rel.score})</div>
      <p style="font-size: 12px; color: #cbd5e1; line-height: 1.4; margin-bottom: 12px; flex: 1;">${opp.desc}</p>
      
      <button class="btn btn-primary" style="width: 100%; padding: 8px; font-size: 11px; font-weight: bold; background: ${opp.color}33; border: 1px solid ${opp.color}; color: #fff; border-radius: 6px;" onclick="viewOpponentClubRoster(${opp.id})">
        👥 進入球會查看成員名冊 (${opp.squad ? opp.squad.length : 0}人)
      </button>
    `;
    container.appendChild(card);
  });
}

function viewOpponentClubRoster(oppId) {
  const opp = OPPONENTS_DATA.find(x => x.id === oppId);
  if (!opp) return;

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  const title = document.getElementById("modal-player-title");
  if (!modal || !body) return;

  if (title) title.innerText = `${opp.badge} ${opp.name} - 球員名冊`;

  let squadListHtml = "";
  if (opp.squad && opp.squad.length > 0) {
    squadListHtml = opp.squad.map(p => {
      const photo = getPlayerAvatarSrc(p);
      const isScouted = p.scouted !== false;
      return `
        <div onclick="openPlayerModal('${p.id}')"
             style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: 8px; padding: 10px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; transition: all 0.2s;"
             onmouseover="this.style.background='rgba(255,255,255,0.08)'"
             onmouseout="this.style.background='rgba(255,255,255,0.03)'">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 50%; overflow: hidden; border: 1px solid var(--border-glass); background: #111;">
              <img src="${photo}" style="width: 100%; height: 100%; object-fit: cover;" />
            </div>
            <div>
              <div style="font-weight: bold; color: #fff; font-size: 13px;">${p.name} (${p.age}歲)</div>
              <div style="font-size: 11px; color: var(--text-muted); margin-top: 1px;">
                位置: <b style="color: #38bdf8;">${p.detailPos || p.pos}</b>
              </div>
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 11px; color: var(--text-muted);">能力評分</div>
            <div style="font-size: 13px; font-weight: bold; color: ${isScouted ? 'var(--accent-gold)' : '#64748b'};">
              ${isScouted ? p.ovr : '??'}
            </div>
          </div>
        </div>
      `;
    }).join("");
  } else {
    squadListHtml = `<div style="text-align: center; color: var(--text-muted); padding: 20px;">此球會暫無註冊球員。</div>`;
  }

  body.innerHTML = `
    <div style="padding: 16px; max-height: 70vh; overflow-y: auto; display: flex; flex-direction: column; gap: 10px;">
      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-glass); border-radius: 10px; padding: 12px; margin-bottom: 8px;">
        <div style="font-size: 12px; color: var(--text-muted);">🏟️ 主場球場: <b>${opp.stadium}</b></div>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">🎯 戰術風格: <b style="color: var(--accent-blue);">${opp.style}</b></div>
        <p style="font-size: 12px; color: #cbd5e1; margin-top: 6px; line-height: 1.4;">${opp.desc}</p>
      </div>
      <div style="font-size: 12px; font-weight: bold; color: var(--accent-gold); margin-bottom: 4px;">👥 註冊一線隊球員 (${opp.squad.length} 人)：</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px;">
        ${squadListHtml}
      </div>
    </div>
  `;

  modal.style.display = "flex";
}

function renderFacilities() {
  const container = document.getElementById("facilities-container");
  if (!container) return;
  container.innerHTML = "";

  gameState.facilities.forEach(f => {
    const card = document.createElement("div");
    card.className = "facility-card";

    let pricingControlHtml = "";
    if (f.id === "stadium" && f.level >= 3) {
      pricingControlHtml = `
        <div style="margin-top: 10px; padding: 10px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: 8px;">
          <div style="font-size: 11px; font-weight: bold; color: var(--accent-gold); margin-bottom: 6px;">🎫 票價定價權管理</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <button class="btn ${gameState.pricingMode === 'normal' ? 'btn-primary' : 'btn-secondary'}" style="font-size: 10px; padding: 4px;" onclick="setPricingMode('normal')">平民票價 (聲望+50%)</button>
            <button class="btn ${gameState.pricingMode === 'high' ? 'btn-primary' : 'btn-secondary'}" style="font-size: 10px; padding: 4px;" onclick="setPricingMode('high')">高定價 (收益x1.8)</button>
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <div style="font-weight: 700; color: #fff;">${f.name}</div>
          <span class="badge-pos" style="background: rgba(255,255,255,0.1);">Lv.${f.level} / ${f.maxLevel}</span>
        </div>
        <p style="font-size: 12px; color: var(--text-muted); line-height: 1.4; margin-bottom: 12px;">${f.desc}</p>
        ${pricingControlHtml}
      </div>
      <button class="btn btn-secondary" style="width: 100%; margin-top: 10px;" onclick="upgradeFacility('${f.id}')" ${f.level >= f.maxLevel ? 'disabled' : ''}>
        ${f.level >= f.maxLevel ? '已升至最高等級' : `升級建設 ($${f.cost.toLocaleString()})`}
      </button>
    `;
    container.appendChild(card);
  });
}

function upgradeFacility(id) {
  const f = gameState.facilities.find(x => x.id === id);
  if (!f || f.level >= f.maxLevel) return;

  if (gameState.cash < f.cost) {
    showToast("⚠️ 球會資金不足以支付工程擴建費用！");
    return;
  }

  gameState.cash -= f.cost;
  f.level++;
  f.cost = Math.round(f.cost * 1.5);

  updateHeaderUI();
  renderFacilities();
  showToast(`🏗️ ${f.name} 順利擴建升級至 Lv.${f.level}！`);
}

function switchTab(tabId) {
  document.querySelectorAll(".tab-pane").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-tab").forEach(el => el.classList.remove("active"));

  const targetPane = document.getElementById(tabId);
  if (targetPane) targetPane.classList.add("active");
  if (window.event && window.event.target) {
    window.event.target.classList.add("active");
  }

  if (tabId === "tab-youth") {
    renderYouthTab();
  } else if (tabId === "tab-opponents") {
    renderOpponentsTab();
  } else if (tabId === "tab-market") {
    renderGlobalMarket();
  } else if (tabId === "tab-finance" && typeof renderFinanceTab === "function") {
    renderFinanceTab();
  } else if (tabId === "tab-transfer-hub") {
    renderTransferHubTab();
  } else if (tabId === "tab-tasks") {
    if (typeof updateTaskProgress === "function") updateTaskProgress();
    renderTasksTab();
  } else if (tabId === "tab-facilities") {
    renderFacilities();
    renderCommercial();
    renderStaff();
  }
}

function updateHeaderUI() {
  const cashEl = document.getElementById("val-cash");
  const weekEl = document.getElementById("val-week");
  const repEl = document.getElementById("val-rep");
  const tokensEl = document.getElementById("val-scout-tokens");

  if (cashEl) cashEl.innerText = `$${gameState.cash.toLocaleString()}`;
  if (weekEl) weekEl.innerText = `第 ${gameState.currentRound} 週`;
  if (repEl) repEl.innerText = `${gameState.reputation.toLocaleString()} ★`;
  if (tokensEl) tokensEl.innerText = `${gameState.scoutTokens !== undefined ? gameState.scoutTokens : 3} 枚`;

  const curMatch = gameState.schedule.find(m => m.round === gameState.currentRound);
  const dateStr = curMatch ? curMatch.date : "2026/08/15";
  const leagueTag = document.getElementById("display-league-tag");
  if (leagueTag) {
    leagueTag.innerHTML = `${gameState.custom.country} · ${gameState.custom.league} | 📅 <b>${dateStr}</b>`;
  }

  const totalWage = (gameState.squad || []).reduce((sum, p) => sum + (p.wage || 1000), 0) +
    (gameState.reserves || []).reduce((sum, p) => sum + (p.wage || 800), 0);
  const wagePill = document.getElementById("val-total-wage");
  if (wagePill) {
    const wageStr = totalWage >= 10000 ? `$${(totalWage / 10000).toFixed(1)} 萬/週` : `$${totalWage.toLocaleString()} /週`;
    wagePill.innerText = wageStr;
    if (typeof saveGame === "function") saveGame();
  }
}

/* First renderTasksTab merged into the final main definition */

/* =========================================================================
   獨立分頁版：轉會交易、多方報價、財政預算與成交歷史管理中心 (Full Tab Hub)
   ========================================================================= */

// 轉會成交歷史紀錄庫 (若全域未定義則自動初始化)
if (!gameState.transferHistory) {
  gameState.transferHistory = [];
}

// 儲存目前正在詳細商討中的球員報價狀態
let currentHubNegotiation = null;

// 兼容舊按鈕呼叫
function openTransferHubModal() {
  switchTab("tab-transfer-hub");
}

// 主渲染函數：繪製整個轉會管理中心
function renderTransferHubTab() {
  const container = document.getElementById("transfer-hub-main-container");
  if (!container) return;

  // 若當前正在檢視特定球員的多方報價或還價，則渲染詳細商討視圖
  if (currentHubNegotiation) {
    renderHubMultiOffersView(container);
    return;
  }

  // 1. 計算球會財務與薪資預算指標 (Financial KPIs)
  const totalSquadWage = (gameState.squad || []).reduce((sum, p) => sum + (p.wage || 1000), 0) +
    (gameState.reserves || []).reduce((sum, p) => sum + (p.wage || 800), 0);
  const wageBudget = Math.round(gameState.reputation * 32 + 80000); // 依聲望計算薪資上限
  const wageLeft = wageBudget - totalSquadWage;
  const netTransferProfit = (gameState.transferHistory || []).reduce((sum, h) => sum + (h.type === "INCOME" ? h.fee : -h.fee), 0);

  // 2. 獲取所有掛牌出售或外借的自家球員
  const allMyPlayers = [...(gameState.squad || []), ...(gameState.reserves || [])];
  const listedPlayers = allMyPlayers.filter(p => p.isTransferListed || p.isLoanListed);

  let listedHtml = "";
  if (listedPlayers.length === 0) {
    listedHtml = `
      <div style="background: rgba(0,0,0,0.25); border: 1px dashed var(--border-glass); border-radius: 12px; padding: 28px; text-align: center;">
        <div style="font-size: 32px; margin-bottom: 8px;">🏷️</div>
        <div style="color: #fff; font-weight: bold; font-size: 14px; margin-bottom: 4px;">目前沒有任何掛牌球員</div>
        <div style="color: var(--text-muted); font-size: 12px;">
          你可以在「一隊主力」或「預備隊」點開球員檔案，開啟【🏷️ 掛牌出售】或【✈️ 掛牌外借】。<br>
          外部球會將在此處遞交包含<b>轉會費、出賽條款與二次轉會分成</b>的多方報價！
        </div>
      </div>
    `;
  } else {
    listedHtml = listedPlayers.map(p => {
      const photo = getPlayerAvatarSrc(p);
      const valFormatted = p.marketValue ? (p.marketValue >= 100000000 ? (p.marketValue / 100000000).toFixed(2) + " 億" : (p.marketValue / 10000).toFixed(0) + " 萬") : "50 萬";
      const wageFormatted = p.wage ? (p.wage / 10000).toFixed(1) + " 萬" : "1.2 萬";

      let badges = [];
      if (p.isTransferListed) badges.push('<span class="badge-pos" style="background: rgba(239,68,68,0.2); color: #ef4444; border: 1px solid #ef4444;">🏷️ 掛牌出售中</span>');
      if (p.isLoanListed) badges.push('<span class="badge-pos" style="background: rgba(59,130,246,0.2); color: #38bdf8; border: 1px solid #38bdf8;">✈️ 掛牌外借中</span>');

      const suitorCount = (p.ovr * 7 + p.age) % 3 + 2;

      return `
        <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: 10px; padding: 12px 16px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 14px; cursor: pointer;" onclick="openPlayerModal('${p.id}')">
            <div style="width: 48px; height: 48px; border-radius: 50%; overflow: hidden; border: 2px solid var(--accent-green); flex-shrink: 0; background: #111;">
              <img src="${photo}" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
            </div>
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="font-weight: 800; color: #fff; font-size: 15px;">${p.name}</span>
                <span class="pitch-role-badge" style="position: static; font-size: 10px;">${p.detailPos || p.pos}</span>
                <span style="font-size: 11px; color: var(--text-muted);">${p.age} 歲</span>
              </div>
              <div style="font-size: 12px; color: var(--text-muted); margin-top: 3px;">
                評分能力: <b style="color: var(--accent-gold); font-size: 13px;">${p.ovr}</b> · 身價估值: <b style="color: #38bdf8;">$${valFormatted}</b> · 當前週薪: <b>$${wageFormatted}</b>
              </div>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="display: flex; gap: 4px;">${badges.join(" ")}</div>
            <button class="btn btn-primary" style="font-size: 12px; padding: 8px 14px;" onclick="enterHubMultiOffers('${p.id}')">
              📩 處理買家報價單 (${suitorCount} 間球會有意) ➔
            </button>
            <button class="btn btn-secondary" style="font-size: 11px; padding: 8px 10px;" onclick="cancelAllListing('${p.id}')" title="撤銷出售與外借">
              ✕ 撤牌
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  // 3. 成交歷史紀錄表格 (Transfer History)
  let historyRows = "";
  if (gameState.transferHistory.length === 0) {
    historyRows = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 18px;">本賽季暫無轉會成交紀錄。</td></tr>`;
  } else {
    historyRows = gameState.transferHistory.map((item) => `
      <tr>
        <td style="color: var(--text-muted);">${item.date || '第 ' + item.round + ' 週'}</td>
        <td style="font-weight: bold; color: #fff;">${item.playerName} (${item.pos})</td>
        <td>
          <span style="font-size: 11px; font-weight: bold; padding: 2px 6px; border-radius: 4px; ${item.type === 'INCOME' ? 'background: rgba(0,230,118,0.15); color: var(--accent-green);' : 'background: rgba(239,68,68,0.15); color: var(--accent-red);'}">
            ${item.type === 'INCOME' ? '↗ 出售套現' : '↘ 簽約收購'}
          </span>
        </td>
        <td>${item.club}</td>
        <td style="font-weight: 800; color: ${item.type === 'INCOME' ? 'var(--accent-green)' : 'var(--accent-gold)'};">
          ${item.type === 'INCOME' ? '+' : '-'}$${item.fee.toLocaleString()}
          ${item.sellOn ? ` <span style="font-size: 10px; color: #38bdf8;">(${item.sellOn}% 分成)</span>` : ''}
        </td>
      </tr>
    `).join("");
  }

  // 4. 組合主工作台介面
  container.innerHTML = `
    <div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 20px;">
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px;">
          <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">💼 可用轉會資金</div>
          <div style="font-size: 22px; font-weight: 800; color: var(--accent-gold); margin-top: 4px;">$${gameState.cash.toLocaleString()}</div>
          <div style="font-size: 11px; color: var(--accent-green); margin-top: 2px;">隨時可用於收購球員或提供簽約金</div>
        </div>

        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px;">
          <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">📊 每週薪資支出 / 總預算</div>
          <div style="font-size: 20px; font-weight: 800; color: #38bdf8; margin-top: 4px;">
            $${(totalSquadWage / 10000).toFixed(1)}萬 <span style="font-size: 13px; color: var(--text-muted); font-weight: normal;">/ $${(wageBudget / 10000).toFixed(1)}萬</span>
          </div>
          <div style="font-size: 11px; color: ${wageLeft >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'}; margin-top: 2px;">
            剩餘可用薪資空間：$${wageLeft.toLocaleString()} / 週
          </div>
        </div>

        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px;">
          <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">📈 本季轉會淨收益 (盈虧)</div>
          <div style="font-size: 22px; font-weight: 800; color: ${netTransferProfit >= 0 ? 'var(--accent-green)' : 'var(--accent-red)'}; margin-top: 4px;">
            ${netTransferProfit >= 0 ? '+' : ''}$${netTransferProfit.toLocaleString()}
          </div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">累計共 ${gameState.transferHistory.length} 筆正式轉會</div>
        </div>

        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px;">
          <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">🏷️ 當前市場掛牌名單</div>
          <div style="font-size: 22px; font-weight: 800; color: #fff; margin-top: 4px;">${listedPlayers.length} 名球員</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">正在等待各家球會報價商討</div>
        </div>
      </div>

      <div style="margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="font-size: 15px; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 8px;">
            <span>🏷️ 當前掛牌球員與買家報價專區</span>
            <span style="font-size: 11px; background: rgba(0,230,118,0.15); color: var(--accent-green); padding: 2px 8px; border-radius: 10px;">
              ${listedPlayers.length} 名在榜
            </span>
          </div>
          <button class="btn btn-secondary" style="font-size: 11px; padding: 5px 12px;" onclick="renderTransferHubTab()">
            🔄 重新整理清單
          </button>
        </div>
        <div>${listedHtml}</div>
      </div>

      <div style="background: rgba(0, 0, 0, 0.2); border: 1px solid var(--border-glass); border-radius: 12px; padding: 16px;">
        <div style="font-size: 14px; font-weight: 800; color: #fff; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
          <span>📜 本賽季正式轉會成交歷史帳簿</span>
          <span style="font-size: 11px; color: var(--text-muted);">收支自動計入球會金庫</span>
        </div>
        <div style="overflow-x: auto;">
          <table class="data-table" style="width: 100%;">
            <thead>
              <tr>
                <th>賽期時間</th>
                <th>涉及球員</th>
                <th>轉會類別</th>
                <th>交易對象</th>
                <th>最終轉會費 (附加分成)</th>
              </tr>
            </thead>
            <tbody>${historyRows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}


function enterHubMultiOffers(playerId) {
  const allMyPlayers = [...(gameState.squad || []), ...(gameState.reserves || [])];
  const player = allMyPlayers.find(x => x.id === playerId);
  if (!player) return;

  const baseVal = player.marketValue || (player.ovr * 25000);
  const candidateClubs = [...OPPONENTS_DATA].sort(() => 0.5 - Math.random()).slice(0, randomInt(2, 4));

  const offers = candidateClubs.map((club) => {
    const priceFactor = 0.94 + (Math.random() * 0.28);
    const initialFee = Math.round((baseVal * priceFactor) / 10000) * 10000;
    const sellOnClause = randomInt(10, 25);
    const bonus = randomInt(1, 3) * 100000;

    return {
      clubId: club.id,
      clubName: club.name,
      clubBadge: club.badge,
      clubColor: club.color,
      offeredFee: initialFee,
      baseFee: initialFee,
      sellOnPct: sellOnClause,
      bonusClause: bonus,
      status: "待處理"
    };
  });

  currentHubNegotiation = {
    playerId: player.id,
    playerName: player.name,
    playerPos: player.detailPos || player.pos,
    baseVal: baseVal,
    selectedOfferIndex: null,
    offers: offers
  };

  renderTransferHubTab();
}

function renderHubMultiOffersView(container) {
  const neg = currentHubNegotiation;

  if (neg.selectedOfferIndex !== null) {
    renderHubSingleOfferDetail(container);
    return;
  }

  const cardsHtml = neg.offers.map((item, idx) => {
    let statusBadge = `<span style="font-size: 11px; padding: 3px 8px; border-radius: 4px; background: rgba(255,255,255,0.06); color: var(--text-muted);">🕒 ${item.status}</span>`;
    if (item.status === "對方已同意條款") {
      statusBadge = `<span style="font-size: 11px; padding: 3px 8px; border-radius: 4px; background: rgba(0,230,118,0.2); color: var(--accent-green); border: 1px solid var(--accent-green);">✅ 對方已同意條款</span>`;
    } else if (item.status === "談判破裂 (已撤回)") {
      statusBadge = `<span style="font-size: 11px; padding: 3px 8px; border-radius: 4px; background: rgba(239,68,68,0.2); color: var(--accent-red); border: 1px solid var(--accent-red);">❌ 已退出競爭</span>`;
    }

    return `
      <div style="background: rgba(15, 23, 42, 0.8); border: 1px solid var(--border-glass); border-radius: 12px; padding: 16px; margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 32px;">${item.clubBadge}</span>
            <div>
              <div style="font-weight: 800; color: #fff; font-size: 16px;">${item.clubName}</div>
              <div style="font-size: 11px; color: var(--text-muted);">有意收購方 #${idx + 1}</div>
            </div>
          </div>
          <div>${statusBadge}</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; background: rgba(0,0,0,0.3); padding: 12px; border-radius: 8px; margin-bottom: 12px;">
          <div>
            <div style="color: var(--text-muted); font-size: 11px;">直接轉會費 (Fixed Fee)</div>
            <div style="font-size: 16px; font-weight: 800; color: var(--accent-gold);">$${item.offeredFee.toLocaleString()}</div>
          </div>
          <div>
            <div style="color: var(--text-muted); font-size: 11px;">未來轉會利潤分成 (Sell-on)</div>
            <div style="font-size: 16px; font-weight: 800; color: #38bdf8;">${item.sellOnPct}% 分成比率</div>
          </div>
          <div>
            <div style="color: var(--text-muted); font-size: 11px;">代表隊出賽條款獎金</div>
            <div style="font-size: 16px; font-weight: 800; color: #cbd5e1;">+$${item.bonusClause.toLocaleString()}</div>
          </div>
        </div>

        <div style="display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap;">
          <button class="btn btn-secondary" style="font-size: 11px; padding: 8px 14px;" onclick="hubSelectOfferForDetail(${idx})">
            💬 展開深入條款 / 還價商討
          </button>
          ${item.status !== "談判破裂 (已撤回)" ? `
            <button class="btn btn-primary" style="font-size: 11px; padding: 8px 16px;" onclick="hubFinalizeSaleToClub(${idx})">
              🤝 最終拍板售出至此球會
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid var(--border-glass); padding-bottom: 12px;">
        <div>
          <h2 style="margin: 0; font-size: 18px; color: #fff;">
            📋 【\${neg.playerName} (\${neg.playerPos})】多方報價與談判總覽
          </h2>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
            市場參考估值：<b style="color: var(--accent-gold);">$${neg.baseVal.toLocaleString()}</b> · 共有 <b>${neg.offers.length} 間球會</b> 提出正式報價
          </div>
        </div>
        <button class="btn btn-secondary" style="font-size: 11px; padding: 6px 14px;" onclick="hubExitNegotiation()">
          ⬅ 返回轉會管理中心
        </button>
      </div>

      <div style="background: rgba(0, 230, 118, 0.08); border: 1px solid rgba(0, 230, 118, 0.25); border-radius: 8px; padding: 10px 14px; margin-bottom: 16px; font-size: 12px; color: var(--accent-green);">
        💡 <b>經理人指南：</b>你可以逐一點開各家球會的條款進行還價提價。各球會同意條件後，由你全權拍板決定最終賣給誰！
      </div>

      <div>${cardsHtml}</div>
    </div>
  `;
}

function hubSelectOfferForDetail(idx) {
  if (currentHubNegotiation) {
    currentHubNegotiation.selectedOfferIndex = idx;
    renderTransferHubTab();
  }
}

function renderHubSingleOfferDetail(container) {
  const neg = currentHubNegotiation;
  const item = neg.offers[neg.selectedOfferIndex];

  container.innerHTML = `
    <div style="max-width: 680px; margin: 0 auto; background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border-glass); border-radius: 14px; padding: 20px;">
      <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px; border-bottom: 1px solid var(--border-glass); padding-bottom: 14px;">
        <span style="font-size: 44px;">${item.clubBadge}</span>
        <div>
          <h2 style="margin: 0; color: #fff; font-size: 18px;">${item.clubName} 的專屬收購合約書</h2>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">收購目標：<b>\${neg.playerName}</b> (\${neg.playerPos})</div>
        </div>
      </div>

      <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-glass); border-radius: 10px; padding: 14px; margin-bottom: 16px;">
        <div style="font-size: 13px; font-weight: bold; color: var(--accent-gold); margin-bottom: 8px;">📜 當前合約條款明細：</div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 12px;">
          <span style="color: var(--text-muted);">基礎直接轉會費 (Fixed Fee)：</span>
          <b style="color: #fff; font-size: 14px;">$${item.offeredFee.toLocaleString()}</b>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 12px;">
          <span style="color: var(--text-muted);">二次轉會利潤分成 (Sell-on Clause)：</span>
          <b style="color: #38bdf8; font-size: 14px;">${item.sellOnPct}%</b>
        </div>
        <div style="display: flex; justify-content: space-between; padding: 6px 0; font-size: 12px;">
          <span style="color: var(--text-muted);">代表隊出場激勵獎金 (Add-ons)：</span>
          <b style="color: var(--accent-green); font-size: 14px;">+$${item.bonusClause.toLocaleString()}</b>
        </div>
      </div>

      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--accent-gold); border-radius: 10px; padding: 14px; margin-bottom: 16px;">
        <div style="font-size: 13px; font-weight: bold; color: #fff; margin-bottom: 10px;">💬 向 ${item.clubName} 董事會提出還價方案：</div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
          <div>
            <label style="font-size: 11px; color: var(--text-muted); display: block; margin-bottom: 4px;">要求轉會費 ($)：</label>
            <input type="number" id="buy-offer-input" value="${item.offeredFee}" style="width: 100%; background: #0f172a; border: 1px solid var(--border-glass); color: #fff; padding: 8px; border-radius: 6px; font-weight: bold;">
            <div style="display: flex; gap: 4px; margin-top: 6px; flex-wrap: wrap;">
              <button type="button" style="background:#1e293b; color:#f87171; border:1px solid #f87171; padding:2px 7px; border-radius:4px; font-size:11px; cursor:pointer;" onclick="adjustOfferPercentage('buy-offer-input', -0.15)">-15%</button>
              <button type="button" style="background:#1e293b; color:#f87171; border:1px solid #f87171; padding:2px 7px; border-radius:4px; font-size:11px; cursor:pointer;" onclick="adjustOfferPercentage('buy-offer-input', -0.10)">-10%</button>
              <button type="button" style="background:#1e293b; color:#f87171; border:1px solid #f87171; padding:2px 7px; border-radius:4px; font-size:11px; cursor:pointer;" onclick="adjustOfferPercentage('buy-offer-input', -0.05)">-5%</button>
              <button type="button" style="background:#1e293b; color:#4ade80; border:1px solid #34d399; padding:2px 7px; border-radius:4px; font-size:11px; cursor:pointer;" onclick="adjustOfferPercentage('buy-offer-input', 0.05)">+5%</button>
              <button type="button" style="background:#1e293b; color:#4ade80; border:1px solid #34d399; padding:2px 7px; border-radius:4px; font-size:11px; cursor:pointer;" onclick="adjustOfferPercentage('buy-offer-input', 0.10)">+10%</button>
              <button type="button" style="background:#1e293b; color:#4ade80; border:1px solid #34d399; padding:2px 7px; border-radius:4px; font-size:11px; cursor:pointer;" onclick="adjustOfferPercentage('buy-offer-input', 0.15)">+15%</button>
            </div>
          </div>
          <div>
            <label style="font-size: 11px; color: var(--text-muted); display: block; margin-bottom: 4px;">要求二次分成比例 (%)：</label>
            <input type="number" id="hub-counter-sellon" value="${item.sellOnPct}" min="0" max="50" style="width: 100%; background: #0f172a; border: 1px solid var(--border-glass); color: #fff; padding: 8px; border-radius: 6px; font-weight: bold;">
          </div>
        </div>

        <button class="btn btn-primary" style="width: 100%; padding: 10px;" onclick="hubSubmitCounterOffer()">
          📤 確定發回給 ${item.clubName} 董事會商討
        </button>
      </div>

      <div style="display: flex; gap: 10px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="hubReturnToOffersList()">
          ⬅ 返回各家報價清單
        </button>
        <button class="btn btn-secondary" style="flex: 1; color: var(--accent-red);" onclick="hubRejectSingleClub()">
          ❌ 終止與該球會的談判
        </button>
      </div>
    </div>
  `;
}

function hubReturnToOffersList() {
  if (currentHubNegotiation) {
    currentHubNegotiation.selectedOfferIndex = null;
    renderTransferHubTab();
  }
}

function hubExitNegotiation() {
  currentHubNegotiation = null;
  renderTransferHubTab();
}

// 提交還價至該球會
function hubSubmitCounterOffer() {
  const neg = currentHubNegotiation;
  const item = neg.offers[neg.selectedOfferIndex];
  const inputFee = parseInt(document.getElementById("buy-offer-input").value);
  const inputSellOn = parseInt(document.getElementById("hub-counter-sellon").value);

  if (isNaN(inputFee) || inputFee <= 0) {
    showToast("⚠️ 請輸入有效的轉會費金額！");
    return;
  }

  const ratio = inputFee / item.baseFee;

  if (ratio <= 1.15 && inputSellOn <= 30) {
    item.offeredFee = inputFee;
    item.sellOnPct = inputSellOn;
    item.status = "對方已同意條款";
    alert(`🎉 【${item.clubName} 接受還價！】\n該球會董事會正式回覆：\n「我們同意將固定轉會費提升至 $${inputFee.toLocaleString()}，並附加 ${inputSellOn}% 二次轉會分成！」`);
  } else if (ratio <= 1.30 && inputSellOn <= 35) {
    const compromised = Math.round((item.offeredFee + inputFee) / 2);
    item.offeredFee = compromised;
    item.sellOnPct = Math.min(inputSellOn, 25);
    item.status = "對方已同意條款";
    alert(`🤝 【${item.clubName} 提出折衷協議】\n該球會表示：「我們無法完全滿足要價，但願意折衷以 $${compromised.toLocaleString()}（${item.sellOnPct}% 分成）達成協議！」`);
  } else {
    item.status = "談判破裂 (已撤回)";
    alert(`❌ 【${item.clubName} 結束談判】\n對方轉會總監回應：「你的要價過度脫離市場估值，我們正式撤回報價離席！」`);
  }

  hubReturnToOffersList();
}

function hubRejectSingleClub() {
  const neg = currentHubNegotiation;
  const item = neg.offers[neg.selectedOfferIndex];
  item.status = "談判破裂 (已撤回)";
  showToast(`❌ 已終止與 ${item.clubName} 的談判。`);
  hubReturnToOffersList();
}

// 最終拍板售出：領隊正式確認
function hubFinalizeSaleToClub(idx) {
  const neg = currentHubNegotiation;
  const item = neg.offers[idx];
  const playerId = neg.playerId;
  const pName = neg.playerName;

  const confirmSale = confirm(`確定以 $${item.offeredFee.toLocaleString()} (含 ${item.sellOnPct}% 二次分成) 將【${pName}】正式出售至【${item.clubName}】嗎？\n此決定為最終拍板，將正式入賬並註銷名冊！`);
  if (!confirmSale) return;

  // 移出球隊名冊
  let squadIndex = gameState.squad.findIndex(x => x.id === playerId);
  let player = null;

  if (squadIndex !== -1) {
    player = gameState.squad.splice(squadIndex, 1)[0];
  } else if (gameState.reserves) {
    let rIndex = gameState.reserves.findIndex(x => x.id === playerId);
    if (rIndex !== -1) {
      player = gameState.reserves.splice(rIndex, 1)[0];
    }
  }

  if (!player) return;

  // ✅ 計算董事會轉會分成（預設 75% 歸領隊可用資金，25% 留作球會建設儲備）
  const retainedRate = gameState.boardRetentionRate || 0.75;
  const managerShare = Math.round(item.offeredFee * retainedRate);
  const boardReserveShare = item.offeredFee - managerShare;

  // 金額到賬（只將分成後部分撥入可用資金）
  gameState.cash += managerShare;

  // 寫入成交歷史帳簿
  gameState.transferHistory.unshift({
    round: gameState.currentRound,
    date: `第 ${gameState.currentRound} 週`,
    playerName: pName,
    pos: player.detailPos || player.pos,
    type: "INCOME",
    club: item.clubName,
    fee: item.offeredFee,
    sellOn: item.sellOnPct
  });

  currentHubNegotiation = null;

  if (typeof renderSquad === "function") renderSquad();
  if (typeof renderYouthTab === "function") renderYouthTab();
  if (typeof updateHeaderUI === "function") updateHeaderUI();
  if (typeof saveGame === "function") saveGame();

  renderTransferHubTab();

  // ✅ 彈出董事會分成匯報視窗
  const reportHtml = `
    <div class="modal-overlay" id="board-sell-report" style="display:flex; z-index:9999;" onclick="if(event.target===this) this.remove()">
      <div class="modal-card" style="border: 2px solid #eab308; max-width: 460px; background: rgba(15, 23, 42, 0.98); padding: 20px; border-radius: 12px; color: #fff;">
        <div style="text-align: center; margin-bottom: 14px;">
          <span style="font-size: 38px;">💼</span>
          <h3 style="color:#eab308; margin: 8px 0 0 0;">董事會轉會資金匯報</h3>
        </div>
        <div style="font-size: 14px; line-height: 1.8;">
          <p style="margin-bottom:10px;">已將 <b>${pName}</b> 正式售予 <b>${item.clubName}</b>，總轉會費 <strong style="color:#4ade80;">$${item.offeredFee.toLocaleString()}</strong>。</p>
          <hr style="border-color:rgba(255,255,255,0.1); margin:8px 0;">
          <div style="display:flex; justify-content:space-between;">
            <span>👔 董事會留隊可用比例：</span><strong>${Math.round(retainedRate * 100)}%</strong>
          </div>
          <div style="display:flex; justify-content:space-between; color:#4ade80;">
            <span>💰 撥入領隊可用資金：</span><strong>+$${managerShare.toLocaleString()}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; color:#94a3b8;">
            <span>🏗️ 董事會收回建設基金：</span><strong>$${boardReserveShare.toLocaleString()}</strong>
          </div>
        </div>
        <button class="btn btn-primary" style="margin-top: 16px; width: 100%; padding: 10px;" onclick="document.getElementById('board-sell-report').remove()">收到</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", reportHtml);
}


// 撤銷球員掛牌
function cancelAllListing(playerId) {
  const all = [...(gameState.squad || []), ...(gameState.reserves || [])];
  const p = all.find(x => x.id === playerId);
  if (!p) return;

  p.isTransferListed = false;
  p.isLoanListed = false;
  showToast(`ℹ️ 已將 ${p.name} 撤下所有掛牌清單。`);
  renderTransferHubTab();
}

// 供其他收購函數記錄歷史使用 (如從市場買人)
function recordTransferBuyHistory(p, sellerClub, fee) {
  if (!gameState.transferHistory) gameState.transferHistory = [];
  gameState.transferHistory.unshift({
    round: gameState.currentRound,
    date: `第 ${gameState.currentRound} 週`,
    playerName: p.name,
    pos: p.detailPos || p.pos,
    type: "EXPENSE",
    club: sellerClub,
    fee: fee,
    sellOn: 0
  });
}

/* =========================================================================
   球探考察與派遣發掘系統 (修復版與潛力範圍化)
   ========================================================================= */

// 輔助函數：計算未簽約球員的潛力範圍 (例如 82 -> "79 ~ 85")
function getDisplayPotential(p, isMyPlayer) {
  if (isMyPlayer) {
    return String(p.pot);
  }
  if (!p.scouted && p.scouted !== undefined) {
    return "??";
  }

  const minRange = Math.max(p.ovr, p.pot - 3);
  const maxRange = Math.min(99, p.pot + 3);
  return `${minRange} ~ ${maxRange}`;
}

// 轉會市場 / 對手名冊中考察球員 (探明後潛力顯示範圍)
function scoutOpponentPlayer(playerId) {
  const res = findPlayerGlobally(playerId);
  if (!res) {
    showToast("⚠️ 找不到該球員資料！");
    return;
  }

  const cost = 3000;
  if (gameState.cash < cost) {
    showToast(`⚠️ 球會資金不足 ($${cost.toLocaleString()}) 派遣球探！`);
    return;
  }

  gameState.cash -= cost;
  res.player.scouted = true;
  markDailyTaskDone("daily_scout");

  if (typeof OPPONENTS_DATA !== "undefined") {
    OPPONENTS_DATA.forEach(opp => {
      if (opp.squad) {
        const target = opp.squad.find(x => x.id === playerId);
        if (target) target.scouted = true;
      }
    });
  }

  if (!res.player.attributes && typeof generateFMAttributes === "function") {
    res.player.attributes = generateFMAttributes(res.player.ovr, res.player.pos);
  }

  updateHeaderUI();
  if (typeof renderOpponentsTab === "function") renderOpponentsTab();
  if (typeof renderGlobalMarket === "function") renderGlobalMarket();

  openPlayerModal(playerId);

  const potRange = getDisplayPotential(res.player, false);
  showToast(`🔭 球探報告送達！已探明【${res.player.name}】(評分: ${res.player.ovr} / 預估潛力: ${potRange})！`);
}

// 暫存球探發掘候選人
let currentScoutedCandidate = null;

// 派遣球探網絡：消耗美金與球探勳章雙貨幣（傳奇需 5 枚）
function dispatchScout(tier, cost) {
  let requiredTokens = 1;
  if (tier === "europe") requiredTokens = 3;
  else if (tier === "legend") requiredTokens = 10;

  // 2. 檢查球探勳章
  const currentTokens = gameState.scoutTokens !== undefined ? gameState.scoutTokens : 3;
  if (currentTokens < requiredTokens) {
    showToast(`⚠️ 球會資金不足！派遣此級別需要 ${requiredTokens} 枚勳章（目前擁有 ${currentTokens} 枚）。請先至「董事會任務中心」完成任務領取！`);
    return;
  }

  // 扣除貨幣
  gameState.scoutTokens = currentTokens - requiredTokens;
  updateHeaderUI();

  // 觸發每日任務
  if (gameState.dailyTasks) {
    const dailyScout = gameState.dailyTasks.find(t => t.id === "daily_scout");
    if (dailyScout && !dailyScout.claimed) {
      dailyScout.progress = 1;
    }
  }

  let minOvr = 58, maxOvr = 68, minPot = 72;
  let tierLabel = "🌱 本土青訓璞玉 (消耗 1 枚勳章)";
  if (tier === "europe") {
    minOvr = 64; maxOvr = 72; minPot = 82;
    tierLabel = "🌍 歐洲高潛天才 (消耗 3 枚勳章)";
  } else if (tier === "legend") {
    minOvr = 68; maxOvr = 76; minPot = 88;
    tierLabel = "⭐ 世界級球王胚子 (消耗 10 枚勳章)";
  }

  const positions = ["GK", "DF", "MF", "FW"];
  const scoutedPos = positions[randomInt(0, positions.length - 1)];
  const candidate = createSinglePlayer(scoutedPos, minOvr, maxOvr, minPot, null, null, randomInt(16, 18));

  // 16~18 歲未成熟小將，身價與簽約金合理化防刷錢
  candidate.signingFee = candidate.ovr * 650;
  candidate.wage = Math.round(candidate.ovr * 90);
  candidate.scouted = true;
  if (typeof generateFMAttributes === "function") {
    candidate.attributes = generateFMAttributes(candidate.ovr, candidate.pos);
  }

  currentScoutedCandidate = candidate;

  const resultArea = document.getElementById("scout-result-area");
  if (resultArea) {
    const photo = typeof getPlayerAvatarSrc === "function" ? getPlayerAvatarSrc(candidate) : "";
    const posColor = candidate.pos === 'GK' ? '#eab308' : candidate.pos === 'DF' ? '#3b82f6' : candidate.pos === 'MF' ? '#10b981' : '#ef4444';
    const potDisplayRange = `${Math.max(candidate.ovr, candidate.pot - 3)} ~ ${Math.min(99, candidate.pot + 3)}`;

    resultArea.innerHTML = `
      <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--accent-gold); border-radius: 12px; padding: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <span class="badge-pos" style="background: ${posColor}; color: #fff;">${candidate.detailPos || candidate.pos} · ${candidate.age}歲</span>
          <span style="color: var(--accent-gold); font-weight: 800; font-size: 13px;">評級：${tierLabel}</span>
        </div>

        <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 14px;">
          <div style="width: 54px; height: 54px; border-radius: 50%; overflow: hidden; border: 2px solid var(--accent-gold); background: #111; flex-shrink: 0;">
            <img src="${photo}" style="width: 100%; height: 100%; object-fit: cover;" />
          </div>
          <div>
            <div style="font-size: 18px; font-weight: 800; color: #fff;">${candidate.name}</div>
            <div style="font-size: 12px; color: var(--accent-purple); margin-top: 2px;">專屬特技：${candidate.trait}</div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; background: rgba(0,0,0,0.35); padding: 10px; border-radius: 8px; margin-bottom: 14px; font-size: 12px; text-align: center;">
          <div>
            <div style="color: var(--text-muted); font-size: 10px;">當前即戰力</div>
            <div style="font-size: 15px; font-weight: 800; color: var(--accent-gold);">${candidate.ovr}</div>
          </div>
          <div>
            <div style="color: var(--text-muted); font-size: 10px;">預估天賦潛力</div>
            <div style="font-size: 14px; font-weight: 800; color: var(--accent-green);">${potDisplayRange}</div>
          </div>
          <div>
            <div style="color: var(--text-muted); font-size: 10px;">簽約加盟金</div>
            <div style="font-size: 15px; font-weight: 800; color: #38bdf8;">$${candidate.signingFee.toLocaleString()}</div>
          </div>
        </div>

        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" style="flex: 2; padding: 10px;" onclick="confirmSignScoutedPlayer()">
            ✍️ 支付簽約金並簽約加盟
          </button>
          <button class="btn btn-secondary" style="flex: 1; padding: 10px;" onclick="openPlayerModal('${candidate.id}')">
            📊 檢視詳細能力
          </button>
        </div>
      </div>
    `;
  }

  showToast(`🔭 考察完畢！消耗了 ${requiredTokens > 0 ? requiredTokens + ' 枚勳章與 ' : ''}$${cost.toLocaleString()}！`);
}

// 確認簽約加盟 (此時正式揭曉真實確切潛力)
function confirmSignScoutedPlayer() {
  if (!currentScoutedCandidate) return;
  const player = currentScoutedCandidate;

  if (gameState.cash < player.signingFee) {
    showToast("⚠️ 球會資金不足以支付此簽約金！");
    return;
  }

  gameState.cash -= player.signingFee;
  delete player.signingFee;

  player.ownerClub = gameState.custom.club;
  player.isStarter = false;
  player.starter = false;
  player.contractExpiry = `${gameState.currentYear + 3}.06.30`;
  player.contractPatience = 3;
  player.scouted = true;

  // 正式納入球隊名冊
  gameState.squad.push(player);
  currentScoutedCandidate = null;

  const resultArea = document.getElementById("scout-result-area");
  if (resultArea) {
    resultArea.innerHTML = `
      <div style="text-align: center; padding: 36px 16px; color: var(--accent-green); background: rgba(0,230,118,0.06); border: 1px solid rgba(0,230,118,0.3); border-radius: 12px;">
        <div style="font-size: 32px; margin-bottom: 8px;">🎉</div>
        <div style="font-size: 16px; font-weight: bold; color: #fff;">簽約加盟成功！</div>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
          ${player.name} (${player.detailPos || player.pos} · 評分 ${player.ovr}) 已正式加入一隊！確切天賦潛力正式解鎖為：<b style="color: var(--accent-gold); font-size: 14px;">POT ${player.pot}</b>！
        </div>
      </div>
    `;
  }

  updateHeaderUI();
  if (typeof renderSquad === "function") renderSquad();
  if (typeof renderGlobalMarket === "function") renderGlobalMarket();

  showToast(`🎉 ${player.name} 加盟！確切潛力值解鎖：${player.pot}！`);
}
/* =========================================================================
   任務中心 (Objectives & Scout Medals Center)
   ========================================================================= */

function renderTasksTab() {
  const container = document.getElementById("tasks-container");
  if (!container || !gameState.tasks) return;

  // Render Daily Tasks
  let dailyTasksHtml = "";
  if (gameState.dailyTasks) {
    dailyTasksHtml = gameState.dailyTasks.map(t => {
      const isReady = t.progress >= t.target && !t.claimed;
      const isDone = t.claimed;
      const pct = Math.min(100, Math.round((t.progress / t.target) * 100));

      return `
        <div class="task-card-item" style="background: rgba(0, 230, 118, 0.03); border: 1px solid ${isReady ? 'var(--accent-gold)' : 'var(--border-glass)'}; border-left: 4px solid var(--accent-green); border-radius: 12px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 8px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 200px;">
            <div style="font-weight: bold; color: #fff; font-size: 14px; margin-bottom: 4px;">${t.title}</div>
            <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 6px;">${t.desc}</div>
            <div style="font-size: 11px; color: ${isReady ? 'var(--accent-gold)' : 'var(--text-muted)'}; font-weight: bold;">
              進度: ${t.progress} / ${t.target}
            </div>
          </div>
          <div style="text-align: right;">
            ${isDone ? `
              <button class="btn btn-secondary" style="font-size: 10px; padding: 5px 10px; opacity: 0.6;" disabled>✓ 已完成</button>
            ` : isReady ? `
              <button class="btn btn-primary" style="font-size: 10px; padding: 5px 12px;" onclick="claimDailyTaskReward('${t.id}')">🎁 領取 1 勳章</button>
            ` : `
              <button class="btn btn-secondary" style="font-size: 10px; padding: 5px 10px; opacity: 0.5;" disabled>進行中</button>
            `}
          </div>
        </div>
      `;
    }).join("");
  }

  const weeklyTasks = gameState.tasks.filter(t => t.type === "weekly");
  const milestoneTasks = gameState.tasks.filter(t => t.type === "milestone");

  const renderTaskCard = (t) => {
    const isReady = t.progress >= t.target && !t.claimed;
    const isDone = t.claimed;
    const pct = Math.min(100, Math.round((t.progress / t.target) * 100));

    return `
      <div class="task-card-item" style="background: rgba(255, 255, 255, 0.03); border: 1px solid ${isReady ? 'var(--accent-gold)' : 'var(--border-glass)'}; border-radius: 12px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 12px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 220px;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
            <span class="task-card-title">${t.title}</span>
            <span style="font-size: 11px; padding: 2px 8px; border-radius: 4px; font-weight: bold; ${t.type === 'weekly' ? 'background: rgba(0,230,118,0.15); color: var(--accent-green);' : 'background: rgba(179,136,255,0.15); color: var(--accent-purple);'}">
              ${t.type === 'weekly' ? '每週賽程任務' : '賽季里程碑成就'}
            </span>
          </div>
          <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">${t.desc}</div>

          <!-- 進度條 -->
          <div style="display: flex; align-items: center; gap: 10px; max-width: 320px;">
            <div style="flex: 1; height: 6px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden;">
              <div style="width: ${pct}%; height: 100%; background: ${isDone ? '#64748b' : 'var(--accent-green)'}; transition: width 0.3s;"></div>
            </div>
            <span style="font-size: 11px; color: ${isReady ? 'var(--accent-gold)' : 'var(--text-muted)'}; font-weight: bold;">
              ${t.progress} / ${t.target}
            </span>
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="text-align: right;">
            <div style="font-size: 10px; color: var(--text-muted);">完成獎勵</div>
            <div style="font-size: 13px; color: var(--accent-gold); font-weight: 800;">
              🎖️ x${t.rewardTokens} + $${t.rewardCash.toLocaleString()}
            </div>
          </div>
          <div>
            ${isDone ? `
              <button class="btn btn-secondary" style="font-size: 11px; padding: 7px 14px; opacity: 0.6;" disabled>
                ✓ 已領取
              </button>
            ` : isReady ? `
              <button class="btn btn-primary" style="font-size: 11px; padding: 7px 16px; box-shadow: 0 0 12px rgba(255,209,92,0.4);" onclick="claimTaskReward('${t.id}')">
                🎁 領取獎勵！
              </button>
            ` : `
              <button class="btn btn-secondary" style="font-size: 11px; padding: 7px 14px; opacity: 0.5;" disabled>
                進行中 (${pct}%)
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  };

  const completedDailies = gameState.weeklyDailyCompleted || 0;

  container.innerHTML = `
    <div>
      <div style="background: rgba(255, 209, 92, 0.08); border: 1px solid rgba(255, 209, 92, 0.3); border-radius: 12px; padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 32px;">🎖️</span>
          <div>
            <div style="font-size: 11px; color: var(--text-muted); text-transform: uppercase;">當前持有頂級球探勳章</div>
            <div style="font-size: 22px; font-weight: 800; color: var(--accent-gold);">${gameState.scoutTokens || 0} 枚</div>
          </div>
        </div>
        <div style="font-size: 12px; color: #cbd5e1; max-width: 480px; line-height: 1.4;">
          💡 <b>球探指南：</b>球探勳章是派遣專業球探與傳奇總監的唯一憑證，現在所有級別的球探都已調整為<b>純勳章解鎖</b>，全面考驗你的青訓和戰術能力！
        </div>
      </div>

      <!-- 每日任務區 -->
      <div style="margin-bottom: 24px; background: rgba(0, 230, 118, 0.05); border: 1px solid rgba(0, 230, 118, 0.2); border-radius: 12px; padding: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 10px;">
          <div style="font-size: 15px; font-weight: 800; color: var(--accent-green);">📅 每日訓練與考察任務 (每星期隨聯賽刷新)</div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="font-size: 11px; color: var(--accent-gold); font-weight: bold; background: rgba(255,209,92,0.15); padding: 4px 10px; border-radius: 20px; display: inline-flex; align-items: center; gap: 6px;">
              <span>本星期已累計完成: <b>${completedDailies} / 5</b></span>
              <div style="width: 80px; height: 6px; background: rgba(255,255,255,0.15); border-radius: 3px; overflow: hidden; display: inline-block; margin-left: 6px; vertical-align: middle;">
                <div style="width: ${Math.min(100, (completedDailies / 5) * 100)}%; height: 100%; background: var(--accent-green); transition: width 0.3s;"></div>
              </div>
            </div>
            <span style="font-size: 11px; color: var(--accent-gold); font-weight: bold;">(滿 5 個獲得額外 🎖️x3 獎勵)</span>
          </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 10px;">
          ${dailyTasksHtml}
        </div>
      </div>

      <div style="margin-bottom: 20px;">
        <div style="font-size: 14px; font-weight: 800; color: #fff; margin-bottom: 12px;">📅 每週聯賽動態任務</div>
        ${weeklyTasks.map(renderTaskCard).join("")}
      </div>

      <div>
        <div style="font-size: 14px; font-weight: 800; color: #fff; margin-bottom: 12px;">🏆 100個長期挑戰里程碑成就 (滾動查看高難度任務)</div>
        <div style="max-height: 500px; overflow-y: auto; padding-right: 6px; display: flex; flex-direction: column; gap: 4px;">
          ${milestoneTasks.map(renderTaskCard).join("")}
        </div>
      </div>
    </div>
  `;
}

function claimDailyTaskReward(taskId) {
  const t = (gameState.dailyTasks || []).find(x => x.id === taskId);
  if (!t || t.progress < t.target || t.claimed) return;

  t.claimed = true;
  gameState.scoutTokens = (gameState.scoutTokens || 0) + 1;
  gameState.weeklyDailyCompleted = (gameState.weeklyDailyCompleted || 0) + 1;

  // ✅ 累計滿 5 個每日任務，自動發放額外 3 枚球探勳章並重置循環！
  if (gameState.weeklyDailyCompleted >= 5) {
    gameState.scoutTokens += 3;
    gameState.weeklyDailyCompleted = 0;
    showToast(`🎊 累計完成 5 個每日任務！額外獲贈 🎖️x3 球探勳章大獎！`);
  } else {
    showToast(`🎉 每日任務【${t.title}】完成！領取 1 枚球探勳章（累計 ${gameState.weeklyDailyCompleted}/5）`);
  }

  updateHeaderUI();
  renderTasksTab();
}


function checkRosterBeforeMatch() {
  // 檢查正選人數是否足夠 (例如必須有 11 人)
  const activePlayersCount = gameState.roster.filter(p => p.isStarting).length;

  if (activePlayersCount < 11) {
    // 使用你自訂的美化 Modal 提示，而非原生 alert
    showToast("⚠️ 你的正選陣容不足 11 人！請先到「戰術板」排好陣容再開始比賽。", "error");
    switchTab('tactics'); // 自動切換到戰術板分頁
    return false;
  }
  return true;
}

function initMilestoneAndDailyTasks() {
  // Keep the 3 weekly tasks
  gameState.tasks = [
    { id: "first_win", type: "weekly", title: "旗開得勝", desc: "在聯賽正式比賽中取得勝仗", progress: 0, target: 1, rewardTokens: 1, rewardCash: 8000, claimed: false },
    { id: "clean_sheet", type: "weekly", title: "鋼鐵防線", desc: "在聯賽中完成零封（失球為 0）", progress: 0, target: 1, rewardTokens: 1, rewardCash: 5000, claimed: false },
    { id: "field_youth", type: "weekly", title: "提拔青年軍", desc: "派出至少 1 名青訓學徒或預備隊小將正選出賽", progress: 0, target: 1, rewardTokens: 1, rewardCash: 6000, claimed: false }
  ];

  // Add Daily Tasks tracking
  gameState.dailyTasks = [
    { id: "daily_train", type: "daily", title: "🌞 每日特訓", desc: "進行至少 1 次球員專項訓練", progress: 0, target: 1, claimed: false },
    { id: "daily_scout", type: "daily", title: "🌞 每日考察", desc: "派遣球探或考察 1 名球員", progress: 0, target: 1, claimed: false },
    { id: "daily_deal", type: "daily", title: "🌞 每日洽談", desc: "提出 1 次合約續約或轉會報價", progress: 0, target: 1, claimed: false }
  ];
  gameState.weeklyDailyCompleted = 0; // completed daily tasks count this week

  // Generate 100 high-difficulty milestone tasks programmatically!

  // 1. Wins Milestones (15 tasks)
  for (let i = 1; i <= 15; i++) {
    const targetWins = i * 2 + 1;
    gameState.tasks.push({
      id: `milestone_wins_${i}`,
      type: "milestone",
      title: `🏆 凱旋豪強 Vol.${i}`,
      desc: `在聯賽中累計贏得 ${targetWins} 場勝仗 (極限挑戰)`,
      progress: 0,
      target: targetWins,
      rewardTokens: Math.floor(i * 1.5) + 1,
      rewardCash: targetWins * 10000,
      claimed: false
    });
  }

  // 2. Goals Scored Milestones (15 tasks)
  for (let i = 1; i <= 15; i++) {
    const targetGoals = i * 6;
    gameState.tasks.push({
      id: `milestone_goals_${i}`,
      type: "milestone",
      title: `⚽ 進球狂魔 Vol.${i}`,
      desc: `在聯賽中累計攻入 ${targetGoals} 個進球 (極限挑戰)`,
      progress: 0,
      target: targetGoals,
      rewardTokens: Math.floor(i * 1.2) + 1,
      rewardCash: targetGoals * 5000,
      claimed: false
    });
  }

  // 3. Clean Sheets Milestones (15 tasks)
  for (let i = 1; i <= 15; i++) {
    const targetClean = i * 2;
    gameState.tasks.push({
      id: `milestone_cleans_${i}`,
      type: "milestone",
      title: `🧤 零封鐵閘 Vol.${i}`,
      desc: `在聯賽中累計零封對手 ${targetClean} 場 (極限挑戰)`,
      progress: 0,
      target: targetClean,
      rewardTokens: Math.floor(i * 1.5) + 2,
      rewardCash: targetClean * 12000,
      claimed: false
    });
  }

  // 4. Reputation Milestones (15 tasks)
  for (let i = 1; i <= 15; i++) {
    const targetRep = 1200 + i * 800;
    gameState.tasks.push({
      id: `milestone_rep_${i}`,
      type: "milestone",
      title: `⭐ 聲名大噪 Vol.${i}`,
      desc: `球隊球迷聲望達到 ${targetRep} 點 (頂端名望)`,
      progress: 0,
      target: targetRep,
      rewardTokens: Math.floor(i * 2) + 3,
      rewardCash: i * 30000,
      claimed: false
    });
  }

  // 5. Cash Earned Milestones (15 tasks)
  for (let i = 1; i <= 15; i++) {
    const targetCash = 300000 + i * 250000;
    gameState.tasks.push({
      id: `milestone_cash_${i}`,
      type: "milestone",
      title: `💰 巨賈球會 Vol.${i}`,
      desc: `球會可用資金達到 $${targetCash.toLocaleString()}`,
      progress: 0,
      target: targetCash,
      rewardTokens: Math.floor(i * 1.5) + 2,
      rewardCash: 10000,
      claimed: false
    });
  }

  // 6. Youth Roster Milestones (13 tasks)
  for (let i = 1; i <= 13; i++) {
    const targetYouth = i + 1;
    gameState.tasks.push({
      id: `milestone_youth_${i}`,
      type: "milestone",
      title: `🌱 青年近衛軍 Vol.${i}`,
      desc: `從青訓學院成功提拔簽約 ${targetYouth} 名職業新秀`,
      progress: 0,
      target: targetYouth,
      rewardTokens: Math.floor(i * 1.2) + 1,
      rewardCash: targetYouth * 8000,
      claimed: false
    });
  }

  // 7. Facilities Upgrade Milestones (12 tasks)
  for (let i = 1; i <= 12; i++) {
    const targetUpgrades = i + 1;
    gameState.tasks.push({
      id: `milestone_facilities_${i}`,
      type: "milestone",
      title: `🏗️ 帝國基建 Vol.${i}`,
      desc: `累計升級球會設施達到 ${targetUpgrades} 次`,
      progress: 0,
      target: targetUpgrades,
      rewardTokens: Math.floor(i * 1.5) + 2,
      rewardCash: targetUpgrades * 15000,
      claimed: false
    });
  }
}
function claimTaskReward(taskId) {
  const t = gameState.tasks.find(x => x.id === taskId);
  if (!t || t.progress < t.target || t.claimed) return;

  t.claimed = true;
  gameState.scoutTokens = (gameState.scoutTokens || 0) + t.rewardTokens;
  gameState.cash += t.rewardCash;

  updateHeaderUI();
  renderTasksTab();
  showToast(`🎉 成功領取【${t.title}】獎勵：🎖️ 球探勳章 x${t.rewardTokens} + $${t.rewardCash.toLocaleString()}！`);
}

// 頁籤切換支援任務中心
if (typeof switchTab === "function") {
  const prevSwitch = switchTab;
  switchTab = function (tabId) {
    prevSwitch(tabId);
    if (tabId === "tab-tasks") {
      renderTasksTab();
    }
  };
}

/* =========================================================================
   建議 1: 隨機突發事件與票價定價權控制
   ========================================================================= */

// ✅ 升級版：20 個 Football Manager 風格真實足球隨機事件系統
function triggerRandomEvent() {
  const modal = document.getElementById("event-modal");
  const title = document.getElementById("event-title");
  const desc = document.getElementById("event-desc");
  const choices = document.getElementById("event-choices");
  if (!modal || !desc || !choices) return;

  const starters = (gameState.squad || []).filter(p => p.isStarter);
  const bench = (gameState.squad || []).filter(p => !p.isStarter);
  const pickRandom = arr => (arr && arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : null);

  const star = pickRandom(starters) || pickRandom(gameState.squad) || { name: "主力隊長", energy: 80, ovr: 72, wage: 5000 };
  const subPlayer = pickRandom(bench) || star;
  const youngPlayer = pickRandom((gameState.squad || []).filter(p => p.age <= 22)) || subPlayer;
  const veteran = pickRandom((gameState.squad || []).filter(p => p.age >= 27)) || star;
  const oppClub = pickRandom(OPPONENTS_DATA) || { name: "聯賽勁旅", badge: "⚔️" };

  const closeAndRefresh = (msg) => {
    modal.style.display = "none";
    updateHeaderUI();
    if (typeof renderSquad === "function") renderSquad();
    if (typeof renderYouthTab === "function") renderYouthTab();
    if (typeof saveGame === "function") saveGame();
    if (msg) showToast(msg);
  };

  const events = [
    // 1. 基建：水管爆裂
    {
      title: "💧 訓練中心水管爆裂！",
      desc: "訓練基地室內健身房突然爆水管，部分器材受潮。若不花 $10,000 搶修，未來兩週專項訓練效率將跌 50%。",
      choices: [
        {
          text: "💰 花費 $10,000 緊急搶修", action: () => {
            if (gameState.cash < 10000) return showToast("⚠️ 資金不足 $10,000！");
            gameState.cash -= 10000;
            closeAndRefresh("🔧 搶修完成！訓練效率維持 100%。");
          }
        },
        {
          text: "⏳ 暫不處理（兩週訓練效率 -50%）", action: () => {
            gameState.leakageWeeks = 2;
            closeAndRefresh("⚠️ 訓練中心漏水，未來兩週訓練效率減半。");
          }
        }
      ]
    },
    // 2. 基建：草皮老化
    {
      title: "🌱 主場草皮保養告急",
      desc: `連日大雨令主場草皮變得鬆軟，隊醫警告主力 ${star.name} 容易扭傷。`,
      choices: [
        {
          text: "💰 花 $8,000 請草皮專家連夜翻新", action: () => {
            if (gameState.cash < 8000) return showToast("⚠️ 資金不足 $8,000！");
            gameState.cash -= 8000;
            gameState.reputation += 40;
            closeAndRefresh("🌿 草皮煥然一新，球會專業度聲望 +40！");
          }
        },
        {
          text: "😞 照常使用（主力體力降至 55%）", action: () => {
            star.energy = Math.min(star.energy || 100, 55);
            closeAndRefresh(`🤕 ${star.name} 喺爛地操練輕微拉傷，體力降至 55%。`);
          }
        }
      ]
    },
    // 3. FM 經典：後備投訴上場時間
    {
      title: `🗣️ ${subPlayer.name} 敲門投訴缺乏上陣機會`,
      desc: `後備球員 ${subPlayer.name} 走入領隊辦公室：「領隊，我最近狀態唔錯，但一直坐冷板凳，我需要更多正選時間！」`,
      choices: [
        {
          text: "🤝 安撫承諾給予輪換機會（士氣大升，體力回滿）", action: () => {
            subPlayer.morale = "極度高昂";
            subPlayer.energy = 100;
            closeAndRefresh(`💚 ${subPlayer.name} 滿意離開，狀態回勇！`);
          }
        },
        {
          text: "😤 強硬回應：「靠實力爭取正選！」（全隊紀律嚴明，聲望 +30）", action: () => {
            subPlayer.morale = "不滿";
            gameState.reputation += 30;
            closeAndRefresh(`🔥 你展現領隊威嚴，但 ${subPlayer.name} 士氣下滑。`);
          }
        },
        {
          text: "🏷️ 直接將佢掛牌出售", action: () => {
            subPlayer.isTransferListed = true;
            subPlayer.morale = "低落";
            closeAndRefresh(`🏷️ 已將 ${subPlayer.name} 放入轉會掛牌名單。`);
          }
        }
      ]
    },
    // 4. FM 經典：球員夜蒲被影到
    {
      title: `🍺 頭條醜聞！${star.name} 賽前蒲吧被狗仔隊斷正`,
      desc: `小報刊登咗 ${star.name} 深夜離開夜店嘅相片，更衣室同球迷都等緊你表態處理。`,
      choices: [
        {
          text: "⚖️ 依隊規罰款 $8,000（充公入球會金庫，聲望 +60）", action: () => {
            gameState.cash += 8000;
            gameState.reputation += 60;
            star.morale = "一般";
            closeAndRefresh(`⚖️ 嚴明執法！球會進帳罰款 $8,000，球迷讚賞有紀律！`);
          }
        },
        {
          text: "🤫 私下口頭警告（保住球員士氣，但聲望 -50）", action: () => {
            gameState.reputation = Math.max(100, gameState.reputation - 50);
            star.morale = "極度高昂";
            closeAndRefresh(`🤫 ${star.name} 感激你網開一面，但媒體批評治軍偏鬆。`);
          }
        }
      ]
    },
    // 5. 商業：地區贊助商
    {
      title: "💰 區域品牌緊急贊助邀約",
      desc: "一間新興能量飲品品牌想喺主場廣告板落一星期特約廣告，願意即刻開出一張 $35,000 支票。",
      choices: [
        {
          text: "✍️ 照單全收！（現金 +$35,000，聲望 +30）", action: () => {
            gameState.cash += 35000;
            gameState.reputation += 30;
            closeAndRefresh("💰 贊助費 $35,000 已火速到帳！");
          }
        },
        {
          text: "🎙️ 要求對方加碼搞球迷見面會（現金 +$20,000，聲望 +120）", action: () => {
            gameState.cash += 20000;
            gameState.reputation += 120;
            closeAndRefresh("🎉 商業＋球迷雙贏！獲得 $20,000 同聲望 +120！");
          }
        }
      ]
    },
    // 6. 商業：海外表演賽
    {
      title: "✈️ 海外商業友誼賽邀約",
      desc: "海外主辦方出價 $55,000 邀請球隊喺週中飛過去踢一場商業表演賽，但長途機程會消耗全隊體力。",
      choices: [
        {
          text: "💵 飛去掘金！（現金 +$55,000，全隊體力 -18%）", action: () => {
            gameState.cash += 55000;
            gameState.squad.forEach(p => p.energy = Math.max(25, (p.energy || 100) - 18));
            closeAndRefresh("✈️ 商業賽大賺 $55,000！記得幫主力做水療回復體力。");
          }
        },
        {
          text: "🛡️ 拒絕邀約，專心備戰聯賽（全隊體力 +10%）", action: () => {
            gameState.squad.forEach(p => p.energy = Math.min(100, (p.energy || 100) + 10));
            closeAndRefresh("💪 留守基地休養生息，全隊體力回復 +10%！");
          }
        }
      ]
    },
    // 7. FM 經典：老將傳承 Mentoring
    {
      title: `👴 更衣室師徒傳承：${veteran.name} 指導 ${youngPlayer.name}`,
      desc: `老將 ${veteran.name} 主動喺操練後留低，幫年輕球員 ${youngPlayer.name} 分析走位同決斷細節。`,
      choices: [
        {
          text: "🌟 安排正式一對一指導（小將 OVR +1，精神屬性上升！）", action: () => {
            youngPlayer.att = Math.min(youngPlayer.pot || 95, (youngPlayer.att || youngPlayer.ovr) + 1);
            youngPlayer.def = Math.min(youngPlayer.pot || 95, (youngPlayer.def || youngPlayer.ovr) + 1);
            youngPlayer.ovr = Math.min(youngPlayer.pot || 95, youngPlayer.ovr + 1);
            if (youngPlayer.attributes) youngPlayer.attributes.decisions = Math.min(20, youngPlayer.attributes.decisions + 2);
            veteran.morale = "極度高昂";
            closeAndRefresh(`📈 ${youngPlayer.name} 獲益良多，OVR 升至 ${youngPlayer.ovr}！`);
          }
        },
        {
          text: "📣 叫佢哋分享俾全隊（全隊士氣提升，聲望 +40）", action: () => {
            gameState.squad.forEach(p => p.morale = "極度高昂");
            gameState.reputation += 40;
            closeAndRefresh("👏 更衣室氣氛極佳，全隊士氣高昂！");
          }
        }
      ]
    },
    // 8. 媒體：死敵賽前嘴炮
    {
      title: `📰 ${oppClub.badge} ${oppClub.name} 領隊賽前公開挑釁！`,
      desc: `${oppClub.name} 領隊喺記者會寸你：「佢哋套戰術好易睇穿，根本未夠班爭標。」記者問你有咩回應。`,
      choices: [
        {
          text: "🔥 霸氣反擊：「球場上見真章！」（全隊士氣爆棚，外交 -12）", action: () => {
            if (typeof adjustClubRelation === "function") adjustClubRelation(oppClub.name, -12);
            gameState.squad.forEach(p => p.morale = "極度高昂");
            gameState.reputation += 50;
            closeAndRefresh(`🔥 球迷拍爛手掌！全隊士氣高昂（與 ${oppClub.name} 關係 -12）。`);
          }
        },
        {
          text: "🎩 保持風度禮貌回應（聲望 +90，外交 +8）", action: () => {
            if (typeof adjustClubRelation === "function") adjustClubRelation(oppClub.name, 8);
            gameState.reputation += 90;
            closeAndRefresh("🎩 盡顯大師風範，媒體大讚你冷靜成熟（聲望 +90）！");
          }
        }
      ]
    },
    // 9. 醫療：FIFA 病毒（國家隊徵召）
    {
      title: `🌍 國際賽期徵召：${star.name} 入選國家隊！`,
      desc: `國家隊向 ${star.name} 發出徵召令，代表國家出戰有助提升球會知名度，但歸隊後體能會大幅下滑。`,
      choices: [
        {
          text: "✈️ 大方放人報效國家（聲望 +130，球員體力 -22%）", action: () => {
            gameState.reputation += 130;
            star.energy = Math.max(20, (star.energy || 100) - 22);
            closeAndRefresh(`🌍 ${star.name} 代表國家隊表現搶眼，球會聲望 +130！`);
          }
        },
        {
          text: "🩺 報稱輕微傷患申請退隊（保住體力，但聲望 -50）", action: () => {
            gameState.reputation = Math.max(100, gameState.reputation - 50);
            star.energy = Math.min(100, (star.energy || 100) + 10);
            closeAndRefresh(`🛡️ ${star.name} 留隊休養，成功避過 FIFA 病毒！`);
          }
        }
      ]
    },
    // 10. 媒體：串流紀錄片《All or Nothing》
    {
      title: "📺 串流巨頭邀請拍攝球會紀錄片！",
      desc: "知名串流平台想跟拍你嘅更衣室幕後故事，願意支付 $65,000 版權費並大幅推高球會聲望，但鏡頭壓力會令球員較疲累。",
      choices: [
        {
          text: "🎬 簽約開拍！（資金 +$65,000，聲望 +150，全隊體力 -10%）", action: () => {
            gameState.cash += 65000;
            gameState.reputation += 150;
            gameState.squad.forEach(p => p.energy = Math.max(30, (p.energy || 100) - 10));
            closeAndRefresh("🎬 紀錄片大獲好評！進帳 $65,000 同聲望 +150！");
          }
        },
        {
          text: "🚪 謝絕拍攝，保護更衣室私隱（全隊士氣穩定）", action: () => {
            gameState.squad.forEach(p => p.morale = "高昂");
            closeAndRefresh("🔒 你以球隊競技為先，贏得更衣室尊重。");
          }
        }
      ]
    },
    // 11. 青訓奇遇：街頭天才試訓
    {
      title: "🌟 街頭足球奇才上門試訓！",
      desc: "球探喺本地街場發現一名 17 歲無約少年，腳法極具靈氣，只需 $15,000 註冊補貼即可收入青訓學院（保證 POT 84+）！",
      choices: [
        {
          text: "✍️ 支付 $15,000 即刻收入青訓學院", action: () => {
            if (gameState.cash < 15000) return showToast("⚠️ 資金不足 $15,000！");
            gameState.cash -= 15000;
            const posList = ["DF", "MF", "FW"];
            const gem = createSinglePlayer(posList[randomInt(0, 2)], 60, 68, 84, randomInt(40, 88), gameState.custom.club, 17);
            gem.isYouth = true;
            gem.squadRole = "青訓學徒";
            gem.scouted = true;
            if (!gameState.youthAcademy) gameState.youthAcademy = [];
            gameState.youthAcademy.unshift(gem);
            closeAndRefresh(`🌟 簽入街頭天才 ${gem.name} (OVR ${gem.ovr} / POT ${gem.pot})，已加入青訓學院！`);
          }
        },
        { text: "❌ 禮貌婉拒，留錢周轉", action: () => closeAndRefresh("ℹ️ 已婉拒試訓邀請。") }
      ]
    },
    // 12. 球迷互動：社區慈善日
    {
      title: "❤️ 社區青少年足球慈善日",
      desc: "本地學校邀請球會舉辦社區足球同樂日，投入少許經費可大幅提升球會喺社區嘅口碑同球迷忠誠度。",
      choices: [
        {
          text: "🎁 撥款 $8,000 舉辦大型慈善日（聲望 +180）", action: () => {
            if (gameState.cash < 8000) return showToast("⚠️ 資金不足 $8,000！");
            gameState.cash -= 8000;
            gameState.reputation += 180;
            closeAndRefresh("❤️ 活動空前成功！球會聲望大升 +180 ★！");
          }
        },
        {
          text: "⚽ 派青年軍簡單出席（免費，聲望 +40）", action: () => {
            gameState.reputation += 40;
            closeAndRefresh("👏 簡單而溫馨嘅社區活動，聲望 +40。");
          }
        }
      ]
    },
    // 13. 球探情報：秘密經紀人兜售
    {
      title: "🕵️ 超級經紀人兜售獨家球探情報",
      desc: "一位人脈極廣嘅足球經紀人願意用 $12,000 賣出佢手頭上嘅南美／歐洲球探名單（折合 🎖️x2 球探勳章）。",
      choices: [
        {
          text: "💳 花 $12,000 購入（獲得 🎖️x2 球探勳章）", action: () => {
            if (gameState.cash < 12000) return showToast("⚠️ 資金不足 $12,000！");
            gameState.cash -= 12000;
            gameState.scoutTokens = (gameState.scoutTokens || 0) + 2;
            closeAndRefresh("🎖️ 成功購入獨家情報，獲得 2 枚球探勳章！");
          }
        },
        { text: "🙅 唔信經紀人，留返啲現金", action: () => closeAndRefresh("ℹ️ 已婉拒經紀人推銷。") }
      ]
    },
    // 14. 醫療：冷凍療法恢復
    {
      title: "🧊 運動科學專家提供冷凍恢復療程",
      desc: "一家運動醫學機構想以試用優惠價 $6,000，幫你全隊正選進行頂級液氮冷凍恢復（全隊體力即時 +25%）。",
      choices: [
        {
          text: "🧊 花 $6,000 幫全隊做恢復（全隊體力 +25%）", action: () => {
            if (gameState.cash < 6000) return showToast("⚠️ 資金不足 $6,000！");
            gameState.cash -= 6000;
            gameState.squad.forEach(p => p.energy = Math.min(100, (p.energy || 100) + 25));
            closeAndRefresh("⚡ 療程見效！全隊體力即時回復 +25%！");
          }
        },
        { text: "🚶 唔需要，靠自然休息", action: () => closeAndRefresh("ℹ️ 已婉拒療程推廣。") }
      ]
    },
    // 15. 商業喜訊：球衣賣斷市
    {
      title: `👕 ${star.name} 球衣突然全球賣斷市！`,
      desc: `因為 ${star.name} 最近喺社交媒體嘅精彩片斷瘋傳，球會網店湧入大量海外訂單！`,
      choices: [
        {
          text: "🤑 加印發售！（現金 +$32,000，聲望 +80）", action: () => {
            gameState.cash += 32000;
            gameState.reputation += 80;
            closeAndRefresh(`🔥 ${star.name} 帶貨能力驚人！進帳 $32,000，聲望 +80！`);
          }
        }
      ]
    },
    // 16. 董事會支援／救命注資
    {
      title: "💼 董事會召開臨時財政會議",
      desc: gameState.cash < 80000
        ? "主席見球會流動資金偏緊，決定向你提供一筆緊急營運補貼，助你渡過難關！"
        : "董事會滿意你近期嘅營運紀律，決定發放一筆特別營運獎金或球探支援！",
      choices: [
        {
          text: "💵 選擇 $50,000 現金營運補貼", action: () => {
            gameState.cash += 50000;
            closeAndRefresh("💰 董事會 $50,000 特別撥款已入帳！");
          }
        },
        {
          text: "🎖️ 選擇 3 枚頂級球探勳章", action: () => {
            gameState.scoutTokens = (gameState.scoutTokens || 0) + 3;
            closeAndRefresh("🎖️ 獲董事會批出 3 枚頂級球探勳章！");
          }
        }
      ]
    },
    // 17. 外交：友好球會合訓
    {
      title: `🤝 ${oppClub.badge} ${oppClub.name} 邀請舉辦聯合訓練營`,
      desc: `${oppClub.name} 希望同你進行兩日閉門合訓交流，對雙方戰術磨合同外交關係都有好處。`,
      choices: [
        {
          text: "💪 接受邀請並投入 $10,000 升級特訓（隨機 2 名球員 OVR +1，外交 +12）", action: () => {
            if (gameState.cash < 10000) return showToast("⚠️ 資金不足 $10,000！");
            gameState.cash -= 10000;
            if (typeof adjustClubRelation === "function") adjustClubRelation(oppClub.name, 12);
            [star, youngPlayer].forEach(p => {
              if (p && p.ovr < (p.pot || 95)) {
                p.ovr += 1;
                p.att = Math.min(p.pot || 95, (p.att || p.ovr) + 1);
                p.def = Math.min(p.pot || 95, (p.def || p.ovr) + 1);
              }
            });
            closeAndRefresh(`📈 合訓成果豐碩！與 ${oppClub.name} 關係 +12，球員實力提升！`);
          }
        },
        {
          text: "🤝 輕鬆交流（免費，全隊體力 +10%，外交 +6）", action: () => {
            if (typeof adjustClubRelation === "function") adjustClubRelation(oppClub.name, 6);
            gameState.squad.forEach(p => p.energy = Math.min(100, (p.energy || 100) + 10));
            closeAndRefresh(`🤝 輕鬆完成交流，與 ${oppClub.name} 關係 +6！`);
          }
        }
      ]
    },
    // 18. 更衣室風波：訓練場衝突
    {
      title: `⚡ 訓練場衝突！${star.name} 與 ${subPlayer.name} 剷波起爭執`,
      desc: "隊內分組賽火藥味太濃，兩名球員因為一次凶狠攔截差啲大打出手，成隊人望住你點拆局。",
      choices: [
        {
          text: "🍽️ 花 $5,000 請全隊食團建飯化解（全隊士氣高昂，體力 +8%）", action: () => {
            if (gameState.cash < 5000) return showToast("⚠️ 資金不足 $5,000！");
            gameState.cash -= 5000;
            gameState.squad.forEach(p => {
              p.morale = "極度高昂";
              p.energy = Math.min(100, (p.energy || 100) + 8);
            });
            closeAndRefresh("🍻 一餐飯化解所有心結，更衣室更加團結！");
          }
        },
        {
          text: "📢 訓話要求專業看待競爭（免費，兩人體力 -8%）", action: () => {
            star.energy = Math.max(20, (star.energy || 100) - 8);
            subPlayer.energy = Math.max(20, (subPlayer.energy || 100) - 8);
            closeAndRefresh("⚖️ 風波暫告一段落，但雙方仍有少許疲態。");
          }
        }
      ]
    },
    // 19. 競技突破：定位球戰術大成
    {
      title: "🎯 定位球教練研究出全新角球套路！",
      desc: "助教團隊熬夜分析聯賽對手防線漏洞，設計咗一套極具威脅嘅定位球戰術。",
      choices: [
        {
          text: "⚡ 安排全隊加練掌握新套路（隨機 1 名主力進攻 +2，全隊體力 -6%）", action: () => {
            star.att = Math.min(star.pot || 95, (star.att || star.ovr) + 2);
            star.ovr = Math.min(star.pot || 95, Math.round(((star.att || star.ovr) + (star.def || star.ovr)) / 2));
            gameState.squad.forEach(p => p.energy = Math.max(25, (p.energy || 100) - 6));
            closeAndRefresh(`🎯 新定位球套路奏效！${star.name} 進攻能力 +2！`);
          }
        },
        {
          text: "📋 留返下場先用，今週保持輕鬆（全隊體力 +5%）", action: () => {
            gameState.squad.forEach(p => p.energy = Math.min(100, (p.energy || 100) + 5));
            closeAndRefresh("👍 輕鬆掌握理論，體能維持充沛。");
          }
        }
      ]
    },
    // 20. 天氣突發：暴雨襲城
    {
      title: "⛈️ 黑色暴雨警告！球場排水系統告急",
      desc: "天文台發出暴雨警告，球場積水嚴重，若唔即時租用抽水機，週末比賽場地會極度消耗體能。",
      choices: [
        {
          text: "🔧 花 $9,000 租用緊急抽水設備（確保場地乾爽，聲望 +40）", action: () => {
            if (gameState.cash < 9000) return showToast("⚠️ 資金不足 $9,000！");
            gameState.cash -= 9000;
            gameState.reputation += 40;
            closeAndRefresh("☀️ 抽水完成！賽會讚賞你嘅危機處理能力（聲望 +40）。");
          }
        },
        {
          text: "🌧️ 節省開支，踢水戰（全隊體力 -10%）", action: () => {
            gameState.squad.forEach(p => p.energy = Math.max(20, (p.energy || 100) - 10));
            closeAndRefresh("🌧️ 球員喺泥漿戰中體力消耗加劇（-10%）。");
          }
        }
      ]
    }
  ];

  // 資金緊張時，提高「董事會救命注資」出現機率！
  let ev;
  if (gameState.cash < 60000 && Math.random() < 0.35) {
    ev = events[15];
  } else {
    ev = events[Math.floor(Math.random() * events.length)];
  }

  title.innerText = ev.title;
  desc.innerText = ev.desc;
  choices.innerHTML = ev.choices.map((c, idx) => `
    <button class="btn ${idx === 0 ? 'btn-primary' : 'btn-secondary'}" style="width: 100%; padding: 11px; font-size: 13px;" id="btn-choice-${idx}">${c.text}</button>
  `).join("");

  ev.choices.forEach((c, idx) => {
    document.getElementById(`btn-choice-${idx}`).onclick = c.action;
  });

  modal.style.display = "flex";
}


function setPricingMode(mode) {
  gameState.pricingMode = mode;
  showToast(`🎫 球票定價權已調整為：${mode === 'high' ? '🎟️ 高定價' : '🎫 平民定價'}`);
  renderFacilities();
}

/* =========================================================================
   建議 2: 醫療中心傷病康復診所
   ========================================================================= */

function healPlayerClinic(playerId) {
  const p = gameState.squad.find(item => item.id === playerId);
  if (!p) return;

  const cost = 5000;
  if (gameState.cash < cost) {
    showToast(`⚠️ 球會資金不足以支付康復費 (需 $${cost.toLocaleString()})！`);
    return;
  }

  gameState.cash -= cost;
  p.energy = 100;
  updateHeaderUI();
  renderSquad();
  openPlayerModal(playerId);
  showToast(`🏥 【${p.name}】已在加急康復診所完全治癒！體力瞬間回滿 100%！`);
}

/* =========================================================================
   建議 3: 職員聘用系統邏輯
   ========================================================================= */

function renderStaff() {
  const marketList = document.getElementById("staff-market-list");
  const hiredList = document.getElementById("staff-hired-list");
  const limitEl = document.getElementById("staff-limit-badge");
  if (!marketList || !hiredList) return;

  const trainingLvl = gameState.facilities.find(f => f.id === "training").level;
  const staffLimit = trainingLvl; // 訓練中心等級即教練限制上限

  if (limitEl) {
    limitEl.innerText = `職員限制：${gameState.staff.length} / ${staffLimit} 名`;
  }

  // Render hired list
  if (gameState.staff.length === 0) {
    hiredList.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 11px; padding: 20px 0;">目前尚未僱用任何職員，球隊各屬性維持基準。</div>`;
  } else {
    hiredList.innerHTML = gameState.staff.map(s => `
      <div style="background: rgba(0,230,118,0.06); border: 1px solid var(--accent-green); border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
        <div>
          <div style="font-weight: bold; color: #fff; font-size: 12px;">${s.name} (${s.star}★)</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${s.desc}</div>
          <div style="font-size: 11px; color: var(--accent-gold); margin-top: 2px;">每週週薪: $${s.wage.toLocaleString()}</div>
        </div>
        <button class="btn btn-secondary" style="font-size: 10px; padding: 4px 8px; color: var(--accent-red); border-color: var(--accent-red);" onclick="fireStaff('${s.id}')">解僱</button>
      </div>
    `).join("");
  }

  // Render market list (exclude hired)
  const availableMarket = gameState.staffMarket.filter(m => !gameState.staff.some(s => s.id === m.id));
  if (availableMarket.length === 0) {
    marketList.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 11px; padding: 20px 0;">所有專業職員已被全部聘請入隊！</div>`;
  } else {
    marketList.innerHTML = availableMarket.map(s => `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-glass); border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center; gap: 12px;">
        <div>
          <div style="font-weight: bold; color: #fff; font-size: 12px;">${s.name} <span style="color: var(--accent-gold); font-size: 11px;">${s.star}★</span></div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${s.desc}</div>
          <div style="font-size: 11px; color: var(--accent-gold); margin-top: 2px;">週薪定價: <b>$${s.wage.toLocaleString()}/週</b></div>
        </div>
        <button class="btn btn-primary" style="font-size: 11px; padding: 6px 12px;" onclick="hireStaff('${s.id}')">聘用 ✍️</button>
      </div>
    `).join("");
  }
}

function hireStaff(id) {
  const trainingLvl = gameState.facilities.find(f => f.id === "training").level;
  if (gameState.staff.length >= trainingLvl) {
    showToast(`⚠️ 職員已達上限 (${trainingLvl}人)！請先升級「頂級訓練中心」以解鎖教練位！`);
    return;
  }

  const s = gameState.staffMarket.find(x => x.id === id);
  if (!s) return;

  gameState.staff.push(s);
  updateHeaderUI();
  renderStaff();
  showToast(`🤝 成功聘請【${s.name}】！Passive 特性已正式實時激活！`);
}

function fireStaff(id) {
  gameState.staff = gameState.staff.filter(x => x.id !== id);
  updateHeaderUI();
  renderStaff();
  showToast("💔 已成功解除職員勞動合約。");
}

/* =========================================================================
   建議 4: 商業版圖 (Megastore / Food Court / Museum)
   ========================================================================= */

function renderCommercial() {
  const container = document.getElementById("commercial-container");
  if (!container) return;

  container.innerHTML = gameState.commercial.map(c => {
    const isBuilt = c.level > 0;
    const cost = c.cost;
    const stadiumLvl = gameState.facilities.find(f => f.id === "stadium").level;

    let weeklyIncomeDesc = "";
    if (c.id === "megastore") {
      const inc = gameState.reputation * 4 * Math.max(1, c.level);
      weeklyIncomeDesc = `每週被動收入: <b style="color: var(--accent-gold);">$${inc.toLocaleString()}</b> (聲望 x 4 x 等級)`;
    } else if (c.id === "foodcourt") {
      const inc = stadiumLvl * 4000 * Math.max(1, c.level);
      weeklyIncomeDesc = `每週被動收入: <b style="color: var(--accent-gold);">$${inc.toLocaleString()}</b> (容量等級 x $4,000 x 等級)`;
    } else if (c.id === "museum") {
      const inc = 100 * Math.max(1, c.level);
      weeklyIncomeDesc = `每週聲望增加: <b style="color: var(--accent-green);">+${inc.toLocaleString()} ★</b> (100 x 等級)`;
    }

    return `
      <div class="facility-card" style="background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <div style="font-weight: 700; color: #fff;">${c.name}</div>
            <span class="badge-pos" style="background: ${isBuilt ? 'rgba(0,230,118,0.15)' : 'rgba(255,255,255,0.06)'}; color: ${isBuilt ? 'var(--accent-green)' : 'var(--text-muted)'};">
              ${isBuilt ? `Lv.${c.level}` : '未建造'}
            </span>
          </div>
          <p style="font-size: 11px; color: var(--text-muted); line-height: 1.4; margin-bottom: 8px;">${c.desc}</p>
          ${isBuilt ? `<div style="font-size: 11px; margin-bottom: 12px;">${weeklyIncomeDesc}</div>` : ''}
        </div>
        <button class="btn ${isBuilt ? 'btn-secondary' : 'btn-primary'}" style="width: 100%; font-size: 11px; padding: 6px 12px;" onclick="upgradeCommercial('${c.id}')">
          ${isBuilt ? `升級商店 ($${cost.toLocaleString()})` : `建造副業 ($${cost.toLocaleString()})`}
        </button>
      </div>
    `;
  }).join("");
}

function upgradeCommercial(id) {
  const c = gameState.commercial.find(x => x.id === id);
  if (!c) return;

  if (gameState.cash < c.cost) {
    showToast(`⚠️ 球會資金不足以進行商業投資 (需 $${c.cost.toLocaleString()})！`);
    return;
  }

  gameState.cash -= c.cost;
  c.level++;
  c.cost = Math.round(c.cost * 1.5);

  updateHeaderUI();
  renderCommercial();
  showToast(`🏗️ 【${c.name}】成功擴大版圖！目前等級為 Lv.${c.level}！`);
}


// ✅ 1. 財政損益明細彈窗
function openFinanceModal() {
  const totalWages = gameState.roster.reduce((sum, p) => sum + (p.wage || 0), 0);
  const estMatchIncome = 25000 + (gameState.facilities?.stadium || 1) * 5000;
  const netWeekly = estMatchIncome - totalWages;

  const modalHtml = `
        <div class="modal-overlay" id="finance-modal" onclick="if(event.target===this) this.remove()">
            <div class="modal-card">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                    <h3 style="margin:0;">💰 球會財政明細</h3>
                    <button class="btn-secondary" onclick="document.getElementById('finance-modal').remove()">✕</button>
                </div>
                <div style="display:flex; flex-direction:column; gap:10px; font-size:14px;">
                    <div style="display:flex; justify-content:space-between;">
                        <span>目前可用資金</span>
                        <strong style="color:#4ade80;">$${gameState.funds.toLocaleString()}</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between;">
                        <span>每週球員總薪資 (${gameState.roster.length}人)</span>
                        <strong style="color:#f87171;">-$${totalWages.toLocaleString()}</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between;">
                        <span>預估每週主場/商業收入</span>
                        <strong style="color:#60a5fa;">+$${estMatchIncome.toLocaleString()}</strong>
                    </div>
                    <hr style="border-color:rgba(255,255,255,0.1); margin:4px 0;">
                    <div style="display:flex; justify-content:space-between; font-size:15px;">
                        <span>預估每週淨收支</span>
                        <strong style="color:${netWeekly >= 0 ? '#4ade80' : '#f87171'};">
                            ${netWeekly >= 0 ? '+' : ''}$${netWeekly.toLocaleString()}
                        </strong>
                    </div>
                </div>
            </div>
        </div>
    `;
  document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// ✅ 2. 向對手球會收購球員
function negotiateBuyOpponentPlayer(teamId, playerId) {
  const oppTeam = gameState.leagueTeams.find(t => t.id === teamId);
  if (!oppTeam || !oppTeam.squad) return;

  const pIdx = oppTeam.squad.findIndex(p => p.id === playerId);
  if (pIdx === -1) return;

  const player = oppTeam.squad[pIdx];
  const askingPrice = Math.round((player.value || 50000) * 1.25);

  if (gameState.funds < askingPrice) {
    alert(`資金不足！${oppTeam.name} 要求轉會費 $${askingPrice.toLocaleString()}，你目前只有 $${gameState.funds.toLocaleString()}。`);
    return;
  }

  if (confirm(`確定以 $${askingPrice.toLocaleString()} 向 ${oppTeam.name} 收購 ${player.name} (${player.pos} / OVR ${player.ovr}) 嗎？`)) {
    gameState.funds -= askingPrice;
    oppTeam.squad.splice(pIdx, 1);
    gameState.roster.push(player);

    if (typeof updateUI === 'function') updateUI();
    if (typeof renderLeagueTab === 'function') renderLeagueTab();
    alert(`🎉 成功簽入 ${player.name}！`);
  }
}

// ✅ 1. 確保生涯累計數據存在（兼容舊存檔，自動回補現有進度）
function ensureCareerStats() {
  if (!gameState.careerStats) {
    const myRow = (gameState.leagueTable || []).find(t => t.isUser);
    const upgradedLevels =
      (gameState.facilities || []).reduce((s, f) => s + Math.max(0, (f.level || 1) - 1), 0) +
      (gameState.youthFacilities || []).reduce((s, f) => s + Math.max(0, (f.level || 1) - 1), 0) +
      (gameState.commercial || []).reduce((s, c) => s + (c.level || 0), 0);

    gameState.careerStats = {
      totalWins: myRow ? (myRow.w || 0) : 0,
      totalGoals: myRow ? (myRow.gf || 0) : 0,
      totalCleanSheets: 0,
      youthSigned: 0,
      facilityUpgrades: upgradedLevels
    };
  }
  return gameState.careerStats;
}

// ✅ 2. 每日任務統一觸發器（id: "daily_train" | "daily_scout" | "daily_deal"）
function markDailyTaskDone(dailyId) {
  if (!Array.isArray(gameState.dailyTasks)) return;
  const task = gameState.dailyTasks.find(t => t.id === dailyId);
  if (task && !task.claimed && task.progress < task.target) {
    task.progress = task.target;
    showToast(`✅ 每日任務【${task.title}】已達標！可前往任務中心領取勳章。`);
  }
}

// ✅ 3. 新一週開賽時重置「每日任務」與「每週聯賽任務」
function resetWeeklyAndDailyTasks() {
  if (Array.isArray(gameState.dailyTasks)) {
    gameState.dailyTasks.forEach(t => {
      t.progress = 0;
      t.claimed = false;
    });
  }
  if (Array.isArray(gameState.tasks)) {
    gameState.tasks.forEach(t => {
      if (t.type === "weekly") {
        t.progress = 0;
        t.claimed = false;
      }
    });
  }
}

// ✅ 4. 修復版：統一掃描並更新全部 100 個里程碑進度
function updateTaskProgress() {
  if (!Array.isArray(gameState.tasks)) return;

  const stats = ensureCareerStats();
  let newlyReadyCount = 0;

  gameState.tasks.forEach(task => {
    if (task.claimed || task.type !== "milestone") return;

    const prevProgress = task.progress || 0;
    let currentVal = prevProgress;

    if (task.id.startsWith("milestone_wins_")) {
      currentVal = stats.totalWins;
    } else if (task.id.startsWith("milestone_goals_")) {
      currentVal = stats.totalGoals;
    } else if (task.id.startsWith("milestone_cleans_")) {
      currentVal = stats.totalCleanSheets;
    } else if (task.id.startsWith("milestone_rep_")) {
      currentVal = gameState.reputation || 0;
    } else if (task.id.startsWith("milestone_cash_")) {
      currentVal = gameState.cash || 0;
    } else if (task.id.startsWith("milestone_youth_")) {
      currentVal = stats.youthSigned;
    } else if (task.id.startsWith("milestone_facilities_")) {
      currentVal = stats.facilityUpgrades;
    }

    task.progress = Math.min(task.target, Math.max(prevProgress, currentVal));

    if (prevProgress < task.target && task.progress >= task.target) {
      newlyReadyCount++;
    }
  });

  if (newlyReadyCount > 0) {
    showToast(`🏆 達成 ${newlyReadyCount} 項新里程碑成就！請前往「任務中心」領取獎勵！`);
  }

  if (typeof renderTasksTab === "function") renderTasksTab();
}


/* =========================================================================
   12. localStorage 自動存檔、讀檔與重置系統
   ========================================================================= */
const SAVE_KEY = "football_club_sim_save_v1";

function saveGame() {
  if (!gameState || !gameState.squad || gameState.squad.length === 0) return;
  try {
    const payload = {
      gameState: gameState,
      currentFormationKey: typeof currentFormationKey !== "undefined" ? currentFormationKey : "4-3-3",
      opponentsSquads: OPPONENTS_DATA.map(o => ({ id: o.id, squad: o.squad || [] })),
      savedAt: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn("自動存檔失敗：", e);
  }
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return false;

  try {
    const data = JSON.parse(raw);
    if (!data || !data.gameState || !data.gameState.squad) return false;

    gameState = data.gameState;

    if (data.currentFormationKey && FORMATIONS[data.currentFormationKey]) {
      currentFormationKey = data.currentFormationKey;
      const sel = document.getElementById("formation-select");
      if (sel) sel.value = currentFormationKey;
    }

    // 還原 19 隊對手球員名單
    if (Array.isArray(data.opponentsSquads)) {
      data.opponentsSquads.forEach(savedOpp => {
        const target = OPPONENTS_DATA.find(o => o.id === savedOpp.id);
        if (target) target.squad = savedOpp.squad || [];
      });
    }

    // 切換畫面：隱藏開局彈窗，顯示主介面
    const customModal = document.getElementById("custom-modal");
    const mainUi = document.getElementById("main-ui");
    if (customModal) customModal.style.display = "none";
    if (mainUi) mainUi.style.display = "flex";

    // 重新綁定球會名稱與刷新所有畫面
    document.getElementById("display-club").innerText = gameState.custom.club;
    document.getElementById("display-badge").innerText = gameState.custom.badge;
    document.getElementById("league-table-title").innerText = `${gameState.custom.league} 即時積分榜`;

    renderSquad();
    renderScheduleTimeline();
    renderLeagueTable();
    renderOpponentsTab();
    renderGlobalMarket();
    renderFacilities();
    renderYouthTab();
    updateHeaderUI();
    setupCurrentMatchUI();

    showToast(`💾 已自動載入存檔：${gameState.custom.club}（第 ${gameState.currentRound} 週）`);
    // 🛡️ [防鬼影安全鎖] 確保已入隊球員絕對不會重複出現在自由市場中
    if (Array.isArray(gameState.squad) && Array.isArray(gameState.freeAgents)) {
      const squadIds = new Set(gameState.squad.map(p => p.id));
      const reserveIds = new Set((gameState.reserves || []).map(p => p.id));

      // 過濾自由市場，移除任何已存在於一隊或預備隊的球員
      gameState.freeAgents = gameState.freeAgents.filter(p => !squadIds.has(p.id) && !reserveIds.has(p.id));
    }
    return true;
  } catch (e) {
    console.warn("讀取存檔失敗：", e);
    return false;
  }
}

function resetGameSave() {
  if (!confirm("確定要清除現有進度並重新開局嗎？所有球會資料將會重置！")) return;
  localStorage.removeItem(SAVE_KEY);
  location.reload();
}

// // 網頁載入時自動檢查並還原存檔
window.addEventListener("DOMContentLoaded", () => {
  loadGame();
}); //

/* =========================================================================
 13. 賽季完結結算與跨賽季循環系統 (年齡+1、老化成長、合約到期、開展新季)
 ========================================================================= */

function getSeasonPrizeByRank(rank) {
  if (rank === 1) return { cash: 250000, rep: 500, title: "🏆 聯賽總冠軍" };
  if (rank <= 4) return { cash: 150000, rep: 250, title: "🥈 洲際賽資格 (前四名)" };
  if (rank <= 10) return { cash: 80000, rep: 100, title: "🏅 聯賽中上游" };
  return { cash: 40000, rep: 30, title: "🛡️ 成功護級完賽" };
}

function openSeasonSummaryModal() {
  // 防止重複開啟
  const old = document.getElementById("season-summary-modal");
  if (old) old.remove();

  // 1. 計算本季最終排名與獎金
  renderLeagueTable();
  const rankIdx = gameState.leagueTable.findIndex(t => t.isUser);
  const rank = rankIdx !== -1 ? rankIdx + 1 : 20;
  const userRow = gameState.leagueTable[rankIdx] || { pts: 0, w: 0, d: 0, l: 0 };
  const prize = getSeasonPrizeByRank(rank);
  const nextYear = (gameState.currentYear || 2026) + 1;

  // 2. 預覽即將到期合約（到期年份 <= nextYear）
  const myPlayers = [...(gameState.squad || []), ...(gameState.reserves || [])];
  const expiringList = myPlayers.filter(p => {
    const expYear = parseInt(p.contractExpiry, 10);
    return !isNaN(expYear) && expYear <= nextYear;
  });

  const expiringHtml = expiringList.length > 0
    ? expiringList.map(p => `<div style="font-size:12px; color:#f87171;">• ${p.name} (${p.detailPos || p.pos} · OVR ${p.ovr}) — 合約至 ${p.contractExpiry}</div>`).join("")
    : `<div style="font-size:12px; color:#4ade80;">✅ 本季沒有球員合約到期離隊。</div>`;

  const modalHtml = `
    <div class="modal-overlay" id="season-summary-modal" style="display:flex; z-index:9999;">
      <div class="modal-card" style="max-width:520px; border:2px solid var(--accent-gold); background:rgba(15,23,42,0.97); padding:22px; border-radius:14px; color:#fff;">
        <div style="text-align:center; margin-bottom:16px;">
          <div style="font-size:40px;">🏆</div>
          <h2 style="margin:6px 0; color:var(--accent-gold);">${gameState.currentYear} 賽季年終結算</h2>
          <div style="font-size:13px; color:#cbd5e1;">${gameState.custom.club} · ${prize.title}</div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; background:rgba(255,255,255,0.04); padding:14px; border-radius:10px; margin-bottom:14px; font-size:13px;">
          <div>📊 最終聯賽排名：<b style="color:var(--accent-gold);">第 ${rank} 名</b></div>
          <div>⚽ 本季戰績：<b>${userRow.w}勝 ${userRow.d}和 ${userRow.l}負 (${userRow.pts}分)</b></div>
          <div>💰 聯賽分紅獎金：<b style="color:#4ade80;">+$${prize.cash.toLocaleString()}</b></div>
          <div>⭐ 聲望獎勵：<b style="color:#38bdf8;">+${prize.rep} ★</b></div>
        </div>

        <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-glass); border-radius:10px; padding:12px; margin-bottom:18px;">
          <div style="font-size:12px; font-weight:bold; color:var(--accent-gold); margin-bottom:6px;">
            📄 進入 ${nextYear} 賽季合約到期離隊預告 (${expiringList.length} 人)：
          </div>
          <div style="max-height:110px; overflow-y:auto;">${expiringHtml}</div>
          <div style="font-size:11px; color:var(--text-muted); margin-top:6px;">
            💡 若想挽留上述球員，可先按「稍後再進入」去球員檔案續約。
          </div>
        </div>

        <div style="display:flex; gap:10px;">
          <button class="btn btn-secondary" style="flex:1; padding:10px;" onclick="document.getElementById('season-summary-modal').remove()">
            稍後再進入
          </button>
          <button class="btn btn-primary btn-proceed-active" style="flex:2; padding:10px;" onclick="startNextSeason(${rank})">
            🚀 領取獎金並開展 ${nextYear} 賽季
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHtml);
}

function ageAndProgressPlayer(p) {
  p.age = (p.age || 22) + 1;
  p.energy = 100;
  p.contractLocked = false;
  p.contractPatience = 3;

  // 年輕成長 vs 老將衰退曲線
  if (p.age <= 22 && p.ovr < p.pot) {
    const gain = randomInt(1, 2);
    p.att = Math.min(p.pot, (p.att || p.ovr) + gain);
    p.def = Math.min(p.pot, (p.def || p.ovr) + gain);
    p.ovr = Math.min(p.pot, Math.round((p.att + p.def) / 2));
  } else if (p.age >= 29) {
    const drop = p.age >= 33 ? randomInt(2, 3) : randomInt(1, 2);
    p.att = Math.max(45, (p.att || p.ovr) - drop);
    p.def = Math.max(45, (p.def || p.ovr) - drop);
    p.ovr = Math.max(45, Math.round((p.att + p.def) / 2));
    if (p.attributes) {
      p.attributes.pace = Math.max(1, p.attributes.pace - 1);
      p.attributes.stamina = Math.max(1, p.attributes.stamina - 1);
    }
  }
}

function startNextSeason(finalRank) {
  const modal = document.getElementById("season-summary-modal");
  if (modal) modal.remove();

  // 1. 發放賽季獎金與聲望
  const prize = getSeasonPrizeByRank(finalRank);
  gameState.cash += prize.cash;
  gameState.reputation += prize.rep;
  gameState.currentYear = (gameState.currentYear || 2026) + 1;

  let expiredNames = [];
  let retiredNames = [];

  // 2. 處理自家一隊與預備隊：加 1 歲、退役判定、合約到期轉自由身
  const processClubList = (list) => {
    const kept = [];
    list.forEach(p => {
      ageAndProgressPlayer(p);

      // 35歲以上有 50% 機率光榮退役
      if (p.age >= 35 && Math.random() < 0.5) {
        retiredNames.push(`${p.name} (${p.age}歲)`);
        return;
      }

      // 檢查合約到期
      const expYear = parseInt(p.contractExpiry, 10);
      if (!isNaN(expYear) && expYear <= gameState.currentYear) {
        expiredNames.push(p.name);
        p.ownerClub = "自由身";
        p.isFreeAgent = true;
        p.isStarter = false;
        p.starter = false;
        p.isTransferListed = false;
        p.isLoanListed = false;
        p.contractExpiry = "自由身 (無約)";
        gameState.freeAgents.unshift(p);
        return;
      }

      kept.push(p);
    });
    return kept;
  };

  gameState.squad = processClubList(gameState.squad || []);
  gameState.reserves = processClubList(gameState.reserves || []);

  // 青訓、自由市場與對手球隊同步加 1 歲
  (gameState.youthAcademy || []).forEach(ageAndProgressPlayer);
  (gameState.freeAgents || []).forEach(ageAndProgressPlayer);
  OPPONENTS_DATA.forEach(opp => {
    if (opp.squad) opp.squad.forEach(ageAndProgressPlayer);
  });

  // 3. 安全防呆：確保一隊至少有 11 人，不足時自動補入青年替補
  while (gameState.squad.length < 11) {
    const pos = gameState.squad.some(p => p.pos === "GK") ? "MF" : "GK";
    const emergency = createSinglePlayer(pos, 58, 66, 75, null, gameState.custom.club, 19);
    gameState.squad.push(emergency);
  }
  autoSelectBestLineup();

  // 4. 重置新賽季賽程、積分榜與青訓
  gameState.currentRound = 1;
  gameState.weeklyDailyCompleted = 0;
  generateSeasonSchedule();
  initLeagueTable();
  generateYouthIntake(false);

  // 5. 還原開賽按鈕並刷新全部畫面 + 自動存檔
  const btn = document.getElementById("btn-play-match");
  if (btn) {
    btn.disabled = false;
    btn.innerHTML = "⚔️ 開展本週賽事";
    btn.classList.add("btn-proceed-active");
  }

  renderSquad();
  renderScheduleTimeline();
  renderLeagueTable();
  renderGlobalMarket();
  renderYouthTab();
  updateHeaderUI();
  setupCurrentMatchUI();
  if (typeof saveGame === "function") saveGame();

  // 顯示跨季異動摘要
  let summaryMsg = `🎉 歡迎來到 ${gameState.currentYear} 新賽季！已發放獎金 $${prize.cash.toLocaleString()}。`;
  if (expiredNames.length > 0) summaryMsg += ` 合約到期離隊：${expiredNames.join("、")}。`;
  if (retiredNames.length > 0) summaryMsg += ` 光榮退役：${retiredNames.join("、")}。`;
  showToast(summaryMsg);
}


/* =========================================================================
   14. 球會外交關係、球員性格與貼地轉會談判系統 (Club Relations & Realistic Transfers)
   ========================================================================= */

const PLAYER_PERSONALITIES = [
  { id: "mercenary", label: "💰 睇錢份上", desc: "只要人工吸引就願意加盟，對球會聲望要求較低。" },
  { id: "ambitious", label: "🏆 雄心勃勃", desc: "極度看重球會聲望與爭冠前景，拒絕加盟低聲望球隊。" },
  { id: "loyal", label: "❤️ 忠誠度高", desc: "對母會感情深厚，極難被挖角，但加盟後容易續約。" },
  { id: "gametime", label: "⚽ 渴望上陣", desc: "若在現球會只是後備，會極度渴望轉會尋找主力機會。" },
  { id: "professional", label: "🤝 務實專業", desc: "職業素養高，談判條件合理且耐性較佳。" }
];

function ensurePlayerPersonality(p) {
  if (!p.personality) {
    // 根據球員ID固定雜湊，確保同一球員性格穩定不亂跳
    const hash = (p.id || p.name || "x").split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    p.personality = PLAYER_PERSONALITIES[hash % PLAYER_PERSONALITIES.length];
  }
  return p.personality;
}

// 初始化並取得球會外交關係 (-100 世仇 ~ +100 友好)
function initClubRelations() {
  if (!gameState.clubRelations) gameState.clubRelations = {};
  const needInit = Object.keys(gameState.clubRelations).length === 0;

  if (needInit) {
    const shuffled = [...OPPONENTS_DATA].sort(() => 0.5 - Math.random());
    shuffled.forEach((opp, idx) => {
      if (idx < 2) gameState.clubRelations[opp.name] = randomInt(-85, -55);       // 2 隊世仇
      else if (idx < 5) gameState.clubRelations[opp.name] = randomInt(45, 70);   // 3 隊友好
      else gameState.clubRelations[opp.name] = randomInt(-15, 15);               // 其餘中立
    });
  } else {
    OPPONENTS_DATA.forEach(opp => {
      if (gameState.clubRelations[opp.name] === undefined) {
        gameState.clubRelations[opp.name] = 0;
      }
    });
  }
}

function getClubRelation(clubName) {
  initClubRelations();
  const score = gameState.clubRelations[clubName] !== undefined ? gameState.clubRelations[clubName] : 0;
  if (score >= 40) return { score, tier: "friendly", label: "🤝 友好球會", color: "#4ade80", priceMult: 0.85 };
  if (score <= -40) return { score, tier: "rival", label: "🔥 死敵世仇", color: "#f87171", priceMult: 2.20 };
  return { score, tier: "neutral", label: "⚖️ 中立關係", color: "#94a3b8", priceMult: 1.00 };
}

function adjustClubRelation(clubName, delta) {
  initClubRelations();
  const prev = gameState.clubRelations[clubName] || 0;
  gameState.clubRelations[clubName] = Math.max(-100, Math.min(100, prev + delta));
}

// 貼地轉會估值計算（合約剩餘年期 + 年齡潛力 + 隊內定位 + 球會外交關係）
function calculateRealisticAskingPrice(p, sellerClubName) {
  const base = p.marketValue || Math.round((p.ovr * p.ovr * 300) / 10000) * 10000;
  const factors = [];
  let mult = 1.0;

  // 1. 合約剩餘年期
  const expYear = parseInt(p.contractExpiry, 10);
  const yearsLeft = isNaN(expYear) ? 2 : Math.max(1, expYear - (gameState.currentYear || 2026));
  if (yearsLeft <= 1) {
    mult *= 0.65;
    factors.push({ text: "合約只剩 1 年（怕明年免費走人）", effect: "-35%", color: "#4ade80" });
  } else if (yearsLeft >= 3) {
    mult *= 1.15;
    factors.push({ text: `尚餘 ${yearsLeft} 年長約保障`, effect: "+15%", color: "#f59e0b" });
  }

  // 2. 年齡與潛力曲線
  if (p.age <= 21 && p.pot >= 84) {
    mult *= 1.25;
    factors.push({ text: `${p.age} 歲高潛力新星溢價`, effect: "+25%", color: "#f59e0b" });
  } else if (p.age >= 30) {
    mult *= 0.70;
    factors.push({ text: `${p.age} 歲老將轉會折舊`, effect: "-30%", color: "#4ade80" });
  }

  // 3. 賣方隊內定位
  if (p.isStarter) {
    mult *= 1.20;
    factors.push({ text: "對方正選主力（不願輕易放人）", effect: "+20%", color: "#f59e0b" });
  } else {
    mult *= 0.85;
    factors.push({ text: "對方後備球員（樂意套現）", effect: "-15%", color: "#4ade80" });
  }

  // 4. 球員性格修正
  const pers = ensurePlayerPersonality(p);
  if (pers.id === "loyal") {
    mult *= 1.15;
    factors.push({ text: "球員忠誠度高，賣方抬價", effect: "+15%", color: "#f59e0b" });
  } else if (pers.id === "gametime" && !p.isStarter) {
    mult *= 0.85;
    factors.push({ text: "球員渴望上陣主動施壓離隊", effect: "-15%", color: "#4ade80" });
  }

  // 5. 球會外交關係倍率（重頭戲！）
  markDailyTaskDone("daily_deal");
  const rel = getClubRelation(sellerClubName);
  mult *= rel.priceMult;
  if (rel.tier === "friendly") {
    factors.push({ text: `與 ${sellerClubName} 關係友好 (${rel.score})`, effect: "-15% 友情價", color: "#4ade80" });
  } else if (rel.tier === "rival") {
    factors.push({ text: `與 ${sellerClubName} 乃死敵世仇 (${rel.score})`, effect: "+120% 天價拒賣", color: "#f87171" });
  }

  const askingPrice = Math.max(10000, Math.round((base * mult) / 10000) * 10000);
  return { base, askingPrice, factors, rel, pers, yearsLeft };
}

// 覆蓋原本嘅收購對手球員函數（支援 1 個參數 playerId，彈出完整談判工作台）
function negotiateBuyOpponentPlayer(playerId, feedbackMsg = null, feedbackType = "normal") {
  const res = findPlayerGlobally(playerId);
  if (!res || res.isMySquad || res.isFreeAgent) return;

  const p = res.player;
  const sellerClub = res.club || p.ownerClub;
  const calc = calculateRealisticAskingPrice(p, sellerClub);

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  const title = document.getElementById("modal-player-title");
  if (!modal || !body) return;

  if (title) title.innerText = `💼 轉會談判室 · 向 ${sellerClub} 報價`;

  const factorsHtml = calc.factors.map(f => `
    <div style="display:flex; justify-content:space-between; font-size:12px; padding:3px 0; border-bottom:1px dashed rgba(255,255,255,0.06);">
      <span style="color:#cbd5e1;">${f.text}</span>
      <b style="color:${f.color};">${f.effect}</b>
    </div>
  `).join("");

  const msgColor = feedbackType === "error" ? "#f87171" : feedbackType === "success" ? "#4ade80" : "#eab308";
  const defaultMsg = calc.rel.tier === "rival"
    ? `「想從我們 ${sellerClub} 挖走 ${p.name}？門都沒有！除非你拿出 <b>$${calc.askingPrice.toLocaleString()}</b> 的天文數字！」`
    : calc.rel.tier === "friendly"
      ? `「看在兩間球會交情深厚，${p.name} 我們可以給個友情參考價 <b>$${calc.askingPrice.toLocaleString()}</b>，歡迎提出你的報價。」`
      : `「經過董事會評估，我們對 ${p.name} 的心理要價為 <b>$${calc.askingPrice.toLocaleString()}</b>，請提出正式報價。」`;

  body.innerHTML = `
    <div style="padding:16px; max-width:580px; margin:0 auto;">
      <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(15,23,42,0.85); border:1px solid var(--border-glass); border-radius:10px; padding:12px; margin-bottom:12px;">
        <div>
          <div style="font-size:16px; font-weight:800; color:#fff;">${p.name} <span style="font-size:12px; color:#38bdf8;">(${p.detailPos || p.pos} · OVR ${p.ovr} · ${p.age}歲)</span></div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:3px;">
            球員性格：<b style="color:var(--accent-gold);">${calc.pers.label}</b> · 合約剩餘：<b>${calc.yearsLeft} 年</b>
          </div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px; color:var(--text-muted);">球會外交關係</div>
          <div style="font-size:13px; font-weight:800; color:${calc.rel.color};">${calc.rel.label} (${calc.rel.score > 0 ? "+" + calc.rel.score : calc.rel.score})</div>
        </div>
      </div>

      <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-glass); border-radius:10px; padding:12px; margin-bottom:12px;">
        <div style="font-size:12px; font-weight:bold; color:var(--accent-gold); margin-bottom:6px;">📊 貼地轉會費估值拆解（基礎身價 $${calc.base.toLocaleString()}）：</div>
        ${factorsHtml}
        <div style="display:flex; justify-content:space-between; margin-top:8px; font-size:14px;">
          <span style="color:#fff; font-weight:bold;">對方球會預期要價：</span>
          <b style="color:var(--accent-gold);">$${calc.askingPrice.toLocaleString()}</b>
        </div>
      </div>

      <div style="background:rgba(255,255,255,0.04); border-left:4px solid ${msgColor}; border-radius:8px; padding:10px 12px; margin-bottom:14px; font-size:12px; color:#f1f5f9; line-height:1.5;">
        ${feedbackMsg || defaultMsg}
      </div>

      <div style="background:rgba(255,255,255,0.03); border:1px solid var(--border-glass); border-radius:10px; padding:12px; margin-bottom:12px;">
        <label style="font-size:12px; color:var(--text-muted); display:block; margin-bottom:6px;">
          輸入你的正式轉會報價（目前資金：<b style="color:#4ade80;">$${gameState.cash.toLocaleString()}</b>）：
        </label>
        <div style="display:flex; gap:8px;">
          <input type="number" id="buy-offer-input" value="${Math.round(calc.askingPrice * 0.9 / 10000) * 10000}" step="10000"
                 style="flex:1; background:#0f172a; border:1px solid var(--border-glass); color:#fff; padding:9px; border-radius:6px; font-weight:bold; font-size:14px;">
          <button class="btn btn-primary" style="padding:9px 16px;" onclick="submitBuyOfferToClub('${p.id}', '${sellerClub}', ${calc.askingPrice})">
            📤 遞交報價
          </button>
        </div>
      </div>

      <button class="btn btn-secondary" style="width:100%; padding:9px;" onclick="openPlayerModal('${p.id}')">⬅ 返回球員檔案</button>
    </div>
  `;
  modal.style.display = "flex";
}

function submitBuyOfferToClub(playerId, sellerClubName, askingPrice) {
  const res = findPlayerGlobally(playerId);
  if (!res) return;
  const p = res.player;

  const input = document.getElementById("buy-offer-input");
  const offer = parseInt(input ? input.value : 0, 10);
  if (isNaN(offer) || offer <= 0) {
    showToast("⚠️ 請輸入有效嘅轉會費金額！");
    return;
  }
  if (offer > gameState.cash) {
    negotiateBuyOpponentPlayer(playerId, `❌ 球會可用資金不足！你目前只有 <b>$${gameState.cash.toLocaleString()}</b>。`, "error");
    return;
  }

  const rel = getClubRelation(sellerClubName);
  const pers = ensurePlayerPersonality(p);
  const ratio = offer / askingPrice;

  // 1. 惡意壓價懲罰（低於要價 65% 激嬲對面球會）
  if (ratio < 0.65) {
    adjustClubRelation(sellerClubName, -10);
    negotiateBuyOpponentPlayer(playerId, `😡 ${sellerClubName} 總監震怒：「$${offer.toLocaleString()} 簡直係侮辱性報價！兩間球會嘅關係惡化咗（<b>關係 -10</b>）！」`, "error");
    return;
  }

  // 2. 判定對方球會接受門檻（友好球會較易妥協，世仇幾乎唔讓步）
  const acceptThreshold = rel.tier === "friendly" ? 0.85 : rel.tier === "rival" ? 0.98 : 0.92;
  if (ratio < acceptThreshold) {
    const counter = Math.round(((offer + askingPrice) / 2) / 10000) * 10000;
    negotiateBuyOpponentPlayer(playerId, `🤔 ${sellerClubName} 拒絕咗 $${offer.toLocaleString()} 嘅報價，並還價要求至少 <b>$${counter.toLocaleString()}</b>。`, "normal");
    return;
  }

  // 3. 球會同意放人後，檢查球員性格與個人加盟意願！
  let reqRep = p.ovr * 16;
  if (pers.id === "ambitious") reqRep = p.ovr * 20;
  else if (pers.id === "loyal") reqRep = p.ovr * 21;
  else if (pers.id === "mercenary") reqRep = p.ovr * 12;
  else if (pers.id === "gametime" && !p.isStarter) reqRep = p.ovr * 10;

  if (gameState.reputation < reqRep) {
    negotiateBuyOpponentPlayer(playerId, `💔 雖然 ${sellerClubName} 同意放人，但 <b>${p.name}</b>（性格：${pers.label}）認為貴會聲望（${gameState.reputation}★）未達佢要求（需 ${reqRep}★），婉拒加盟！`, "error");
    return;
  }

  // 4. 正式成交！扣款、轉會、升球會關係、寫入歷史並存檔
  const opp = OPPONENTS_DATA.find(o => o.name === sellerClubName);
  if (opp && opp.squad) {
    const idx = opp.squad.findIndex(x => x.id === playerId);
    if (idx !== -1) opp.squad.splice(idx, 1);
  }

  gameState.cash -= offer;
  p.ownerClub = gameState.custom.club;
  p.isStarter = false;
  p.starter = false;
  p.scouted = true;
  p.contractExpiry = `${(gameState.currentYear || 2026) + 4}.06.30`;
  if (pers.id === "mercenary") p.wage = Math.round((p.wage || 3000) * 1.25);

  gameState.squad.push(p);
  adjustClubRelation(sellerClubName, 12); // 順利交易提升外交關係 +12！
  if (typeof recordTransferBuyHistory === "function") recordTransferBuyHistory(p, sellerClubName, offer);

  closePlayerModal();
  updateHeaderUI();
  renderSquad();
  renderGlobalMarket();
  renderOpponentsTab();
  if (typeof saveGame === "function") saveGame();

  showToast(`🎉 轉會達成！以 $${offer.toLocaleString()} 簽入 ${p.name}（與 ${sellerClubName} 關係 +12）！`);
}

/* =========================================================================
   15. 轉會市場新聞傳聞 (Transfer Rumors) 與貼地身價動態波動 (Form Factor)
   ========================================================================= */

// A. 貼地身價動態波動：按近 5 場平均評分微調身價 (-15% ~ +20%)
function applyRealisticFormValuation(p, matchRating) {
  if (!p.baseMarketValue) {
    p.baseMarketValue = p.marketValue || Math.round((p.ovr * p.ovr * 300) / 10000) * 10000;
  }
  if (!Array.isArray(p.recentRatings)) {
    p.recentRatings = [parseFloat(p.recentForm) || 6.8];
  }

  // 記錄最新一場評分（最多保留近 5 場）
  p.recentRatings.push(Number(matchRating.toFixed(1)));
  if (p.recentRatings.length > 5) p.recentRatings.shift();

  const avg = p.recentRatings.reduce((s, v) => s + v, 0) / p.recentRatings.length;
  p.recentForm = avg.toFixed(2);

  // 貼地波幅曲線：最多升 20%、最多跌 15%
  let mult = 1.0;
  if (avg >= 8.0) mult = 1.20;
  else if (avg >= 7.7) mult = 1.15;
  else if (avg >= 7.3) mult = 1.08;
  else if (avg >= 7.0) mult = 1.04;
  else if (avg < 6.0) mult = 0.85;
  else if (avg < 6.4) mult = 0.90;

  p.formTrendPct = Math.round((mult - 1) * 100); // 例如 +15, -10, 0
  p.marketValue = Math.max(10000, Math.round((p.baseMarketValue * mult) / 10000) * 10000);
}

// 每週完賽後更新我方與聯賽對手球員嘅近況及身價
function updateWeeklyPlayerFormAndValues(userGoals, oppGoals) {
  const won = userGoals > oppGoals;
  const drew = userGoals === oppGoals;
  const cleanSheet = oppGoals === 0;

  // 1. 更新我方一隊球員狀態與身價
  (gameState.squad || []).forEach(p => {
    if (p.isStarter) {
      let base = won ? 7.3 : drew ? 6.8 : 6.1;
      if (cleanSheet && (p.pos === "GK" || p.pos === "DF")) base += 0.5;
      if (userGoals >= 2 && p.pos === "FW") base += 0.5;
      const rating = Math.max(5.2, Math.min(8.9, base + (Math.random() - 0.45) * 1.4));
      applyRealisticFormValuation(p, rating);
    } else {
      // 冇上陣球員狀態微幅向中性靠攏
      applyRealisticFormValuation(p, 6.7 + (Math.random() - 0.5) * 0.4);
    }
  });

  // 2. 更新對手球隊隨機部分球員狀態，令整個轉會市場價格有升有跌
  OPPONENTS_DATA.forEach(opp => {
    if (!opp.squad) return;
    opp.squad.forEach(p => {
      if (Math.random() < 0.4) {
        const rating = Math.max(5.4, Math.min(8.6, 6.8 + (Math.random() - 0.48) * 2.0));
        applyRealisticFormValuation(p, rating);
      }
    });
  });
}

// 輔助：產生狀態身價波動小徽章（可用於市場卡片或檔案）
function getFormTrendBadgeHtml(p) {
  const pct = p.formTrendPct || 0;
  if (pct >= 12) return `<span style="font-size:10px; color:#4ade80; font-weight:800;">🔥 +${pct}%</span>`;
  if (pct > 0) return `<span style="font-size:10px; color:#38bdf8; font-weight:700;">📈 +${pct}%</span>`;
  if (pct <= -10) return `<span style="font-size:10px; color:#f87171; font-weight:800;">📉 ${pct}%</span>`;
  return `<span style="font-size:10px; color:#94a3b8;">⚖️ 平穩</span>`;
}

// B. 每週生成「轉會市場新聞與傳聞 (Transfer Rumors)」
function generateWeeklyTransferRumors() {
  if (!gameState.transferRumors) gameState.transferRumors = [];
  const round = gameState.currentRound || 1;
  const newRumors = [];

  // 傳聞 1：豪門窺探我方主力
  const myStars = (gameState.squad || []).filter(p => p.isStarter).sort((a, b) => b.ovr - a.ovr);
  if (myStars.length > 0 && OPPONENTS_DATA.length > 0) {
    const target = myStars[randomInt(0, Math.min(3, myStars.length - 1))];
    const buyer = OPPONENTS_DATA[randomInt(0, OPPONENTS_DATA.length - 1)];
    const estFee = Math.round((target.marketValue || 200000) * 1.15 / 10000) * 10000;
    newRumors.push({
      id: "r_" + Date.now() + "_1",
      round,
      tag: "🚨 豪門挖角",
      tagColor: "#f87171",
      playerId: target.id,
      text: `傳聞 ${buyer.badge} <b>${buyer.name}</b> 正密切考察我方主力 <b>${target.name}</b>，外媒估計報價或高達 <b>$${estFee.toLocaleString()}</b>！`
    });
  }

  // 傳聞 2：對手球員狀態火熱或低潮撿漏情報
  const allOppPlayers = [];
  OPPONENTS_DATA.forEach(opp => {
    if (opp.squad) opp.squad.forEach(p => allOppPlayers.push({ p, club: opp.name, badge: opp.badge }));
  });

  if (allOppPlayers.length > 0) {
    const pick = allOppPlayers[randomInt(0, allOppPlayers.length - 1)];
    const expYear = parseInt(pick.p.contractExpiry, 10);
    const yearsLeft = isNaN(expYear) ? 2 : expYear - (gameState.currentYear || 2026);

    if (yearsLeft <= 1) {
      newRumors.push({
        id: "r_" + Date.now() + "_2",
        round,
        tag: "📄 合約情報",
        tagColor: "#eab308",
        playerId: pick.p.id,
        text: `${pick.badge} <b>${pick.club}</b> 的 <b>${pick.p.name}</b> (${pick.p.detailPos}) 合約僅剩最後 1 年，續約陷入僵局，傳聞球會願打折放人！`
      });
    } else if ((pick.p.formTrendPct || 0) >= 8) {
      newRumors.push({
        id: "r_" + Date.now() + "_2",
        round,
        tag: "🔥 身價看漲",
        tagColor: "#4ade80",
        playerId: pick.p.id,
        text: `狀態大勇！${pick.badge} <b>${pick.club}</b> 的 <b>${pick.p.name}</b> 近 5 場均分高達 <b>${pick.p.recentForm}</b>，身價已上揚 <b>+${pick.p.formTrendPct}%</b>。`
      });
    } else {
      newRumors.push({
        id: "r_" + Date.now() + "_2",
        round,
        tag: "📉 趁低吸納",
        tagColor: "#38bdf8",
        playerId: pick.p.id,
        text: `媒體指出 ${pick.badge} <b>${pick.club}</b> 的 <b>${pick.p.name}</b> (${pick.p.age}歲) 近期缺乏空間，現時正是探聽轉會價的好時機。`
      });
    }
  }

  // 3. 🛡️ 自由市場搶手貨（安全過濾版：排除任何已加盟我方一隊/預備隊的球員）
  if (gameState.freeAgents && gameState.freeAgents.length > 0) {
    // 獲取我方所有球員的 ID 集合
    const myPlayerIds = new Set([
      ...(gameState.squad || []).map(p => p.id),
      ...(gameState.reserves || []).map(p => p.id)
    ]);

    // 僅過濾出【真正是自由身】且【不在我方隊伍】的球員
    const realFreeAgents = gameState.freeAgents.filter(fa => !myPlayerIds.has(fa.id));

    if (realFreeAgents.length > 0) {
      const fa = realFreeAgents[randomInt(0, realFreeAgents.length - 1)];
      newRumors.push({
        id: "r_" + Date.now() + "_3",
        round,
        tag: "🟢 自由市場",
        tagColor: "#34d399",
        playerId: fa.id,
        text: `免簽焦點！<b>${fa.age}歲</b>自由身 <b>${fa.name}</b> (${fa.detailPos || fa.pos} · OVR ${fa.ovr}) 正獲多支球隊接觸，免轉會費即可簽入！`
      });
    }
  }

  // 保留最新 6 則新聞
  gameState.transferRumors = [...newRumors, ...gameState.transferRumors].slice(0, 6);
  renderTransferRumorsBox();
}

// ✅ 新增：安全點擊轉會傳聞跳轉（搵到即開球員檔案，過期則自動清理並提示）
function openPlayerFromRumor(playerId) {
  const res = findPlayerGlobally(playerId);
  if (res && res.player) {
    openPlayerModal(res.player.id);
    return;
  }

  // 搵唔到代表球員已退役／離隊／存檔舊 ID，自動移除並刷新
  if (Array.isArray(gameState.transferRumors)) {
    gameState.transferRumors = gameState.transferRumors.filter(r => r.playerId !== playerId);
  }
  showToast("⚠️ 該傳聞已過期（球員已離隊或完成轉會），已為你自動清理！");
  renderTransferRumorsBox();
}

// ✅ 覆蓋：渲染轉會新聞欄（自動過濾已失效嘅球員傳聞，保證每則新聞 100% 撳得到）
function renderTransferRumorsBox() {
  const box = document.getElementById("transfer-rumors-box");
  if (!box) return;

  if (Array.isArray(gameState.transferRumors)) {
    const myIds = new Set([
      ...(gameState.squad || []).map(p => p.id),
      ...(gameState.reserves || []).map(p => p.id)
    ]);
    const freeIds = new Set((gameState.freeAgents || []).map(p => p.id));

    // 過濾掉：1) 已經搵唔到嘅死連結球員  2) 已入我隊嘅假「自由市場」傳聞
    gameState.transferRumors = gameState.transferRumors.filter(r => {
      if (!r.playerId || !findPlayerGlobally(r.playerId)) return false;
      if (r.tag && r.tag.includes("自由市場")) {
        return !myIds.has(r.playerId) && freeIds.has(r.playerId);
      }
      return true;
    });
  }

  if (!gameState.transferRumors || gameState.transferRumors.length === 0) {
    generateWeeklyTransferRumors();
    return;
  }

  const itemsHtml = gameState.transferRumors.map(r => `
    <div onclick="openPlayerFromRumor('${r.playerId}')"
      style="display:flex; align-items:center; gap:10px; padding:8px 10px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.06); border-radius:8px; cursor:pointer; transition:background 0.2s;"
      onmouseover="this.style.background='rgba(255,255,255,0.08)'"
      onmouseout="this.style.background='rgba(255,255,255,0.03)'">
      <span style="font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; background:${r.tagColor}22; color:${r.tagColor}; border:1px solid ${r.tagColor}55; white-space:nowrap;">
        ${r.tag}
      </span>
      <div style="font-size:12px; color:#e2e8f0; flex:1; line-height:1.4;">${r.text}</div>
      <span style="font-size:10px; color:var(--text-muted); white-space:nowrap;">W${r.round} ➔</span>
    </div>
  `).join("");

  box.innerHTML = `
    <div style="background:rgba(15,23,42,0.75); border:1px solid rgba(234,179,8,0.35); border-radius:12px; padding:12px 14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <div style="font-size:13px; font-weight:800; color:var(--accent-gold);">📰 聯賽轉會傳聞與身價快訊（點擊新聞直達球員檔案）</div>
        <button class="btn btn-secondary" style="font-size:10px; padding:3px 8px;" onclick="generateWeeklyTransferRumors()">🔄 刷新傳聞</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px; max-height:185px; overflow-y:auto;">
        ${itemsHtml}
      </div>
    </div>
  `;
}


// ✅ 快捷百分比調價輔助函數
function adjustOfferPercentage(inputId, pct) {
  const input = document.getElementById(inputId);
  if (!input) return;

  const currentVal = parseInt(input.value, 10) || 0;
  let newVal = currentVal * (1 + pct);
  newVal = Math.max(10000, Math.round(newVal / 10000) * 10000);
  input.value = newVal;
}

/* =========================================================================
   16. 個人條款談判與多球會競爭 + 球隊經濟頁面（走勢圖 & 二次分成提早買斷）
   ========================================================================= */

// --- A. 個人條件談判與多球會搶人系統（取代原本一秒免簽） ---
let activePersonalNeg = null;

function signFreeAgent(playerId) {
  const p = (gameState.freeAgents || []).find(x => x.id === playerId);
  if (!p) return;

  const pers = typeof ensurePlayerPersonality === "function"
    ? ensurePlayerPersonality(p)
    : { id: "professional", label: "🤝 務實專業" };

  // 根據 OVR 與年齡估算球員期望週薪與簽字費
  const expectedWage = Math.max(2000, Math.round((p.ovr * 95) / 500) * 500);
  const expectedSignOn = Math.max(10000, Math.round(((p.marketValue || 100000) * 0.08) / 10000) * 10000);

  // 隨機生成 1-2 間正在爭奪該球員嘅競爭對手球會
  const rivals = [...OPPONENTS_DATA].sort(() => 0.5 - Math.random()).slice(0, p.ovr >= 74 ? 2 : 1).map(opp => {
    const rivalRep = randomInt(900, 1800);
    const rivalWage = Math.round((expectedWage * (0.9 + Math.random() * 0.35)) / 500) * 500;
    return { name: opp.name, badge: opp.badge, rep: rivalRep, wage: rivalWage };
  });

  activePersonalNeg = { playerId: p.id, expectedWage, expectedSignOn, rivals, pers };
  renderPersonalContractModal();
}

function renderPersonalContractModal(feedbackMsg = null, feedbackType = "normal") {
  if (!activePersonalNeg) return;
  const p = (gameState.freeAgents || []).find(x => x.id === activePersonalNeg.playerId);
  if (!p) return;

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  const title = document.getElementById("modal-player-title");
  if (!modal || !body) return;

  if (title) title.innerText = `✍️ 個人條款談判室 · ${p.name}`;

  const rivalsHtml = activePersonalNeg.rivals.map(r => `
    <div style="display:flex; justify-content:space-between; font-size:12px; padding:4px 0; border-bottom:1px dashed rgba(255,255,255,0.06);">
      <span>${r.badge} <b>${r.name}</b>（聲望 ${r.rep}★）</span>
      <span style="color:#f59e0b;">傳聞報價週薪：<b>$${r.wage.toLocaleString()}</b></span>
    </div>
  `).join("");

  const msgColor = feedbackType === "error" ? "#f87171" : "#eab308";

  body.innerHTML = `
    <div style="padding:16px; max-width:560px; margin:0 auto;">
      <div style="background:rgba(15,23,42,0.85); border:1px solid var(--border-glass); border-radius:10px; padding:12px; margin-bottom:12px;">
        <div style="font-size:16px; font-weight:800; color:#fff;">${p.name} <span style="font-size:12px; color:#38bdf8;">(${p.detailPos || p.pos} · OVR ${p.ovr} · ${p.age}歲)</span></div>
        <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">
          球員性格：<b style="color:var(--accent-gold);">${activePersonalNeg.pers.label}</b> · 我方聲望：<b style="color:#4ade80;">${gameState.reputation}★</b>
        </div>
      </div>

      <div style="background:rgba(239,68,68,0.08); border:1px solid rgba(239,68,68,0.3); border-radius:10px; padding:10px 12px; margin-bottom:12px;">
        <div style="font-size:12px; font-weight:bold; color:#f87171; margin-bottom:4px;">⚔️ 正在競爭此球員嘅對手球會：</div>
        ${rivalsHtml}
      </div>

      ${feedbackMsg ? `<div style="background:rgba(255,255,255,0.05); border-left:4px solid ${msgColor}; padding:10px; border-radius:6px; font-size:12px; margin-bottom:12px; color:#f8fafc;">${feedbackMsg}</div>` : ""}

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; background:rgba(255,255,255,0.03); border:1px solid var(--border-glass); border-radius:10px; padding:12px; margin-bottom:14px;">
        <div>
          <label style="font-size:11px; color:var(--text-muted);">開出週薪 ($/週)</label>
          <input type="number" id="neg-wage-input" value="${activePersonalNeg.expectedWage}" step="500"
                 style="width:100%; background:#0f172a; border:1px solid var(--border-glass); color:#fff; padding:8px; border-radius:6px; font-weight:bold; margin-top:4px;">
        </div>
        <div>
          <label style="font-size:11px; color:var(--text-muted);">一次性簽字費 ($)</label>
          <input type="number" id="neg-signon-input" value="${activePersonalNeg.expectedSignOn}" step="10000"
                 style="width:100%; background:#0f172a; border:1px solid var(--border-glass); color:#fff; padding:8px; border-radius:6px; font-weight:bold; margin-top:4px;">
        </div>
        <div style="grid-column:span 2;">
          <label style="font-size:11px; color:var(--text-muted);">合約年期</label>
          <select id="neg-years-select" style="width:100%; background:#0f172a; border:1px solid var(--border-glass); color:#fff; padding:8px; border-radius:6px; margin-top:4px;">
            <option value="2">2 年合約</option>
            <option value="3" selected>3 年合約（標準）</option>
            <option value="4">4 年合約</option>
            <option value="5">5 年長約</option>
          </select>
        </div>
      </div>

      <div style="display:flex; gap:8px;">
        <button class="btn btn-secondary" style="flex:1; padding:10px;" onclick="openPlayerModal('${p.id}')">⬅ 返回</button>
        <button class="btn btn-primary" style="flex:2; padding:10px;" onclick="submitPersonalContractOffer()">📤 遞交個人合約方案</button>
      </div>
    </div>
  `;
  modal.style.display = "flex";
}

function submitPersonalContractOffer() {
  if (!activePersonalNeg) return;
  const idx = (gameState.freeAgents || []).findIndex(x => x.id === activePersonalNeg.playerId);
  if (idx === -1) return;
  const p = gameState.freeAgents[idx];

  const wage = parseInt(document.getElementById("neg-wage-input")?.value || 0, 10);
  const signOn = parseInt(document.getElementById("neg-signon-input")?.value || 0, 10);
  const years = parseInt(document.getElementById("neg-years-select")?.value || 3, 10);

  if (signOn > gameState.cash) {
    renderPersonalContractModal(`❌ 簽字費超過目前可用資金 ($${gameState.cash.toLocaleString()})！`, "error");
    return;
  }

  // 計算我方 vs 競爭對手嘅綜合吸引力分數（按性格加權）
  markDailyTaskDone("daily_deal");
  const persId = activePersonalNeg.pers.id;
  const repWeight = persId === "ambitious" ? 1.5 : persId === "mercenary" ? 0.5 : 1.0;
  const wageWeight = persId === "mercenary" ? 1.5 : 1.0;

  const calcScore = (offerWage, offerSignOn, clubRep) => {
    const wageScore = (offerWage / activePersonalNeg.expectedWage) * 55 * wageWeight;
    const signOnScore = Math.min(20, (offerSignOn / activePersonalNeg.expectedSignOn) * 10);
    const repScore = (clubRep / 1200) * 35 * repWeight;
    return wageScore + signOnScore + repScore;
  };

  const myScore = calcScore(wage, signOn, gameState.reputation || 1200);
  const minRequired = 82;

  // 找出最強競爭對手
  let bestRival = null;
  let bestRivalScore = 0;
  activePersonalNeg.rivals.forEach(r => {
    const sc = calcScore(r.wage, activePersonalNeg.expectedSignOn, r.rep);
    if (sc > bestRivalScore) { bestRivalScore = sc; bestRival = r; }
  });

  if (myScore < minRequired) {
    renderPersonalContractModal(`🤔 ${p.name} 嘅經理人認為週薪或簽字費未達預期，請提高條件再試！`, "error");
    return;
  }

  // 如果對手綜合吸引力高過我方，球員會選擇轉投對手！
  if (bestRival && bestRivalScore > myScore) {
    gameState.freeAgents.splice(idx, 1);
    const opp = OPPONENTS_DATA.find(o => o.name === bestRival.name);
    if (opp && opp.squad) {
      p.ownerClub = opp.name;
      p.isFreeAgent = false;
      p.wage = bestRival.wage;
      opp.squad.push(p);
    }
    activePersonalNeg = null;
    closePlayerModal();
    renderGlobalMarket();
    if (typeof saveGame === "function") saveGame();
    showToast(`💔 搶人失敗！${p.name} 衡量聲望與合約後，決定加盟 ${bestRival.badge} ${bestRival.name}！`);
    return;
  }

  // 成功打贏競爭對手簽入！
  gameState.cash -= signOn;
  gameState.freeAgents.splice(idx, 1);
  p.ownerClub = gameState.custom.club;
  p.isFreeAgent = false;
  p.wage = wage;
  p.contractExpiry = `${(gameState.currentYear || 2026) + years}.06.30`;
  p.isStarter = false;
  p.starter = false;
  gameState.squad.push(p);

  activePersonalNeg = null;
  closePlayerModal();
  updateHeaderUI();
  renderSquad();
  renderGlobalMarket();
  if (typeof saveGame === "function") saveGame();
  showToast(`🎉 談判成功！${p.name} 拒絕其他球會邀請，以週薪 $${wage.toLocaleString()} 簽約 ${years} 年加盟！`);
}

// --- B. 球隊經濟中心（收支分析 + 原生 Canvas 走勢圖 + 二次分成提早買斷） ---
function recordWeeklyFinanceSnapshot() {
  if (!gameState.financeHistory) gameState.financeHistory = [];
  const totalWages = (gameState.squad || []).reduce((s, p) => s + (p.wage || 0), 0);
  const estIncome = getWeeklyFinanceBreakdown("draw").totalIncome;
  gameState.financeHistory.push({
    round: gameState.currentRound || 1,
    cash: gameState.cash,
    income: estIncome,
    expense: totalWages
  });
  if (gameState.financeHistory.length > 12) gameState.financeHistory.shift();
}

function openFinanceModal() {
  switchTab("tab-finance");
}

// ✅ 【HD 高清版】財務走勢圖（自動適配 Retina / 4K 螢幕像素）
function drawFinanceTrendChart() {
  try {
    const canvas = document.getElementById("finance-trend-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    if (!gameState.financeHistory || gameState.financeHistory.length === 0) {
      gameState.financeHistory = [{
        round: gameState.currentRound || 1,
        cash: gameState.cash || 300000,
        income: 105000,
        expense: 80000
      }];
    }

    // 1. 啟用 HD 像素適配（徹底消除模糊鋸齒）
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const W = rect.width || 760;
    const H = rect.height || 220;

    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const data = gameState.financeHistory;
    const padL = 68, padR = 24, padT = 20, padB = 30;
    const vals = data.map(d => d.cash || 0);
    const minVal = Math.min(...vals, 0);
    const maxVal = Math.max(...vals, 100000);
    const range = Math.max(1, maxVal - minVal);

    // 2. 背景網格線
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    ctx.font = "11px sans-serif";
    ctx.fillStyle = "#94a3b8";
    for (let i = 0; i <= 4; i++) {
      const y = padT + ((H - padT - padB) * i) / 4;
      const labelVal = Math.round((maxVal - (range * i) / 4) / 10000);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillText(`$${labelVal}萬`, 8, y + 4);
    }

    // 3. 繪製平滑走勢折線
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    data.forEach((d, idx) => {
      const x = data.length === 1 ? (W - padL - padR) / 2 + padL : padL + ((W - padL - padR) * idx) / (data.length - 1);
      const y = H - padB - (((d.cash || 0) - minVal) / range) * (H - padT - padB);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // 4. 節點圓點與週數標籤
    data.forEach((d, idx) => {
      const x = data.length === 1 ? (W - padL - padR) / 2 + padL : padL + ((W - padL - padR) * idx) / (data.length - 1);
      const y = H - padB - (((d.cash || 0) - minVal) / range) * (H - padT - padB);
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(`W${d.round}`, x - 10, H - 8);
    });
  } catch (e) {
    console.error("繪製財務走勢圖出錯：", e);
  }
}


// ✅ 2. 財務分頁渲染安全函數（Try-Catch 保護，絕對不會空白）
function renderFinanceTab() {
  const root = document.getElementById("finance-dashboard-root");
  if (!root) return;

  try {
    // 確保歷史記錄數組存在
    if (!gameState.financeHistory) {
      gameState.financeHistory = [];
    }
    if (gameState.financeHistory.length === 0) {
      recordWeeklyFinanceSnapshot();
    }

    const totalWages = (gameState.squad || []).reduce((s, p) => s + (p.wage || 0), 0);
    // ✅ 【替換】財務分頁預估收入（以和波為基準預估，與實際結算同步）
    const estFin = getWeeklyFinanceBreakdown("draw");
    const tvSponsor = estFin.tvSponsor;
    const ticketIncome = estFin.ticketIncome;
    const netWeekly = (tvSponsor + ticketIncome) - totalWages;
    const retentionPct = Math.round((gameState.boardRetentionRate || 0.75) * 100);

    // 獲取二次分成協議
    const sellOnClauses = (gameState.transferHistory || [])
      .map((h, i) => ({ ...h, historyIdx: i }))
      .filter(h => h.type === "INCOME" && h.sellOn > 0 && !h.sellOnCashedOut);

    const clausesHtml = sellOnClauses.length === 0
      ? `<div style="font-size:12px; color:var(--text-muted); padding:10px;">暫無持有中的二次分成條款。</div>`
      : sellOnClauses.map(c => {
        const buyoutCash = Math.max(20000, Math.round((c.fee * (c.sellOn / 100) * 0.65) / 10000) * 10000);
        return `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; background:rgba(255,255,255,0.03); border:1px solid var(--border-glass); border-radius:8px; margin-bottom:8px;">
              <div>
                <div style="font-size:13px; font-weight:bold; color:#fff;">${c.playerName} <span style="color:#38bdf8; font-size:11px;">(${c.pos})</span></div>
                <div style="font-size:11px; color:var(--text-muted);">售予 ${c.club}（原價 $${c.fee.toLocaleString()}）· 持有 <b style="color:var(--accent-gold);">${c.sellOn}% 二次分成</b></div>
              </div>
              <button class="btn btn-primary" style="font-size:11px; padding:6px 12px;" onclick="cashOutSellOnClause(${c.historyIdx}, ${buyoutCash})">
                💰 提早買斷 (+$${buyoutCash.toLocaleString()})
              </button>
            </div>
          `;
      }).join("");

    // 寫入 HTML
    root.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px; margin-bottom:16px;">
        <div style="background:rgba(15,23,42,0.8); border:1px solid var(--border-glass); border-radius:10px; padding:14px;">
          <div style="font-size:11px; color:var(--text-muted);">目前可用資金</div>
          <div style="font-size:20px; font-weight:800; color:#4ade80; margin-top:4px;">$${(gameState.cash || 0).toLocaleString()}</div>
          <div style="font-size:11px; color:#94a3b8; margin-top:2px;">董事會轉會留隊分成：<b>${retentionPct}%</b></div>
        </div>
        <div style="background:rgba(15,23,42,0.8); border:1px solid var(--border-glass); border-radius:10px; padding:14px;">
          <div style="font-size:11px; color:var(--text-muted);">預估每週總收入（轉播+門票）</div>
          <div style="font-size:20px; font-weight:800; color:#38bdf8; margin-top:4px;">+$${(tvSponsor + ticketIncome).toLocaleString()}</div>
          <div style="font-size:11px; color:#94a3b8; margin-top:2px;">轉播 $${tvSponsor.toLocaleString()} · 門票 $${ticketIncome.toLocaleString()}</div>
        </div>
        <div style="background:rgba(15,23,42,0.8); border:1px solid var(--border-glass); border-radius:10px; padding:14px;">
          <div style="font-size:11px; color:var(--text-muted);">每週球員總薪資支出</div>
          <div style="font-size:20px; font-weight:800; color:#f87171; margin-top:4px;">-$${totalWages.toLocaleString()}</div>
          <div style="font-size:11px; color:${netWeekly >= 0 ? '#4ade80' : '#f87171'}; margin-top:2px;">預估每週淨收支：<b>${netWeekly >= 0 ? '+' : ''}$${netWeekly.toLocaleString()}</b></div>
        </div>
      </div>

      <div style="background:rgba(15,23,42,0.8); border:1px solid var(--border-glass); border-radius:12px; padding:14px; margin-bottom:16px;">
        <div style="font-size:13px; font-weight:800; color:var(--accent-gold); margin-bottom:10px;">📈 球會可用資金走勢圖（近 12 週）</div>
        <canvas id="finance-trend-canvas" width="760" height="220" style="width:100%; height:220px; display:block;"></canvas>
      </div>

      <div style="background:rgba(15,23,42,0.8); border:1px solid rgba(234,179,8,0.35); border-radius:12px; padding:14px;">
        <div style="font-size:13px; font-weight:800; color:var(--accent-gold); margin-bottom:8px;">💼 二次轉會分成條款管理（提早買斷套現）</div>
        ${clausesHtml}
      </div>
    `;

    // 繪製走勢圖
    drawFinanceTrendChart();
  } catch (e) {
    console.error("渲染財務分頁出錯：", e);
    root.innerHTML = `<div style="padding: 20px; color:#f87171;">⚠️ 財務模組數據加載出錯，已自動修復存檔中。請踢完下一場比賽或重新開局。</div>`;
  }
}

function cashOutSellOnClause(historyIdx, buyoutCash) {
  const item = (gameState.transferHistory || [])[historyIdx];
  if (!item || item.sellOnCashedOut) return;

  item.sellOnCashedOut = true;
  gameState.cash += buyoutCash;
  recordWeeklyFinanceSnapshot();
  updateHeaderUI();
  renderFinanceTab();
  if (typeof saveGame === "function") saveGame();
  showToast(`💰 已買斷 ${item.playerName} 嘅 ${item.sellOn}% 二次分成條款，即時套現 $${buyoutCash.toLocaleString()}！`);
}

// ✅ 開波前自動檢查正選有冇受傷／停賽球員
if (typeof startMatchSimulation === "function") {
  const _origStartSim = startMatchSimulation;
  startMatchSimulation = function () {
    const starters = (gameState.squad || []).filter(p => p.isStarter);
    const unavailable = starters.filter(p => (p.injuryWeeks || 0) > 0 || (p.suspendedWeeks || 0) > 0);
    const healthySubs = (gameState.squad || []).filter(p => !p.isStarter && !(p.injuryWeeks > 0) && !(p.suspendedWeeks > 0));

    if (unavailable.length > 0 && healthySubs.length >= unavailable.length) {
      const names = unavailable.map(p =>
        `${p.name}(${p.injuryWeeks > 0 ? `🏥傷缺${p.injuryWeeks}週` : `🟥停賽${p.suspendedWeeks}場`})`
      ).join("、");
      showToast(`⚠️ 正選有傷停球員：${names}！請先到「一隊主力」換入健康後備再開始比賽。`);
      switchTab("tab-squad");
      return;
    }
    return _origStartSim();
  };
}
