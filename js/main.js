/* =========================================================================
   1. 遊戲資料庫與全域狀態 (Game State)
   ========================================================================= */

const FIRST_NAMES = ["陳", "李", "張", "黃", "林", "Lucas", "Mateo", "Alex", "Marcus", "David", "Sandro", "Kylian", "Kai", "Leo"];
const LAST_NAMES = ["文豪", "俊傑", "浩然", "梓軒", "Silva", "Santos", "Kane", "Mount", "Davies", "Modric", "Diaz", "Haaland", "Gavi", "Bellingham"];
const TRAITS = [
  "⚡ 邊路快馬 (突破速度加成)",
  "🎯 致命終結 (射門轉化率極高)",
  "🛡️ 禁區鐵閘 (攔截解圍成功率高)",
  "🫀 跑不死 (體能消耗減少 30%)",
  "🪄 組織大腦 (傳球視野加成)",
  "🧤 神級撲救 (撲救救險幾率加倍)",
  "🥊 精神領袖 (落後時全隊戰力提升)"
];

const OPPONENTS_DATA = [
  { id: 1, name: "曼市天藍", badge: "💎", color: "#38bdf8", style: "極致傳控", stadium: "阿提哈德之光", desc: "以短傳滲透與全場控球著稱的高技術球會。" },
  { id: 2, name: "利物紅軍", badge: "🔴", color: "#f43f5e", style: "搖滾重金屬反擊", stadium: "安菲爾德高地", desc: "擁有恐怖的高位壓迫節奏與閃電快攻反擊。" },
  { id: 3, name: "倫敦兵工廠", badge: "🔴⚪", color: "#ef4444", style: "流暢團隊推進", stadium: "酋長榮耀球場", desc: "陣容年輕、行雲流水的傳遞風格令人生畏。" },
  { id: 4, name: "車路士藍獅", badge: "🦁", color: "#2563eb", style: "高位身體對抗", stadium: "史丹福橋堡壘", desc: "防守體系極其硬朗，擅長角球與高空轟炸。" },
  { id: 5, name: "紐卡素喜鵲", badge: "⚫⚪", color: "#94a3b8", style: "強硬邊路突破", stadium: "聖占士公園", desc: "陣容體能充沛，中後場攔截凶狠快捷。" },
  { id: 6, name: "熱刺白百合", badge: "⚪", color: "#e2e8f0", style: "高位快速轉換", stadium: "托定咸巨蛋", desc: "擅長在攻防轉移瞬間製造致命單刀。" },
  { id: 7, name: "阿士東維拉", badge: "🟣", color: "#c084fc", style: "嚴密越位陷阱", stadium: "維拉公園球場", desc: "整體防線高度緊湊，極難被直接撕破。" }
];

let gameState = {
  custom: { country: "英格蘭", league: "超級冠軍聯賽", club: "維多利亞皇家 FC", badge: "🦁" },
  cash: 150000,
  reputation: 1200,
  currentRound: 1,
  totalRounds: 14,
  squad: [],
  schedule: [],
  leagueTable: [],
  facilities: [
    { id: "stadium", name: "球隊主場擴建", level: 1, maxLevel: 5, cost: 25000, desc: "擴大球場容量，每場聯賽可額外賺取門票門票收入 +$6,000。" },
    { id: "training", name: "頂級訓練中心", level: 1, maxLevel: 5, cost: 20000, desc: "現代化器械，所有球員訓練與比賽成長幅度 +20%。" },
    { id: "medical", name: "水療醫療中心", level: 1, maxLevel: 5, cost: 18000, desc: "降低全隊水療費用，並減少比賽體能消耗。" },
    { id: "sponsor", name: "商業合約夥伴", level: 1, maxLevel: 5, cost: 15000, desc: "簽署每週被動贊助，每週額外發放 +$4,000 球會資金。" }
  ],
  transferMarket: []
};

/* =========================================================================
   2. 初始化與開局設定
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
  generateSeasonSchedule();
  initLeagueTable();
  renderOpponentsTab();
  refreshTransferMarket();
  renderFacilities();
  updateHeaderUI();
  renderSquad();
  setupCurrentMatchUI();
}

/* =========================================================================
   3. 球隊名冊生成與管理 (18 人陣容)
   ========================================================================= */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function createSinglePlayer(pos, minOvr, maxOvr, minPot) {
  const fn = FIRST_NAMES[randomInt(0, FIRST_NAMES.length - 1)];
  const ln = LAST_NAMES[randomInt(0, LAST_NAMES.length - 1)];
  const ovr = randomInt(minOvr, maxOvr);
  const pot = Math.max(ovr, randomInt(minPot, 94));
  const trait = TRAITS[randomInt(0, TRAITS.length - 1)];

  let att = randomInt(ovr - 5, ovr + 5);
  let def = randomInt(ovr - 5, ovr + 5);
  if (pos === "FW") att = Math.min(99, att + 6);
  if (pos === "DF" || pos === "GK") def = Math.min(99, def + 6);

  return {
    id: "p_" + Math.random().toString(36).substr(2, 9),
    name: `${fn} ${ln}`,
    pos: pos,
    age: randomInt(18, 30),
    ovr: ovr,
    pot: pot,
    att: Math.max(40, att),
    def: Math.max(40, def),
    energy: 100,
    isStarter: false,
    trait: trait,
    focus: "balanced"
  };
}

function generateStandardSquad() {
  gameState.squad = [];
  // 2 GK
  gameState.squad.push(createSinglePlayer("GK", 68, 76, 78));
  gameState.squad.push(createSinglePlayer("GK", 62, 70, 74));
  // 6 DF
  for (let i = 0; i < 6; i++) gameState.squad.push(createSinglePlayer("DF", 65, 78, 80));
  // 6 MF
  for (let i = 0; i < 6; i++) gameState.squad.push(createSinglePlayer("MF", 66, 79, 82));
  // 4 FW
  for (let i = 0; i < 4; i++) gameState.squad.push(createSinglePlayer("FW", 68, 80, 84));

  // 預設前 11 人為正選
  for (let i = 0; i < 11; i++) {
    gameState.squad[i].isStarter = true;
  }
}

function renderSquad() {
  const container = document.getElementById("roster-container");
  container.innerHTML = "";

  const startersCount = gameState.squad.filter(p => p.isStarter).length;

  gameState.squad.forEach((p) => {
    const card = document.createElement("div");
    card.className = `player-card ${p.isStarter ? "is-starter" : ""}`;

    card.innerHTML = `
      <div class="player-top">
        <span class="badge-pos pos-${p.pos}">${p.pos} · ${p.age}歲</span>
        <button class="btn btn-secondary" style="font-size: 10px; padding: 2px 8px; ${p.isStarter ? 'color: var(--accent-green); border-color: var(--accent-green);' : ''}" onclick="toggleStarter('${p.id}')">
          ${p.isStarter ? '✓ 正選陣容' : '後備名單'}
        </button>
      </div>

      <div class="player-main-info">
        <div class="player-name">${p.name}</div>
        <div class="player-ovr-wrap">
          <span style="color: ${p.ovr >= 80 ? 'var(--accent-gold)' : '#fff'}; font-size: 16px;">${p.ovr}</span>
          <span style="font-size: 11px; color: var(--text-muted);">/ POT ${p.pot}</span>
        </div>
      </div>

      <div class="player-trait">${p.trait}</div>

      <div class="stat-bars">
        <div class="bar-wrap">
          <span class="bar-label">進攻</span>
          <div class="progress-track"><div class="progress-fill" style="width: ${p.att}%; background: var(--accent-red);"></div></div>
          <span style="font-size: 10px; width: 18px;">${p.att}</span>
        </div>
        <div class="bar-wrap">
          <span class="bar-label">防守</span>
          <div class="progress-track"><div class="progress-fill" style="width: ${p.def}%; background: var(--accent-blue);"></div></div>
          <span style="font-size: 10px; width: 18px;">${p.def}</span>
        </div>
        <div class="bar-wrap">
          <span class="bar-label">體能</span>
          <div class="progress-track"><div class="progress-fill" style="width: ${p.energy}%; background: ${p.energy > 40 ? 'var(--accent-green)' : 'var(--accent-red)'};"></div></div>
          <span style="font-size: 10px; width: 18px;">${p.energy}%</span>
        </div>
      </div>

      <div class="focus-select-wrap">
        <span style="color: var(--text-muted);">訓練重心:</span>
        <select class="custom-select" onchange="changeFocus('${p.id}', this.value)">
          <option value="balanced" ${p.focus==='balanced'?'selected':''}>均衡全能</option>
          <option value="attack" ${p.focus==='attack'?'selected':''}>射門突破 (ATT)</option>
          <option value="defense" ${p.focus==='defense'?'selected':''}>攔截站位 (DEF)</option>
          <option value="fitness" ${p.focus==='fitness'?'selected':''}>體魄儲備 (ENG)</option>
        </select>
      </div>

      <div class="player-actions">
        <button class="btn btn-secondary" style="flex: 1;" onclick="trainPlayer('${p.id}')">⚡ 專項訓練</button>
        <button class="btn btn-secondary" style="flex: 1;" onclick="healSinglePlayer('${p.id}')">💆 復原</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function toggleStarter(id) {
  const p = gameState.squad.find(x => x.id === id);
  if (!p) return;

  const currentStarters = gameState.squad.filter(x => x.isStarter).length;
  if (!p.isStarter && currentStarters >= 11) {
    showToast("⚠️ 正選陣容已滿 11 人！請先將其他球員換至後備。");
    return;
  }

  p.isStarter = !p.isStarter;
  renderSquad();
  setupCurrentMatchUI();
}

function changeFocus(id, val) {
  const p = gameState.squad.find(x => x.id === id);
  if (p) {
    p.focus = val;
    showToast(`${p.name} 的訓練重點已切換！`);
  }
}

function trainPlayer(id) {
  const p = gameState.squad.find(x => x.id === id);
  if (!p) return;

  if (p.energy < 15) {
    showToast(`⚠️ ${p.name} 體能過度疲倦，請先進行水療復原！`);
    return;
  }

  if (p.ovr >= p.pot) {
    showToast(`ℹ️ ${p.name} 已達到個人天賦上限 (POT ${p.pot})！`);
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
  showToast(`⚡ ${p.name} 完成專項加練！能力提升至 ${p.ovr}`);
  renderSquad();
  setupCurrentMatchUI();
}

function healSinglePlayer(id) {
  const p = gameState.squad.find(x => x.id === id);
  if (!p) return;
  p.energy = 100;
  showToast(`💆 ${p.name} 體能完全恢復！`);
  renderSquad();
}

function healAllSquad() {
  if (gameState.cash < 2000) {
    showToast("⚠️ 球會資金不足以支付全隊理療 ($2,000)！");
    return;
  }
  gameState.cash -= 2000;
  gameState.squad.forEach(p => p.energy = 100);
  updateHeaderUI();
  renderSquad();
  showToast("💆 全隊 18 名球員體能恢復至 100%！");
}

/* =========================================================================
   4. 聯賽賽程與積分榜日程系統
   ========================================================================= */

function generateSeasonSchedule() {
  gameState.schedule = [];
  const baseDate = new Date(2026, 7, 15); // 2026年8月15日開季

  for (let r = 1; r <= gameState.totalRounds; r++) {
    const opp = OPPONENTS_DATA[(r - 1) % OPPONENTS_DATA.length];
    const isHome = r % 2 !== 0;
    const matchDate = new Date(baseDate);
    matchDate.setDate(baseDate.getDate() + (r - 1) * 7);

    const dateStr = `${matchDate.getFullYear()}/${String(matchDate.getMonth()+1).padStart(2,'0')}/${String(matchDate.getDate()).padStart(2,'0')}`;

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

function renderOpponentsTab() {
  const container = document.getElementById("opponents-container");
  container.innerHTML = "";

  OPPONENTS_DATA.forEach(opp => {
    const card = document.createElement("div");
    card.className = "opponent-card";
    card.style.borderLeftColor = opp.color;

    card.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 24px;">${opp.badge}</span>
        <span style="font-size: 11px; font-weight: 800; color: ${opp.color}; background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 4px;">${opp.style}</span>
      </div>
      <div style="font-size: 15px; font-weight: 800; color: #fff;">${opp.name}</div>
      <div style="font-size: 12px; color: var(--text-muted);">🏟️ 主場：${opp.stadium}</div>
      <p style="font-size: 12px; color: #cbd5e1; line-height: 1.4;">${opp.desc}</p>
    `;
    container.appendChild(card);
  });
}

/* =========================================================================
   5. 比賽模擬與動態球場渲染 (Match Simulation)
   ========================================================================= */

let simInterval = null;

function setupCurrentMatchUI() {
  const curMatch = gameState.schedule.find(m => m.round === gameState.currentRound);
  if (!curMatch) {
    document.getElementById("match-commentary").innerText = "🏆 賽季已圓滿結束！請在積分榜檢視最終排名。";
    document.getElementById("btn-play-match").disabled = true;
    return;
  }

  document.getElementById("match-date-badge").innerText = curMatch.date;
  const starters = gameState.squad.filter(p => p.isStarter);
  const myPwr = starters.length > 0 ? Math.round(starters.reduce((acc, p) => acc + p.ovr, 0) / starters.length) : 0;
  const oppPwr = randomInt(70, 82);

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
  const oppPwr = randomInt(70, 82);

  clearInterval(simInterval);
  simInterval = setInterval(() => {
    minute += 15;

    // 球體隨機傳遞
    ballX = Math.random() * (canvas.width - 40) + 20;
    ballY = Math.random() * (canvas.height - 20) + 10;
    drawPitch(ctx, ballX, ballY);

    // 進球機率檢定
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

  // 中線與中圈
  ctx.beginPath();
  ctx.moveTo(250, 10);
  ctx.lineTo(250, 140);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(250, 75, 25, 0, Math.PI * 2);
  ctx.stroke();

  // 足球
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

  // 門票與獎金計算
  const stadiumLvl = gameState.facilities.find(f => f.id === "stadium").level;
  let matchReward = 8000 + (stadiumLvl - 1) * 6000;
  if (userGoals > oppGoals) matchReward += 12000;
  else if (userGoals === oppGoals) matchReward += 5000;

  gameState.cash += matchReward;

  // 更新我方與對手戰績
  updateTeamStats(gameState.custom.club, userGoals, oppGoals);
  updateTeamStats(curMatch.opponent.name, oppGoals, userGoals);

  // 模擬其他聯賽隊伍
  simulateOtherLeagueMatches(curMatch.opponent.name);

  // 賽後球員成長與體能消耗
  processPostMatchGrowth(userGoals, oppGoals);

  gameState.currentRound++;
  renderScheduleTimeline();
  renderLeagueTable();
  updateHeaderUI();
  setupCurrentMatchUI();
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
      updateTeamStats(others[i+1].name, g2, g1);
    }
  }
}

function processPostMatchGrowth(uG, oG) {
  const reportList = document.getElementById("report-players-list");
  reportList.innerHTML = "";

  document.getElementById("report-match-score").innerText = `完賽比分：${uG} - ${oG} (${uG > oG ? '勝仗獲勝 🎉' : uG === oG ? '逼和對手 🤝' : '遺憾落敗 💔'})`;

  const starters = gameState.squad.filter(p => p.isStarter);
  const trainingLvl = gameState.facilities.find(f => f.id === "training").level;
  const growthMultiplier = 1 + (trainingLvl - 1) * 0.2;

  starters.forEach(p => {
    // 體能消耗
    p.energy = Math.max(10, p.energy - randomInt(18, 28));

    // 依據訓練重心增長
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
    item.innerHTML = `<b>${p.name}</b> (${p.pos}): 剩餘體能 ${p.energy}% | <span style="color: var(--accent-green);">${statGainText}</span>`;
    reportList.appendChild(item);
  });

  document.getElementById("match-report-modal").style.display = "flex";
  renderSquad();
}

function closeReportModal() {
  document.getElementById("match-report-modal").style.display = "none";
}

/* =========================================================================
   6. 派遣球探發掘與簽約系統 (Scouting)
   ========================================================================= */

function dispatchScout(tier, cost) {
  if (gameState.cash < cost) {
    showToast(`⚠️ 球會資金不足以派遣此球探 (需 $${cost.toLocaleString()})！`);
    return;
  }

  gameState.cash -= cost;
  updateHeaderUI();

  let minOvr = 65, maxOvr = 75, minPot = 72;
  if (tier === "europe") {
    minOvr = 72; maxOvr = 82; minPot = 80;
  } else if (tier === "legend") {
    minOvr = 78; maxOvr = 88; minPot = 88;
  }

  const positions = ["GK", "DF", "MF", "FW"];
  const scoutedPos = positions[randomInt(0, positions.length - 1)];
  const candidate = createSinglePlayer(scoutedPos, minOvr, maxOvr, minPot);
  candidate.signingFee = candidate.ovr * 600;

  const resultArea = document.getElementById("scout-result-area");
  resultArea.innerHTML = `
    <div style="background: rgba(255,255,255,0.04); border: 1px solid var(--accent-gold); border-radius: 12px; padding: 16px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <span class="badge-pos pos-${candidate.pos}">${candidate.pos} · ${candidate.age}歲</span>
        <span style="color: var(--accent-gold); font-weight: 800; font-size: 14px;">球探評定：A級新星</span>
      </div>
      <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 4px;">${candidate.name}</div>
      <div style="font-size: 13px; color: var(--accent-purple); margin-bottom: 12px;">專屬特技：${candidate.trait}</div>
      <div style="display: flex; justify-content: space-between; background: rgba(0,0,0,0.3); padding: 10px; border-radius: 8px; margin-bottom: 14px; font-size: 13px;">
        <span>當前評分: <b>${candidate.ovr}</b></span>
        <span>預期潛力: <b style="color: var(--accent-green);">${candidate.pot}</b></span>
        <span>簽約金: <b style="color: var(--accent-gold);">$${candidate.signingFee.toLocaleString()}</b></span>
      </div>
      <button class="btn btn-primary" style="width: 100%; padding: 10px;" onclick='signScoutedPlayer(${JSON.stringify(candidate)})'>
        ✍️ 支付簽約金並加盟球隊
      </button>
    </div>
  `;

  showToast(`🔭 球探巡查完畢！發掘了潛力新星 ${candidate.name}！`);
}

function signScoutedPlayer(player) {
  if (gameState.cash < player.signingFee) {
    showToast("⚠️ 球會資金不足以支付簽約金！");
    return;
  }

  gameState.cash -= player.signingFee;
  delete player.signingFee;
  gameState.squad.push(player);

  document.getElementById("scout-result-area").innerHTML = `
    <div style="text-align: center; padding: 30px; color: var(--accent-green);">
      🎉 成功與 ${player.name} 完成簽約！已正式納入一隊名冊。
    </div>
  `;

  updateHeaderUI();
  renderSquad();
  showToast(`🎉 ${player.name} 正式加盟！`);
}

/* =========================================================================
   7. 轉會市場與商討報價 (Transfer Market)
   ========================================================================= */

function refreshTransferMarket() {
  gameState.transferMarket = [];
  const positions = ["GK", "DF", "MF", "FW"];

  for (let i = 0; i < 5; i++) {
    const pos = positions[randomInt(0, positions.length - 1)];
    const p = createSinglePlayer(pos, 72, 85, 80);
    p.ownerClub = OPPONENTS_DATA[randomInt(0, OPPONENTS_DATA.length - 1)].name;
    p.askingPrice = p.ovr * 1200;
    gameState.transferMarket.push(p);
  }
  renderMarket();
}

function renderMarket() {
  const container = document.getElementById("market-container");
  container.innerHTML = "";

  gameState.transferMarket.forEach((p, idx) => {
    const card = document.createElement("div");
    card.className = "player-card";

    card.innerHTML = `
      <div class="player-top">
        <span class="badge-pos pos-${p.pos}">${p.pos} · ${p.age}歲</span>
        <span style="font-size: 11px; color: var(--text-muted);">所屬：${p.ownerClub}</span>
      </div>
      <div class="player-main-info">
        <div class="player-name">${p.name}</div>
        <div class="player-ovr-wrap">
          <span style="color: var(--accent-gold);">${p.ovr}</span>
          <span style="font-size: 11px; color: var(--text-muted);">/ POT ${p.pot}</span>
        </div>
      </div>
      <div class="player-trait">${p.trait}</div>
      <div style="display: flex; justify-content: space-between; font-size: 12px; margin: 4px 0;">
        <span style="color: var(--text-muted);">標價：$${p.askingPrice.toLocaleString()}</span>
      </div>
      <button class="btn btn-primary" style="width: 100%; margin-top: 6px;" onclick="negotiateTransfer(${idx})">
        🤝 開展轉會商討報價
      </button>
    `;
    container.appendChild(card);
  });
}

function negotiateTransfer(idx) {
  const target = gameState.transferMarket[idx];
  const userOfferStr = prompt(`與 ${target.ownerClub} 商討簽下「${target.name}」:\n對手標價為 $${target.askingPrice.toLocaleString()}。\n請輸入你的報價金：`, target.askingPrice);
  if (!userOfferStr) return;

  const offer = parseInt(userOfferStr);
  if (isNaN(offer) || offer <= 0) {
    showToast("⚠️ 請輸入有效的報價金額！");
    return;
  }

  if (gameState.cash < offer) {
    showToast("⚠️ 球會帳戶沒有足夠資金！");
    return;
  }

  if (offer >= target.askingPrice * 0.9) {
    gameState.cash -= offer;
    gameState.transferMarket.splice(idx, 1);
    delete target.ownerClub;
    delete target.askingPrice;
    gameState.squad.push(target);

    updateHeaderUI();
    renderSquad();
    renderMarket();
    showToast(`🎉 轉會成功！${target.name} 以 $${offer.toLocaleString()} 正式加盟！`);
  } else {
    showToast(`❌ ${target.ownerClub} 憤然拒絕了你的報價，認為報價缺乏誠意！`);
  }
}

/* =========================================================================
   8. 設施擴建與全域 UI 控制 (Facilities & App UI)
   ========================================================================= */

function renderFacilities() {
  const container = document.getElementById("facilities-container");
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

  document.getElementById(tabId).classList.add("active");
  event.target.classList.add("active");
}

function updateHeaderUI() {
  document.getElementById("val-cash").innerText = `$${gameState.cash.toLocaleString()}`;
  document.getElementById("val-week").innerText = `第 ${gameState.currentRound} 週`;
  document.getElementById("val-rep").innerText = `${gameState.reputation.toLocaleString()} ★`;
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.innerText = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}
