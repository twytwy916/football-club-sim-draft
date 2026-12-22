/* =========================================================================
   1. 遊戲資料庫與全域狀態 (Game State)
   ========================================================================= */

const CHINESE_FIRST_NAMES = ["陳", "李", "張", "黃", "林", "何", "周", "吳", "梁", "鄭"];
const CHINESE_LAST_NAMES = ["文豪", "俊傑", "浩然", "梓軒", "家豪", "子朗", "逸天", "冠廷", "柏豪", "卓嵐"];

const WESTERN_FIRST_NAMES = ["Lucas", "Mateo", "Alex", "Marcus", "David", "Sandro", "Kylian", "Kai", "Leo", "Mateus", "Erling", "Jude", "Bruno", "Kevin", "Cole", "Declan", "Bukayo"];
const WESTERN_LAST_NAMES = ["Silva", "Santos", "Kane", "Mount", "Davies", "Modric", "Diaz", "Haaland", "Gavi", "Bellingham", "Mané", "Fernandes", "De Bruyne", "Rodri", "Palmer", "Rice", "Saka"];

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
  { id: 7, name: "阿士東維拉", badge: "🟣", color: "#c084fc", style: "嚴密越位陷阱", stadium: "維拉公園球場", desc: "整體防線高度緊湊，極難被直接撕破。", squad: [] }
];

let gameState = {
  custom: { country: "英格蘭", league: "超級冠軍聯賽", club: "維多利亞皇家 FC", badge: "🦁" },
  cash: 300000,
  reputation: 1200,
  currentRound: 1,
  totalRounds: 14,
  currentYear: 2026,
  squad: [],          // 一隊名冊
  reserves: [],       // 預備隊陣容
  youthAcademy: [],   // 青訓營在校學徒
  freeAgents: [],     // 自由身球員庫
  schedule: [],
  leagueTable: [],
  facilities: [
    { id: "stadium", name: "球隊主場擴建", level: 1, maxLevel: 5, cost: 25000, desc: "擴大球場容量，每場主場聯賽可額外賺取門票收入 +$6,000。" },
    { id: "training", name: "頂級訓練中心", level: 1, maxLevel: 5, cost: 20000, desc: "現代化器械，所有球員訓練與比賽成長幅度 +20%。" },
    { id: "medical", name: "水療醫療中心", level: 1, maxLevel: 5, cost: 18000, desc: "降低全隊水療費用，並減少比賽體能消耗。" },
    { id: "sponsor", name: "商業合約夥伴", level: 1, maxLevel: 5, cost: 15000, desc: "簽署每週被動贊助，每週額外發放 +$4,000 球會資金。" }
  ],
  youthFacilities: [
    { id: "youth_scout", name: "青訓球探網絡 (Scout Network)", level: 1, maxLevel: 5, cost: 12000, weeklyExpense: 1500, desc: "擴大青少年人才網絡，招募時獲得高潛力 (POT 85+) 妖星的機率大幅增加。" },
    { id: "youth_coaching", name: "梯隊教練組 (Youth Coaching)", level: 1, maxLevel: 5, cost: 10000, weeklyExpense: 1200, desc: "頂級青訓教頭駐場，提高新入學小將的初始即戰力屬性 (OVR +3~+5)。" },
    { id: "youth_medical", name: "青年發育醫療 (Development Center)", level: 1, maxLevel: 5, cost: 8000, weeklyExpense: 800, desc: "保障小將骨骼肌肉科學發育，顯著降低青年時期傷病並加速心智成熟。" }
  ],
  transferMarket: []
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
    // 自家一隊、預備隊、青訓學徒及自由身球員預設為 100% 完全探明，絕不顯示 ??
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

  generateStandardSquad();
  generateOpponentsSquads();
  generateInitialFreeAgents();
  generateYouthIntake(false); // 準備第一批青訓學徒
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
    opp.squad.push(createSinglePlayer("GK", 72, 84, 82, 1, opp.name));
    for (let i = 0; i < 4; i++) opp.squad.push(createSinglePlayer("DF", 70, 83, 85, i + 2, opp.name));
    for (let i = 0; i < 4; i++) opp.squad.push(createSinglePlayer("MF", 72, 85, 88, i + 6, opp.name));
    for (let i = 0; i < 3; i++) opp.squad.push(createSinglePlayer("FW", 73, 86, 89, i + 10, opp.name));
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
  if (!container) return;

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

// 每年 10 月自動引進新一批青年球員 (受設施等級增益)
function generateYouthIntake(showModal = true) {
  const scoutLvl = (gameState.youthFacilities.find(f => f.id === "youth_scout") || { level: 1 }).level;
  const coachLvl = (gameState.youthFacilities.find(f => f.id === "youth_coaching") || { level: 1 }).level;

  const newIntake = [];
  const positions = ["GK", "DF", "MF", "FW"];

  for (let i = 0; i < 3; i++) {
    const pos = positions[randomInt(0, positions.length - 1)];
    const minOvr = 58 + (coachLvl - 1) * 3;
    const maxOvr = 67 + (coachLvl - 1) * 3;
    const minPot = 80 + (scoutLvl - 1) * 3; // 最高等級保底潛力 92+

    const youth = createSinglePlayer(pos, minOvr, maxOvr, minPot, randomInt(35, 60), gameState.custom.club, randomInt(15, 17));
    youth.isYouth = true;
    youth.squadRole = "青訓學徒";
    youth.scouted = true; // 自家青訓絕對探明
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
            <div style="font-weight: bold; color: #fff;">${y.name} (${y.age}歲)</div>
            <div style="font-size: 11px; color: var(--text-muted);">評分: <b style="color: var(--accent-gold);">${y.ovr}</b> / 潛力天賦: <b style="color: var(--accent-green);">${y.pot}</b></div>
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

// 專項自費特招學徒
function scoutSpecialYouthTalent() {
  const cost = 15000;
  if (gameState.cash < cost) {
    showToast(`⚠️ 球會資金不足以特招學徒 (需 $${cost.toLocaleString()})！`);
    return;
  }

  gameState.cash -= cost;
  const scoutLvl = (gameState.youthFacilities.find(f => f.id === "youth_scout") || { level: 1 }).level;
  const coachLvl = (gameState.youthFacilities.find(f => f.id === "youth_coaching") || { level: 1 }).level;

  const positions = ["GK", "DF", "MF", "FW"];
  const pos = positions[randomInt(0, positions.length - 1)];
  const youth = createSinglePlayer(pos, 62 + coachLvl * 2, 72 + coachLvl * 2, 85 + scoutLvl * 2, randomInt(35, 60), gameState.custom.club, randomInt(15, 17));
  youth.isYouth = true;
  youth.squadRole = "青訓學徒";
  youth.scouted = true;

  gameState.youthAcademy.unshift(youth);
  updateHeaderUI();
  renderYouthTab();
  showToast(`🎉 成功特招超級新星【${youth.name}】(評分 ${youth.ovr} / 潛力 ${youth.pot}) 入學！`);
  openPlayerModal(youth.id);
}

// 簽訂職業合約：由青訓學徒升上預備隊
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

  closePlayerModal();
  updateHeaderUI();
  renderYouthTab();
  renderGlobalMarket();
  alert(`🎉 【職業合約簽署完畢！】\n${p.name} 正式簽署個人首份職業足球員合約，並已納入【預備隊 (Reserves)】！`);
  showToast(`✍️ ${p.name} 晉升至預備隊！`);
}

// 預備隊晉升至一隊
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

// 一隊下放至預備隊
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
  if (!gameState.reserves || gameState.reserves.length === 0) return null;

  const coachLvl = (gameState.youthFacilities.find(f => f.id === "youth_coaching") || { level: 1 }).level;
  const devLvl = (gameState.youthFacilities.find(f => f.id === "youth_medical") || { level: 1 }).level;
  const growthBoost = 1 + (coachLvl - 1) * 0.25;

  const myGoals = randomInt(1, 4);
  const oppGoals = randomInt(0, 3);

  let growthLog = [];

  gameState.reserves.forEach(p => {
    // 預備隊聯賽體能正常消耗
    const fatigueReduction = (devLvl - 1) * 2;
    p.energy = Math.max(15, (p.energy || 100) - Math.max(10, randomInt(14, 22) - fatigueReduction));

    // 以賽代練屬性增長判定
    if (p.ovr < p.pot) {
      // 年輕小將在預備隊每週有 70% 機率獲得屬性微升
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

  // 我方一隊
  gameState.squad.forEach(p => all.push({ ...p, category: "MY_SQUAD" }));

  // 我方預備隊
  gameState.reserves.forEach(p => all.push({ ...p, category: "MY_RESERVES", ownerClub: `${gameState.custom.club} (預備隊)` }));

  // 對手球員
  OPPONENTS_DATA.forEach(opp => {
    if (opp.squad) {
      opp.squad.forEach(p => all.push({ ...p, category: "OPPONENT", ownerClub: opp.name }));
    }
  });

  // 自由身球員
  gameState.freeAgents.forEach(p => all.push({ ...p, category: "FREE_AGENT", ownerClub: "自由身 (無合約)" }));

  // 自家青訓學徒
  gameState.youthAcademy.forEach(p => all.push({ ...p, category: "YOUTH", ownerClub: "青訓學院學徒" }));

  return all;
}

function renderGlobalMarket() {
  const container = document.getElementById("global-market-grid");
  const countLabel = document.getElementById("market-result-count");
  if (!container) return;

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
                評分: <b style="color: var(--accent-gold); font-size: 13px;">${isScouted ? p.ovr : '??'}</b> / 潛力: <b>${isScouted ? p.pot : '??'}</b>
              </div>
            </div>
          </div>
        </div>

        <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.06); display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
          <span style="color: var(--text-muted);">身價: <b style="color: #38bdf8;">$${valFormatted}</b></span>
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

  if (res.isMySquad || res.isReserves) {
    alert(`ℹ️ 【隊員意向】\n${p.name} 表示：「領隊，我隨時為球會出戰，努力爭取一線隊正選席位！」`);
    return;
  }

  const reqReputation = p.ovr * 18;
  const isWilling = gameState.reputation >= reqReputation;
  const isFree = p.isFreeAgent || p.ownerClub === "自由身";

  if (isFree) {
    alert(`💬 【經理人回覆】\n${p.name} 的經理人回覆：「球員身為自由身，隨時準備簽署職業合約加盟貴會！」`);
  } else if (isWilling) {
    alert(`💬 【轉會意願回覆】\n${p.name} 透過經理人表示：\n「我非常渴望加盟貴會，只要兩間球會談妥轉會費，我對加盟持完全開放態度！」`);
  } else {
    alert(`💬 【轉會意願回覆】\n${p.name} 的代表禮貌回絕：\n「球員在目前球會過得很開心，認為貴會目前聲望尚未符合其生涯規劃，暫無加盟意願。」`);
  }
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

  return null;
}

function fmtAttrBadge(val, isScouted = true) {
  if (!isScouted) {
    return `<span style="display: inline-block; width: 22px; text-align: center; font-weight: 800; font-size: 11px; padding: 1px 0; border-radius: 4px; background: rgba(255,255,255,0.06); color: #64748b;">??</span>`;
  }
  let bg = "rgba(255,255,255,0.06)";
  let color = "#cbd5e1";
  if (val >= 15) { bg = "#22c55e"; color = "#000"; }
  else if (val >= 12) { bg = "#2563eb"; color = "#fff"; }
  else if (val >= 8) { bg = "#f59e0b"; color = "#000"; }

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

  // 自家球員、預備隊、青訓學徒及自由身一律視為已探明
  const isScouted = (isMySquad || isReserves || isYouth || isFreeAgent) ? true : (p.scouted !== false);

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

  body.innerHTML = `
    <div style="padding: 16px; max-height: 85vh; overflow-y: auto;">
      <div style="background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border-glass); border-radius: 12px; padding: 14px; margin-bottom: 14px;">
        <div style="display: flex; gap: 14px; align-items: center; flex-wrap: wrap;">
          <div style="position: relative; width: 68px; height: 68px; border-radius: 50%; overflow: hidden; border: 2px solid ${isMySquad ? 'var(--accent-green)' : isReserves ? '#38bdf8' : isYouth ? '#c084fc' : 'var(--accent-blue)'}; background: #0f172a; flex-shrink: 0;">
            <img src="${photo}" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
            <span style="position: absolute; top: 0; left: 0; background: rgba(0,0,0,0.8); color: #fff; font-size: 10px; font-weight: 800; padding: 1px 4px; border-bottom-right-radius: 4px;">${p.number || 14}</span>
          </div>

          <div style="flex: 1; min-width: 180px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <h2 style="margin: 0; font-size: 18px; color: #fff;">${p.number || 14}. ${p.name}</h2>
              <span class="pitch-role-badge" style="position: static; font-size: 10px;">${p.detailPos || p.pos}</span>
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
              <div style="font-size: 11px; font-weight: 700; color: #cbd5e1;">${p.contractExpiry}</div>
            </div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.06); font-size: 11px;">
          <span style="color: var(--text-muted);">隊中地位：<b style="color: var(--accent-green);">🟢 ${p.squadRole}</b></span>
          <span>評分 / 潛力：<b style="color: var(--accent-gold); font-size: 13px;">${isScouted ? p.ovr : '??'}</b> / POT <b>${isScouted ? p.pot : '??'}</b></span>
          ${patienceHtml}
        </div>
      </div>

      <!-- FM 三維 20 點屬性表 (自家學徒完全呈現，絕不顯示 ??) -->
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


   ${(isMySquad || isReserves) ? `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px;">
          <button class="btn ${p.isTransferListed ? 'btn-primary' : 'btn-secondary'}" style="font-size: 11px; padding: 8px;" onclick="toggleTransferList('${p.id}')">
            ${p.isTransferListed ? '🏷️ 已掛牌出售 (點擊撤下)' : '🏷️ 掛牌出售該球員'}
          </button>
          <button class="btn ${p.isLoanListed ? 'btn-primary' : 'btn-secondary'}" style="font-size: 11px; padding: 8px;" onclick="toggleLoanList('${p.id}')">
            ${p.isLoanListed ? '✈️ 已掛牌外借 (點擊撤下)' : '✈️ 掛牌外借出租'}
          </button>
        </div>
      ` : ''}
 ${isMySquad ? `
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn btn-secondary" style="flex: 1; padding: 9px;" onclick="promptOfferContract('${p.id}')">
            📄 提出合約 (續約談判)
          </button>
          <button class="btn btn-primary" style="flex: 1;" onclick="trainPlayerModal('${p.id}')">⚡ 專項訓練</button>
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
   掛牌出售、外借出租、買家報價與多方競投系統 (Transfer & Loan Listing)
   ========================================================================= */

// 1. 切換掛牌出售狀態 (完全支援同時外借)
function toggleTransferList(playerId) {
  const p = gameState.squad.find(x => x.id === playerId) ||
    (gameState.reserves && gameState.reserves.find(x => x.id === playerId));
  if (!p) return;

  p.isTransferListed = !p.isTransferListed;
  if (p.isTransferListed) {
    showToast(`🏷️ 已將 ${p.name} 列入轉會市場掛牌出售！`);
  } else {
    showToast(`ℹ️ 已將 ${p.name} 從出售掛牌撤下。`);
  }
  openPlayerModal(playerId);
  if (typeof renderTransferHubTab === "function") renderTransferHubTab();
}

// 2. 切換外借出租狀態 (完全支援同時出售)
function toggleLoanList(playerId) {
  const p = gameState.squad.find(x => x.id === playerId) ||
    (gameState.reserves && gameState.reserves.find(x => x.id === playerId));
  if (!p) return;

  p.isLoanListed = !p.isLoanListed;
  if (p.isLoanListed) {
    showToast(`✈️ 已將 ${p.name} 列入可外借出租名單！`);
  } else {
    showToast(`ℹ️ 已將 ${p.name} 從外借掛牌撤下。`);
  }
  openPlayerModal(playerId);
  if (typeof renderTransferHubTab === "function") renderTransferHubTab();
}


// 3. 每週結算時檢測掛牌球員的市場反應與報價
function processMarketOffersForListedPlayers() {
  const allMyPlayers = [...gameState.squad, ...(gameState.reserves || [])];
  const listedForSale = allMyPlayers.filter(p => p.isTransferListed);
  const listedForLoan = allMyPlayers.filter(p => p.isLoanListed);

  // 檢查出售掛牌
  listedForSale.forEach(p => {
    // 根據球員實力隨機判定對手球會興趣
    const interestedClubs = OPPONENTS_DATA.filter(opp => {
      const chance = (p.ovr / 100) * 0.65;
      return Math.random() < chance;
    });

    if (interestedClubs.length > 1) {
      // 多於一間球會感興趣 -> 觸發競投拍賣！
      setTimeout(() => triggerBiddingWar(p, interestedClubs), 600);
    } else if (interestedClubs.length === 1) {
      // 單一球會感興趣 -> 正常洽談
      setTimeout(() => triggerSingleOffer(p, interestedClubs[0]), 600);
    }
  });

  // 檢查外借掛牌
  listedForLoan.forEach(p => {
    if (Math.random() < 0.55) {
      const suitor = OPPONENTS_DATA[randomInt(0, OPPONENTS_DATA.length - 1)];
      setTimeout(() => triggerLoanOffer(p, suitor), 800);
    }
  });
}

// 4. 多方球會競投拍賣處理 (Bidding War)
function triggerBiddingWar(player, clubs) {
  const baseVal = player.marketValue || (player.ovr * 25000);

  // 計算各球會的極限出價
  const bids = clubs.map(club => {
    const multiplier = 1 + (Math.random() * 0.35); // 溢價 1.0x ~ 1.35x
    const bidAmount = Math.round(baseVal * multiplier);
    return { club: club.name, badge: club.badge, amount: bidAmount };
  });

  // 按出價由高至低排列
  bids.sort((a, b) => b.amount - a.amount);
  const highestBid = bids[0];

  const bidRows = bids.map((b, idx) => `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: ${idx === 0 ? 'rgba(0, 230, 118, 0.15)' : 'rgba(255,255,255,0.03)'}; border: 1px solid ${idx === 0 ? 'var(--accent-green)' : 'var(--border-glass)'}; border-radius: 8px; margin-bottom: 6px;">
      <div>
        <span style="font-size: 16px; margin-right: 6px;">${b.badge}</span>
        <b style="color: ${idx === 0 ? 'var(--accent-green)' : '#fff'};">${b.club}</b>
        ${idx === 0 ? ' <span style="font-size: 10px; color: var(--accent-gold); font-weight: bold;">(領跑最高出價)</span>' : ''}
      </div>
      <div style="font-weight: 800; color: var(--accent-gold); font-size: 14px;">$${b.amount.toLocaleString()}</div>
    </div>
  `).join("");

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  if (!modal || !body) return;

  body.innerHTML = `
    <div style="padding: 20px;">
      <div style="text-align: center; margin-bottom: 16px;">
        <div style="font-size: 32px;">🔥</div>
        <h2 style="margin: 4px 0; color: var(--accent-gold);">多方競投啟動：${player.name}</h2>
        <p style="font-size: 12px; color: var(--text-muted);">
          該球員掛牌後在市場引起激烈角逐！共有 ${clubs.length} 間球會提出正式競投報價，價高者得！
        </p>
      </div>

      <div style="margin-bottom: 16px;">
        ${bidRows}
      </div>

      <div style="display: flex; gap: 8px;">
        <button class="btn btn-primary" style="flex: 2; padding: 12px;" onclick="acceptTransferBid('${player.id}', '${highestBid.club}', ${highestBid.amount})">
          🤝 接受最高出價 ($${highestBid.amount.toLocaleString()}) 並賣出
        </button>
        <button class="btn btn-secondary" style="flex: 1;" onclick="closePlayerModal()">
          ❌ 全部拒絕
        </button>
      </div>
    </div>
  `;
  modal.style.display = "flex";
}

// 5. 單一買家轉會報價談判
function triggerSingleOffer(player, suitor) {
  const baseVal = player.marketValue || (player.ovr * 25000);
  const offerAmount = Math.round(baseVal * (0.95 + Math.random() * 0.2));

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  if (!modal || !body) return;

  body.innerHTML = `
    <div style="padding: 20px;">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
        <span style="font-size: 36px;">${suitor.badge}</span>
        <div>
          <h2 style="margin: 0; color: #fff;">${suitor.name} 正式發出轉會求購</h2>
          <div style="font-size: 12px; color: var(--text-muted);">目標球員：<b>${player.name}</b> (${player.pos} · 評分 ${player.ovr})</div>
        </div>
      </div>

      <div style="background: rgba(0,0,0,0.3); padding: 14px; border-radius: 10px; border: 1px solid var(--border-glass); margin-bottom: 16px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px;">
          <span>市場估值：</span>
          <b>$${baseVal.toLocaleString()}</b>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 15px;">
          <span style="color: var(--accent-gold); font-weight: bold;">對方提出轉會費：</span>
          <b style="color: var(--accent-gold); font-size: 18px;">$${offerAmount.toLocaleString()}</b>
        </div>
      </div>

      <div style="display: flex; gap: 8px;">
        <button class="btn btn-primary" style="flex: 1;" onclick="acceptTransferBid('${player.id}', '${suitor.name}', ${offerAmount})">
          ✅ 接受報價成交
        </button>
        <button class="btn btn-secondary" style="flex: 1;" onclick="counterTransferBid('${player.id}', '${suitor.name}', ${offerAmount})">
          💬 要求還價提價
        </button>
        <button class="btn btn-secondary" style="flex: 1;" onclick="closePlayerModal()">
          ❌ 果斷拒絕
        </button>
      </div>
    </div>
  `;
  modal.style.display = "flex";
}

// 6. 外借出租求購洽談
function triggerLoanOffer(player, suitor) {
  const wage = player.wage || (player.ovr * 280);
  const splitPercent = Math.random() < 0.5 ? 100 : 70; // 對方分擔比例

  const modal = document.getElementById("player-modal");
  const body = document.getElementById("modal-player-body");
  if (!modal || !body) return;

  body.innerHTML = `
    <div style="padding: 20px;">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
        <span style="font-size: 36px;">${suitor.badge}</span>
        <div>
          <h2 style="margin: 0; color: var(--accent-blue);">租借合約邀請：${player.name}</h2>
          <div style="font-size: 12px; color: var(--text-muted);">${suitor.name} 希望租借該球員一季以加強深度。</div>
        </div>
      </div>

      <div style="background: rgba(0,0,0,0.3); padding: 14px; border-radius: 10px; margin-bottom: 16px; font-size: 13px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span>租借期：</span>
          <b>整季 (14 週)</b>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span>球員目前週薪：</span>
          <b>$${wage.toLocaleString()} / 週</b>
        </div>
        <div style="display: flex; justify-content: space-between; color: var(--accent-green);">
          <span>對方分擔週薪比例：</span>
          <b>${splitPercent}% (節省 $${Math.round(wage * splitPercent / 100).toLocaleString()} / 週)</b>
        </div>
      </div>

      <div style="display: flex; gap: 8px;">
        <button class="btn btn-primary" style="flex: 1;" onclick="acceptLoanBid('${player.id}', '${suitor.name}', ${splitPercent})">
          ✈️ 答允外借加盟
        </button>
        <button class="btn btn-secondary" style="flex: 1;" onclick="closePlayerModal()">
          ❌ 留隊拒絕租借
        </button>
      </div>
    </div>
  `;
  modal.style.display = "flex";
}

// 7. 接受轉會出價並執行轉會手續
function acceptTransferBid(playerId, buyerClub, amount) {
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

  // 資金到賬
  gameState.cash += amount;
  closePlayerModal();

  // 重新渲染陣容與財務
  if (typeof renderSquad === "function") renderSquad();
  if (typeof renderYouthTab === "function") renderYouthTab();
  if (typeof updateHeaderUI === "function") updateHeaderUI();

  showToast(`💰 轉會手續完成！${player.name} 以 $${amount.toLocaleString()} 正式加盟 ${buyerClub}！`);
}

// 8. 要求加價還價邏輯
function counterTransferBid(playerId, buyerClub, currentAmount) {
  const demandStr = prompt(`當前報價為 $${currentAmount.toLocaleString()}。\n請輸入你的還價要求金額 ($)：`, Math.round(currentAmount * 1.2));
  if (!demandStr) return;

  const demand = parseInt(demandStr);
  if (isNaN(demand) || demand <= currentAmount) {
    showToast("⚠️ 請輸入高於原出價的合理金額！");
    return;
  }

  // 還價心理判定：若溢價不超過 25%，對方有 60% 機會接受
  if (demand <= currentAmount * 1.25 && Math.random() < 0.6) {
    acceptTransferBid(playerId, buyerClub, demand);
  } else {
    showToast(`❌ ${buyerClub} 認為你的要價過高，宣告退出本次談判！`);
    closePlayerModal();
  }
}

// 9. 接受外借合約
function acceptLoanBid(playerId, loanClub, splitPercent) {
  let player = gameState.squad.find(x => x.id === playerId) ||
    (gameState.reserves && gameState.reserves.find(x => x.id === playerId));
  if (!player) return;

  player.onLoan = true;
  player.loanClub = loanClub;
  player.isStarter = false;
  player.isLoanListed = false;

  closePlayerModal();
  if (typeof renderSquad === "function") renderSquad();
  if (typeof renderYouthTab === "function") renderYouthTab();
  showToast(`✈️ ${player.name} 已正式外借加盟 ${loanClub} 練兵！`);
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

  // 決定對話框的邊框顏色、標題與背景風格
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

  // 預設經理人台詞
  let dialogContent = statusMessage || (p.contractLocked
    ? "「由於早前的出價過低缺乏誠意，我們本賽季已徹底結束所有續約對話，請免開尊口！」"
    : `「我的委託人希望獲得一份續約至 <b>${newExpiryYear} 年</b> 的新合約。考量其在隊中的貢獻與市場行情，我們預期每週薪資至少為 <b style="color: var(--accent-gold);">$${suggestedWage.toLocaleString()}</b>。」`);

  body.innerHTML = `
    <div style="padding: 16px; max-width: 580px; margin: 0 auto;">
      <!-- 球員基本合約抬頭 -->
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

      <!-- 經理人訴求對話框 (動態在面板內顯示回覆，絕無外部 alert 彈窗) -->
      <div style="background: ${dialogBg}; border-left: 4px solid ${dialogBorder}; border-radius: 8px; padding: 12px 14px; margin-bottom: 16px; transition: all 0.3s ease;">
        <div style="font-size: 11px; font-weight: bold; color: ${dialogBorder}; margin-bottom: 4px;">${dialogHeader}</div>
        <div style="font-size: 12px; color: #e2e8f0; line-height: 1.5;">
          ${dialogContent}
        </div>
      </div>

      ${(!p.contractLocked && messageType !== "success") ? `
        <!-- 新合約條款擬定區 -->
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-glass); border-radius: 10px; padding: 14px; margin-bottom: 16px;">
          <div style="font-size: 12px; font-weight: bold; color: #fff; margin-bottom: 10px;">📋 擬定新合約條款：</div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
            <div>
              <label style="font-size: 11px; color: var(--text-muted); display: block; margin-bottom: 4px;">提出的每週薪資 ($ / 週)：</label>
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

// 執行提交合約草案 (動態在面板中反饋結果)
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

  if (offeredWage >= suggestedWage * 0.92) {
    // 續約成功 -> 更新數值並在對話框中慶祝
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
    // 報價過低，耐性 -1
    p.contractPatience = Math.max(0, patience - 1);

    if (p.contractPatience <= 0) {
      p.contractLocked = true;
      p.morale = "低落沮喪";
      showToast(`❌ ${p.name} 的經理人終止談判！`);

      const lockedMsg = `「每週 <b>$${offeredWage.toLocaleString()}</b> 的出價完全低於球員身價，這簡直缺乏對球員基本貢獻的尊重！本賽季我們已徹底關閉談判大門，不再重啟對話！」`;
      promptOfferContract(playerId, lockedMsg, "locked");
    } else {
      showToast(`⚠️ 報價被拒，剩餘耐性: ${p.contractPatience}`);

      const rejectedMsg = `「每週 <b>$${offeredWage.toLocaleString()}</b> 的出價明顯低於我們的預期底線（預期至少 $${suggestedWage.toLocaleString()}）。委託人對此感到失望，剩餘耐性僅剩 <b>${p.contractPatience} 次機會</b>！請謹慎調高出價，否則我們將終止談判。」`;
      promptOfferContract(playerId, rejectedMsg, "rejected");
    }
  }
}


/* =========================================================================
   9. 戰術陣型板、拖曳對調與一隊名冊
   ========================================================================= */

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
}

function changeFormation(formKey) {
  if (!FORMATIONS[formKey]) return;
  currentFormationKey = formKey;
  renderTacticalBoard();
  showToast(`📋 戰術陣型切換為 ${formKey}`);
}

function renderTacticalBoard() {
  const container = document.getElementById("pitch-players-container");
  if (!container || !gameState.squad) return;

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

    html += `
      <div class="avatar-player-card ${p.isStarter ? 'is-starter' : ''}"
           draggable="true"
           ondragstart="handleDragStart(event, '${p.id}')"
           onclick="openPlayerModal('${p.id}')"
           title="點擊檢視詳細數據、合約與訓練 · 按住可拖至球場換人"
           style="min-width: 95px; padding: 8px 6px;">
        <span class="card-pos-pill" style="background: ${posColor}; color: ${p.pos === 'MF' || p.pos === 'GK' ? '#000' : '#fff'};">${p.detailPos || p.pos}</span>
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
      showToast(`🔄 正選換人成功：${incomingPlayer.name} ⇄ ${targetPlayer.name}`);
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
  const boost = 1 + (trainingLvl - 1) * 0.2;

  if (p.focus === "attack") p.att = Math.min(p.pot, p.att + Math.round(2 * boost));
  else if (p.focus === "defense") p.def = Math.min(p.pot, p.def + Math.round(2 * boost));
  else {
    p.att = Math.min(p.pot, p.att + 1);
    p.def = Math.min(p.pot, p.def + 1);
  }

  p.ovr = Math.min(p.pot, Math.round((p.att + p.def) / 2));
  if (p.attributes) {
    p.attributes.technique = Math.min(20, p.attributes.technique + 1);
    p.attributes.stamina = Math.min(20, p.attributes.stamina + 1);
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
    showToast("⚠️ 球會資金不足以支付水療 ($2,000)！");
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
  const baseDate = new Date(2026, 7, 15);

  for (let r = 1; r <= gameState.totalRounds; r++) {
    const opp = OPPONENTS_DATA[(r - 1) % OPPONENTS_DATA.length];
    const isHome = r % 2 !== 0;
    const matchDate = new Date(baseDate);
    matchDate.setDate(baseDate.getDate() + (r - 1) * 7);

    const dateStr = `${matchDate.getFullYear()}/${String(matchDate.getMonth() + 1).padStart(2, '0')}/${String(matchDate.getDate()).padStart(2, '0')}`;

    gameState.schedule.push({
      round: r,
      date: dateStr,
      opponent: opp,
      isHome: isHome,
      played: false,
      homeScore: null,
      awayScore: null
    });
  }
  renderScheduleTimeline();
}

function renderScheduleTimeline() {
  const container = document.getElementById("schedule-timeline-container");
  if (!container) return;
  container.innerHTML = "";

  gameState.schedule.forEach(item => {
    const isCur = item.round === gameState.currentRound && !item.played;
    const div = document.createElement("div");
    div.className = `schedule-row ${isCur ? 'current-match' : ''}`;

    let scoreTxt = `<span style="color: var(--text-muted);">未開賽</span>`;
    if (item.played) {
      scoreTxt = `<span style="font-weight: 800; color: #fff;">${item.homeScore} : ${item.awayScore}</span>`;
    } else if (isCur) {
      scoreTxt = `<span style="color: var(--accent-gold); font-weight: 700;">即將上演 🔥</span>`;
    }

    div.innerHTML = `
      <div>
        <span style="font-weight: 700; margin-right: 8px;">第 ${item.round} 週</span>
        <span style="color: var(--text-muted); font-size: 11px;">${item.date}</span>
      </div>
      <div>
        <span>${item.isHome ? gameState.custom.club : item.opponent.name}</span>
        <span style="margin: 0 4px; color: var(--text-muted); font-size: 10px;">VS</span>
        <span>${item.isHome ? item.opponent.name : gameState.custom.club}</span>
      </div>
      <div>${scoreTxt}</div>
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
    if (com) com.innerText = "🏆 賽季已圓滿結束！請在積分榜檢視最終排名。";
    const btn = document.getElementById("btn-play-match");
    if (btn) btn.disabled = true;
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

function startMatchSimulation() {
  const starters = gameState.squad.filter(p => p.isStarter);
  if (starters.length !== 11) {
    showToast(`⚠️ 正選名單必須剛好為 11 人！目前為 ${starters.length} 人。`);
    return;
  }

  const btn = document.getElementById("btn-play-match");
  btn.disabled = true;

  const commentary = document.getElementById("match-commentary");
  commentary.innerHTML = "📢 裁判一聲哨響，上半場正式開球！";

  const canvas = document.getElementById("pitch-canvas");
  const ctx = canvas.getContext("2d");

  let ballX = canvas.width / 2;
  let ballY = canvas.height / 2;
  let minute = 0;
  let userGoals = 0;
  let oppGoals = 0;

  const myPwr = starters.reduce((acc, p) => acc + p.ovr, 0) / 11;
  const oppPwr = randomInt(72, 83);

  clearInterval(simInterval);
  simInterval = setInterval(() => {
    minute += 15;

    ballX = Math.random() * (canvas.width - 40) + 20;
    ballY = Math.random() * (canvas.height - 20) + 10;
    drawPitch(ctx, ballX, ballY);

    if (Math.random() < 0.35) {
      if (Math.random() * (myPwr + 10) > Math.random() * (oppPwr + 10)) {
        userGoals++;
        const scorer = starters[randomInt(0, starters.length - 1)];
        commentary.innerHTML = `⚽ <b>${minute}' GOAL!!</b> ${scorer.name} 門前抽射破網！ (${userGoals} - ${oppGoals})`;
      } else {
        oppGoals++;
        commentary.innerHTML = `🚨 <b>${minute}' 對手破門！</b> 後防走漏眼失球！ (${userGoals} - ${oppGoals})`;
      }
    } else {
      commentary.innerHTML = `⏱️ ${minute}' 中場激烈爭頂搶斷，雙方拉鋸中...`;
    }

    if (minute >= 90) {
      clearInterval(simInterval);
      btn.disabled = false;
      finishMatch(userGoals, oppGoals);
    }
  }, 400);
}

function drawPitch(ctx, bx, by) {
  ctx.fillStyle = "#1b4332";
  ctx.fillRect(0, 0, 500, 150);

  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 480, 130);

  ctx.beginPath();
  ctx.moveTo(250, 10);
  ctx.lineTo(250, 140);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(250, 75, 25, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#ffd15c";
  ctx.beginPath();
  ctx.arc(bx, by, 5, 0, Math.PI * 2);
  ctx.fill();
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
  let matchReward = 8000 + (stadiumLvl - 1) * 6000;
  if (userGoals > oppGoals) matchReward += 12000;
  else if (userGoals === oppGoals) matchReward += 5000;

  const sponsorLvl = gameState.facilities.find(f => f.id === "sponsor").level;
  const sponsorIncome = sponsorLvl * 4000;

  const totalWeeklyWage = gameState.squad.reduce((sum, p) => sum + (p.wage || 1000), 0) + gameState.reserves.reduce((sum, p) => sum + (p.wage || 800), 0);
  const totalYouthExpense = gameState.youthFacilities.reduce((sum, f) => sum + f.weeklyExpense, 0);

  const netWeeklyCash = matchReward + sponsorIncome - totalWeeklyWage - totalYouthExpense;

  gameState.cash = Math.max(0, gameState.cash + netWeeklyCash);

  updateTeamStats(gameState.custom.club, userGoals, oppGoals);
  updateTeamStats(curMatch.opponent.name, oppGoals, userGoals);

  simulateOtherLeagueMatches(curMatch.opponent.name);
  processPostMatchGrowth(userGoals, oppGoals);

  gameState.currentRound++;

  // 10 月中旬自動觸發年度青訓選秀
  if (gameState.currentRound === 9) {
    setTimeout(() => {
      generateYouthIntake(true);
      showToast("🌱 10月份青訓學院年度新星報告送達！");
    }, 1200);
  }

  // 預備隊聯賽以賽代練模擬（正確放置在 finishMatch 內部）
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
}


// 在 finishMatch 結尾加入預備隊模擬：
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
  const others = OPPONENTS_DATA.filter(o => o.name !== playedOppName);
  for (let i = 0; i < others.length; i += 2) {
    if (i + 1 < others.length) {
      const g1 = randomInt(0, 3);
      const g2 = randomInt(0, 3);
      updateTeamStats(others[i].name, g1, g2);
      updateTeamStats(others[i + 1].name, g2, g1);
    }
  }
}

function processPostMatchGrowth(uG, oG) {
  const reportList = document.getElementById("report-players-list");
  if (!reportList) return;
  reportList.innerHTML = "";

  document.getElementById("report-match-score").innerText = `完賽比分：${uG} - ${oG} (${uG > oG ? '勝仗獲勝 🎉' : uG === oG ? '逼和對手 🤝' : '遺憾落敗 💔'})`;

  const starters = gameState.squad.filter(p => p.isStarter);
  const trainingLvl = gameState.facilities.find(f => f.id === "training").level;
  const growthMultiplier = 1 + (trainingLvl - 1) * 0.2;

  starters.forEach(p => {
    p.energy = Math.max(10, p.energy - randomInt(18, 28));

    let statGainText = "無明顯增長";
    if (p.ovr < p.pot) {
      if (p.focus === "attack" && Math.random() < 0.65) {
        p.att = Math.min(p.pot, p.att + Math.round(1 * growthMultiplier));
        statGainText = `進攻屬性 +${Math.round(1 * growthMultiplier)}`;
      } else if (p.focus === "defense" && Math.random() < 0.65) {
        p.def = Math.min(p.pot, p.def + Math.round(1 * growthMultiplier));
        statGainText = `防守屬性 +${Math.round(1 * growthMultiplier)}`;
      } else if (Math.random() < 0.5) {
        p.att = Math.min(p.pot, p.att + 1);
        statGainText = "綜合攻防微升 +1";
      }
      p.ovr = Math.min(p.pot, Math.round((p.att + p.def) / 2));
    } else {
      statGainText = "已達天賦瓶頸 (MAX)";
    }

    const item = document.createElement("div");
    item.style.padding = "4px 0";
    item.style.borderBottom = "1px solid rgba(255,255,255,0.06)";
    item.innerHTML = `<b>${p.name}</b> (${p.detailPos || p.pos}): 剩餘體能 ${p.energy}% | <span style="color: var(--accent-green);">${statGainText}</span>`;
    reportList.appendChild(item);
  });

  document.getElementById("match-report-modal").style.display = "flex";
  renderSquad();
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
    const card = document.createElement("div");
    card.className = "opponent-card";
    card.style.borderLeftColor = opp.color;

    let squadListHtml = "";
    if (opp.squad && opp.squad.length > 0) {
      squadListHtml = `
        <div style="margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 8px;">
          <div style="font-size: 11px; font-weight: bold; color: var(--accent-gold); margin-bottom: 6px;">
            👥 核心名冊 (點擊檢視、球探考察或提出報價)：
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 6px;">
            ${opp.squad.map(p => `
              <div onclick="openPlayerModal('${p.id}')"
                   style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-glass); border-radius: 6px; padding: 4px 6px; cursor: pointer; display: flex; align-items: center; gap: 6px;"
                   title="點擊檢視或考察">
                <span class="pitch-role-badge" style="position: static; font-size: 9px;">${p.detailPos}</span>
                <span style="font-size: 11px; font-weight: bold; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</span>
                <span style="font-size: 10px; color: ${p.scouted ? 'var(--accent-gold)' : '#64748b'}; margin-left: auto;">${p.scouted ? p.ovr : '??'}</span>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 24px;">${opp.badge}</span>
        <span style="font-size: 11px; font-weight: 800; color: ${opp.color}; background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 4px;">${opp.style}</span>
      </div>
      <div style="font-size: 15px; font-weight: 800; color: #fff;">${opp.name}</div>
      <div style="font-size: 12px; color: var(--text-muted);">🏟️ 主場：${opp.stadium}</div>
      <p style="font-size: 12px; color: #cbd5e1; line-height: 1.4;">${opp.desc}</p>
      ${squadListHtml}
    `;
    container.appendChild(card);
  });
}

function renderFacilities() {
  const container = document.getElementById("facilities-container");
  if (!container) return;
  container.innerHTML = "";

  gameState.facilities.forEach(f => {
    const card = document.createElement("div");
    card.className = "facility-card";

    card.innerHTML = `
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <div style="font-weight: 700; color: #fff;">${f.name}</div>
          <span class="badge-pos" style="background: rgba(255,255,255,0.1);">Lv.${f.level} / ${f.maxLevel}</span>
        </div>
        <p style="font-size: 12px; color: var(--text-muted); line-height: 1.4; margin-bottom: 12px;">${f.desc}</p>
      </div>
      <button class="btn btn-secondary" style="width: 100%;" onclick="upgradeFacility('${f.id}')" ${f.level >= f.maxLevel ? 'disabled' : ''}>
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
  if (event && event.target) event.target.classList.add("active");

  if (tabId === "tab-youth") {
    renderYouthTab();
  } else if (tabId === "tab-opponents") {
    renderOpponentsTab();
  } else if (tabId === "tab-market") {
    renderGlobalMarket();
  }
}

function updateHeaderUI() {
  document.getElementById("val-cash").innerText = `$${gameState.cash.toLocaleString()}`;
  document.getElementById("val-week").innerText = `第 ${gameState.currentRound} 週`;
  document.getElementById("val-rep").innerText = `${gameState.reputation.toLocaleString()} ★`;

  const totalWage = gameState.squad.reduce((sum, p) => sum + (p.wage || 1000), 0) + gameState.reserves.reduce((sum, p) => sum + (p.wage || 800), 0);
  const wagePill = document.getElementById("val-total-wage");
  if (wagePill) {
    const wageStr = totalWage >= 10000 ? `$${(totalWage / 10000).toFixed(1)} 萬/週` : `$${totalWage.toLocaleString()} /週`;
    wagePill.innerText = wageStr;
  }
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerText = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}
/* =========================================================================
   獨立分頁版：轉會交易、多方報價、財政預算與成交歷史管理中心 (Full Tab Hub)
   ========================================================================= */

// 轉會成交歷史紀錄庫 (若全域未定義則自動初始化)
if (!gameState.transferHistory) {
  gameState.transferHistory = [];
}

// 儲存目前正在詳細商討中的球員報價狀態
let currentHubNegotiation = null;

// 切換分頁時若切到本分頁，自動調用渲染
const originalSwitchTab = window.switchTab;
window.switchTab = function (tabId) {
  if (typeof originalSwitchTab === "function") {
    originalSwitchTab(tabId);
  } else {
    document.querySelectorAll(".tab-pane").forEach(el => el.classList.remove("active"));
    document.querySelectorAll(".nav-tab").forEach(el => el.classList.remove("active"));
    const target = document.getElementById(tabId);
    if (target) target.classList.add("active");
    if (event && event.target) event.target.classList.add("active");
  }

  if (tabId === "tab-transfer-hub") {
    renderTransferHubTab();
  }
};

// 兼容舊按鈕：若點擊 openTransferHubModal 直接切換到本分頁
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

      // 動態判定當前有意向的買家數量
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
    historyRows = gameState.transferHistory.map((item, idx) => `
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
      <!-- 頂部四大財政與轉會預算指標 -->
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

      <!-- 掛牌球員與買家報價清單 -->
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

      <!-- 本賽季轉會成交歷史帳簿 -->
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

// 進入某位球員的多方買家報價儀表板
function enterHubMultiOffers(playerId) {
  const allMyPlayers = [...(gameState.squad || []), ...(gameState.reserves || [])];
  const player = allMyPlayers.find(x => x.id === playerId);
  if (!player) return;

  const baseVal = player.marketValue || (player.ovr * 25000);

  // 初始化 2 ~ 4 間隨機競爭買家
  const candidateClubs = [...OPPONENTS_DATA].sort(() => 0.5 - Math.random()).slice(0, randomInt(2, 4));

  const offers = candidateClubs.map((club, idx) => {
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
      status: "待處理" // '待處理' | '對方已同意條款' | '談判破裂 (已撤回)'
    };
  });

  currentHubNegotiation = {
    playerId: player.id,
    playerName: player.name,
    playerPos: player.detailPos || player.pos,
    baseVal: baseVal,
    selectedOfferIndex: null, // 是否展開某家深入還價
    offers: offers
  };

  renderTransferHubTab();
}

// 繪製多方報價儀表板（非彈窗，全頁面內嵌渲染）
function renderHubMultiOffersView(container) {
  const neg = currentHubNegotiation;

  // 若點擊了某一間球會深入還價，則渲染詳細還價表單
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
            📋 【${neg.playerName} (${neg.playerPos})】多方報價與談判總覽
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

// 選擇單一球會進行詳細條款與還價
function hubSelectOfferForDetail(idx) {
  if (currentHubNegotiation) {
    currentHubNegotiation.selectedOfferIndex = idx;
    renderTransferHubTab();
  }
}

// 渲染深入還價工作台
function renderHubSingleOfferDetail(container) {
  const neg = currentHubNegotiation;
  const item = neg.offers[neg.selectedOfferIndex];

  container.innerHTML = `
    <div style="max-width: 680px; margin: 0 auto; background: rgba(15, 23, 42, 0.85); border: 1px solid var(--border-glass); border-radius: 14px; padding: 20px;">
      <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 16px; border-bottom: 1px solid var(--border-glass); padding-bottom: 14px;">
        <span style="font-size: 44px;">${item.clubBadge}</span>
        <div>
          <h2 style="margin: 0; color: #fff; font-size: 18px;">${item.clubName} 的專屬收購合約書</h2>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">收購目標：<b>${neg.playerName}</b> (${neg.playerPos})</div>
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

      <!-- 還價商討區塊 -->
      <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--accent-gold); border-radius: 10px; padding: 14px; margin-bottom: 16px;">
        <div style="font-size: 13px; font-weight: bold; color: #fff; margin-bottom: 10px;">💬 向 ${item.clubName} 董事會提出還價方案：</div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
          <div>
            <label style="font-size: 11px; color: var(--text-muted); display: block; margin-bottom: 4px;">要求轉會費 ($)：</label>
            <input type="number" id="hub-counter-fee" value="${item.offeredFee}" style="width: 100%; background: #0f172a; border: 1px solid var(--border-glass); color: #fff; padding: 8px; border-radius: 6px; font-weight: bold;">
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
  const inputFee = parseInt(document.getElementById("hub-counter-fee").value);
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

  // 金額到賬
  gameState.cash += item.offeredFee;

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

  alert(`🎉 【轉會手續完成！】\n${pName} 已正式加盟 ${item.clubName}！\n轉會費 $${item.offeredFee.toLocaleString()} 已全數進賬！`);
  renderTransferHubTab();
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
