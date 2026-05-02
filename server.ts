// server.ts - Deno Deploy compatible Bingo Game Server

import { serve } from "https://deno.land/std@0.208.0/http/server.ts";

// HTML content (the complete game from previous implementation)
const HTML_CONTENT = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=yes, viewport-fit=cover">
  <title>Miracle Bingo · Pro</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    html, body { width: 100%; height: 100%; overflow: hidden; transition: background-image 0.2s ease; font-family: 'Times New Roman', Times, serif; background-size: cover; background-position: center; background-repeat: no-repeat; background-attachment: fixed; }
    body { display: flex; align-items: center; justify-content: center; color: #fef9e0; }
    .bg-animation-default { animation: blueFlash 1.8s infinite ease-in-out; }
    @keyframes blueFlash { 0% { background: #0b2b26; } 25% { background: #0a3c5c; } 50% { background: #004466; } 75% { background: #0a2f4f; } 100% { background: #0b2b26; } }
    .container { width: 100vw; height: 100dvh; display: flex; flex-direction: column; border: 3px solid #ff0000; box-shadow: 0 0 0 2px #00ccff, inset 0 0 0 2px #ffaa33; animation: borderPulse 1.2s infinite; overflow: hidden; background: rgba(0, 30, 40, 0.75); backdrop-filter: blur(1.5px); }
    @keyframes borderPulse { 0%,100% { border-color: #ff0000; } 25% { border-color: #00ccff; } 50% { border-color: #ffd966; } 75% { border-color: #ffaa33; } }
    .page { display: none; flex-direction: column; width: 100%; height: 100%; padding: max(8px, 2vh) max(6px, 2vw); gap: min(12px, 2vh); overflow-y: auto; flex: 1; -webkit-overflow-scrolling: touch; scrollbar-width: thin; position: relative; }
    .active-page { display: flex; }
    .action-btn, .member-btn, .admin-panel-btn, .withdraw-btn, .close-overlay { background: #0066cc !important; color: white !important; border: none !important; border-radius: 14px !important; cursor: pointer; text-align: center; padding: 14px 18px !important; font-size: 1rem !important; font-weight: 800 !important; flex: 1 1 0; min-width: 0; white-space: nowrap; touch-action: manipulation; display: inline-flex; align-items: center; justify-content: center; transition: all 0.05s linear; box-shadow: 0 4px 8px rgba(0,0,0,0.35); letter-spacing: 0.5px; }
    .control-rect-btn { background: #0066cc !important; color: white !important; border: none !important; border-radius: 12px !important; cursor: pointer; text-align: center; padding: 14px 12px !important; font-size: 1.2rem !important; font-weight: 800 !important; flex: 1 1 0; min-width: 65px; touch-action: manipulation; display: inline-flex; align-items: center; justify-content: center; transition: all 0.05s linear; box-shadow: 0 3px 7px rgba(0,0,0,0.4); gap: 6px; }
    .stats-row .stat-box { background: #0066cc; border-radius: 40px; padding: 12px; text-align: center; font-weight: 800; flex: 1; }
    .stats-row .rect-btn { background: #0066cc; border-radius: 12px; padding: 12px; font-size: 1rem; font-weight: 800; min-width: 60px; }
    .stats-row select { background: #fef7e0 !important; border-radius: 40px; padding: 12px; font-weight: 800; flex: 1.5; }
    .member-btn, .admin-panel-btn { background: #0066cc !important; padding: 14px 12px !important; font-weight: 800; }
    .register-buttons { gap: clamp(20px, 5vw, 36px) !important; margin-top: 6px; }
    .withdraw-buttons { gap: clamp(6px, 1.5vw, 12px) !important; margin-top: 4px; }
    .form-control, select { width: 100%; padding: clamp(12px, 2.5vh, 16px); background: #fef7e0; border-radius: clamp(14px, 5vw, 28px); font-size: clamp(0.8rem, 3vw, 1rem); border: none; color: #1f2e2a; font-weight: bold; margin-top: 4px; }
    .compact-form .form-group { margin-bottom: min(10px, 1.5vh); }
    .header-row { display: flex; justify-content: space-between; align-items: center; background: #0044aa; border-radius: 0; padding: 10px 16px; flex-shrink: 0; border-bottom: 3px solid #ffcc44; border-top: 2px solid #ffcc66; border-left: 1px solid #ffaa55; border-right: 1px solid #ffaa55; box-shadow: 0 4px 10px rgba(0,0,0,0.25); width: 98%; margin-left: 1%; margin-right: 1%; margin-top: 0; margin-bottom: 8px; }
    .header-title { font-size: clamp(0.9rem, 4vw, 1.2rem); text-align: center; flex: 2; font-weight: bold; letter-spacing: 1px; color: #fff5cf; text-shadow: 1px 1px 0 #002266; }
    .member-counter-btn { background: transparent !important; border: none !important; font-size: clamp(0.8rem, 3.5vw, 1.1rem); font-weight: bold; color: #ffeaac; text-shadow: 1px 1px 0 #0066cc; min-width: 50px; text-align: center; cursor: default; padding: 4px 8px; }
    .header-fs-btn { background: transparent !important; border: none !important; font-size: clamp(18px, 5vw, 28px); cursor: pointer; color: #ffdd99; text-shadow: 0 0 4px #ff6600; padding: 4px 8px; margin: 0; display: flex; align-items: center; justify-content: center; transition: 0.1s; width: auto; line-height: 1; }
    .boards-carousel { display: flex; overflow-x: auto; gap: clamp(10px, 3vw, 20px); width: 100%; flex: 1; scroll-snap-type: x mandatory; scroll-behavior: smooth; padding-bottom: 6px; scrollbar-width: thin; margin-top: 6px; }
    .single-board { flex: 0 0 100%; scroll-snap-align: start; padding: clamp(4px, 1vh, 10px); background: rgba(15, 47, 42, 0.9); border-radius: 24px; backdrop-filter: blur(2px); min-width: 0; }
    .board-full-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: clamp(3px, 1.2vw, 8px); width: 100%; aspect-ratio: 1 / 0.9; }
    .board-cell { background: #fff9ef; color: #1f2e2a; aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border-radius: clamp(8px, 4vw, 18px); font-size: clamp(0.7rem, 3vw, 1.1rem); font-weight: bold; cursor: pointer; transition: all 0.05s linear; box-shadow: 0 2px 5px rgba(0,0,0,0.2); }
    .board-cell.marked { background: #ffaa33; transform: scale(0.97); }
    .board-cell.manual-mark { background: #00cc88; transform: scale(0.96); box-shadow: 0 0 0 2px gold; }
    .bingo-letters { display: grid; grid-template-columns: repeat(5,1fr); gap: 4px; margin-bottom: 6px; color: gold; font-size: clamp(0.7rem, 2.5vw, 1rem); text-align: center; font-weight: bold; }
    .fullscreen-icon-only, .lang-btn-icon { position: absolute; top: max(12px, 2.5vh); font-size: clamp(26px, 7vw, 40px); cursor: pointer; z-index: 200; background: transparent !important; border: none !important; color: #ffd966; padding: 6px; width: auto; line-height: 1; text-shadow: 1px 1px 2px rgba(0,0,0,0.5); }
    .fullscreen-icon-only { left: max(12px, 3vw); }
    .lang-btn-icon { right: max(12px, 3vw); }
    .lang-dropdown { position: absolute; top: 65px; right: clamp(10px, 4vw, 20px); background: #1e3a34; border-radius: 24px; padding: 10px; min-width: 210px; max-width: 300px; z-index: 500; max-height: 60vh; overflow-y: auto; box-shadow: 0 8px 20px black; backdrop-filter: blur(8px); }
    .lang-option { background: #2b4b42; color: #ffd966; padding: 10px 14px; margin: 6px 0; border-radius: 40px; cursor: pointer; font-size: 0.9rem; text-align: center; }
    .action-row, .member-buttons, .control-row { display: flex; gap: clamp(12px, 2.5vw, 18px); width: 100%; flex-wrap: wrap; margin-top: 6px; }
    .member-buttons .member-btn { flex: 1; text-align: center; }
    .fullscreen-modal { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(10,31,28,0.98); z-index: 3000; overflow-y: auto; display: flex; align-items: center; justify-content: center; }
    .modal-content { width: 95%; max-width: 550px; margin: auto; background: #1e3a34; padding: 20px; border-radius: 28px; text-align: center; }
    .data-table { width: 100%; border-collapse: collapse; margin: 12px 0; color: #fef9e0; font-size: 0.8rem; }
    .data-table th, .data-table td { padding: 8px 4px; border-bottom: 1px solid #3a6b5e; text-align: left; }
    .compact-scroll { max-height: 55vh; overflow-y: auto; width: 100%; border-radius: 12px; background: #1a332e; padding: 2px; }
    .board-number { background: #0066cc; color: white; padding: 10px 5px; border-radius: 8px !important; text-align: center; cursor: pointer; margin: 5px; display: inline-block; width: 62px; font-weight: bold; font-size: 0.85rem; border: 1.5px solid #ffcc44 !important; box-shadow: 0 2px 4px rgba(0,0,0,0.2); }
    .board-number.selected { background: #ffaa33; color: #1f2e2a; border-color: #ffffff !important; }
    .board-number.disabled { opacity: 0.4; pointer-events: none; background: #555; border-color: #888 !important; }
    .massive-door { background: transparent !important; font-size: 22rem !important; line-height: 1; cursor: pointer; width: 100%; height: auto; display: flex; align-items: center; justify-content: center; text-shadow: 0 0 30px rgba(255,200,80,0.9), 0 0 50px rgba(255,160,50,0.6); animation: doorPulse 2s infinite ease-in-out; border: none !important; transition: 0.05s linear; margin: 0; padding: 0; }
    @keyframes doorPulse { 0% { text-shadow: 0 0 10px #ffaa33, 0 0 20px #ff8822; transform: scale(1); opacity: 0.95;} 50% { text-shadow: 0 0 45px #ffdd88, 0 0 60px #ffaa44; transform: scale(1.02); opacity: 1;} 100% { text-shadow: 0 0 10px #ffaa33, 0 0 20px #ff8822; transform: scale(1); opacity: 0.95;} }
    .search-input { width: 100%; padding: 12px; margin-bottom: 12px; border-radius: 60px; border: none; background: #fef7e0; font-size: 1rem; text-align: center; }
    #boardGrid { max-height: 55vh; overflow-y: auto; display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
    .developer-credit { position: absolute; bottom: 20px; right: 20px; font-size: clamp(13px, 4vw, 20px); font-weight: bold; animation: greenFlash 1.5s infinite; z-index: 100; background: transparent; text-shadow: 1px 1px 0 #004400; }
    @keyframes greenFlash { 0% { color: #aaffaa; } 50% { color: #ffff88; text-shadow: 0 0 5px #00ff00; } 100% { color: #aaffaa; } }
    @media (max-width: 600px) { .massive-door { font-size: 12rem !important; } .board-number { width: 52px; font-size: 0.75rem; } .control-rect-btn { font-size: 1rem !important; padding: 10px 8px !important; } .header-fs-btn { font-size: 20px; padding: 2px 6px; } }
    @media (max-width: 480px) { .massive-door { font-size: 9rem !important; } }
  </style>
</head>
<body>
<div class="container" id="appContainer">
  <div class="page active-page" id="page0">
    <button class="fullscreen-icon-only" id="fullscreenToggle">⛶</button>
    <button class="lang-btn-icon" id="langToggleBtn">🌐</button>
    <div id="langDropdown" class="lang-dropdown" style="display:none;"></div>
    <div style="flex:1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 0;">
      <h1 id="welcomeTitle" style="font-size: clamp(2rem, 8vw, 3.5rem); text-shadow: 3px 3px 0 #0066cc; margin-bottom: 20px;">Miracle Bingo</h1>
      <div class="massive-door" id="startAppBtn">🚪</div>
    </div>
    <div class="developer-credit" id="devCredit">Developer: Assefa Gashaye, 0918203416</div>
  </div>
  <div class="page" id="page1">
    <div class="header-row">
      <button class="member-counter-btn"><span id="memberCount">0</span></button>
      <div class="header-title" id="headerTitleReg">Miracle Bingo</div>
      <button class="header-fs-btn" id="headerFsPage1">⛶</button>
    </div>
    <div class="member-buttons"><div class="member-btn" id="playersTableBtn"><span id="playersCount">0</span> <span id="playersLabel">Players</span></div><div class="member-btn" id="agentsTableBtn"><span id="agentsCount">0</span> <span id="agentsLabel">Agents</span></div><div class="member-btn admin-panel-btn" id="adminPanelBtn">⚙️ Admin</div></div>
    <div class="compact-form">
      <div class="form-group"><label id="fullNameLabel">📛 Full Name</label><input id="userName" class="form-control" placeholder="Full name"></div>
      <div class="form-group"><label id="phoneLabel">📞 Phone</label><input id="playerPhone" class="form-control" placeholder="09xxxxxxxx"></div>
      <div class="form-group"><label id="paymentLabel">💰 Payment (ETB)</label><select id="paymentAmountSelect" class="form-control"><option>10</option><option>20</option><option>50</option><option>100</option></select></div>
      <div class="form-group"><label id="gameAmountLabel">🎮 Game Amount</label><select id="gameAmountSelect" class="form-control"><option>5</option><option>10</option><option>25</option><option>50</option></select></div>
      <div class="form-group"><label id="roundsLabel">🔄 Rounds</label><select id="gameRoundSelect" class="form-control"><option>1</option><option>2</option><option>4</option><option>8</option></select></div>
      <div class="form-group"><label id="roleSelectLabel">🎭 Registered as</label><select id="roleSelect" class="form-control"><option value="player">👤 Player</option><option value="agent">🤝 Agent</option></select></div>
    </div>
    <div class="action-row register-buttons"><div class="action-btn" id="backToWelcomeBtn">◀ Back</div><div class="action-btn" id="boardSelectionBtn">🎲 Board</div><div class="action-btn" id="startGameBtn">Start ▶</div></div>
  </div>
  <div class="page" id="page2">
    <div class="header-row">
      <button class="member-counter-btn"><span id="memberCountGame">0</span></button>
      <div class="header-title" id="gameHeaderTitle">Miracle Bingo</div>
      <button class="header-fs-btn" id="headerFsPage2">⛶</button>
    </div>
    <div id="multiBoardsContainer" style="width:100%; flex:1; min-height:0; overflow:hidden;"></div>
    <div class="stats-row" style="display:flex; gap:clamp(8px, 2vw, 12px); flex-wrap:wrap; margin: 6px 0;"><div class="stat-box"><span id="currentCalledDisplay">---</span></div><div class="rect-btn control-rect-btn" id="roundDisplayBtn" style="flex:0.5;">🔄</div><div class="rect-btn control-rect-btn" id="wonStatsBtn" style="flex:0.5;">🏆</div><select id="boardWinnerSelect" style="background:#fef7e0; border-radius:40px; padding:12px; flex:1.2; font-weight:800;"><option id="checkWinnerOption">Check Winner</option></select></div>
    <div class="caller-history" id="callerHistoryContainer" style="display:flex; gap:6px; overflow-x:auto; padding:8px; background:#1e3a34; border-radius:40px; margin: 4px 0;"></div>
    <div class="control-row"><div class="control-rect-btn" id="notifyWinBtn">🏆 Win</div><div class="control-rect-btn" id="callToggleBtn">🎲 Call</div><div class="control-rect-btn" id="backToRegIconBtn">◀ Back</div><div class="control-rect-btn" id="summaryIconBtn">Next ▶</div></div>
  </div>
  <div class="page" id="page3">
    <div class="header-row">
      <div class="header-title" id="withdrawHeader">Miracle Bingo</div>
      <button class="header-fs-btn" id="headerFsPage3">⛶</button>
    </div>
    <div class="compact-form"><div class="form-group"><label id="paidLabel">💵 Paid</label><input id="paidBalance" class="form-control" readonly></div><div class="form-group"><label id="wonLabel">🏆 Won</label><input id="wonBalanceDisplay" class="form-control" readonly></div><div class="form-group"><label id="commissionLabel">🤝 Commission</label><input id="commissionDisplay" class="form-control" readonly></div><div class="form-group"><label id="rewardLabel">🎁 Reward</label><input id="rewardDisplay" class="form-control" readonly></div><div class="form-group"><label id="jackpotLabel">🎰 Jackpot (hit)</label><input id="jackpotHitDisplay" class="form-control" readonly></div><div class="form-group"><label id="totalBalanceLabel">💰 Total Balance</label><input id="totalBalanceDisplay" class="form-control" readonly></div><div class="form-group"><label id="withdrawLabel">💸 Withdraw Amount</label><input id="withdrawAmount" class="form-control" placeholder="Min 25" type="number"></div></div>
    <div class="action-row withdraw-buttons"><div class="action-btn" id="backToGameFromSummary">◀ Back</div><div class="action-btn" id="withdrawCallBtn">Withdraw</div></div>
  </div>
</div>
<script>
(function(){
  function toggleFullscreen() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
      const docEl = document.documentElement;
      const requestFullscreen = docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.msRequestFullscreen;
      if (requestFullscreen) { requestFullscreen.call(docEl).catch(e => console.warn(e)); }
    } else {
      const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
      if (exitFullscreen) { exitFullscreen.call(document).catch(e => console.warn(e)); }
    }
  }
  document.addEventListener('DOMContentLoaded', function() {
    ['fullscreenToggle', 'headerFsPage1', 'headerFsPage2', 'headerFsPage3'].forEach(id => {
      const btn = document.getElementById(id);
      if(btn) btn.addEventListener('click', toggleFullscreen);
    });
  });
  let currentAudio = null;
  let winnerLoopVideo = null;
  function stopCurrentAudio() { if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; currentAudio = null; } }
  function playSound(src) { stopCurrentAudio(); const audio = new Audio(src); currentAudio = audio; audio.play().catch(e => console.warn(e)); }
  function setPageBackground(imgSrc) { document.body.style.backgroundImage = \\`url('\\${imgSrc}')\\`; document.body.style.backgroundSize = "cover"; document.body.classList.remove("bg-animation-default"); }
  function resetBackgroundToDefault() { document.body.style.backgroundImage = ""; document.body.classList.add("bg-animation-default"); }
  function startWinnerVideoLoop() { if (winnerLoopVideo) { winnerLoopVideo.pause(); winnerLoopVideo = null; } const video = document.createElement("video"); video.src = "video.mp4"; video.loop = true; video.muted = true; video.playsInline = true; video.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:-1;opacity:0.4;pointer-events:none"; document.body.appendChild(video); winnerLoopVideo = video; video.play().catch(e => console.warn(e)); }
  function stopWinnerVideoLoop() { if (winnerLoopVideo) { winnerLoopVideo.pause(); winnerLoopVideo.remove(); winnerLoopVideo = null; } }
  const languages = { en: { name:'English', flag:'🇬🇧', welcomeTitle:'Miracle Bingo', headerTitleReg:'Miracle Bingo', gameHeaderTitle:'Miracle Bingo', withdrawHeader:'Miracle Bingo', playersLabel:'Players', agentsLabel:'Agents', fullNameLabel:'📛 Full Name', phoneLabel:'📞 Phone', paymentLabel:'💰 Payment', gameAmountLabel:'🎮 Game Amount', roundsLabel:'🔄 Rounds', backToWelcomeBtn:'◀ Back', boardSelectionBtn:'🎲 Board', startGameBtn:'Start ▶', checkWinnerOption:'Check Winner', notifyWinBtn:'🏆 Win', callToggleBtn:'🎲 Call', backToRegIconBtn:'◀ Back', summaryIconBtn:'Next ▶', paidLabel:'💵 Paid', wonLabel:'🏆 Won', commissionLabel:'🤝 Commission', rewardLabel:'🎁 Reward', jackpotLabel:'🎰 Jackpot (hit)', totalBalanceLabel:'💰 Total Balance', withdrawLabel:'💸 Withdraw Amount', backToGameFromSummary:'◀ Back', withdrawCallBtn:'Withdraw', stopCall:'Stop', roundText:'Round', roleSelectLabel:'🎭 Registered as', playerOption:'👤 Player', agentOption:'🤝 Agent' } };
  let currentLang = localStorage.getItem('bingo_lang') || 'en';
  function t(key) { return languages[currentLang]?.[key] || languages['en'][key] || key; }
  function updateLanguage(){ const lang=languages[currentLang]; if(!lang) return; Object.keys(lang).forEach(key=>{ let el=document.getElementById(key); if(el && el.tagName!=='SELECT') el.innerText=lang[key]; }); let roleSelect=document.getElementById('roleSelect'); if(roleSelect){ roleSelect.options[0].innerHTML=lang.playerOption||'👤 Player'; roleSelect.options[1].innerHTML=lang.agentOption||'🤝 Agent'; } let checkOpt=document.getElementById('checkWinnerOption'); if(checkOpt) checkOpt.innerText=lang.checkWinnerOption||'Check Winner'; }
  function buildLangDropdown(){ let dd=document.getElementById('langDropdown'); dd.innerHTML=''; Object.entries(languages).forEach(([code,l])=>{ let div=document.createElement('div'); div.className='lang-option'; div.innerHTML=\\`\\${l.flag} \\${l.name}\\`; div.onclick=()=>{ currentLang=code; updateLanguage(); dd.style.display='none'; localStorage.setItem('bingo_lang',code); }; dd.appendChild(div); }); }
  buildLangDropdown(); updateLanguage();
  let users = JSON.parse(localStorage.getItem('bingo_users') || '[]');
  let jackpotAmount = parseFloat(localStorage.getItem('jackpotAmount') || '0');
  let notifications = JSON.parse(localStorage.getItem('bingo_notifications') || '[]');
  let currentUser = null;
  let selectedBoardsArray = [], windowSelectedBoardValues = [];
  let gameActive = false, calledNumbers = [], boards = [], callingInterval = null;
  let currentRound = 1, totalRounds = 1, winnersHistory = [];
  let usedBoardsInSession = new Set();
  let manualMarks = new Map();
  let adminPermissions = JSON.parse(localStorage.getItem('admin_perms') || '{"boardEnabled":true,"withdrawEnabled":true}');
  function saveData() { localStorage.setItem('bingo_users', JSON.stringify(users)); localStorage.setItem('jackpotAmount', jackpotAmount); localStorage.setItem('bingo_notifications', JSON.stringify(notifications)); localStorage.setItem('admin_perms', JSON.stringify(adminPermissions)); updateUI(); }
  function addNotification(msg) { notifications.unshift({ text: msg, time: new Date().toLocaleTimeString() }); if(notifications.length>30) notifications.pop(); saveData(); }
  function showToast(msg) { let d=document.createElement('div'); d.style.cssText='position:fixed;bottom:80px;left:20px;right:20px;background:#111;color:#8f8;padding:12px;border-radius:40px;z-index:9999;text-align:center;'; d.innerText=msg; document.body.appendChild(d); setTimeout(()=>d.remove(),1500); }
  function updateUI() { document.getElementById('memberCount').innerText = users.length; document.getElementById('memberCountGame').innerText = users.length; let playersCount = users.filter(u=>u.type==='player').length; let agentsCount = users.filter(u=>u.type==='agent').length; document.getElementById('playersCount').innerHTML = \\`\\${playersCount} \\`; document.getElementById('agentsCount').innerHTML = \\`\\${agentsCount} \\`; if(currentUser){ let total = (currentUser.paidBalance||0)+(currentUser.wonBalance||0)+(currentUser.totalCommission||0)+(currentUser.rewardPoints||0)+(currentUser.jackpotHit||0); document.getElementById('paidBalance').value = (currentUser.paidBalance||0).toFixed(2); document.getElementById('wonBalanceDisplay').value = (currentUser.wonBalance||0).toFixed(2); document.getElementById('commissionDisplay').value = (currentUser.totalCommission||0).toFixed(2); document.getElementById('rewardDisplay').value = (currentUser.rewardPoints||0).toFixed(2); document.getElementById('jackpotHitDisplay').value = (currentUser.jackpotHit||0).toFixed(2); document.getElementById('totalBalanceDisplay').value = total.toFixed(2); } document.getElementById('roundDisplayBtn').innerHTML = \\`🔄 \\${currentRound}/\\${totalRounds}\\`; }
  function generateBoard(centerNum) { let ranges=[[1,15],[16,30],[31,45],[46,60],[61,75]]; let board=Array(5).fill().map(()=>Array(5)); for(let c=0;c<5;c++){ let nums=new Set(); while(nums.size<5){ let r=Math.floor(Math.random()*(ranges[c][1]-ranges[c][0]+1))+ranges[c][0]; nums.add(r); } [...nums].forEach((v,i)=> board[i][c]=v); } board[2][2]=centerNum; return board; }
  function renderBoards(){ let container=document.getElementById('multiBoardsContainer'); container.innerHTML=''; let carousel=document.createElement('div'); carousel.className='boards-carousel'; boards.forEach((board,idx)=>{ let boardDiv=document.createElement('div'); boardDiv.className='single-board'; boardDiv.innerHTML=\\`<div class="bingo-letters"><div>B</div><div>I</div><div>N</div><div>G</div><div>O</div></div><div class="board-full-grid" id="grid-\\${idx}"></div>\\`; let grid=boardDiv.querySelector(\\`#grid-\\${idx}\\`); for(let i=0;i<5;i++) for(let j=0;j<5;j++){ let val=board[i][j]; let cell=document.createElement('div'); cell.className='board-cell'; if(i===2&&j===2){ cell.innerHTML=\\`🎯\\${val}\\`; cell.style.background='#ffaa33'; } else { cell.innerHTML=val; } let cellKey=\\`\\${idx}-\\${i}-\\${j}\\`; if(manualMarks.has(cellKey)) cell.classList.add('manual-mark'); cell.onclick=(e)=>{ e.stopPropagation(); if(!gameActive) return; if(cell.classList.contains('manual-mark')){ cell.classList.remove('manual-mark'); manualMarks.delete(cellKey); } else { cell.classList.add('manual-mark'); manualMarks.set(cellKey,true); } }; grid.appendChild(cell); } carousel.appendChild(boardDiv); }); container.appendChild(carousel); }
  function initGame(selectedNums) { if(!selectedNums.length) return false; if(currentUser?.type==='player') { let cost = currentUser.gameAmount || 10; if((currentUser.balance||0)<cost){ showToast('Insufficient balance'); return false; } currentUser.balance-=cost; currentUser.paidBalance=(currentUser.paidBalance||0)+cost; jackpotAmount+=cost; saveData(); } boards=[]; manualMarks.clear(); selectedNums.forEach(s=>boards.push(generateBoard(s))); gameActive=true; calledNumbers=[]; renderBoards(); let sel=document.getElementById('boardWinnerSelect'); sel.innerHTML=\\`<option>\\${t('checkWinnerOption')}</option>\\`; selectedNums.forEach((b,i)=> sel.innerHTML+=\\`<option value="\\${i}">Board \\${b}</option>\\`); addNotification(\`Game started\`); playSound("started.mp3"); return true; }
  document.getElementById('startAppBtn').onclick = () => { playSound("login.mp3"); setPageBackground("drink.jpg"); if(!currentUser) window.createUserFromRegister(); else switchPage('page1'); };
  document.getElementById('boardSelectionBtn').onclick = () => { playSound("shuffle.mp3"); if(!adminPermissions.boardEnabled && currentUser?.type!=='admin'){ showToast('Board selection disabled by admin'); return; } if(currentUser && currentUser.boardLocked && currentUser.type!=='admin'){ showToast('Your board selection is locked'); return; } if(currentUser?.type==='player' && (currentUser.balance||0) < (currentUser.gameAmount||10)){ showToast(\\`⚠️ Balance (\\${currentUser.balance||0} ETB) less than game amount (\\${currentUser.gameAmount} ETB).\\`); } let modal=document.createElement('div'); modal.className='fullscreen-modal'; modal.innerHTML=\\`<div class="modal-content" style="max-width:90%;"><button class="close-overlay">✖</button><h3>Select Boards (1-1000)</h3><input type="text" id="boardSearchInput" class="search-input" placeholder="🔍 Search..."><div id="summarySel