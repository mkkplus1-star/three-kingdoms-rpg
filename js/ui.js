/* ============================================================
   삼국지 · 장수열전 — UI
   ============================================================ */
(function (global) {
  'use strict';
  const D = global.DATA, E = global.E, C = global.C, A = global.A;
  const UI = {};
  UI.screen = 'title';
  UI.place = 'court';
  UI.tab = 'overview';
  UI.mapSel = null;
  UI.busy = false;

  /* ---------------- 사운드 ---------------- */
  const Snd = {
    ctx: null, on: true, bgmTimer: null,
    init: function () {
      if (this.ctx) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) { this.ctx = null; }
    },
    tone: function (freq, dur, type, gain, slideTo) {
      if (!this.on || !this.ctx) return;
      try {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = type || 'sine'; o.frequency.value = freq;
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + dur);
        g.gain.value = gain || 0.05;
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        o.connect(g); g.connect(this.ctx.destination);
        o.start(); o.stop(this.ctx.currentTime + dur);
      } catch (e) { }
    },
    noise: function (dur, gain, freq) {
      if (!this.on || !this.ctx) return;
      try {
        const rate = this.ctx.sampleRate, len = Math.floor(rate * dur);
        const buf = this.ctx.createBuffer(1, len, rate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
        const src = this.ctx.createBufferSource(); src.buffer = buf;
        const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq || 1800; bp.Q.value = 1.2;
        const g = this.ctx.createGain(); g.gain.value = gain || 0.08;
        src.connect(bp); bp.connect(g); g.connect(this.ctx.destination);
        src.start();
      } catch (e) { }
    },
    sfx: function (name) {
      this.init();
      if (!this.on) return;
      switch (name) {
        case 'click': this.tone(520, 0.06, 'triangle', 0.03); break;
        case 'sword': this.noise(0.18, 0.12, 2400); this.tone(180, 0.12, 'sawtooth', 0.05, 90); break;
        case 'drum': this.tone(70, 0.35, 'sine', 0.18, 45); break;
        case 'gong': this.tone(196, 1.4, 'sine', 0.07, 180); this.tone(294, 1.2, 'sine', 0.04, 270); break;
        case 'coin': this.tone(880, 0.08, 'square', 0.03); setTimeout(() => this.tone(1320, 0.1, 'square', 0.025), 70); break;
        case 'death': this.tone(110, 1.8, 'sine', 0.09, 55); break;
        case 'win': this.tone(392, 0.25, 'triangle', 0.06); setTimeout(() => this.tone(523, 0.3, 'triangle', 0.06), 180); setTimeout(() => this.tone(659, 0.5, 'triangle', 0.06), 380); break;
        case 'lose': this.tone(220, 0.5, 'sine', 0.07, 110); break;
        case 'open': this.tone(330, 0.12, 'triangle', 0.035, 440); break;
        case 'bad': this.tone(140, 0.25, 'square', 0.05, 90); break;
      }
    },
    toggle: function () {
      this.on = !this.on;
      if (!this.on) this.stopBgm();
      try { localStorage.setItem('tg_sound', this.on ? '1' : '0'); } catch (e) { }
      return this.on;
    },
    startBgm: function () {
      if (!this.ctx || !this.on) return;
      this.stopBgm();
      const scale = [220, 247, 262, 294, 330, 392, 440];
      const step = () => {
        if (!this.on) return;
        const f = scale[Math.floor(Math.random() * scale.length)];
        this.tone(f, 1.4, 'sine', 0.012);
        this.bgmTimer = setTimeout(step, 2600 + Math.random() * 2400);
      };
      step();
    },
    stopBgm: function () { if (this.bgmTimer) { clearTimeout(this.bgmTimer); this.bgmTimer = null; } }
  };
  UI.sfx = function (n) { Snd.sfx(n); };
  UI.soundOn = function () { return Snd.on; };

  /* ---------------- 유틸 ---------------- */
  const $ = function (sel) { return document.querySelector(sel); };
  const $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  UI.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const esc = UI.esc;
  function pct(v, max) { return E.clamp(Math.round(v / max * 100), 0, 100) + '%'; }
  UI.pct = pct;

  /* ---------------- 화면 ---------------- */
  UI.show = function (name) {
    UI.screen = name;
    $$('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById('screen-' + name);
    if (el) el.classList.add('active');
    const inGame = !!E.state && name !== 'title' && name !== 'create' && name !== 'end';
    $('#hud').classList.toggle('hidden', !inGame);
    $('#logbar').classList.toggle('hidden', !inGame);
    window.scrollTo(0, 0);
  };

  /* ---------------- HUD ---------------- */
  UI.renderHUD = function () {
    const s = E.state;
    if (!s) return;
    const p = s.player;
    $('#hud-era').textContent = D.eraName(s.year);
    $('#hud-ym').textContent = s.year + '년 ' + s.month + '월';
    const apEl = $('#hud-ap');
    apEl.innerHTML = '행동 <b>' + s.ap + '</b>/' + (p.apMax || 3);
    apEl.classList.toggle('empty', s.ap === 0);
    const fEl = $('#hud-focus');
    if (fEl) {
      const st = E.focusState();
      const cur = st.current ? E.focusDef(st.current) : null;
      if (cur) {
        fEl.innerHTML = '중점 <b>' + E.focusProgressPct() + '%</b>';
        fEl.title = cur.name + ' 진행 중 — 눌러서 천하 정세 보기';
      } else {
        fEl.innerHTML = '중점 <b>' + st.points + '</b>';
        fEl.title = '중점 포인트 ' + st.points + ' — 눌러서 천하 정세 보기';
      }
    }
    $('#hud-title').textContent = E.rankName();
    $('#hud-name').textContent = p.name;

    // 수치 변화 피드백: 값이 바뀌면 칸이 튀고 증감분이 잠깐 떠오른다
    const cur = {gold:Math.round(p.gold), food:Math.round(p.food), troops:p.troops, hp:Math.round(p.hp), fame:Math.round(p.fame)};
    const prev = UI._prevHud;
    const rawD = k => prev ? cur[k] - prev[k] : 0;
    // 직후에 모달이 열려 다시 그려져도 증감분이 사라지지 않게 잠깐 붙잡아 둔다
    const now = Date.now();
    if(!UI._hold) UI._hold = {};
    ['gold','food','troops','hp','fame'].forEach(function(k){
      const v = rawD(k);
      if(v) UI._hold[k] = { v: v, ts: now };
    });
    const d = function(k){
      const h = UI._hold[k];
      if(h && now - h.ts < 1800 && rawD(k) === 0) return h.v;
      return rawD(k);
    };
    UI.setRes = function(sel, val, delta){
      const b = $(sel); if(!b) return;
      b.textContent = val;
      const host = b.parentElement;
      const old = host.querySelector('.d');
      if(old) old.remove();
      host.classList.remove('up','down');
      if(delta){
        void host.offsetWidth;
        host.classList.add(delta > 0 ? 'up' : 'down');
        const em = document.createElement('em');
        em.className = 'd ' + (delta > 0 ? 'up' : 'down');
        em.textContent = (delta > 0 ? '+' : '−') + Math.abs(delta).toLocaleString();
        host.appendChild(em);
      }
    };
    UI.setRes('#res-gold', Math.round(p.gold).toLocaleString(), d('gold'));
    UI.setRes('#res-food', Math.round(p.food).toLocaleString(), d('food'));
    UI.setRes('#res-troops', p.troops.toLocaleString(), d('troops'));
    $('#res-morale').textContent = Math.round(p.morale);
    const hpDelta = d('hp');
    if(hpDelta){ const host = $('#val-hp').parentElement; host.classList.remove('hp-up','hp-down'); void host.offsetWidth; host.classList.add(hpDelta>0?'hp-up':'hp-down'); }
    UI._prevHud = cur;
    const goldEl = $('#res-gold');
    goldEl.parentElement.classList.toggle('low', p.gold < 50);
    $('#res-food').parentElement.classList.toggle('low', p.food < 10);
    $('#bar-hp').style.width = pct(p.hp, p.maxHp);
    $('#val-hp').textContent = Math.round(p.hp);
    $('#bar-fame').style.width = pct(p.fame, 100);
    $('#val-fame').textContent = Math.round(p.fame);
    $('#bar-infamy').style.width = pct(p.infamy, 100);
    $('#val-infamy').textContent = Math.round(p.infamy);
    $('#btn-sound').classList.toggle('off', !Snd.on);
    $$('.navbtn[data-nav]').forEach(b => {
      if (b.dataset.nav === UI.screen) b.classList.add('active'); else b.classList.remove('active');
    });
  };

  UI.renderLogbar = function () {
    const s = E.state;
    if (!s) return;
    const last = s.log.slice(-2);
    $('#logbar').innerHTML = last.map((l, i) => '<div class="line' + (i === last.length - 1 ? ' latest' : '') + '">' + (i === 0 ? '<span class="dim">…</span> ' : '') + esc(l.t) + '</div>').join('');
  };

  /* ---------------- 타이틀 ---------------- */
  UI.renderTitle = function () {
    const hasSave = E.hasAnySave();
    const saves = E.listSaves().filter(x => !x.empty);
    const latest = saves.sort((a, b) => (b.at || 0) - (a.at || 0))[0];
    UI.show('title');
    $('#screen-title').innerHTML =
      '<div class="title-wrap">' +
      '<div class="title-copy">' +
      '<div class="eyebrow">三國志 · 將帥列傳</div>' +
      '<h1 class="title-main">삼국지<br><span class="accent">장수열전</span></h1>' +
      '<div class="title-sub">한 사람의 장수로, 이 난세를 살아남아라</div>' +
      '<p class="title-desc">184년 황건적의 난. 천하는 곧 피로 물들 것이다. 너는 이름 없는 한 사람이다. 칼을 들든, 책을 들든, 사람을 얻든 — 이 역사의 어느 자리에 서겠는가.</p>' +
      '<div class="title-btns">' +
      (hasSave && latest ? '<button class="btn primary" data-act="continue">이어하기 — ' + esc(latest.name) + ' · ' + latest.year + '년 ' + latest.month + '월</button>' : '') +
      '<button class="btn ' + (hasSave ? '' : 'primary') + '" data-act="newgame">새 게임 시작</button>' +
      '<button class="btn ghost small" data-act="intro">게임 소개 · 조작법</button>' +
      '</div>' +
      '<div class="title-foot">ver 2.0 · 전략 중점 · 인연 · 수시 이벤트 · 저장은 브라우저에 남습니다</div>' +
      '</div>' +
      '<div class="title-art">' + UI.titleArt() + '</div>' +
      '</div>';
    UI.bindTitle();
  };

  UI.titleArt = function () {
    return '<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2318"/><stop offset=".5" stop-color="#1e1710"/><stop offset="1" stop-color="#0f0c09"/></linearGradient>' +
      '<radialGradient id="moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f4e6c4" stop-opacity=".9"/><stop offset=".55" stop-color="#e6cf9f" stop-opacity=".35"/><stop offset="1" stop-color="#e0c78c" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="mt1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2016"/><stop offset="1" stop-color="#15100b"/></linearGradient>' +
      '<linearGradient id="mt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a140e"/><stop offset="1" stop-color="#0a0806"/></linearGradient>' +
      '<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8b25e" stop-opacity=".1"/><stop offset=".5" stop-color="#d8b25e" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<rect width="600" height="500" fill="url(#sky)"/>' +
      '<circle cx="418" cy="126" r="150" fill="url(#moon)"/>' +
      '<circle cx="418" cy="126" r="46" fill="#f4e7c6" opacity=".92"/>' +
      '<circle cx="418" cy="126" r="104" fill="none" stroke="#e8d6a8" stroke-opacity=".12"/>' +
      // 원경 산맥
      '<path d="M0 300 L64 232 L118 270 L188 188 L248 262 L304 218 L368 278 L428 236 L498 290 L558 250 L600 274 L600 500 L0 500 Z" fill="url(#mt1)" opacity=".9"/>' +
      '<path d="M0 352 L58 310 L136 346 L208 296 L288 344 L358 310 L438 354 L518 318 L600 350 L600 500 L0 500 Z" fill="url(#mt2)"/>' +
      // 옅은 수직 제목
      '<g opacity=".5" font-family="Pretendard,sans-serif" font-size="19" fill="#c9a961" letter-spacing="6">' +
      '<text x="42" y="96">亂</text><text x="42" y="128">世</text><text x="42" y="160">英</text><text x="42" y="192">雄</text>' +
      '</g>' +
      '<line x1="36" y1="210" x2="36" y2="276" stroke="#c9a961" stroke-opacity=".35" stroke-width="1"/>' +
      // 성벽과 깃발
      '<g opacity=".92">' +
      '<path d="M0 452 H214 V500 H0 Z" fill="#070504"/>' +
      '<path d="M0 436 h22 v16 h16 v-16 h22 v16 h16 v-16 h22 v16 h16 v-16 h22 v16 h16 v-16 h22 v80 H0 Z" fill="#0a0705"/>' +
      '<rect x="78" y="462" width="34" height="38" fill="#000"/>' +
      '<path d="M196 500 l3 -104 h7 l-2 104z" fill="#2a2016"/>' +
      '<path d="M204 398 q40 6 44 30 q-30 12 -44 30 z" fill="#9c3529" opacity=".95"/>' +
      '<path d="M204 398 q40 6 44 30" stroke="#c05a48" stroke-opacity=".3" fill="none" stroke-width="1"/>' +
      '</g>' +
      // 언덕
      '<path d="M0 470 Q120 440 250 460 T600 448 L600 500 L0 500 Z" fill="#050403"/>' +
      // 장수 실루엣
      '<g fill="#040302">' +
      '<circle cx="466" cy="368" r="9.5"/>' +
      '<path d="M466 378 l7 4 l5 26 l-4 30 h-6 l-2 -26 -2 26 h-6 l-4 -30 l4 -26z"/>' +
      '<path d="M459 382 q-16 14 -26 44 q16 -8 26 -18z" opacity=".95"/>' +
      '<path d="M474 384 q10 16 12 40 q-10 -10 -14 -22z" opacity=".9"/>' +
      '<path d="M489 322 l-3 126" stroke="#040302" stroke-width="2.6" fill="none"/>' +
      '<path d="M486 322 l4 -26 l5 26 z"/>' +
      '<path d="M480 404 q-30 26 -44 64 q30 -16 46 -40z" opacity=".85"/>' +
      '</g>' +
      // 안개와 붓터치
      '<rect x="0" y="430" width="600" height="70" fill="#050403" opacity=".55"/>' +
      '<g stroke="#d8b25e" stroke-opacity=".1" fill="none" stroke-width="1">' +
      '<path d="M24 486 q70 -16 140 -2"/><path d="M300 490 q90 -14 170 -2"/>' +
      '</g>' +
      '<rect width="600" height="500" fill="url(#fade)"/>' +
      '</svg>';
  };

  UI.bindTitle = function () {
    $$('#screen-title [data-act]').forEach(b => {
      b.addEventListener('click', function () {
        UI.sfx('click');
        const act = b.dataset.act;
        if (act === 'newgame') UI.renderCreate();
        else if (act === 'continue') UI.showSaves(true);
        else if (act === 'intro') UI.introModal();
      });
    });
  };

  /* ---------------- 게임 소개 ---------------- */
  UI.introModal = function () {
    UI.modal({
      title: '이 게임에 대하여',
      eyebrow: '三國志 · 將帥列傳',
      html: '<p>184년, 황건적의 난. 너는 이름 없는 한 사람으로 시작한다. 매달 세 번의 행동으로 살아남아야 한다.</p>' +
        '<p><b class="gold">다섯 개의 문</b><br>· <b>내정</b>: 임무 · 등용 · 출세 · 통치 · 외교<br>· <b>군비</b>: 수련 · 모병 · 부대 훈련 · 일기토 · 무예 시합<br>· <b>인연</b>: 인연 맺기 · 이름난 인물 찾아가기 · 의뢰 · 신분<br>· <b>생활</b>: 군량 · 병기 · 교역 · 가족 · 휴식<br>· <b>출정</b>: 출진 · 이동 · 자객 · 천하 정세</p>' +
        '<p><b class="gold">천하 정세와 전략 중점</b><br>· 세력 판도·안정도·민심·국방력 게이지를 보며 큰 그림을 그린다.<br>· <b>전략 중점</b>을 세우면 매달 조금씩 이루어지고, 완료하면 병력·재정·전투에 영구한 힘이 붙는다.</p>' +
        '<p><b class="gold">인연</b><br>· 조조·유비·관우·제갈량·주유 등 실존 인물을 만나 호감을 쌓으면 <b>알음 → 친우 → 막역지우 → 생사지교</b>로 깊어진다.<br>· 인연이 깊으면 원조(병력·금·군량)와 지원군, 전용 이벤트가 따라온다. 그가 좋아하는 화법을 골라야 한다.</p>' +
        '<p><b class="gold">주의</b><br>무리한 전투와 모반은 여전히 위험하다. 그러나 초반의 자금·군량·체력은 넉넉해졌고, 포로와 부상의 위험도 낮아졌다.</p>' +
        '<p class="dim small">단축키: 1~5 허브 이동 · T 천하 정세 · M 지도 · C 인물 · Space 다음 달</p>',
      actions: [{ label: '알겠다', cls: 'primary', run: function () { UI.closeModal(); } }]
    });
  };

  /* ---------------- 캐릭터 생성 ---------------- */
  UI.create = { origin: 'noble', stats: { might: 0, intel: 0, politics: 0, charm: 0, command: 0 }, points: 30, name: '', gender: 'm', age: 22, city: 'luoyang', mode: 'custom', presetId: null };

  UI.renderCreate = function () {
    UI.show('create');
    const c = UI.create;
    const modeBtns = '<div class="mode-switch">' +
      '<button class="' + (c.mode === 'custom' ? 'on' : '') + '" data-mode="custom">나만의 장수</button>' +
      '<button class="' + (c.mode === 'preset' ? 'on' : '') + '" data-mode="preset">실존 인물로 살기</button>' +
      '</div>';
    if (c.mode === 'preset') {
      const sel = D.presets.find(p => p.id === c.presetId);
      $('#screen-create').innerHTML =
        '<div class="create-wrap">' +
        '<div class="create-head"><h2>누구로 살아볼까</h2><p>역사 속 인물의 몸으로, 그 시대의 갈림길에 서본다.</p>' + modeBtns + '</div>' +
        '<div class="preset-grid">' + D.presets.map(p => {
          const ch = D.chars.find(x => x.id === p.charId);
          return '<button class="preset-card' + (c.presetId === p.id ? ' sel' : '') + '" data-preset="' + p.id + '">' +
            '<div class="pc-top"><span class="pc-name">' + p.name + '</span><span class="pc-hanja">' + (ch ? ch.hanja : '') + '</span></div>' +
            '<div class="pc-tag">' + (p.tagline || '') + '</div>' +
            '<div class="pc-meta"><span class="pill ' + (p.difficulty === '쉬움' ? 'green' : p.difficulty === '보통' ? 'gold' : 'red') + '">' + p.difficulty + '</span>' +
            '<span class="pc-year">' + p.year + '년 ' + p.month + '월</span></div>' +
            '</button>';
        }).join('') + '</div>' +
        (sel ? UI.presetDetail(sel) : '<div class="panel mt14"><div class="empty-note">인물을 골라 그 시대를 살아보시오</div></div>') +
        '<div class="create-actions"><button class="btn" data-act="back">돌아가기</button>' +
        (sel ? '<button class="btn primary" data-act="startPreset">' + sel.name + '(으)로 살아간다</button>' : '<button class="btn primary" disabled>인물을 고르시오</button>') +
        '</div></div>';
      UI.bindCreate();
      return;
    }
    const origin = D.origins.find(o => o.id === c.origin);
    const base = { might: 30, intel: 30, politics: 30, charm: 30, command: 30 };
    const stats = {};
    for (const k in base) stats[k] = base[k] + (origin.stats[k] || 0) + c.stats[k];
    const hp = 100 + Math.round((stats.might + stats.command) / 10);
    const cityOptions = ['luoyang', 'changan', 'ye', 'xuchang', 'xiapi', 'chengdu', 'jianye', 'wuwei'];

    $('#screen-create').innerHTML =
      '<div class="create-wrap">' +
      '<div class="create-head"><h2>장수를 만들다</h2><p>난세에 남을 이름 하나. 당신은 누구인가.</p>' + modeBtns + '</div>' +
      '<div class="create-grid">' +
      // 왼쪽
      '<div>' +
      '<div class="panel mb14">' +
      '<div class="panel-title">출신</div>' +
      '<div class="origins" id="origins">' + D.origins.map(o =>
        '<button class="origin' + (o.id === c.origin ? ' sel' : '') + '" data-origin="' + o.id + '">' +
        '<b>' + o.name + '</b><span>' + o.desc + '</span></button>').join('') + '</div>' +
      '<div class="hint mt10">' + esc(origin.quote) + '</div>' +
      '</div>' +
      '<div class="panel">' +
      '<div class="panel-title">능력치 배분</div>' +
      '<div class="stat-alloc" id="statAlloc">' +
      ['might', 'intel', 'politics', 'charm', 'command'].map(k =>
        '<div class="stat-row"><span class="sname">' + E.statLabel[k] + '</span>' +
        '<div class="sbar"><i style="width:' + pct(stats[k], 100) + '"></i></div>' +
        '<div class="sval"><button class="sbtn" data-stat="' + k + '" data-dir="-1">−</button><b>' + stats[k] + '</b><button class="sbtn" data-stat="' + k + '" data-dir="1">+</button></div></div>').join('') +
      '</div>' +
      '<div class="points-left">남은 점수 <b id="pointsLeft">' + c.points + '</b> / 30</div>' +
      '<div class="hint">출신 보정이 이미 포함되어 있습니다. 한 능력치는 85를 넘을 수 없습니다.</div>' +
      '</div>' +
      '</div>' +
      // 오른쪽
      '<div>' +
      '<div class="panel mb14">' +
      '<div class="panel-title">이름과 출발</div>' +
      '<div class="field"><label>이름</label><input type="text" id="pname" maxlength="8" placeholder="예: 이정재" value="' + esc(c.name) + '"></div>' +
      '<div class="field"><label>성별</label><div class="flex gap6">' +
      '<button class="btn small ' + (c.gender === 'm' ? 'primary' : '') + '" data-gender="m">남</button>' +
      '<button class="btn small ' + (c.gender === 'f' ? 'primary' : '') + '" data-gender="f">여</button></div></div>' +
      '<div class="field"><label>나이</label><div class="flex gap6">' +
      [18, 22, 26, 30].map(a => '<button class="btn small ' + (c.age === a ? 'primary' : '') + '" data-age="' + a + '">' + a + '세</button>').join('') + '</div></div>' +
      '<div class="field"><label>시작 도시</label><select id="startCity">' +
      cityOptions.map(id => '<option value="' + id + '"' + (c.city === id ? ' selected' : '') + '>' + E.cityDef(id).name + ' — ' + E.cityDef(id).region + '</option>').join('') +
      '</select><div class="hint">도시마다 풍경과 사정이 다릅니다. 낙양은 천자의 도읍, 성도는 풍요의 땅.</div></div>' +
      '<div class="name-preview"><div class="np-name" id="npName">' + esc(c.name || '이름 없음') + '</div><div class="np-title">' + origin.name + ' · ' + origin.startTitle + '</div></div>' +
      '<div class="derived mt14">' +
      '<div><span>체력</span><b>' + hp + '</b></div><div><span>자금</span><b>' + origin.gold + '금</b></div>' +
      '<div><span>병량</span><b>' + origin.food + '섬</b></div><div><span>명성</span><b>' + origin.fame + '</b></div>' +
      '<div><span>악명</span><b>' + origin.infamy + '</b></div><div><span>수명</span><b>알 수 없음</b></div>' +
      '</div>' +
      '</div>' +
      '<div class="panel tight"><div class="panel-title">특성</div><div class="flex gap6 wrap">' + origin.traits.map(t => '<span class="tag gold">' + t + '</span>').join('') + '</div>' +
      '<div class="hint mt6">' + esc(origin.quote) + '</div></div>' +
      '<div class="create-actions">' +
      '<button class="btn" data-act="back">돌아가기</button>' +
      '<button class="btn primary" data-act="start">이 사람으로 살아간다</button>' +
      '</div>' +
      '</div>' +
      '</div></div>';
    UI.bindCreate();
  };

  UI.presetDetail = function (p) {
    const ch = D.chars.find(x => x.id === p.charId);
    return '<div class="panel mt14 preset-detail">' +
      '<div class="panel-title">' + p.name + ' · ' + p.year + '년 ' + p.month + '월 · ' + E.cityDef(p.city).name + '</div>' +
      '<p class="quote">"' + (ch ? ch.quote : '') + '"</p>' +
      '<p class="small" style="line-height:1.9">' + p.intro + '</p>' +
      '<div class="derived mt10" style="grid-template-columns:repeat(3,1fr)">' +
      ['might', 'intel', 'politics', 'charm', 'command'].map(k => '<div><span>' + E.statLabel[k] + '</span><b>' + ch.stats[k] + '</b></div>').join('') +
      '<div><span>세력</span><b>' + E.factionName(p.faction) + '</b></div>' +
      '<div><span>병력</span><b>' + (p.troops || 0).toLocaleString() + '</b></div>' +
      '<div><span>자금</span><b>' + p.gold + '금</b></div>' +
      '<div><span>명성</span><b>' + p.fame + '</b></div>' +
      '<div><span>신분</span><b>' + p.title + '</b></div>' +
      '</div>' +
      '<div class="hint mt10">역사는 이미 흘렀다. 이제 그 위에 당신의 선택이 더해진다. 사망 연도는 역사와 달라질 수 있다.</div>' +
      '</div>';
  };

  UI.bindCreate = function () {
    const c = UI.create;
    $$('#screen-create [data-mode]').forEach(b => b.addEventListener('click', function () {
      UI.sfx('click'); UI.create.mode = b.dataset.mode; UI.renderCreate();
    }));
    $$('#screen-create [data-preset]').forEach(b => b.addEventListener('click', function () {
      UI.sfx('click'); UI.create.presetId = b.dataset.preset; UI.renderCreate();
    }));
    $$('#origins .origin').forEach(b => b.addEventListener('click', function () {
      UI.sfx('click');
      c.origin = b.dataset.origin;
      c.stats = { might: 0, intel: 0, politics: 0, charm: 0, command: 0 };
      c.points = 30;
      UI.renderCreate();
    }));
    $$('#statAlloc .sbtn').forEach(b => b.addEventListener('click', function () {
      const k = b.dataset.stat, dir = parseInt(b.dataset.dir, 10);
      const origin = D.origins.find(o => o.id === c.origin);
      const cur = 30 + (origin.stats[k] || 0) + c.stats[k];
      if (dir > 0 && (c.points <= 0 || cur >= 85)) return;
      if (dir < 0 && c.stats[k] <= 0) return;
      UI.sfx('click');
      c.stats[k] += dir;
      c.points -= dir;
      UI.renderCreate();
    }));
    $$('#screen-create [data-gender]').forEach(b => b.addEventListener('click', function () { c.gender = b.dataset.gender; UI.sfx('click'); UI.renderCreate(); }));
    $$('#screen-create [data-age]').forEach(b => b.addEventListener('click', function () { c.age = parseInt(b.dataset.age, 10); UI.sfx('click'); UI.renderCreate(); }));
    const nameInput = $('#pname');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        c.name = nameInput.value.trim();
        const np = $('#npName');
        if (np) np.textContent = c.name || '이름 없음';
      });
    }
    const sc = $('#startCity');
    if (sc) sc.addEventListener('change', function () { c.city = sc.value; });
    $$('#screen-create [data-act]').forEach(b => b.addEventListener('click', function () {
      if (b.dataset.act === 'back') { UI.sfx('click'); UI.renderTitle(); return; }
      if (b.dataset.act === 'startPreset') {
        if (!c.presetId) return;
        UI.sfx('gong');
        E.newGame({ preset: c.presetId });
        UI.show('city'); UI.place = 'court'; UI.renderAll();
        setTimeout(function () { UI.processPending(); }, 300);
        return;
      }
      if (b.dataset.act === 'start') {
        if (!c.name) { UI.toast('이름을 지어주세요', 'bad'); if (nameInput) nameInput.focus(); return; }
        if (c.name.length > 8) { UI.toast('이름은 8자 이내', 'bad'); return; }
        UI.sfx('gong');
        E.newGame({ name: c.name, gender: c.gender, age: c.age, originId: c.origin, stats: c.stats, city: c.city });
        UI.show('city');
        UI.place = 'court';
        UI.renderAll();
        setTimeout(function () { UI.processPending(); }, 250);
      }
    }));
  };

  /* ---------------- 도시 화면 ---------------- */
  /* ---------------- 도시 화면 ---------------- */
  UI.renderCity = function () {
    const s = E.state, p = s.player;
    const city = E.city(p.cityId);
    const cd = E.cityDef(p.cityId);
    const place = D.places.find(x => x.id === UI.place) || D.places[0];
    const npcs = E.npcAt(p.cityId);
    const ownerF = D.factions[city.owner] || D.factions.neutral;
    const news = s.world.news.slice(0, 2);

    $('#screen-city').innerHTML =
      '<div class="city-wrap">' +
      '<aside class="places">' + D.places.map(pl =>
        '<button class="place' + (pl.id === UI.place ? ' sel' : '') + '" data-place="' + pl.id + '">' +
        '<span class="picon">' + pl.icon + '</span><span class="ptxt"><b>' + pl.name + '</b><span>' + pl.sub + '</span></span></button>').join('') +
      '<div class="place-foot">단축키 1~5</div></aside>' +
      '<section class="scene"><span class="scene-mark">' + cd.hanja + '</span>' +
      '<div class="scene-head"><div><h2>' + cd.name + ' · ' + place.name + '</h2><div class="sub">' + place.sub + ' · ' + E.eraString(s) + ' · ' + E.factionName(city.owner) + '</div></div>' +
      '<div class="flex gap6"><button class="btn small" data-act="advance">한 달 보내기 ▸</button></div></div>' +
      '<div class="city-stats">' +
      '<span><i>兵</i><b>' + city.troops.toLocaleString() + '</b></span>' +
      '<span><i>壁</i><b>' + city.walls + '</b></span>' +
      '<span><i>心</i><b>' + city.order + '</b></span>' +
      '<span><i>治</i><b>' + city.dev + '</b></span>' +
      '<span><i>産</i><b>' + cd.specialty + '</b></span>' +
      '<span><i>米</i><b>' + E.foodPrice(p.cityId) + '금</b></span>' +
      '</div>' +
      '<div class="scene-body">' + UI.placeContent(place.id, cd, city, npcs) + '</div>' +
      '</section>' +
      '<aside class="city-side">' +
      UI.adviceCard() +
      UI.strategyCard() +
      '<div class="city-card"><h3>이곳의 인물 <span class="owner">' + npcs.length + '명</span></h3><div class="npc-list">' +
      (npcs.length ? npcs.slice(0, 5).map(c => {
        const aff = E.affection(c.id);
        const lv = E.bondLevel(c.id);
        const isSpouse = p.spouseId === c.id;
        return '<button class="npc" data-npc="' + c.id + '"><span class="nava">' + esc(c.name.slice(0, 1)) + '</span><span class="ninfo"><span class="nname">' + c.name + (isSpouse ? ' ♡' : '') + '</span><span class="nrole">' + (c.title || '') + ' · ' + E.factionName(s.world.chars[c.id].faction) + '</span></span><span class="aff" style="color:' + lv.color + '">' + lv.name + '</span></button>';
      }).join('') : '<div class="empty-note">아는 얼굴이 없다</div>') +
      '</div></div>' +
      '<div class="city-card"><h3>세상의 소식</h3>' +
      (news.length ? news.map(n => '<div class="kv small" style="display:block;line-height:1.6;padding:4px 0;border-bottom:1px dashed rgba(216,178,94,.08)"><span class="dim">' + n.y + '.' + n.m + '</span> ' + esc(n.t) + '</div>').join('') : '<div class="empty-note">조용하다</div>') +
      '</div>' +
      '</aside></div>';
    UI.bindCity();
  };

  /* 사이드바의 천하 정세 요약 (HOI 패널로 이어지는 입구) */
  UI.strategyCard = function () {
    const s = E.state, p = s.player;
    const fid = E.homeFaction();
    const fs = E.factionStats(fid);
    const st = E.focusState();
    const cur = st.current ? E.focusDef(st.current) : null;
    const gauge = (label, v, cls) => '<div class="mini-gauge ' + (cls || '') + '"><span>' + label + '</span><div class="bar"><i style="width:' + E.clamp(v, 0, 100) + '%"></i></div><b>' + v + '</b></div>';
    return '<button class="city-card hoi-mini" data-open-strategy="1">' +
      '<h3>천하 정세 <span class="owner">' + E.factionName(fid) + '</span></h3>' +
      gauge('안정', fs.stability, 'st') +
      gauge('민심', fs.order, 'or') +
      gauge('국방', fs.defense, 'df') +
      '<div class="mini-focus">' + (cur ? '중점 「' + cur.name + '」 <b>' + E.focusProgressPct() + '%</b>' : '중점 포인트 <b>' + st.points + '</b> · 다음 수를 세워라') + '</div>' +
      '<div class="mini-more">전략 중점 펼치기 ▸</div>' +
      '</button>';
  };

  UI.adviceCard = function () {
    const s = E.state, p = s.player, city = E.city(p.cityId);
    const tips = [];
    if (s.ap <= 0) tips.push('이번 달 행동을 다 썼다. <b class="gold">한 달 보내기</b>로 다음 달을 맞아라.');
    if (!p.factionId) tips.push('아직 세력이 없다. <b>내정 → 세력에 몸을 담는다</b>로 군관이 되면 병력을 얻는다.');
    if (p.factionId && p.path === 'officer') {
      const next = D.ranks[p.rankLevel + 1];
      if (next) {
        const dm = Math.max(0, next.merit - p.merit), df = Math.max(0, next.fame - p.fame);
        tips.push(dm || df ? '승진까지 공적 ' + dm + ' · 명성 ' + df + ' 남았다.' : '<b class="gold">승진을 청할 수 있다.</b>');
      }
      if (A.canGovern()) tips.push('<b class="gold">태수를 청할 수 있다.</b> 성 하나를 다스리면 세금과 군량이 들어온다.');
    }
    const st = E.focusState();
    if (!st.current) tips.push('전략 중점을 세워라. <b>천하</b>에서 큰 그림을 고르면 매달 조금씩 이루어진다.');
    const ally = D.legends.find(id => E.affection(id) >= 70 && s.world.chars[id] && s.world.chars[id].alive);
    if (ally) {
      const c = D.chars.find(x => x.id === ally);
      tips.push(c.name + '과(와)는 막역지우. <b>인연 → 인연을 맺는다</b>에서 원조를 청할 수 있다.');
    }
    if (p.troops > 0 && p.food < Math.ceil(p.troops / 200) * 3) tips.push('군량이 ' + Math.round(p.food) + '섬뿐이다. 병력 ' + p.troops + '명은 매달 ' + Math.ceil(p.troops / 200) + '섬을 먹는다.');
    if (p.gold < 100) tips.push('자금이 바닥나고 있다. 임무·의뢰·교역으로 돈을 만들어라.');
    if (p.hp < 45) tips.push('몸이 상했다. <b>생활 → 푹 쉰다</b>로 체력을 회복해라.');
    if (!p.spouseId) {
      const crush = D.chars.find(c => c.romance && E.state.world.chars[c.id].alive && E.affection(c.id) >= 40);
      if (crush) tips.push(crush.name + '에게 청혼할 수 있다. <b>생활 → 가족</b>.');
    }
    if (city.order < 35) tips.push('이 성의 민심이 나쁘다. 반란과 배신이 일어나기 쉽다.');
    if (!tips.length) tips.push('준비는 되었다. 무엇을 할지 결정하라.');
    return '<div class="city-card advice"><h3>조언 <span class="owner">' + esc(p.name) + '</span></h3>' +
      tips.slice(0, 3).map(t => '<div class="tip">' + t + '</div>').join('') + '</div>';
  };

  /* ---------------- 5개 허브의 행동 목록 ---------------- */
  UI.placeContent = function (placeId, cd, city, npcs) {
    const s = E.state, p = s.player;
    const hub = D.places.find(x => x.id === placeId) || D.places[0];
    const head = '<p class="narr">' + cd.desc + '</p><p class="narr dim">' + hub.flavor + '</p>';
    const act = (id, name, desc, cost, risk) => {
      const needAP = String(cost).indexOf('행동') >= 0;
      const noAP = needAP && s.ap <= 0;
      return '<button class="action' + (noAP ? ' noap' : '') + '" data-a="' + id + '"' + (noAP ? ' disabled' : '') + '><span class="atxt"><b>' + name + '</b><span>' + desc + '</span></span><span class="acost' + (risk ? ' risk' : '') + '">' + (noAP ? '행동력 없음' : cost) + '</span></button>';
    };
    let main = '', more = '';

    if (placeId === 'court') {
      if (!p.factionId) main += act('join', '세력에 몸을 담는다', '군관으로 입문해 병력과 봉급을 얻는다', '행동 1');
      if (p.factionId && (p.path === 'officer' || p.path === 'governor')) main += act('mission', '임무를 수행한다', '세력의 명을 받아 공적과 상금을 쌓는다', '행동 1');
      main += act('recruit', '인재를 등용한다', '이 도시의 인물을 내 편으로', '행동 1');
      if (p.path === 'officer') main += act('career', '출세를 도모한다', '승진 청하기 · 태수 청하기', '행동 1');
      if (p.path === 'governor' || p.path === 'lord') main += act('govern', '도시를 다스린다', '세금 · 군량 · 성벽 · 민심', '행동 1');
      if (p.factionId) main += act('diplomacy', '사신을 보낸다', '동맹 · 정전 · 이간 · 첩보', '행동 1');
      more += act('focus_work', '중점에 매진한다', '진행 중인 중점을 앞당기거나 포인트를 모은다', '행동 1');
      more += act('scout', '도시 사정을 살핀다', '병력 · 민심 · 주변 정세', '무료');
      if (p.factionId && p.path !== 'lord') more += act('rebel', '모반을 준비한다', '성과 병력을 쥐고 군주가 된다', '행동 1 · 위험', 'risk');
    } else if (placeId === 'army') {
      main += act('train', '수련한다', '무력 · 통솔 · 지력 중 하나를 단련', '행동 1');
      main += act('recruit_troops', '병사를 모집한다', '명성만큼 병력을 늘린다 (4금/명)', '행동 1 · 금');
      main += act('drill', '부대를 훈련한다', '사기 상승 (병량 5)', '행동 1');
      main += act('duel_practice', '일기토를 익힌다', '교관과 겨루어 무력을 단련', '행동 1');
      main += act('tournament', '무예 시합에 나간다', '명성과 상금 (참가비 50)', '행동 1 · 50금');
      more += act('hire', '용병을 고용한다', '금으로 병력을 즉시 확보', '행동 1 · 금');
    } else if (placeId === 'social') {
      main += act('befriend', '인연을 맺는다', '이 도시의 인물과 가까워진다', '행동 1');
      main += act('legend', '이름난 인물을 찾아간다', '조조 · 유비 · 관우 · 제갈량 …', '행동 1');
      main += act('quest', '의뢰를 받는다', '토벌 · 호송 · 밀정', '행동 1');
      main += act('rumors', '정보를 수집한다', '주변 정세와 인물의 소재 (금 10)', '행동 1 · 10금');
      main += act('paths', '신분을 정한다', '상인 · 협객 · 산적의 길', '행동 1');
      more += act('intel', '소식을 듣는다', '세상 돌아가는 이야기', '무료');
      if (p.path === 'bandit') more += act('raid', '길을 털어 군량을 얻는다', '상단을 습격한다 (악명 상승)', '행동 1 · 위험', 'risk');
    } else if (placeId === 'life') {
      main += act('food', '군량을 사고판다', '쌀 1섬 ' + E.foodPrice(p.cityId) + '금', '금');
      main += act('buy_item', '병기를 산다', '무기 · 갑주 · 서적 · 명마', '금');
      main += act('trade', '특산품을 교역한다', cd.specialty + '을(를) 싸게 사서 비싸게 판다', '금');
      main += act('family', '가족을 돌본다', '휴식 · 자녀 교육 · 청혼 · 의형제', '행동 1');
      main += act('rest', '푹 쉰다', '체력 회복 · 부상 회복', '행동 1');
      more += act('prices', '시세를 살핀다', '각지의 물가', '무료');
      more += act('household', '집안을 살핀다', '가족과 인연의 기록', '무료');
    } else if (placeId === 'gate') {
      main += act('attack', '출진한다', '인접한 적 도시를 공격', '행동 1 · 위험', 'risk');
      main += act('travel', '다른 도시로 간다', '인접 도시로 이동', '행동 1 · 금');
      main += act('strategy', '천하 정세를 본다', '세력 판도 · 전략 중점', '무료');
      more += act('assassinate', '자객을 보낸다', '이 도시의 인물을 암살', '행동 1 · 위험', 'risk');
      if (p.factionId) more += act('desert', '세력을 떠난다', '관직을 버리고 유랑한다', '무료');
      more += act('ap', '남은 행동을 확인한다', '행동력 ' + s.ap + '/' + (p.apMax || 3), '무료');
    }

    const moreHtml = more ? '<details class="more-acts"><summary>그 밖의 일 <span>' + (more.match(/data-a=/g) || []).length + '</span></summary><div class="scene-actions">' + more + '</div></details>' : '';
    const flavors = D.placeFlavor[placeId] || [];
    const idx = Math.abs((s.year * 12 + s.month + placeId.length + p.cityId.length) % Math.max(1, flavors.length));
    const flavor = flavors.length ? flavors[idx] : '';
    return '<div class="scene-body-inner">' + head +
      '<div class="scene-actions">' + main + '</div>' + moreHtml +
      '<div class="scene-flavor">' + (flavor ? '— ' + esc(flavor) + ' —' : '') + '</div>' +
      '<div class="scene-hint">행동력 ' + s.ap + '/' + (p.apMax || 3) + ' · 남은 행동이 없으면 <b>한 달 보내기</b></div>' +
      '</div>';
  };

  UI.bindCity = function () {
    $$('#screen-city [data-place]').forEach(b => b.addEventListener('click', function () {
      UI.sfx('click'); UI.place = b.dataset.place; UI.renderCity();
    }));
    $$('#screen-city [data-npc]').forEach(b => b.addEventListener('click', function () {
      UI.sfx('open'); UI.showCharDetail(b.dataset.npc);
    }));
    $$('#screen-city [data-act="advance"]').forEach(b => b.addEventListener('click', function () { UI.advance(); }));
    $$('#screen-city [data-open-strategy]').forEach(b => b.addEventListener('click', function () { UI.sfx('open'); UI.showStrategy(); }));
    $$('#screen-city [data-a]').forEach(b => b.addEventListener('click', function () {
      UI.sfx('click'); UI.handleAction(b.dataset.a);
    }));
  };


  UI.advance = function () {
    const s = E.state;
    if (!s || s.mode !== 'play') return;
    if (s.ap > 0) {
      UI.modal({
        title: '한 달을 보낸다', eyebrow: E.eraString(s),
        html: '<p>아직 이번 달에 할 수 있는 일이 <b class="gold">' + s.ap + '번</b> 남아 있다. 그래도 달을 넘기겠는가?</p><p class="dim small">남은 행동은 사라진다. 병량과 봉급은 달이 바뀔 때 정산된다.</p>',
        actions: [
          { label: '돌아간다', run: function () { UI.closeModal(); } },
          { label: '달을 넘긴다', cls: 'primary', run: function () { UI.closeModal(); UI.doAdvance(); } }
        ]
      });
      return;
    }
    UI.doAdvance();
  };

  UI.doAdvance = function () {
    const s = E.state;
    if (!s) return;
    if (s.player.food < 5 && s.player.troops > 0) UI.toast('군량이 부족합니다', 'bad');
    E.advanceMonth();
    E.autosave();
    UI.renderAll();
    UI._settlePending = s.stats.lastSettle;
    setTimeout(function () { UI.processPending(); }, 120);
  };

  /* 달이 바뀔 때 잠깐 떠오르는 정산 띠 — 숫자로 한 달을 돌아본다 */
  UI.showSettle = function (st) {
    if (!st) return;
    const host = document.getElementById('app');
    const old = host.querySelector('.settle-strip');
    if (old) old.remove();
    const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toLocaleString();
    const el = document.createElement('div');
    el.className = 'settle-strip';
    el.innerHTML =
      '<span class="ss-k">' + st.m + '월 정산</span>' +
      '<span class="ss-item ' + (st.gold >= 0 ? 'up' : 'down') + '"><i>금</i>' + sign(st.gold) + '</span>' +
      '<span class="ss-item ' + (st.food >= 0 ? 'up' : 'down') + '"><i>량</i>' + sign(st.food) + '</span>' +
      '<span class="ss-sub">수입 ' + st.income.toLocaleString() + (st.upkeep ? ' · 군 유지 ' + st.upkeep.toLocaleString() : '') + (st.troops ? ' · 병사 ' + st.troops.toLocaleString() : '') + '</span>';
    host.appendChild(el);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 700); }, 4600);
  };

  /* ---------------- 행동 처리 ---------------- */
  /* ---------------- 행동 처리 ---------------- */
  UI.handleAction = function (id) {
    const s = E.state, p = s.player;
    const r = function (res) { if (res) UI.result(res); };

    switch (id) {
      case 'join': return UI.joinModal();
      case 'mission': return r(A.mission());
      case 'recruit': return UI.recruitModal();
      case 'career': return UI.careerModal();
      case 'govern': return UI.governModal();
      case 'diplomacy': return UI.diplomacyModal();
      case 'scout': return r(A.scout());
      case 'rebel': return UI.rebelModal();
      case 'focus_work': return r(A.focusWork());
      case 'train': return UI.trainModal();
      case 'recruit_troops': return UI.recruitTroopsModal();
      case 'drill': return r(A.drillTroops());
      case 'duel_practice': { const res = A.practiceDuel(); if (res && res.type === 'duel') return UI.startDuelScreen(); break; }
      case 'tournament': return r(A.tournament());
      case 'hire': return UI.hireModal();
      case 'befriend': return UI.befriendModal();
      case 'legend': return UI.legendModal();
      case 'quest': return UI.questModal();
      case 'rumors': return r(A.rumors());
      case 'paths': return UI.pathModal();
      case 'intel': return UI.intelModal();
      case 'raid': return r(A.raid());
      case 'food': return UI.foodModal();
      case 'buy_item': return UI.itemModal();
      case 'trade': return UI.tradeModal();
      case 'family': return UI.familyModal();
      case 'rest': return r(A.rest());
      case 'prices': return UI.priceModal();
      case 'household': return UI.householdModal();
      case 'attack': return UI.attackModal();
      case 'travel': return UI.travelModal();
      case 'strategy': return UI.showStrategy();
      case 'assassinate': return UI.assassinModal();
      case 'desert': return UI.desertModal();
      case 'ap': return UI.result({ type: 'text', title: '행동력', html: '<p>이번 달 남은 행동은 <b class="gold">' + s.ap + '번</b>이다.</p><p class="dim">행동력이 0이 되면 <b>한 달 보내기</b>로 다음 달을 맞는다. 매달 3번의 기회뿐이다.</p>' });
      default: return;
    }
  };

  /* ---------------- 행동 모달들 ---------------- */
  UI.joinModal = function () {
    const list = A.joinList();
    if (!list.length) return UI.result({ type: 'text', title: '지원', html: '<p>이 근처에 나를 받아줄 세력이 없다. 다른 도시로 가보자.</p>' });
    UI.modal({
      title: '어느 군문을 두드릴까', eyebrow: '관아 · 투군',
      html: '<p>난세에 홀로 서기란 어렵다. 누군가의 칼 아래에서 시작하는 것도 방법이다.</p><p class="dim small">입문 시 병력과 군량을 받는다. 명성 8 이상 필요.</p>',
      choices: list.map(f => ({
        label: E.factionName(f),
        hint: '세력 ' + E.power(f) + ' · 도시 ' + E.factionCities(f).length + ' · ' + (D.factions[f].desc || ''),
        run: function () { UI.closeModal(); UI.result(A.join(f)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.governRequestModal = function () {
    const list = A.governCandidates();
    UI.modal({
      title: '태수를 청한다', eyebrow: '관아 · 출세',
      html: '<p>성 하나를 맡는다는 것은, 그 성의 사람과 곡식을 맡는다는 것이다.</p><p class="dim small">성공 시 신분이 태수가 되고 매달 세금·군량을 얻는다.</p>',
      choices: list.map(cid => ({
        label: E.cityDef(cid).name + ' 태수', hint: '병력 ' + E.city(cid).troops.toLocaleString() + ' · 민심 ' + E.city(cid).order + ' · 성벽 ' + E.city(cid).walls,
        run: function () { UI.closeModal(); UI.result(A.requestGovern(cid)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.recruitModal = function () {
    const list = A.recruitList();
    if (!list.length) return UI.result({ type: 'text', title: '등용', html: '<p>이 도시에는 등용할 만한 인물이 없다.</p>' });
    UI.modal({
      title: '인재 등용', eyebrow: '관아',
      html: '<p>누구를 내 편으로 만들겠는가. 재주와 충성은 다르다.</p>',
      choices: list.map(c => ({
        label: c.name + ' — ' + (c.title || '무명'),
        hint: '무력 ' + c.stats.might + ' · 지력 ' + c.stats.intel + ' · 통솔 ' + c.stats.command + ' · 소속 ' + E.factionName(E.state.world.chars[c.id].faction) + ' · 호감 ' + E.affection(c.id),
        run: function () { UI.closeModal(); UI.result(A.recruit(c.id)); }
      })),
      actions: [{ label: '그만둔다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.governModal = function () {
    const policies = A.governPolicies() || [];
    UI.modal({
      title: '도시 통치', eyebrow: E.cityDef(E.state.player.cityId).name + ' · 태수',
      html: '<p>한 달에 한 가지 정책을 펼 수 있다. 무엇을 남길 것인가.</p>',
      choices: policies.map(p => ({
        label: p.name, hint: p.desc,
        run: function () { UI.closeModal(); UI.result(A.policy(p.id)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.rebelModal = function () {
    const s = E.state, p = s.player;
    const odds = A.rebelOdds();
    UI.modal({
      title: '모반', eyebrow: '하극상',
      html: '<p>지금 이 성의 병사들이 내 명을 듣는다. 깃발을 바꾸면, 나는 이 성의 주인이 된다.</p>' +
        '<div class="warnbox">성공 확률 <b>' + odds + '%</b> · 실패 시 체력 큰 손상, 병력 30% 이탈, 악명 상승. 최악의 경우 죽음.</div>' +
        '<p class="dim small">명성 ' + Math.round(p.fame) + ' · 병력 ' + p.troops + ' · 성 병력 ' + E.city(p.cityId).troops.toLocaleString() + ' · 민심 ' + E.city(p.cityId).order + '</p>',
      actions: [
        { label: '그만둔다', run: function () { UI.closeModal(); } },
        { label: '거병한다 (성공 ' + odds + '%)', cls: 'danger', run: function () { UI.closeModal(); UI.result(A.rebel()); } }
      ]
    });
  };

  UI.diplomacyModal = function () {
    const targets = A.diplomacyTargets();
    if (!targets.length) return UI.result({ type: 'text', title: '외교', html: '<p>교류할 세력이 없다.</p>' });
    UI.modal({
      title: '사신 파견', eyebrow: '외교',
      html: '<p>어느 세력에, 무엇을 제안하겠는가. 사신의 말 한마디가 천리를 바꾼다.</p>',
      choices: targets.map(f => ({
        label: E.factionName(f) + ' (관계 ' + E.state.world.factions[f].relation + ')',
        hint: '세력 ' + E.state.world.factions[f].power + ' · 도시 ' + E.factionCities(f).length,
        run: function () {
          UI.closeModal();
          UI.modal({
            title: E.factionName(f) + '에 사신을 보낸다', eyebrow: '외교',
            choices: [
              { label: '선물을 보낸다', hint: '금 200 · 관계 상승', run: function () { UI.closeModal(); UI.result(A.diplomacy(f, 'gift')); } },
              { label: '동맹을 제안한다', hint: '관계 20 이상 필요', run: function () { UI.closeModal(); UI.result(A.diplomacy(f, 'ally')); } },
              { label: '정전을 청한다', hint: '전쟁을 멈춘다', run: function () { UI.closeModal(); UI.result(A.diplomacy(f, 'truce')); } },
              { label: '이간질한다', hint: '금 150 · 적 세력 약화', run: function () { UI.closeModal(); UI.result(A.diplomacy(f, 'sow')); } },
              { label: '첩자를 보낸다', hint: '적의 사정을 살핀다', run: function () { UI.closeModal(); UI.result(A.diplomacy(f, 'spy')); } }
            ],
            actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
          });
        }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.drinkModal = function () {
    const npcs = E.npcAt(E.state.player.cityId).filter(c => c.id !== 'player');
    if (!npcs.length) return UI.result({ type: 'text', title: '술자리', html: '<p>함께 앉을 사람이 없다. 혼자 마셔야 하나.</p>' });
    UI.modal({
      title: '누구와 술을 나눌까', eyebrow: '주점 · 30금',
      choices: npcs.slice(0, 8).map(c => ({
        label: c.name, hint: '호감 ' + E.affection(c.id) + ' · ' + (c.title || '') + ' · ' + E.factionName(E.state.world.chars[c.id].faction),
        run: function () { UI.closeModal(); UI.result(A.drink(c.id)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.questModal = function () {
    const qs = A.quests();
    UI.modal({
      title: '의뢰', eyebrow: '주점',
      html: '<p>술잔 밑에 접힌 종이들이 있다. 세상은 늘 누군가의 부탁으로 돌아간다.</p>',
      choices: qs.map(q => ({ label: q.name, hint: q.desc, run: function () { UI.closeModal(); const r = q.run(); if (r && r.type === 'battle') UI.startBattleScreen(); else UI.result(r); } })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.hireModal = function () {
    const s = E.state, p = s.player;
    UI.modal({
      title: '용병 고용', eyebrow: '군비 · 용병',
      html: '<p>금 4당 1명. 사내들은 값만 맞으면 창을 든다.</p><p class="dim small">현재 병력 ' + p.troops + ' · 금 ' + p.gold + '</p>',
      choices: [50, 100, 300, 500].map(n => ({
        label: n + '명 고용', hint: '금 ' + (n * 4), run: function () { UI.closeModal(); UI.result(A.hireMercenaries(n)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.intelModal = function () {
    const s = E.state;
    const news = s.world.news.slice(0, 5);
    UI.modal({
      title: '세상의 소문', eyebrow: '주점',
      html: news.length ? news.map(n => '<p><span class="dim small">' + n.y + '년 ' + n.m + '월</span><br>' + esc(n.t) + '</p>').join('') : '<p>아직 세상이 조용하다.</p>',
      actions: [{ label: '닫는다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.recruitTroopsModal = function () {
    const s = E.state, p = s.player;
    const maxByFame = Math.round((200 + p.fame * 40 + E.city(p.cityId).dev * 60) * E.troopCapMult());
    UI.modal({
      title: '병사 모집', eyebrow: '훈련장',
      html: '<p>광장에 사내들이 모였다. 이름과 밥이 있으면 창을 든다.</p>' +
        '<p class="dim small">현재 ' + p.troops + '명 · 상한 약 ' + maxByFame.toLocaleString() + '명 (명성 기준) · 금 ' + p.gold + '</p>',
      choices: [100, 300, 500, 1000].map(n => ({
        label: n + '명', hint: '금 ' + (n * 4), run: function () { UI.closeModal(); UI.result(A.recruitTroops(n)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.foodModal = function (mode) {
    const price = E.foodPrice(E.state.player.cityId);
    UI.modal({
      title: mode === 'buy' ? '군량 매입' : '군량 매각', eyebrow: '시장 · 1섬 ' + price + '금',
      html: '<p>현재 병량 <b class="gold">' + Math.round(E.state.player.food) + '섬</b> · 금 ' + Math.round(E.state.player.gold) + '</p>',
      choices: [10, 50, 100, 300].map(n => ({
        label: n + '섬', hint: mode === 'buy' ? '금 ' + Math.round(price * n) : '금 +' + Math.round(price * n * 0.9),
        run: function () { UI.closeModal(); UI.result(mode === 'buy' ? A.buyFood(n) : A.sellFood(n)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.itemModal = function () {
    const items = A.marketItems();
    UI.modal({
      title: '병기와 보물', eyebrow: '시장',
      html: '<p>값을 아는 자만이 값을 낼 수 있다.</p><p class="dim small">금 ' + Math.round(E.state.player.gold) + '</p>',
      choices: items.map(iid => {
        const it = D.items[iid];
        return {
          label: it.name + ' — ' + A.itemPrice(iid) + '금',
          hint: (it.atk ? '공격 +' + it.atk + ' ' : '') + (it.def ? '방어 +' + it.def + ' ' : '') + (it.intel ? '지력 +' + it.intel + ' ' : '') + (it.charm ? '매력 +' + it.charm + ' ' : '') + (it.command ? '통솔 +' + it.command + ' ' : '') + '· ' + it.desc,
          run: function () { UI.closeModal(); UI.result(A.buyItem(iid)); }
        };
      }),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.tradeModal = function () {
    const s = E.state, p = s.player;
    const cd = E.cityDef(p.cityId);
    const goods = p.goods || {};
    const own = Object.keys(goods).filter(k => goods[k] > 0);
    const price = Math.round(A.specialtyPrice(cd) * 0.55);
    const choices = [{ label: cd.specialty + ' 매입 — ' + price + '금', hint: '다른 도시에서 1.5~2배에 팔 수 있다', run: function () { UI.closeModal(); UI.result(A.buySpecialty()); } }];
    own.forEach(name => {
      choices.push({ label: name + ' 매각', hint: '보유 ' + goods[name] + '개', run: function () { UI.closeModal(); UI.result(A.sellSpecialty(name)); } });
    });
    UI.modal({
      title: '교역', eyebrow: '시장 · ' + cd.name,
      html: '<p>이 도시의 특산품은 <b class="gold">' + cd.specialty + '</b>. 싸게 사서 먼 곳에서 팔면 이익이 남는다.</p><p class="dim small">보유 화물: ' + (own.length ? own.map(k => k + ' ' + goods[k]).join(', ') : '없음') + '</p>',
      choices: choices,
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.priceModal = function () {
    const rows = D.cities.slice(0, 10).map(c => {
      const m = E.market(c.id);
      return '<div class="kv small"><span>' + c.name + '</span><b>쌀 ' + E.foodPrice(c.id) + ' · 마 ' + E.horsePrice(c.id) + ' · 비단 ' + E.silkPrice(c.id) + '</b></div>';
    }).join('');
    UI.result({ type: 'text', title: '시세', html: '<p>도시마다 값이 다르다. 흉년에는 쌀이, 전쟁에는 말이 오른다.</p><div class="infobox">' + rows + '</div>' });
  };

  UI.educateModal = function () {
    const kids = E.state.player.children;
    if (!kids.length) return UI.result({ type: 'text', title: '교육', html: '<p>가르칠 아이가 없다.</p>' });
    UI.modal({
      title: '자녀 교육', eyebrow: '저택 · 30금',
      choices: kids.map(k => ({
        label: k.name + ' (' + (E.state.year - k.birthYear) + '세)',
        hint: '무력 ' + k.stats.might + ' · 지력 ' + k.stats.intel + ' · 정치 ' + k.stats.politics + ' · 매력 ' + k.stats.charm + ' · 통솔 ' + k.stats.command + ' · 교육 ' + (k.edu || 0),
        run: function () {
          UI.closeModal();
          UI.modal({
            title: k.name + '에게 무엇을 가르칠까', eyebrow: '교육',
            choices: [
              { label: '무예를 가르친다', hint: '무력 상승', run: function () { UI.closeModal(); UI.result(A.educateChild(k.id, 'might')); } },
              { label: '글과 병서를 가르친다', hint: '지력 상승', run: function () { UI.closeModal(); UI.result(A.educateChild(k.id, 'intel')); } },
              { label: '정치를 가르친다', hint: '정치 상승', run: function () { UI.closeModal(); UI.result(A.educateChild(k.id, 'politics')); } },
              { label: '예와 말투를 가르친다', hint: '매력 상승', run: function () { UI.closeModal(); UI.result(A.educateChild(k.id, 'charm')); } }
            ]
          });
        }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.swearModal = function () {
    const cands = A.swornCandidates();
    if (!cands.length) return UI.result({ type: 'text', title: '의형제', html: '<p>아직 의를 나눌 만한 사람이 없다. 호감 60 이상의 사내가 필요하다.</p>' });
    UI.modal({
      title: '의형제를 맺는다', eyebrow: '저택 · 도원의 맹세',
      html: '<p>피를 섞지는 않아도, 목숨을 나눌 수 있는 사이. 복숭아나무 아래에서 술잔을 나눈다.</p>',
      choices: cands.map(c => ({
        label: c.name + E.josa(c.name, 'wa') + ' 의를 맺는다',
        hint: '호감 ' + E.affection(c.id) + ' · ' + (c.title || '') + ' · 50금',
        run: function () { UI.closeModal(); UI.result(A.swear(c.id)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.proposeModal = function () {
    const cands = A.marriageCandidates();
    if (!cands.length) return UI.result({ type: 'text', title: '청혼', html: '<p>마음을 줄 사람이 아직 없다. 먼저 인연을 쌓아야 한다. (호감도 40 이상)</p>' });
    UI.modal({
      title: '청혼', eyebrow: '저택 · 200금',
      html: '<p>한 사람의 일생을 거는 일이다. 정말 이 사람인가.</p>',
      choices: cands.map(c => ({
        label: c.name + '에게 청혼한다',
        hint: '호감 ' + E.affection(c.id) + ' · ' + (c.title || '') + ' · 성공 시 혼인',
        run: function () { UI.closeModal(); UI.result(A.propose(c.id)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.householdModal = function () {
    const s = E.state, p = s.player;
    const spouse = p.spouseId ? D.chars.find(c => c.id === p.spouseId) : null;
    let html = '<h3 class="gold" style="font-size:1rem;margin-bottom:8px">가문</h3>';
    html += '<div class="infobox">' + (spouse ? '배우자: <b>' + spouse.name + '</b> · 호감 ' + E.affection(spouse.id) : '아직 혼인하지 않았다.') + '</div>';
    html += '<h3 class="gold mt14" style="font-size:1rem;margin:14px 0 8px">자녀</h3>';
    html += p.children.length ? p.children.map(k => '<div class="list-row"><span class="lr-name">' + k.name + ' (' + (s.year - k.birthYear) + '세, ' + (k.gender === 'm' ? '남' : '여') + ')</span><span class="lr-meta">교육 ' + (k.edu || 0) + '</span><span class="lr-val">무' + k.stats.might + ' 지' + k.stats.intel + ' 통' + k.stats.command + '</span></div>').join('') : '<div class="empty-note">아직 아이가 없다</div>';
    html += '<p class="dim small mt14">자녀가 14세가 되면 후계자가 될 수 있다. 당신이 죽으면 가문은 아이에게 이어진다.</p>';
    UI.result({ type: 'text', title: '집안', html: html });
  };

  UI.attackModal = function () {
    const s = E.state, p = s.player;
    const targets = E.neighbors(p.cityId).filter(cid => E.ownerOf(cid) !== p.factionId);
    if (!targets.length) return UI.result({ type: 'text', title: '출진', html: '<p>인접한 적 도시가 없다. 먼저 이동해야 한다.</p>' });
    UI.modal({
      title: '출진', eyebrow: '성문',
      html: '<p>어느 성을 칠 것인가. 병력 ' + p.troops.toLocaleString() + ' · 사기 ' + Math.round(p.morale) + '</p>',
      choices: targets.map(cid => {
        const c = E.city(cid);
        const cd = E.cityDef(cid);
        // 예상 승산: 병력·지휘·사기 vs 수비병력·성벽
        const myPow = Math.max(1, p.troops * (0.55 + E.battleCommand() / 140) * (0.7 + p.morale / 170));
        const enPow = Math.max(1, c.troops * (0.62 + 55 / 140) * (1 + c.walls * 0.045));
        const odds = E.clamp(Math.round(50 + (myPow - enPow) / enPow * 42), 4, 96);
        const oddsCls = odds >= 62 ? 'jade' : odds >= 42 ? 'gold' : 'crimson';
        return {
          label: cd.name + ' — ' + E.factionName(c.owner),
          hint: '병력 ' + c.troops.toLocaleString() + ' · 성벽 ' + c.walls + ' · ' + cd.terrain +
            (p.troops < c.troops * 0.8 ? ' · <span class="crimson">병력 열세</span>' : '') +
            '<br><span class="' + oddsCls + '">예상 승산 약 ' + odds + '%</span>',
          run: function () {
            UI.closeModal();
            if (p.troops < 50) { UI.toast('병력이 부족합니다', 'bad'); return; }
            const res = A.attack(cid);
            if (res && res.type === 'battle') UI.startBattleScreen();
          }
        };
      }),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.travelModal = function () {
    const s = E.state, p = s.player;
    const targets = E.neighbors(p.cityId);
    UI.modal({
      title: '이동', eyebrow: '출정 · 금 ' + (15 + E.cityDef(targets[0] || p.cityId).dev * 2) + '~',
      html: '<p>이 길을 나서면 다시 돌아오기 어렵다. 어디로 갈까.</p>',
      choices: targets.map(cid => {
        const c = E.city(cid), cd = E.cityDef(cid);
        const cost = 15 + Math.round(cd.dev * 2);
        return {
          label: cd.name + ' — ' + E.factionName(c.owner),
          hint: cd.region + ' · ' + cd.terrain + ' · 병력 ' + c.troops.toLocaleString() + ' · ' + cost + '금',
          run: function () { UI.closeModal(); const r = A.travel(cid); UI.renderAll(); UI.result(r); }
        };
      }).concat([{ label: '지도에서 고른다', hint: '천하 지도 열기', run: function () { UI.closeModal(); UI.showMap(); } }]),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.assassinModal = function () {
    const targets = A.assassinateTargets();
    if (!targets.length) return UI.result({ type: 'text', title: '암살', html: '<p>이 도시에 표적이 될 인물이 없다.</p>' });
    UI.modal({
      title: '자객을 보낸다', eyebrow: '성문 · 위험',
      html: '<p>한 자루의 칼이 천하를 바꾸기도 한다. 그러나 실패하면 모든 것을 잃는다.</p><div class="warnbox">악명이 크게 오르고, 실패 시 몸을 다친다.</div>',
      choices: targets.slice(0, 6).map(c => ({
        label: c.name + ' — ' + (c.title || ''),
        hint: '무력 ' + c.stats.might + ' · 지력 ' + c.stats.intel + ' · 경계심 높음',
        run: function () { UI.closeModal(); UI.result(A.assassinate(c.id)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.desertModal = function () {
    UI.modal({
      title: '세력을 떠난다', eyebrow: '유랑',
      html: '<p>지금의 관직과 이름을 버리고 다시 재야로 돌아간다. 명성은 줄고 악명은 늘 것이다.</p><p class="dim">정말인가?</p>',
      actions: [
        { label: '돌아간다', run: function () { UI.closeModal(); } },
        { label: '떠난다', cls: 'danger', run: function () { UI.closeModal(); UI.result(A.desert()); } }
      ]
    });
  };

  /* ---------------- 허브 모달: 수련 · 출세 · 인연 · 신분 · 생활 ---------------- */
  UI.trainModal = function () {
    const p = E.state.player;
    UI.modal({
      title: '무엇을 수련할까', eyebrow: '군비 · 수련',
      html: '<p>몸과 머리 중 하나를 고른다. 하루에 다 할 수는 없다.</p><p class="dim small">체력 ' + Math.round(p.hp) + ' · 수련은 체력을 쓴다.</p>',
      choices: [
        { label: '무예를 수련한다', hint: '무력 상승 · 체력 소모', run: function () { UI.closeModal(); UI.result(A.train('might')); } },
        { label: '통솔을 익힌다', hint: '통솔 상승 · 체력 소모', run: function () { UI.closeModal(); UI.result(A.train('command')); } },
        { label: '병서를 읽는다', hint: '지력 상승 · 체력 소모', run: function () { UI.closeModal(); UI.result(A.train('intel')); } }
      ],
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.careerModal = function () {
    const s = E.state, p = s.player;
    const next = D.ranks[p.rankLevel + 1];
    const choices = [];
    if (next) {
      choices.push({
        label: '승진을 청한다 — ' + next.name,
        hint: '공적 ' + p.merit + '/' + next.merit + ' · 명성 ' + Math.round(p.fame) + '/' + next.fame,
        run: function () { UI.closeModal(); UI.result(A.promote()); }
      });
    }
    if (A.canGovern()) {
      choices.push({ label: '태수를 청한다', hint: '성 하나를 맡아 세금과 군량을 얻는다', run: function () { UI.closeModal(); UI.governRequestModal(); } });
    }
    if (!choices.length) {
      choices.push({ label: '아직 오를 자리가 없다', hint: '더 큰 공적을 세우거나 세력에 몸을 담아라', run: function () { UI.closeModal(); } });
    }
    UI.modal({
      title: '출세의 사다리', eyebrow: '내정 · 출세',
      html: '<p>관직은 저절로 오르지 않는다. 공적과 이름, 그리고 누군가의 눈이 필요하다.</p>' +
        '<div class="infobox">현재 신분 <b>' + E.rankName() + '</b> · 공적 ' + p.merit + ' · 명성 ' + Math.round(p.fame) + '</div>',
      choices: choices,
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.befriendModal = function () {
    const s = E.state, p = s.player;
    const npcs = E.npcAt(p.cityId);
    if (!npcs.length) return UI.result({ type: 'text', title: '인연', html: '<p>이 도시에는 아는 얼굴이 없다. 다른 곳으로 가보자.</p>' });
    UI.modal({
      title: '누구와 인연을 맺을까', eyebrow: '인연 · 이 도시의 사람들',
      html: '<p>사람은 한 번의 술자리로도 가까워지고, 한마디로도 멀어진다. 그가 좋아하는 화법을 골라야 한다.</p>',
      choices: npcs.slice(0, 10).map(c => {
        const lv = E.bondLevel(c.id);
        return {
          label: c.name + ' — ' + lv.name,
          hint: (c.title || '') + ' · ' + E.factionName(s.world.chars[c.id].faction) + ' · 호감 ' + E.affection(c.id),
          run: function () { UI.closeModal(); UI.approachModal(c.id); }
        };
      }),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.approachModal = function (charId) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return;
    const aff = E.affection(charId);
    const lv = E.bondLevel(charId);
    const st = s.world.chars[charId];
    const known = aff >= 20;
    const choices = A.approaches.map(a => ({
      label: a.name, hint: a.hint,
      run: function () { UI.closeModal(); UI.result(A.befriend(charId, a.id)); }
    }));
    if (cd.romance && !p.spouseId && aff >= 40) {
      choices.push({ label: '청혼한다', hint: '호감 ' + aff + ' · 200금', run: function () { UI.closeModal(); UI.result(A.propose(charId)); } });
    }
    if (p.sworn.indexOf(charId) < 0 && aff >= 60 && cd.gender === 'm') {
      choices.push({ label: '의형제를 맺는다', hint: '호감 60 이상 · 50금 · 도원의 맹세', run: function () { UI.closeModal(); UI.result(A.swear(charId)); } });
    }
    if (A.canRequestAid(charId)) {
      choices.push({ label: '원조를 청한다', hint: '막역지우 — 병력 · 금 · 군량', run: function () { UI.closeModal(); UI.result(A.requestAid(charId)); } });
    }
    UI.modal({
      title: cd.name + '과(와) 마주 앉다', eyebrow: (cd.title || '') + ' · ' + E.factionName(st.faction), seal: cd.name.slice(0, 1),
      html: '<p class="quote">"' + cd.quote + '"</p>' +
        '<div class="derived" style="grid-template-columns:1fr 1fr">' +
        ['might', 'intel', 'politics', 'charm', 'command'].map(k => '<div><span>' + E.statLabel[k] + '</span><b>' + cd.stats[k] + '</b></div>').join('') +
        '</div>' +
        '<div class="kv small mt10"><span>인연</span><b style="color:' + lv.color + '">' + lv.name + ' · 호감 ' + aff + '</b></div>' +
        '<div class="kv small"><span>성향</span><b>' + (known ? '그가 좋아하는 화법 — <span class="gold">' + A.prefName(cd) + '</span>' : '<span class="dim">아직 모른다 (호감 20에 드러난다)</span>') + '</b></div>' +
        '<div class="hint">' + lv.perk + '</div>',
      choices: choices,
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.legendModal = function () {
    const s = E.state, p = s.player;
    const list = A.legendList();
    if (!list.length) return UI.result({ type: 'text', title: '이름난 인물', html: '<p>지금 만날 수 있는 이름난 인물이 없다.</p>' });
    const shown = list.filter(x => x.dist !== 'far').concat(list.filter(x => x.dist === 'far').slice(0, 4));
    const distLabel = d => d === 'here' ? '이 도시' : d === 'near' ? '인접 도시' : '먼 곳';
    UI.modal({
      title: '이름난 인물을 찾아간다', eyebrow: '인연 · 천하의 이름들',
      html: '<p>이름은 소문을 타고 흐른다. 조조는 어디에 있고, 관우는 무엇을 하고 있을까.</p><p class="dim small">같은 도시면 바로 만나고, 인접 도시면 노잣돈을 내고 찾아간다. 먼 곳은 길이 닿지 않는다.</p>',
      choices: shown.map(x => ({
        label: x.name + (x.title ? ' —　' + x.title : ''),
        hint: distLabel(x.dist) + ' ' + x.cityName + ' · ' + x.faction + ' · ' + x.level + ' (' + x.aff + ')',
        run: function () { UI.closeModal(); UI.result(A.seekLegend(x.id)); }
      })),
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.pathModal = function () {
    const p = E.state.player;
    UI.modal({
      title: '어떤 길을 걸을까', eyebrow: '인연 · 신분',
      html: '<p>세력에 들지 않아도 살 길은 있다. 값과 이름, 그리고 칼.</p>',
      choices: [
        { label: '상단을 연다 — 400금', hint: '상인의 길 · 교역과 정치', run: function () { UI.closeModal(); UI.result(A.setPath('merchant')); } },
        { label: '협객의 길을 걷는다', hint: '명성 10 필요 · 이름과 의리', run: function () { UI.closeModal(); UI.result(A.setPath('knight')); } },
        { label: '산채를 세운다 — 병력 100', hint: '도적의 길 · 약탈과 악명', run: function () { UI.closeModal(); UI.result(A.setPath('bandit')); } }
      ],
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.foodModal = function () {
    const p = E.state.player;
    const price = E.foodPrice(p.cityId);
    const ch = [];
    [10, 50, 100].forEach(n => ch.push({ label: '군량 ' + n + '섬을 산다', hint: '금 ' + Math.round(price * n) + ' · 보유 ' + Math.round(p.food) + '섬', run: function () { UI.closeModal(); UI.result(A.buyFood(n)); } }));
    [10, 50, 100].forEach(n => ch.push({ label: '군량 ' + n + '섬을 판다', hint: '금 +' + Math.round(price * n * 0.9), run: function () { UI.closeModal(); UI.result(A.sellFood(n)); } }));
    UI.modal({
      title: '군량 시세', eyebrow: '생활 · 1섬 ' + price + '금',
      html: '<p>곡식은 언제나 값이 있다. 흉년에는 오르고, 전쟁에는 더 오른다.</p><div class="infobox">병량 <b>' + Math.round(p.food) + '섬</b> · 금 <b>' + Math.round(p.gold) + '</b></div>',
      choices: ch,
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  UI.familyModal = function () {
    const s = E.state, p = s.player;
    const spouse = p.spouseId ? D.chars.find(c => c.id === p.spouseId) : null;
    const ch = [
      { label: '푹 쉰다', hint: '체력 +22 · 부상 회복', run: function () { UI.closeModal(); UI.result(A.rest()); } },
      { label: '가족과 시간을 보낸다', hint: '체력·사기 회복 · 배우자 호감', run: function () { UI.closeModal(); UI.result(A.familyTime()); } }
    ];
    if (p.children.length) ch.push({ label: '자녀를 가르친다', hint: '자녀 능력치 상승 · 30금', run: function () { UI.closeModal(); UI.educateModal(); } });
    if (!p.spouseId) ch.push({ label: '청혼한다', hint: '호감 40 이상 · 200금', run: function () { UI.closeModal(); UI.proposeModal(); } });
    if (A.swornCandidates().length) ch.push({ label: '의형제를 맺는다', hint: '호감 60 이상의 사내 · 50금', run: function () { UI.closeModal(); UI.swearModal(); } });
    ch.push({ label: '집안을 살핀다', hint: '가족과 인연의 기록', run: function () { UI.closeModal(); UI.householdModal(); } });
    UI.modal({
      title: '집안', eyebrow: '생활 · 저택',
      html: '<div class="infobox">' + (spouse ? '배우자 <b>' + spouse.name + '</b> · 호감 ' + E.affection(spouse.id) : '아직 혼인하지 않았다.') +
        '<br>자녀 ' + p.children.length + '명 · 체력 ' + Math.round(p.hp) + '/' + p.maxHp + '</div>' +
        '<p class="dim small">가문은 사람으로 이어진다. 죽으면 자녀가 뒤를 잇는다.</p>',
      choices: ch,
      actions: [{ label: '돌아간다', run: function () { UI.closeModal(); } }]
    });
  };

  /* ---------------- 천하 정세 · 전략 중점 (HOI 패널) ---------------- */
  UI.showStrategy = function () {
    if (!E.state) return;
    UI.show('strategy');
    UI.renderStrategy();
  };

  UI.renderStrategy = function () {
    const s = E.state, p = s.player;
    const fid = E.homeFaction();
    const fs = E.factionStats(fid);
    const st = E.focusState();
    const cur = st.current ? E.focusDef(st.current) : null;
    const ranking = E.powerRanking();
    const top = Math.max(1, ranking.length ? (ranking[0].power + ranking[0].cities * 40) : 1);

    const gauge = (label, v, cap) => '<div class="stat-gauge"><div class="sg-top"><span>' + label + '</span><b>' + v + '</b></div><div class="sg-bar"><i style="width:' + E.clamp(v, 0, 100) + '%"></i></div><div class="sg-cap">' + cap + '</div></div>';

    const factionRows = ranking.map(r => {
      const f = D.factions[r.id] || { name: r.id, color: '#888' };
      const pct = Math.round((r.power + r.cities * 40) / top * 100);
      const mine = r.id === fid;
      return '<button class="faction-row' + (mine ? ' mine' : '') + '" data-faction="' + r.id + '">' +
        '<span class="fr-name"><i style="background:' + f.color + '"></i>' + f.name + (mine ? ' <span class="tag gold">내 세력</span>' : '') + '</span>' +
        '<span class="fr-bar"><i style="width:' + pct + '%;background:' + f.color + '"></i></span>' +
        '<span class="fr-val">' + r.cities + '성 · ' + r.power + '</span></button>';
    }).join('');

    const focusCard = f => {
      const done = st.done.indexOf(f.id) >= 0;
      const isCur = st.current === f.id;
      const avail = E.focusAvailable(f.id);
      const badge = done ? '<span class="fb done">완료</span>' : isCur ? '<span class="fb cur">진행 중</span>' : avail ? '<span class="fb ready">착수 가능</span>' : '<span class="fb lock">잠김</span>';
      const reqNames = (f.req || []).map(r => (E.focusDef(r) || {}).name).filter(Boolean).join(' · ');
      return '<button class="focus-card' + (done ? ' done' : '') + (isCur ? ' current' : '') + (avail ? ' ready' : '') + (!avail && !done ? ' locked' : '') + '" data-focus="' + f.id + '"' + (!avail && !done ? ' disabled' : '') + '>' +
        '<div class="fc-top"><b>' + f.name + '</b>' + badge + '</div>' +
        '<div class="fc-desc">' + f.desc + '</div>' +
        '<div class="fc-eff">' + f.detail + '</div>' +
        '<div class="fc-foot"><span>비용 ' + f.cost + '</span>' + (reqNames && !done ? '<span>선행 ' + reqNames + '</span>' : '') + '</div>' +
        (isCur ? '<div class="fc-prog"><i style="width:' + E.focusProgressPct() + '%"></i></div>' : '') +
        '</button>';
    };

    const branches = Object.keys(D.focusBranches).map(bid => {
      const br = D.focusBranches[bid];
      const list = D.focusTree.filter(f => f.branch === bid);
      return '<div class="focus-col"><div class="fc-head" style="border-color:' + br.color + '"><span class="hanja" style="color:' + br.color + '">' + br.hanja + '</span><span>' + br.name + '</span></div>' +
        list.map((f, i) => (i ? '<div class="focus-link"></div>' : '') + focusCard(f)).join('') +
        '</div>';
    }).join('');

    const bonds = D.legends.map(id => {
      const c = D.chars.find(x => x.id === id);
      const stt = s.world.chars[id];
      if (!c || !stt) return null;
      const aff = E.affection(id);
      if (aff <= 0) return null;
      return { id: id, name: c.name, title: c.title || '', aff: aff, level: E.bondLevel(id), alive: stt.alive, city: stt.city };
    }).filter(Boolean).sort((a, b) => b.aff - a.aff).slice(0, 8);

    const bondRows = bonds.length ? bonds.map(b => '<div class="bond-row">' +
      '<span class="br-name">' + b.name + (b.alive ? '' : ' <span class="dim">(고인)</span>') + '</span>' +
      '<span class="br-bar"><i style="width:' + E.clamp(b.aff, 0, 100) + '%;background:' + b.level.color + '"></i></span>' +
      '<span class="br-lv" style="color:' + b.level.color + '">' + b.level.name + ' · ' + b.aff + '</span>' +
      '</div>').join('') : '<div class="empty-note">아직 호감을 가진 인물이 없다.<br>인연 화면에서 만나고, 이름난 인물을 찾아가라.</div>';

    $('#screen-strategy').innerHTML =
      '<div class="strategy-wrap">' +
      '<div class="st-head"><div><h2>천하 정세</h2><div class="sub">' + E.eraString(s) + ' · ' + esc(p.name) + ' · ' + E.rankName() + ' · ' + E.factionName(fid) + '</div></div>' +
      '<div class="st-side"><span class="st-points">중점 포인트 <b>' + st.points + '</b></span>' +
      '<button class="btn small" data-st="map">천하 지도</button></div></div>' +

      '<div class="st-grid">' +
      '<div class="st-col">' +
      '<div class="st-panel"><h3>세력 판도</h3><div class="faction-list">' + factionRows + '</div>' +
      '<p class="hint">막대는 세력과 성을 합친 힘이다. 판도는 달마다 조금씩 움직인다.</p></div>' +
      '<div class="st-panel"><h3>내 세력 지표</h3>' +
      gauge('안정도', fs.stability, '민심과 세력의 결합') +
      gauge('민심', fs.order, '평균 도시 민심') +
      gauge('국방력', fs.defense, '병력 · 성벽 · 발전') +
      '<div class="kv small"><span>도시</span><b>' + fs.cities + '</b></div>' +
      '<div class="kv small"><span>병력</span><b>' + (fs.troops || 0).toLocaleString() + '</b></div>' +
      '<div class="kv small"><span>성벽(평균)</span><b>' + fs.walls + '</b></div>' +
      '<div class="kv small"><span>매달</span><b>금 +' + E.focusMonthly().gold + ' · 량 +' + E.focusMonthly().food + '</b></div>' +
      '</div>' +
      '<div class="st-panel"><h3>인연 <span class="owner">실존 인물</span></h3>' + bondRows + '</div>' +
      '</div>' +

      '<div class="st-col wide">' +
      '<div class="st-panel focus-panel"><h3>전략 중점 <span class="owner">' + (cur ? cur.name + ' ' + E.focusProgressPct() + '%' : '다음 수를 고르시오') + '</span></h3>' +
      '<p class="hint">중점은 매달 1씩 진척된다. 「중점에 매진」으로 앞당길 수 있다. 완료하면 세력에 영구한 힘이 붙는다.</p>' +
      '<div class="focus-tree">' + branches + '</div>' +
      (cur ? '<div class="focus-current"><b>' + cur.name + '</b> 진행 중 · ' + E.focusProgressPct() + '%<div class="fc-prog"><i style="width:' + E.focusProgressPct() + '%"></i></div><button class="btn small" data-st="focus-work">중점에 매진 (행동 1)</button></div>' : '') +
      '</div>' +
      '<div class="st-panel"><h3>정세 기록 <span class="owner">' + E.eraString(s) + '</span></h3>' +
      '<div class="world-news">' +
      (s.world.news.length ? s.world.news.slice(0, 4).map(n => '<div class="wn-row"><span class="wn-date">' + n.y + '.' + n.m + '</span><span>' + esc(n.t) + '</span></div>').join('') : '<div class="empty-note">아직 세상이 조용하다</div>') +
      '</div>' +
      (st.log.length ? '<div class="focus-log">' + st.log.slice(-3).reverse().map(x => { const df = E.focusDef(x.id); return '<div class="wn-row done"><span class="wn-date">' + x.y + '.' + x.m + '</span><span>중점 완료 — ' + (df ? df.name : x.id) + '</span></div>'; }).join('') + '</div>' : '') +
      '</div>' +
      '</div></div></div>';

    $$('#screen-strategy [data-focus]').forEach(b => b.addEventListener('click', function () {
      const id = b.dataset.focus;
      const f = E.focusDef(id);
      if (!f) return;
      if (!E.focusAvailable(id)) return;
      UI.sfx('click');
      const st2 = E.focusState();
      if (st2.current) { UI.toast('이미 다른 중점을 진행 중이다', 'bad'); return; }
      UI.modal({
        title: f.name, eyebrow: '전략 중점 · ' + D.focusBranches[f.branch].name,
        html: '<p>' + f.desc + '</p><div class="infobox">' + f.detail + '</div><p class="dim small">비용 ' + f.cost + ' 포인트 · 보유 ' + st2.points + ' · 완료까지 약 ' + f.cost + '개월</p>',
        actions: [
          { label: '돌아간다', run: function () { UI.closeModal(); } },
          { label: '착수한다', cls: 'primary', run: function () {
            const r = E.startFocus(id);
            UI.closeModal();
            UI.toast(r.msg, r.ok ? 'good' : 'bad');
            UI.renderStrategy(); UI.renderHUD();
          } }
        ]
      });
    }));
    $$('#screen-strategy [data-st]').forEach(b => b.addEventListener('click', function () {
      const a = b.dataset.st;
      if (a === 'map') { UI.sfx('click'); UI.showMap(); }
      else if (a === 'focus-work') { UI.sfx('click'); UI.result(A.focusWork()); }
    }));
    $$('#screen-strategy [data-faction]').forEach(b => b.addEventListener('click', function () {
      const fid2 = b.dataset.faction;
      const fs2 = E.factionStats(fid2);
      const f = D.factions[fid2] || { name: fid2, desc: '' };
      UI.sfx('open');
      UI.modal({
        title: f.name, eyebrow: '세력',
        html: '<p>' + (f.desc || '') + '</p><div class="derived" style="grid-template-columns:1fr 1fr">' +
          '<div><span>세력</span><b>' + fs2.power + '</b></div><div><span>도시</span><b>' + fs2.cities + '</b></div>' +
          '<div><span>병력</span><b>' + fs2.troops.toLocaleString() + '</b></div><div><span>안정</span><b>' + fs2.stability + '</b></div>' +
          '<div><span>국방</span><b>' + fs2.defense + '</b></div><div><span>민심</span><b>' + fs2.order + '</b></div>' +
          '</div>',
        actions: [{ label: '닫는다', run: function () { UI.closeModal(); } }]
      });
    }));
  };

  /* ---------------- 결과 모달 ---------------- */
  UI.result = function (res) {
    if (!res) { UI.renderAll(); return; }
    if (res.type === 'battle') return UI.startBattleScreen();
    if (res.type === 'duel') return UI.startDuelScreen();
    UI.modal({
      title: res.title || '', eyebrow: '기록',
      html: res.html || '<p>' + esc(res.text) + '</p>',
      actions: [{ label: '계속', cls: 'primary', run: function () { UI.closeModal(); UI.renderAll(); UI.processPending(); } }]
    });
    UI.renderAll();
  };

  /* ---------------- 모달 ---------------- */
  UI.modal = function (opt) {
    const layer = $('#modal-layer');
    const box = $('#modal-box');
    layer.classList.remove('hidden');
    const choices = (opt.choices || []).map((c, i) => {
      return '<button class="choice' + (c.risky ? ' risky' : '') + '" data-choice="' + i + '"><b>' + c.label + '</b>' + (c.hint ? '<span>' + c.hint + '</span>' : '') + '</button>';
    }).join('');
    const actions = (opt.actions || []).map((a, i) => '<button class="btn ' + (a.cls || '') + '" data-mact="' + i + '">' + a.label + '</button>').join('');
    box.className = 'modal-box' + (opt.wide ? ' wide' : '') + (opt.narrow ? ' narrow' : '');
    box.innerHTML =
      (opt.eyebrow ? '<div class="modal-eyebrow">' + opt.eyebrow + '</div>' : '') +
      (opt.seal ? '<div class="modal-seal">' + opt.seal + '</div>' : '') +
      '<h2>' + (opt.title || '') + '</h2>' +
      '<div class="modal-text">' + (opt.html || '') + '</div>' +
      (choices ? '<div class="modal-choices">' + choices + '</div>' : '') +
      (actions ? '<div class="modal-actions">' + actions + '</div>' : '');
    // 이벤트
    $$('#modal-box [data-choice]').forEach(b => b.addEventListener('click', function () {
      const c = opt.choices[parseInt(b.dataset.choice, 10)];
      if (c && c.run) { UI.sfx('click'); c.run(); }
    }));
    $$('#modal-box [data-mact]').forEach(b => b.addEventListener('click', function () {
      const a = opt.actions[parseInt(b.dataset.mact, 10)];
      if (a && a.run) { UI.sfx('click'); a.run(); }
    }));
    UI.sfx('open');
  };

  UI.closeModal = function () {
    $('#modal-layer').classList.add('hidden');
    UI._eventOpen = false;
    if (UI._afterModal) { const f = UI._afterModal; UI._afterModal = null; f(); }
  };

  /* ---------------- 장소 풍경 ---------------- */
  D.placeFlavor = {
    court: [
      '서기가 붓을 적신다. 명부의 이름 하나가 사람 하나의 일생이다.',
      '벽에 걸린 지도에는 붉은 선이 몇 개 그어져 있다. 최근에 그은 선이다.',
      '마루 끝에서 늙은 아전이 졸고 있다. 그의 허리에는 40년의 관청 냄새가 밴다.',
      '누군가 문밖에서 기다린다. 오늘 내릴 결정을 기다리는 사람들이다.'
    ],
    army: [
      '병사들의 함성이 성벽을 넘어간다. 새들이 놀라 날아오른다.',
      '창끝이 햇빛을 받아 일제히 빛난다. 아직은 서툴지만, 발은 맞춰지고 있다.',
      '모래 위에 땀방울이 떨어진다. 내일의 전장도 이 모래와 같을 것이다.',
      '교관의 목소리가 쉬었다. 그래도 그는 계속 외친다.'
    ],
    social: [
      '술잔 부딪는 소리 사이로, 어제의 전투 이야기가 오간다.',
      '구석의 악사가 낮게 노래한다. 가사에는 이름 없는 장수의 이야기가 담겨 있다.',
      '여관 주인이 값을 부른다. 세상이 어지러울수록 술값은 오른다.',
      '누군가 내 옷자락을 본다. 이 도시에는 눈이 많다.'
    ],
    life: [
      '상인들이 손짓으로 값을 흥정한다. 말보다 손이 빠르다.',
      '말 한 필이 값을 기다린다. 눈이 사람처럼 총명하다.',
      '마당의 감나무에 열매가 달렸다. 올해도 붉다.',
      '등불이 흔들린다. 바람이 문틈으로 들어온다.'
    ],
    gate: [
      '성문을 지키는 병사가 졸고 있다. 발소리에 놀라 자세를 고친다.',
      '문밖의 길이 멀리 구불어진다. 저 끝에 무엇이 있을지 아무도 모른다.',
      '노점의 노파가 국을 끓인다. 나그네에게 한 그릇을 건넨다.',
      '바람이 성문 틈으로 불어온다. 피 냄새인지, 흙 냄새인지.'
    ]
  };

  /* ---------------- 이벤트 처리 ---------------- */
  UI.processPending = function () {
    const s = E.state;
    if (!s) return;
    if (s.mode === 'dead') { UI.showDeath(); return; }
    if (s.mode === 'unified') { UI.showVictory(); return; }
    if (UI._eventOpen) return;
    if (!s.pending.length) {
      if (UI._settlePending) { const st = UI._settlePending; UI._settlePending = null; UI.showSettle(st); }
      UI.renderAll(); return;
    }
    const id = s.pending.shift();
    if (id.indexOf('RANDOM:') === 0) {
      UI.showRandomEvent(id.slice(7));
    } else if (id.indexOf('MEET:') === 0) {
      UI.showEncounter(id.slice(5));
    } else if (id.indexOf('DEFEND:') === 0) {
      UI.showDefend(id.slice(7));
    } else {
      UI.showTimelineEvent(id);
    }
  };

  UI.showTimelineEvent = function (id) {
    const ev = E.getEvent(id);
    if (!ev) { UI.processPending(); return; }
    UI._eventOpen = true;
    const choices = E.eventChoices(ev);
    const html = '<p>' + ev.text + '</p>' + (choices.length ? '' : '<p class="dim small">' + (ev.news || '') + '</p>');
    if (!choices.length) {
      const r = E.resolveEvent(ev, null);
      UI._eventOpen = false;
      const extra = (r.text && r.text !== ev.news) ? '<div class="infobox">' + r.text + '</div>' : '';
      UI.modal({
        title: ev.title, eyebrow: E.eraString(E.state) + ' · 역사', seal: '史',
        html: '<p>' + ev.text + '</p>' + extra + (ev.news && ev.news !== r.text ? '<p class="dim small">' + ev.news + '</p>' : ''),
        actions: [{ label: '계속', cls: 'primary', run: function () { UI.closeModal(); UI.processPending(); } }]
      });
      return;
    }
    UI.modal({
      title: ev.title, eyebrow: E.eraString(E.state) + ' · 역사의 갈림길', seal: '史',
      html: html,
      choices: choices.map((c, i) => ({
        label: c.label, risky: c.risky,
        hint: (c.hint || '') + (c.check ? ' · 성공률 ' + E.checkOdds(c.check) + '%' : '') + (c.req && !c.req(E.state) ? ' · 조건 부족' : ''),
        run: function () {
          UI.closeModal();
          const r = E.resolveEvent(ev, i);
          UI._eventOpen = false;
          UI.modal({
            title: c.label, eyebrow: ev.title, seal: '史',
            html: '<p>' + (r.text || c.text || '') + '</p>' + (r.ok === true ? '<p class="jade small">판정 성공</p>' : r.ok === false ? '<p class="crimson small">판정 실패</p>' : ''),
            actions: [{ label: '계속', cls: 'primary', run: function () { UI.closeModal(); UI.renderAll(); UI.processPending(); } }]
          });
          UI.sfx(r.ok === false ? 'bad' : 'gong');
          UI.renderAll();
        }
      })),
      actions: []
    });
  };

  UI.showRandomEvent = function (id) {
    const ev = E.getRandomEvent(id);
    if (!ev) { UI.processPending(); return; }
    UI._eventOpen = true;
    const choices = (ev.choices || []).filter(c => !c.req || c.req(E.state));
    UI.modal({
      title: ev.title, eyebrow: E.eraString(E.state) + ' · 사건', seal: '事',
      html: '<p>' + ev.text + '</p>',
      choices: choices.map(c => ({
        label: c.label,
        hint: (c.hint || '') + (c.check ? ' · 성공률 ' + E.checkOdds(c.check) + '%' : ''),
        risky: false,
        run: function () {
          UI.closeModal();
          let text = c.text || '';
          let ok = null;
          if (c.eff) E.applyEffects(c.eff);
          if (c.check) {
            ok = E.rollCheck(c.check);
            const br = ok ? c.success : c.fail;
            if (br) { if (br.eff) E.applyEffects(br.eff); text = br.text; }
          }
          E.log(text, ok === false ? 'bad' : 'good');
          UI._eventOpen = false;
          UI.modal({
            title: ev.title, eyebrow: '사건', seal: '事',
            html: '<p>' + text + '</p>' + (ok === true ? '<p class="jade small">성공</p>' : ok === false ? '<p class="crimson small">실패</p>' : ''),
            actions: [{ label: '계속', cls: 'primary', run: function () { UI.closeModal(); UI.renderAll(); UI.processPending(); } }]
          });
          UI.sfx(ok === false ? 'bad' : 'coin');
          UI.renderAll();
        }
      })),
      actions: choices.length ? [] : [{ label: '계속', run: function () { UI._eventOpen = false; UI.closeModal(); UI.processPending(); } }]
    });
  };

  /* ---------------- 이름난 인물 조우 ---------------- */
  UI.showEncounter = function (id) {
    const ev = E.getEncounter(id);
    if (!ev) { UI.processPending(); return; }
    const cd = D.chars.find(c => c.id === ev.charId);
    if (!cd) { UI.processPending(); return; }
    UI._eventOpen = true;
    const before = E.bondLevel(ev.charId).at;
    const aff = E.affection(ev.charId);
    const lv = E.bondLevel(ev.charId);
    const choices = ev.choices.filter(c => !c.req || c.req(E.state));
    UI.modal({
      title: ev.title, eyebrow: E.eraString(E.state) + ' · 인연', seal: cd.name.slice(0, 1),
      html: '<p class="quote">"' + cd.quote + '"</p><p>' + ev.text + '</p>' +
        '<div class="kv small"><span>인연</span><b style="color:' + lv.color + '">' + lv.name + ' · 호감 ' + aff + '</b></div>',
      choices: choices.map(c => ({
        label: c.label,
        hint: (c.hint || '') + (c.check ? ' · 성공률 ' + E.checkOdds({ stat: c.check.stat, dc: c.check.dc, bonus: (c.check.bonus || 0) + 12 }) + '%' : ''),
        run: function () {
          UI.closeModal();
          let text = c.text || '', gain = (typeof c.aff === 'number' ? c.aff : 0), ok = null;
          if (c.check) {
            ok = E.rollCheck({ stat: c.check.stat, dc: c.check.dc, bonus: (c.check.bonus || 0) + 12 });
            const br = ok ? c.success : (c.fail || c);
            if (br) {
              if (br.eff) E.applyEffects(br.eff);
              if (br.text) text = br.text;
              if (typeof br.aff === 'number') gain = br.aff;
            }
          } else if (c.eff) {
            E.applyEffects(c.eff);
          }
          if (gain) E.addAffection(ev.charId, gain);
          E.log(cd.name + '과(와) 마주했다. ' + (gain >= 0 ? '(호감 +' + gain + ')' : '(호감 ' + gain + ')'), gain >= 0 ? 'good' : 'normal');
          UI._eventOpen = false;
          const after = E.bondLevel(ev.charId);
          const up = after.at > before;
          let oath = '';
          if (up) {
            E.applyEffects({ fame: 2 });
            E.news(cd.name + '과(와) ' + after.name + '의 인연을 맺었다.');
            if (after.at >= 90) {
              E.applyEffects({ fame: 4 });
              E.addTroops(300);
              oath = '<div class="bond-up">' + cd.name + E.josa(cd.name, 'i') + ' 내 앞에서 맹세했다. "이 목숨, 그대와 함께하겠소." 지원군 300명이 깃발 아래 모였다.</div>';
              E.news(cd.name + E.josa(cd.name, 'i') + ' ' + E.state.player.name + '과(와) 생사지교를 맺었다.');
            } else if (after.at >= 70) {
              oath = '<div class="hint">이제 그에게 원조를 청할 수 있다. (인연 → 인연을 맺는다 → 원조를 청한다)</div>';
            }
          }
          UI.modal({
            title: ev.title, eyebrow: cd.name + ' · 인연', seal: cd.name.slice(0, 1),
            html: '<p>' + text + '</p>' + (ok === true ? '<p class="jade small">판정 성공</p>' : ok === false ? '<p class="crimson small">판정 실패</p>' : '') +
              '<div class="bond-line"><b style="color:' + after.color + '">' + after.name + '</b> · 호감 ' + E.affection(ev.charId) + (gain ? ' <span class="dim">(' + (gain > 0 ? '+' : '') + gain + ')</span>' : '') + '</div>' +
              '<div class="hint">' + after.perk + '</div>' +
              (up ? '<div class="bond-up">인연이 깊어졌다 — ' + after.name + '</div>' : '') + oath,
            actions: [{ label: '계속', cls: 'primary', run: function () { UI.closeModal(); UI.renderAll(); UI.processPending(); } }]
          });
          UI.sfx(ok === false ? 'bad' : 'gong');
          UI.renderAll();
        }
      })),
      actions: choices.length ? [] : [{ label: '계속', cls: 'primary', run: function () { UI._eventOpen = false; UI.closeModal(); UI.processPending(); } }]
    });
  };

  UI.showVictory = function () {
    const s = E.state, p = s.player;
    const toasts = $('#toast-layer'); if (toasts) toasts.innerHTML = '';
    UI.show('end');
    $('#screen-end').innerHTML =
      '<div class="end-wrap">' +
      '<div class="end-seal" style="border-color:rgba(216,178,94,.75);color:var(--gold);width:110px;height:110px">天下<br>統一</div>' +
      '<h1>천하통일</h1>' +
      '<div class="end-sub">' + s.year + '년 ' + s.month + '월 · ' + esc(p.name) + ' · ' + D.pathNames[p.path] + '</div>' +
      '<div class="end-stats">' +
      '<div class="end-stat"><span>도시</span><b>' + E.factionCities(p.factionId).length + ' / ' + D.cities.length + '</b></div>' +
      '<div class="end-stat"><span>명성</span><b>' + Math.round(p.fame) + '</b></div>' +
      '<div class="end-stat"><span>전투</span><b>' + p.battlesWon + '승 ' + p.battlesLost + '패</b></div>' +
      '<div class="end-stat"><span>가문</span><b>' + (p.generation || 1) + '대</b></div>' +
      '</div>' +
      '<div class="end-eulogy">' + esc(p.name) + '의 깃발 아래 모든 성문이 열렸다.<br>' +
      '400년의 한실이 무너진 뒤, 오십 년의 분열이 끝났다. 누군가는 이를 통일이라 부르고, 누군가는 찬탈이라 부를 것이다.<br><br>' +
      '역사는 늘 이기는 자의 붓으로 써진다. 그러나 오늘만큼은, 붓을 쥔 자가 당신이다.</div>' +
      '<div class="flex gap10 wrap" style="justify-content:center;margin-top:20px">' +
      '<button class="btn primary" data-vic="continue">계속 살아간다</button>' +
      '<button class="btn" data-vic="title">처음으로</button>' +
      '</div></div>';
    $$('#screen-end [data-vic]').forEach(b => b.addEventListener('click', function () {
      if (b.dataset.vic === 'continue') { s.mode = 'play'; UI.show('city'); UI.renderAll(); }
      else { E.state = null; UI.renderTitle(); }
    }));
  };

  UI.showDefend = function (cityId) {
    const s = E.state;
    const c = E.city(cityId);
    UI._eventOpen = true;
    UI.modal({
      title: '성벽 아래의 적', eyebrow: E.eraString(s) + ' · 전투', seal: '戰',
      html: '<p>' + E.factionName(c.attackFaction || c.owner) + '의 군이 ' + E.cityDef(cityId).name + '으로 밀려온다. 성문을 닫고 방어해야 한다.</p><p class="dim small">적 병력 약 ' + (c.attackTroops || Math.round(c.troops * 1.3)).toLocaleString() + ' · 아군 ' + s.player.troops.toLocaleString() + '</p>',
      actions: [
        { label: '성을 버리고 도망친다', cls: 'danger', run: function () { UI.closeModal(); E.setOwner(cityId, c.attackFaction); s.player.cityId = E.neighbors(cityId)[0] || cityId; E.log('성을 버리고 달아났다.', 'bad'); UI._eventOpen = false; UI.processPending(); } },
        { label: '싸운다', cls: 'primary', run: function () { UI.closeModal(); UI._eventOpen = false; const r = A.defend(cityId); if (r && r.type === 'battle') UI.startBattleScreen(); } }
      ]
    });
  };

  /* ---------------- 지도 ---------------- */
  UI.showMap = function () {
    UI.show('map');
    UI.renderMap();
  };

  UI.renderMap = function () {
    const s = E.state, p = s.player;
    const cityHTML = D.cities.map(c => {
      const st = E.city(c.id);
      const f = D.factions[st.owner] || D.factions.neutral;
      const here = p.cityId === c.id;
      return '<g class="city-node' + (here ? ' here' : '') + '" data-city="' + c.id + '" transform="translate(' + c.x + ',' + c.y + ')">' +
        '<circle class="hit" r="26"></circle>' +
        '<circle class="dot" r="' + (3 + st.dev * 0.45) + '" fill="' + f.color + '" stroke="rgba(0,0,0,.6)" stroke-width="1.2"/>' +
        (here ? '<circle r="16" fill="none" stroke="#d8b25e" stroke-width="1" opacity=".8"><animate attributeName="r" values="10;20;10" dur="3s" repeatCount="indefinite"/></circle>' : '') +
        '<text x="0" y="' + (-9 - st.dev * 0.4) + '" text-anchor="middle">' + c.name + '</text>' +
        '<text class="tag" x="0" y="' + (13 + st.dev * 0.3) + '" text-anchor="middle">' + (st.troops / 1000).toFixed(1) + '천</text>' +
        '</g>';
    }).join('');
    const routeHTML = D.routes.map(r => {
      const a = E.cityDef(r[0]), b = E.cityDef(r[1]);
      return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(216,178,94,.13)" stroke-width="1" stroke-dasharray="3 5"/>';
    }).join('');

    let sideHTML = '<div class="map-side">';
    if (UI.mapSel) {
      const cd = E.cityDef(UI.mapSel), c = E.city(UI.mapSel);
      const adj = E.adjacent(p.cityId, UI.mapSel);
      const mine = c.owner === p.factionId;
      sideHTML = '<div class="map-side"><h3>' + cd.name + '</h3><div class="mowner">' + E.factionName(c.owner) + ' · ' + cd.region + ' · ' + cd.terrain + '</div>' +
        '<div class="kv small"><span>병력</span><b>' + c.troops.toLocaleString() + '</b></div>' +
        '<div class="kv small"><span>성벽</span><b>' + c.walls + '</b></div>' +
        '<div class="kv small"><span>민심</span><b>' + c.order + '</b></div>' +
        '<p class="dim small" style="line-height:1.6;margin-top:8px">' + cd.desc + '</p>' +
        '<div class="mact">' +
        (adj ? '<button class="btn small" data-mact="travel">이동한다 (금 ' + (15 + Math.round(cd.dev * 2)) + ')</button>' : '<button class="btn small" disabled>길이 닿지 않는다</button>') +
        (adj && !mine ? '<button class="btn small danger" data-mact="attack">공격한다</button>' : '') +
        '<button class="btn small ghost" data-mact="close">닫는다</button>' +
        '</div>';
    } else {
      sideHTML += '<h3>천하</h3><div class="mowner">' + E.eraString(s) + '</div>' +
        '<p class="dim small" style="line-height:1.7;margin-top:10px">도시를 눌러 병력과 사정을 살피시오. 인접한 도시로는 이동하거나 공격할 수 있소.</p>' +
        '<div class="empty-note">' + E.factionName(E.homeFaction()) + ' ' + E.factionCities(E.homeFaction()).length + '성 · 세력 ' + E.powerRanking().length + '개</div>' +
        '<div class="kv small" style="margin-top:12px"><span>내 위치</span><b>' + E.cityDef(p.cityId).name + '</b></div>' +
        '<div class="kv small"><span>세력</span><b>' + (p.factionId ? E.factionName(p.factionId) : '재야') + '</b></div>';
    }
    sideHTML += '</div>';
    const legend = ['han', 'cao', 'liu', 'wu', 'yuan', 'dong', 'ma', 'yellow'].map(f => '<span><i style="background:' + D.factions[f].color + '"></i>' + D.factions[f].name + '</span>').join('');
    $('#screen-map').innerHTML =
      '<div class="map-wrap">' +
      '<div class="map-head"><div><h2>천하 지도</h2><div class="sub small dim">' + E.eraString(s) + ' · 도시를 눌러 살펴보라</div></div>' +
      '<div class="map-legend">' + legend + '</div></div>' +
      '<div class="map-hint">← 좌우로 밀어 지도를 살펴보세요 →</div>' +
      '<div class="map-body"><div class="map-canvas" id="mapCanvas">' +
      '<svg viewBox="234 40 700 534" preserveAspectRatio="xMidYMid meet">' +
      '<defs><radialGradient id="mapbg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#241c14"/><stop offset="1" stop-color="#0e0b08"/></radialGradient></defs>' +
      '<rect x="234" y="56" width="696" height="478" fill="url(#mapbg)"/>' +
      // 강
      '<path d="M300 300 Q380 288 450 292 T560 276 T660 246 T760 262 T832 278" stroke="rgba(111,150,184,.24)" stroke-width="4" fill="none"/>' +
      '<path d="M380 470 Q470 500 540 514 T650 492 T740 446 T820 432 T888 456" stroke="rgba(111,150,184,.24)" stroke-width="4" fill="none"/>' +
      '<text x="500" y="270" font-size="11" fill="rgba(111,150,184,.5)">황하</text>' +
      '<text x="848" y="474" font-size="11" fill="rgba(111,150,184,.5)">장강</text>' +
      routeHTML + cityHTML +
      '</svg></div>' + sideHTML + '</div></div>';

    $$('#screen-map [data-city]').forEach(g => {
      g.addEventListener('click', function () {
        UI.sfx('click');
        UI.mapSel = g.dataset.city;
        UI.renderMap();
      });
    });
    $$('#screen-map [data-mact]').forEach(b => b.addEventListener('click', function () {
      const act = b.dataset.mact;
      if (act === 'close') { UI.mapSel = null; UI.renderMap(); return; }
      if (act === 'travel') { const r = A.travel(UI.mapSel); UI.mapSel = null; UI.show('city'); UI.renderAll(); UI.result(r); }
      if (act === 'attack') { const r = A.attack(UI.mapSel); if (r && r.type === 'battle') UI.startBattleScreen(); }
    }));
    // 모바일: 현재 위치가 보이도록 가로 스크롤
    const mb = document.querySelector('.map-body');
    const cv = document.querySelector('.map-canvas');
    if (mb && cv && mb.scrollWidth > mb.clientWidth + 10) {
      const cd = E.cityDef(p.cityId);
      const px = ((cd.x - 234) / 700) * cv.clientWidth;
      mb.scrollLeft = Math.max(0, px - mb.clientWidth / 2);
    }
  };

  /* ---------------- 인물 ---------------- */
  UI.renderChar = function () {
    const s = E.state, p = s.player;
    const tabs = [['overview', '개요'], ['stats', '능력'], ['family', '가문'], ['social', '인연'], ['items', '소지품'], ['chronicle', '기록']];
    const city = E.cityDef(p.cityId);
    const spouse = p.spouseId ? D.chars.find(c => c.id === p.spouseId) : null;
    let body = '';
    if (UI.tab === 'overview') {
      body = '<div class="infobox"><b>' + esc(p.originName) + '</b> · ' + D.pathNames[p.path] + (p.factionId ? ' · ' + E.factionName(p.factionId) : '') + '<br>' +
        '나이 ' + E.age(s) + '세 · ' + city.name + ' 거주 · ' + (p.spouseId ? '배우자 ' + (spouse ? spouse.name : '') : '미혼') + '<br>' +
        '전투 ' + p.battlesWon + '승 ' + p.battlesLost + '패 · 공적 ' + p.merit + ' · 세대 ' + (p.generation || 1) + '</div>' +
        '<div class="divider"></div>' +
        '<div class="kv"><span>체력</span><b>' + Math.round(p.hp) + ' / ' + p.maxHp + '</b></div>' +
        '<div class="kv"><span>사기</span><b>' + Math.round(p.morale) + '</b></div>' +
        '<div class="kv"><span>명성 / 악명</span><b>' + Math.round(p.fame) + ' / ' + Math.round(p.infamy) + '</b></div>' +
        '<div class="kv"><span>자금 / 병량</span><b>' + Math.round(p.gold).toLocaleString() + '금 / ' + Math.round(p.food) + '섬</b></div>' +
        '<div class="kv"><span>병력</span><b>' + p.troops.toLocaleString() + ' (보' + p.army.inf + ' 기' + p.army.cav + ' 궁' + p.army.arc + ')</b></div>' +
        '<p class="dim small" style="margin-top:14px">' + (!p.spouseId ? '혼인하면 가문이 이어지고, 죽으면 자녀가 뒤를 잇는다.' : (E.heirCandidates().length ? '가문을 이을 후계자: ' + E.heirCandidates()[0].name + ' (' + E.heirCandidates()[0].age + '세)' : (p.children.length ? '자녀가 아직 어리다. 14세가 되면 후계자가 될 수 있다.' : '아직 자녀가 없다. 세월이 흐르면 아이가 생길 것이다.'))) + '</p>' +
        '<h3 class="panel-title" style="margin-top:20px">최근 행적</h3>' +
        '<div class="mini-log">' + (s.log.slice(-5).reverse().map(l => '<div class="ml-row"><span class="ml-date">' + l.y + '.' + l.m + '</span><span class="ml-text' + (l.type === 'bad' ? ' bad' : l.type === 'good' ? ' good' : '') + '">' + esc(l.t) + '</span></div>').join('') || '<div class="empty-note">기록이 없다</div>') + '</div>' +
        '<h3 class="panel-title" style="margin-top:20px">가까운 인연</h3>' +
        '<div class="mini-log">' + (Object.keys(s.relations).filter(id => s.relations[id].met).sort((a, b) => E.affection(b) - E.affection(a)).slice(0, 4).map(id => {
          const c = D.chars.find(x => x.id === id);
          return c ? '<div class="ml-row"><span class="ml-date">' + c.name + '</span><span class="ml-text">' + E.relationLabel(E.affection(id)) + ' · ' + E.affection(id) + '</span></div>' : '';
        }).join('') || '<div class="empty-note">아직 인연이 없다</div>') + '</div>';
    } else if (UI.tab === 'stats') {
      body = '<div class="stat-block">' + ['might', 'intel', 'politics', 'charm', 'command'].map(k =>
        '<div class="stat-line"><span>' + E.statLabel[k] + '</span><div class="bar"><i style="width:' + pct(E.baseStat(k), 100) + '"></i></div><b>' + E.baseStat(k) + '</b></div>').join('') + '</div>' +
        '<div class="divider"></div>' +
        '<div class="kv"><span>일기토 전투력</span><b>' + E.duelPower() + '</b></div>' +
        '<div class="kv"><span>부대 지휘력</span><b>' + E.battleCommand() + '</b></div>' +
        '<p class="dim small mt10">능력치는 수련·사건·아이템으로 오릅니다. 60을 넘으면 이름 있는 장수, 90을 넘으면 천하의 인재라 불립니다.</p>';
    } else if (UI.tab === 'family') {
      body = '<h3 class="gold small" style="margin-bottom:8px">배우자</h3>' +
        (spouse ? '<div class="list-row"><span class="lr-name">' + spouse.name + '</span><span class="lr-meta">호감 ' + E.affection(spouse.id) + '</span><span class="lr-val">' + (spouse.title || '') + '</span></div>' : '<div class="empty-note">아직 혼인하지 않았다</div>') +
        '<h3 class="gold small" style="margin:16px 0 8px">자녀</h3>' +
        (p.children.length ? p.children.map(k => '<div class="list-row"><span class="lr-name">' + k.name + ' (' + (s.year - k.birthYear) + '세)</span><span class="lr-meta">교육 ' + (k.edu || 0) + ' · ' + k.talent + '</span><span class="lr-val">무' + k.stats.might + ' 지' + k.stats.intel + ' 통' + k.stats.command + '</span></div>').join('') : '<div class="empty-note">아직 아이가 없다</div>') +
        '<p class="dim small mt14">자녀는 14세부터 후계자가 될 수 있다. 교육으로 능력치를 키울 수 있다.</p>';
    } else if (UI.tab === 'social') {
      const known = Object.keys(s.relations).filter(id => s.relations[id].met || s.relations[id].affection !== 0);
      body = '<div class="infobox">인연이 깊으면 <b>등용 성공 · 지휘 보정 · 원조(병력·금·군량) · 지원군</b>이 따라온다. 막역지우(70)부터 원조를 청할 수 있다.</div>' +
        '<div class="divider"></div>' +
        (known.length ? known.sort((a, b) => E.affection(b) - E.affection(a)).map(id => {
          const c = D.chars.find(x => x.id === id);
          if (!c) return '';
          const lv = E.bondLevel(id);
          return '<div class="list-row"><span class="lr-name">' + c.name + (p.sworn.indexOf(id) >= 0 ? ' <span class="tag gold">의형제</span>' : '') + '</span><span class="lr-meta">' + (c.title || '') + ' · ' + lv.perk + '</span><span class="lr-val" style="color:' + lv.color + '">' + lv.name + ' (' + E.affection(id) + ')</span></div>';
        }).join('') : '<div class="empty-note">아직 인연이 없다</div>');
      if (p.sworn.length) {
        body += '<h3 class="gold small" style="margin:16px 0 8px">도원의 형제</h3>' + p.sworn.map(id => {
          const c = D.chars.find(x => x.id === id);
          return c ? '<div class="list-row"><span class="lr-name">' + c.name + '</span><span class="lr-val">생사지교</span></div>' : '';
        }).join('');
      }
    } else if (UI.tab === 'items') {
      body = p.items.length ? p.items.map(iid => {
        const it = D.items[iid];
        return '<div class="list-row"><span class="lr-name">' + it.name + '</span><span class="lr-meta">' + it.type + '</span><span class="lr-val">' + (it.atk ? '공+' + it.atk : '') + (it.def ? ' 방+' + it.def : '') + (it.intel ? ' 지+' + it.intel : '') + '</span></div>';
      }).join('') : '<div class="empty-note">가진 것이 없다</div>';
      if (p.goods && Object.keys(p.goods).length) {
        body += '<h3 class="gold small" style="margin:16px 0 8px">교역 화물</h3>' + Object.keys(p.goods).map(k => '<div class="list-row"><span class="lr-name">' + k + '</span><span class="lr-val">' + p.goods[k] + '</span></div>').join('');
      }
    } else if (UI.tab === 'chronicle') {
      const logs = s.log.slice(-30).reverse();
      body = logs.length ? logs.map(l => '<div class="list-row"><span class="lr-meta" style="min-width:56px">' + l.y + '.' + l.m + '</span><span class="lr-name" style="color:' + (l.type === 'bad' ? '#c98079' : l.type === 'good' ? '#9ac4a6' : 'var(--paper-dim)') + '">' + esc(l.t) + '</span></div>').join('') : '<div class="empty-note">기록이 없다</div>';
    }

    $('#screen-char').innerHTML =
      '<div class="char-wrap">' +
      '<div class="char-hero"><div class="seal">' + esc(p.name.slice(0, 1)) + '</div>' +
      '<h2>' + esc(p.name) + '</h2><div class="ctitle">' + E.rankName() + ' · ' + E.age(s) + '세</div>' +
      '<div class="ctags">' + p.traits.map(t => '<span class="tag gold">' + t + '</span>').join('') + '</div>' +
      '<div class="divider"></div>' +
      '<div class="char-stats">' + ['might', 'intel', 'politics', 'charm', 'command'].map(k =>
        '<div class="cs-row"><span>' + E.statLabel[k] + '</span><div class="cs-bar"><i style="width:' + pct(E.baseStat(k), 100) + '"></i></div><b>' + E.baseStat(k) + '</b></div>').join('') + '</div>' +
      '<div class="divider"></div>' +
      '<div class="kv small"><span>명성</span><b>' + Math.round(p.fame) + '</b></div>' +
      '<div class="kv small"><span>악명</span><b>' + Math.round(p.infamy) + '</b></div>' +
      '<div class="kv small"><span>공적</span><b>' + p.merit + '</b></div>' +
      '<div class="kv small"><span>소속</span><b>' + (p.factionId ? E.factionName(p.factionId) : '재야') + '</b></div>' +
      '</div>' +
      '<div class="panel" style="padding:22px">' +
      '<div class="tabs">' + tabs.map(t => '<button class="tab' + (UI.tab === t[0] ? ' active' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
      body + '</div></div>';
    $$('#screen-char [data-tab]').forEach(b => b.addEventListener('click', function () { UI.tab = b.dataset.tab; UI.renderChar(); }));
  };

  UI.showCharDetail = function (charId) {
    const s = E.state;
    const c = D.chars.find(x => x.id === charId);
    if (!c) return;
    const st = s.world.chars[charId];
    const aff = E.affection(charId);
    const canDrink = st.city === s.player.cityId;
    UI.modal({
      title: c.name + ' ' + (c.hanja || ''), eyebrow: (c.title || '') + ' · ' + E.factionName(st.faction), seal: c.name.slice(0, 1),
      html: '<p class="quote">"' + c.quote + '"</p>' +
        '<p>' + c.desc + '</p>' +
        '<div class="derived" style="grid-template-columns:1fr 1fr">' +
        ['might', 'intel', 'politics', 'charm', 'command'].map(k => '<div><span>' + E.statLabel[k] + '</span><b>' + c.stats[k] + '</b></div>').join('') + '</div>' +
        '<div class="kv small" style="margin-top:10px"><span>호감도</span><b>' + E.relationLabel(aff) + ' (' + aff + ')</b></div>' +
        '<div class="kv small"><span>거처</span><b>' + E.cityDef(st.city).name + '</b></div>' +
        (c.romance ? '<p class="dim small">혼인 가능 인물 — 호감도 40 이상, 명성 25 이상, 200금</p>' : ''),
      choices: [
        canDrink ? { label: '인연을 맺는다', hint: '화법을 골라 호감을 쌓는다 · 행동 1', run: function () { UI.closeModal(); UI.approachModal(charId); } } : null,
        canDrink && !st.faction ? { label: '등용을 권한다', hint: '행동 1 · 확률', run: function () { UI.closeModal(); UI.result(A.recruit(charId)); } } : null,
        c.romance && convMaybeAff(aff) && !s.player.spouseId ? { label: '청혼한다', hint: '호감도 ' + aff + ' · 200금', run: function () { UI.closeModal(); UI.result(A.propose(charId)); } } : null,
        canDrink ? { label: '선물을 건넨다', hint: '금 120 · 호감도 상승', run: function () { UI.closeModal(); UI.result(A.gift(charId)); } } : null,
        canDrink && A.canRequestAid(charId) ? { label: '원조를 청한다', hint: '막역지우 — 병력 · 금 · 군량', run: function () { UI.closeModal(); UI.result(A.requestAid(charId)); } } : null
      ].filter(Boolean),
      actions: [{ label: '닫는다', run: function () { UI.closeModal(); } }]
    });
  };
  const convMaybeAff = function (a) { return a >= 40; };

  UI.gift = function (charId) { UI.result(A.gift(charId)); };

  /* ---------------- 전투 화면 ---------------- */
  UI.startBattleScreen = function () {
    UI.show('battle');
    UI.renderBattle();
  };

  UI.captureModal = function (b) {
    const s = E.state, p = s.player;
    const ransom = 200 + (p.rankLevel || 0) * 150 + Math.round(p.gold * 0.1);
    const gen = b.enemy.generalId ? D.chars.find(c => c.id === b.enemy.generalId) : null;
    UI.modal({
      title: '포로가 되었다', eyebrow: '전투 · 사로잡힘', seal: '擒',
      html: '<p>칼이 목에 닿았다. 적장이 내 얼굴을 내려다본다. 선택은 단 한 번뿐이다.</p>' +
        '<div class="warnbox">몸값 ' + ransom + '금 · 탈옥 실패 시 부상 · 설득 실패 시 처형될 수 있다 (낮은 확률)</div>',
      choices: [
        { label: '투항한다', hint: '몸값 ' + ransom + '금 · 명성 -4', run: function () {
          UI.closeModal();
          p.gold = Math.max(0, p.gold - ransom);
          E.applyEffects({ fame: -4, infamy: 1, hp: -8 });
          E.log('포로가 되어 몸값 ' + ransom + '금을 치렀다. 굴욕은 오래 남는다.', 'bad');
          UI.afterCapture('투항');
        } },
        { label: '탈옥을 시도한다', hint: '무력 판정 · 성공률 ' + E.checkOdds({ stat: 'might', dc: 55 }) + '%', run: function () {
          UI.closeModal();
          if (E.rollCheck({ stat: 'might', dc: 55 })) {
            E.applyEffects({ hp: -12, fame: 3 });
            E.log('밤에 밧줄을 끊고 달아났다. 달빛이 나를 도왔다.', 'good');
            UI.afterCapture('탈옥 성공');
          } else {
            p.gold = Math.max(0, p.gold - ransom);
            E.applyEffects({ hp: -26, infamy: 2, fame: -2 });
            E.log('탈옥에 실패해 붙잡혔다. 몸값을 치르고 풀려났다.', 'bad');
            UI.afterCapture('탈옥 실패');
          }
        } },
        { label: '적장을 설득한다', hint: '매력 판정 · 성공률 ' + E.checkOdds({ stat: 'charm', dc: 62 }) + '% · 실패 시 위험', risky: true, run: function () {
          UI.closeModal();
          if (E.rollCheck({ stat: 'charm', dc: 62 })) {
            E.applyEffects({ fame: 5, hp: -4 });
            if (gen) E.addAffection(gen.id, 15);
            E.log('적장이 칼을 거두었다. "네 말이 맞다. 가라."', 'good');
            UI.afterCapture('설득 성공');
          } else if (E.chance(12)) {
            E.log('적장은 고개를 저었고, 칼이 내려왔다.', 'bad');
            E.die('처형');
            UI.closeModal(); UI.showDeath();
          } else {
            p.gold = Math.max(0, p.gold - ransom);
            E.applyEffects({ hp: -18, infamy: 2 });
            UI.afterCapture('설득 실패');
          }
        } }
      ],
      actions: []
    });
  };

  UI.afterCapture = function (how) {
    const b = C.battle;
    UI.modal({
      title: how, eyebrow: '전투', seal: '擒',
      html: '<p>' + (how === '투항' ? '몸값을 치르고 풀려났다. 살아남은 것이 다행인지, 수치인지 알 수 없다.' : how === '탈옥 성공' ? '어둠 속을 달렸다. 뒤에서 고함소리가 들렸지만, 잡히지 않았다.' : how === '설득 성공' ? '적장은 나를 보내주었다. 그 눈에 존경이 스쳐 지나갔다.' : '결국 몸값을 치렀다. 상처가 깊다.') + '</p>',
      actions: [{ label: '돌아간다', cls: 'primary', run: function () { UI.closeModal(); C.close(); UI.show('city'); UI.renderAll(); UI.processPending(); } }]
    });
  };

  UI.renderBattle = function () {
    const b = C.battle;
    if (!b) { UI.show('city'); return; }
    if (!b.active) {
      if (b.captured) { UI.captureModal(b); b.captured = false; return; }
      const results = { win: ['승리', '적군이 무너졌다. 전장에 승리의 북소리가 울린다.'], lose: ['패배', '진형이 무너졌다. 목숨을 건져야 한다.'], draw: ['무승부', '해가 저물어 양군이 물러났다.'], retreat: ['후퇴', '아군을 보존했다. 그러나 물러난 것은 사실이다.'] };
      const r = results[b.result] || ['전투 종료', ''];
      const occupied = b.result === 'win' && b.playerSide === 'atk';
      const spoilsHtml = b.result === 'win' ? '<div class="battle-spoils">' +
        (b.spoils ? '<span><i>노획</i><b class="gold">금 +' + b.spoils.toLocaleString() + '</b></span><span><i>군량</i><b class="gold">+' + (b.foodSpoils || 0) + '섬</b></span>' : '') +
        '<span><i>전공</i><b>+' + (b.meritGain || 0) + '</b></span><span><i>명성</i><b>+' + (b.fameGain || 0) + '</b></span>' +
        '<span><i>아군 손실</i><b class="crimson">' + (b.playerLoss || 0).toLocaleString() + '명</b></span>' +
        '<span><i>적군 손실</i><b>' + (b.enemyLoss || 0).toLocaleString() + '명</b></span></div>' :
        b.result === 'lose' ? '<div class="battle-spoils"><span><i>아군 손실</i><b class="crimson">' + (b.playerLoss || 0).toLocaleString() + '명</b></span><span><i>명성</i><b class="crimson">−3</b></span><span><i>체력</i><b class="crimson">−' + (b.hpLoss || 0) + '</b></span></div>' : '';
      UI.modal({
        title: r[0], eyebrow: '전투', seal: '戰',
        html: '<p>' + r[1] + '</p><div class="infobox">아군 ' + b.player.troops.toLocaleString() + '명 생존 · 적군 ' + b.enemy.troops.toLocaleString() + '명 생존</div>' + spoilsHtml +
          (occupied ? '<p class="jade mt10">' + E.cityDef(b.cityId).name + '의 성문이 열렸다. 이제 이 성은 내 것이다.</p>' : ''),
        actions: [{ label: '돌아간다', cls: 'primary', run: function () { UI.closeModal(); C.close(); if (E.state.mode === 'dead') { UI.showDeath(); return; } if (E.state.mode === 'unified') { UI.showVictory(); return; } UI.show('city'); UI.renderAll(); UI.processPending(); } }]
      });
      return;
    }
    const pR = pct(b.player.troops, Math.max(1, b.player.startTroops));
    const eR = pct(b.enemy.troops, Math.max(1, b.enemy.startTroops));
    $('#screen-battle').innerHTML =
      '<div class="battle-wrap">' +
      '<div class="battle-top">' +
      '<div class="army-card"><div class="aname">' + esc(b.player.name) + '군</div><div class="acmd">지휘 ' + b.player.cmd + ' · ' + (b.playerSide === 'atk' ? '공격측' : '수비측') + '</div>' +
      '<div class="army-bars"><div class="abline"><span>병력</span><div class="bar"><i style="width:' + pR + '"></i></div><b>' + b.player.troops.toLocaleString() + '</b></div>' +
      '<div class="abline"><span>사기</span><div class="bar mor"><i style="width:' + b.player.morale + '%"></i></div><b>' + Math.round(b.player.morale) + '</b></div></div></div>' +
      '<div class="battle-vs">VS</div>' +
      '<div class="army-card enemy"><div class="aname">' + esc(b.enemy.name) + '</div><div class="acmd">지휘 ' + b.enemy.cmd + ' · ' + (b.playerSide === 'atk' ? '수비측' : '공격측') + ' · ' + b.terrain + '</div>' +
      '<div class="army-bars"><div class="abline"><span>병력</span><div class="bar"><i style="width:' + eR + '"></i></div><b>' + b.enemy.troops.toLocaleString() + '</b></div>' +
      '<div class="abline"><span>사기</span><div class="bar mor"><i style="width:' + b.enemy.morale + '%"></i></div><b>' + Math.round(b.enemy.morale) + '</b></div></div></div>' +
      '</div>' +
      '<div class="battle-log" id="battleLog">' + b.log.map(l => '<p class="' + l.cls + '">' + l.t + '</p>').join('') + '</div>' +
      '<div class="round-hint">' + b.round + '합째 · 날씨 ' + b.weather + ' · 지형 ' + b.terrain + (b.playerSide === 'atk' && b.kind === 'siege' ? ' · 성벽 ' + b.cityWalls : '') + '</div>' +
      '<div class="tactics">' + Object.keys(D.tactics).map(t => {
        const dis = t === 'retreat' ? '' : '';
        return '<button class="tactic" data-tactic="' + t + '"><b>' + D.tactics[t].name + '</b><span>' + D.tactics[t].desc + '</span></button>';
      }).join('') +
      (b.canDuel ? '<button class="tactic duel" data-duel="1"><b>일기토를 신청한다</b><span>적장 ' + (b.enemy.generalId ? (D.chars.find(c => c.id === b.enemy.generalId) || {}).name || b.enemy.name : '') + '과(와) 1:1</span></button>' : '') +
      '</div>' +
      '<div class="battle-foot">' +
      '<div class="bf-col"><b>지형 · ' + b.terrain + '</b><span>' + (b.terrain === '평야' ? '기병에 유리, 매복에 불리' : b.terrain === '산악' ? '궁병·매복에 유리, 기병 불리' : b.terrain === '습지' ? '기병 크게 불리, 화계 약화' : b.terrain === '물가' ? '궁병 유리, 기병 불리' : '기병 유리, 화계 강화') + '</span></div>' +
      '<div class="bf-col"><b>날씨 · ' + b.weather + '</b><span>' + (b.weather === '비' ? '화계 위력 절반' : b.weather === '바람' ? '화계 위력 증가' : b.weather === '안개' ? '지휘력 판정이 흔들린다' : '특별한 영향 없음') + '</span></div>' +
      '<div class="bf-col"><b>아군 편성</b><span>보병 ' + b.player.inf.toLocaleString() + ' · 기병 ' + b.player.cav.toLocaleString() + ' · 궁병 ' + b.player.arc.toLocaleString() + '</span></div>' +
      '</div></div>';
    const logEl = $('#battleLog');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
    $$('#screen-battle [data-tactic]').forEach(btn => btn.addEventListener('click', function () {
      UI.sfx(btn.dataset.tactic === 'fire' ? 'drum' : 'sword');
      C.battleChoose(btn.dataset.tactic);
      UI.renderBattle();
      UI.renderHUD();
    }));
    $$('#screen-battle [data-duel]').forEach(btn => btn.addEventListener('click', function () {
      UI.challengeDuel();
    }));
  };

  UI.challengeDuel = function () {
    const b = C.battle;
    if (!b || !b.canDuel) return;
    const eid = b.enemy.generalId;
    const c = eid ? D.chars.find(x => x.id === eid) : null;
    if (!c) { UI.toast('적장이 응하지 않는다', 'bad'); return; }
    UI.sfx('drum');
    if (!C.duelAccept(eid)) {
      b.canDuel = false;
      C.blog(c.name + '이(가) 일기토를 거절했다. "목숨은 아까운 법이지."', '');
      UI.renderBattle();
      return;
    }
    C.startDuel({
      enemyId: eid,
      intro: c.name + '이(가) 말을 몰아 진 앞에 나섰다. "나와 겨뤄보겠나!"',
      onEnd: function (result) {
        UI.closeModal();
        UI.show('battle');
        UI.renderBattle();
        UI.renderHUD();
      }
    });
    UI.startDuelScreen();
  };

  /* ---------------- 일기토 화면 ---------------- */
  UI.startDuelScreen = function () {
    UI.show('duel');
    UI.renderDuel();
  };

  UI.renderDuel = function () {
    const d = C.duel;
    if (!d) { UI.show('city'); UI.renderAll(); return; }
    if (!d.active) {
      const txt = d.result === 'win' ? '적장이 말에서 떨어졌다.' : '무릎이 꺾였다. 하늘이 보였다.';
      UI.modal({
        title: d.result === 'win' ? '일기토 승리' : '일기토 패배', eyebrow: '一騎討', seal: '鬪',
        html: '<p>' + txt + '</p><p class="dim small">' + (d.practice ? '연습이었다. 다행이다.' : '전장의 사기가 크게 흔들렸다.') + '</p>',
        actions: [{ label: '돌아간다', cls: 'primary', run: function () { UI.closeModal(); C.duel = null; if (C.battle && C.battle.active) { UI.show('battle'); UI.renderBattle(); } else { UI.show('city'); UI.renderAll(); } } }]
      });
      return;
    }
    const dact = [
      ['attack', '공격', '정면으로 벤다'],
      ['defend', '방어', '막고 기를 모은다'],
      ['dodge', '회피', '흘리고 거리를 둔다'],
      ['taunt', '도발', '허를 찌른다'],
      ['special', '필살', d.player.ki >= 100 ? '기의 일격' : '기 부족(' + Math.floor(d.player.ki) + '%)']
    ];
    $('#screen-duel').innerHTML =
      '<div class="duel-wrap">' +
      '<div class="duel-stage">' +
      '<div class="duel-fighters">' +
      '<div class="fighter"><div class="fart">' + (d.practice ? '校' : '我') + '</div><div class="fname">' + esc(d.player.name) + '</div><div class="fweapon">무력 ' + d.player.might + '</div>' +
      '<div class="fhp"><i style="width:' + pct(d.player.hp, d.player.maxHp) + '"></i></div><div class="fki"><i style="width:' + d.player.ki + '%"></i></div><div class="fcap">체력 · 기</div></div>' +
      '<div class="vsmark" style="font-size:1.4rem;color:var(--crimson)">對</div>' +
      '<div class="fighter"><div class="fart">' + (d.enemy.style === 'aggressive' ? '猛' : d.enemy.style === 'defensive' ? '守' : '詭') + '</div><div class="fname">' + esc(d.enemy.name) + '</div><div class="fweapon">무력 ' + d.enemy.might + '</div>' +
      '<div class="fhp"><i style="width:' + pct(d.enemy.hp, d.enemy.maxHp) + '"></i></div><div class="fki"><i style="width:' + d.enemy.ki + '%"></i></div><div class="fcap">체력 · 기</div></div>' +
      '</div></div>' +
      '<div class="duel-read">' + C.duelHint() + '</div>' +
      '<div class="duel-log" id="duelLog">' + d.log.map(l => '<p class="' + l.cls + '">' + l.t + '</p>').join('') + '</div>' +
      '<div class="duel-acts">' + dact.map(a =>
        '<button class="dact' + (a[0] === 'special' ? ' special' : '') + '" data-dact="' + a[0] + '"' + (a[0] === 'special' && d.player.ki < 100 ? ' disabled' : '') + '><b>' + a[1] + '</b><span>' + a[2] + '</span></button>').join('') + '</div>' +
      '<div class="duel-foot">' +
      '<div class="bf-col"><b>상성</b><span>공격은 도발을 벤다 · 도발은 방어를 뚫는다 · 방어는 공격을 막는다</span></div>' +
      '<div class="bf-col"><b>필살</b><span>기 100%에서 사용. 적이 회피하면 빗나간다.</span></div>' +
      '<div class="bf-col"><b>통찰</b><span>지력이 높을수록 적의 자세를 읽어낸다.</span></div>' +
      '</div>' +
      '<p class="center dim small mt10">' + d.round + '합 · 기 ' + Math.floor(d.player.ki) + '% · 상대 기 ' + Math.floor(d.enemy.ki) + '%</p>' +
      '</div>';
    const logEl = $('#duelLog');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
    $$('#screen-duel [data-dact]').forEach(b => b.addEventListener('click', function () {
      UI.sfx(b.dataset.dact === 'special' ? 'gong' : 'sword');
      const r = C.duelChoose(b.dataset.dact);
      if (r && r.error) { UI.toast(r.error, 'bad'); return; }
      UI.renderDuel();
      UI.renderHUD();
    }));
  };

  /* ---------------- 사망/계승 ---------------- */
  UI.showDeath = function () {
    const s = E.state, p = s.player;
    const heirs = E.heirCandidates();
    const toasts = $('#toast-layer'); if (toasts) toasts.innerHTML = '';
    UI.show('end');
    const scenes = s.history.slice(-3).reverse();
    $('#screen-end').innerHTML =
      '<div class="end-wrap">' +
      '<div class="end-seal">' + (s.death && s.death.cause === '전사' ? '戰死' : '永眠') + '</div>' +
      '<h1>' + esc(p.name) + '</h1>' +
      '<div class="end-sub">' + (p.birthYear) + ' — ' + s.year + ' · ' + E.age(s) + '세 · ' + D.pathNames[p.path] + (p.factionId ? ' · ' + E.factionName(p.factionId) : '') + '</div>' +
      '<div class="end-stats">' +
      '<div class="end-stat"><span>명성</span><b>' + Math.round(p.fame) + '</b></div>' +
      '<div class="end-stat"><span>악명</span><b>' + Math.round(p.infamy) + '</b></div>' +
      '<div class="end-stat"><span>전투</span><b>' + p.battlesWon + '승 ' + p.battlesLost + '패</b></div>' +
      '<div class="end-stat"><span>가문</span><b>' + (p.generation || 1) + '대</b></div>' +
      '</div>' +
      '<div class="end-eulogy">' + esc(p.name) + E.josa(p.name, 'eun') + ' ' + D.pathNames[p.path] + E.josa(D.pathNames[p.path], 'ro') + ' ' + (p.factionId ? E.factionName(p.factionId) + '의 ' : '') + '길을 걸었다.<br>' +
      (function () {
        const sp = p.spouseId ? D.chars.find(c => c.id === p.spouseId) : null;
        if (sp && p.children.length) return '배우자 ' + sp.name + E.josa(sp.name, 'wa') + ' 함께했고, 자녀 ' + p.children.length + '명을 남겼다.<br>';
        if (sp) return '배우자 ' + sp.name + E.josa(sp.name, 'wa') + ' 함께했다.<br>';
        if (p.children.length) return '자녀 ' + p.children.length + '명을 남겼다.<br>';
        return '홀로 걷다 홀로 멈추었다.<br>';
      })() +
      '사인: ' + (s.death ? s.death.cause : '병') + (s.death ? ' · ' + s.death.y + '년 ' + s.death.m + '월' : '') + '.<br><br>' +
      (scenes.length ? '이름을 남긴 순간들.<br>' + scenes.map(h => '· ' + h.y + '년 — ' + h.title).join('<br>') + '<br><br>' : '') +
      (heirs.length ? '가문은 아직 끝나지 않았다.' : '이름은 바람에 흩어지고, 가문은 여기서 끝났다.') + '</div>' +
      (heirs.length ? '<p class="dim small">후계자: ' + heirs.map(h => h.name + '(' + h.age + '세)').join(', ') + '</p>' : '') +
      '<div class="flex gap10 wrap" style="justify-content:center;margin-top:20px">' +
      (heirs.length ? heirs.slice(0, 3).map(h => '<button class="btn primary" data-heir="' + h.id + '">' + h.name + '으로 잇는다</button>').join('') : '') +
      '<button class="btn" data-end="title">처음으로</button>' +
      '</div></div>';
    $$('#screen-end [data-heir]').forEach(b => b.addEventListener('click', function () {
      E.succeed(b.dataset.heir);
      UI.sfx('gong');
      UI.show('city');
      UI.place = 'court';
      UI.renderAll();
      UI.modal({
        title: '세대를 잇다', eyebrow: '가문', seal: '繼',
        html: '<p>' + esc(E.state.player.name) + '이(가) 아버지의 자리에 섰다. 남은 것은 이름과 빚, 그리고 몇 개의 약속이다.</p><p class="dim small">' + (E.state.player.generation) + '대째 · 명성 ' + Math.round(E.state.player.fame) + '</p>',
        actions: [{ label: '계속', cls: 'primary', run: function () { UI.closeModal(); UI.renderAll(); } }]
      });
    }));
    $$('#screen-end [data-end]').forEach(b => b.addEventListener('click', function () {
      E.state = null; UI.renderTitle();
    }));
  };

  /* ---------------- 저장/설정/기록 ---------------- */
  UI.showSaves = function (loadOnly) {
    const saves = E.listSaves();
    const rows = saves.map(sv => {
      if (sv.empty) return '<div class="slot"><span class="snum">' + (sv.slot === 'auto' ? '자동' : sv.slot) + '</span><span class="sinfo"><b>빈 슬롯</b><span>저장할 수 있다</span></span><span class="sact">' + (sv.slot !== 'auto' ? '<button class="btn small" data-save="' + sv.slot + '">저장</button>' : '') + '</span></div>';
      return '<div class="slot"><span class="snum">' + (sv.slot === 'auto' ? '자동' : sv.slot) + '</span>' +
        '<span class="sinfo"><b>' + esc(sv.name) + ' · ' + sv.title + '</b><span>' + sv.year + '년 ' + sv.month + '월 · ' + sv.generation + '대 · ' + new Date(sv.at).toLocaleString('ko-KR') + '</span></span>' +
        '<span class="sact"><button class="btn small" data-load="' + sv.slot + '">불러오기</button>' + (sv.slot !== 'auto' ? '<button class="btn small danger" data-del="' + sv.slot + '">×</button>' : '') + '</span></div>';
    }).join('');
    UI.modal({
      title: loadOnly ? '이어하기' : '저장 / 불러오기', eyebrow: '기록 보관', wide: false,
      html: '<div class="slots">' + rows + '</div><p class="dim small mt10">저장은 브라우저에 남는다. 자동 저장은 매달 갱신된다.</p>' +
        '<div class="divider"></div>' +
        '<div class="opt-row"><span>효과음</span><button class="switch ' + (Snd.on ? 'on' : '') + '" data-opt="sound"></button></div>' +
        '<div class="opt-row"><span>배경 음</span><button class="switch ' + (UI._bgm ? 'on' : '') + '" data-opt="bgm"></button></div>' +
        '<div class="opt-row"><span>새 게임</span><button class="btn small" data-opt="newgame">처음부터</button></div>',
      actions: [{ label: '닫는다', run: function () { UI.closeModal(); } }]
    });
    $$('#modal-box [data-save]').forEach(b => b.addEventListener('click', function () {
      if (!E.state) return; E.save(b.dataset.save); UI.closeModal(); UI.showSaves();
    }));
    $$('#modal-box [data-load]').forEach(b => b.addEventListener('click', function () {
      const sl = b.dataset.load;
      if (E.load(sl)) { UI.closeModal(); UI.show('city'); UI.place = 'court'; UI.renderAll(); UI.processPending(); }
      else UI.toast('불러오기 실패', 'bad');
    }));
    $$('#modal-box [data-del]').forEach(b => b.addEventListener('click', function () {
      E.deleteSave(b.dataset.del); UI.closeModal(); UI.showSaves(loadOnly);
    }));
    $$('#modal-box [data-opt]').forEach(b => b.addEventListener('click', function () {
      const o = b.dataset.opt;
      if (o === 'sound') { Snd.toggle(); b.classList.toggle('on', Snd.on); UI.renderHUD(); }
      if (o === 'bgm') { UI._bgm = !UI._bgm; b.classList.toggle('on', UI._bgm); if (UI._bgm) Snd.startBgm(); else Snd.stopBgm(); }
      if (o === 'newgame') { UI.closeModal(); UI.modal({ title: '새 게임', html: '<p>지금의 기록은 자동 저장에 남아 있다. 새 장수를 만들겠는가?</p>', actions: [{ label: '취소', run: function () { UI.closeModal(); } }, { label: '새로 시작', cls: 'primary', run: function () { UI.closeModal(); UI.renderCreate(); } }] }); }
    }));
  };

  UI.showLog = function () {
    const s = E.state;
    if (!s) return;
    const logs = s.log.slice(-60).reverse();
    UI.modal({
      title: '기록', eyebrow: E.eraString(s), wide: true,
      html: '<div style="max-height:50vh;overflow:auto">' + logs.map(l => '<div class="list-row"><span class="lr-meta" style="min-width:64px">' + l.y + '.' + l.m + '</span><span class="lr-name" style="color:' + (l.type === 'bad' ? '#c98079' : l.type === 'good' ? '#9ac4a6' : l.type === 'quote' ? '#cbb98f' : 'var(--paper-dim)') + '">' + esc(l.t) + '</span></div>').join('') + '</div>',
      actions: [{ label: '닫는다', run: function () { UI.closeModal(); } }]
    });
  };

  /* ---------------- 전체 렌더 ---------------- */
  UI.renderAll = function () {
    if (!E.state) return;
    UI.renderHUD();
    UI.renderLogbar();
    if (UI.screen === 'city') UI.renderCity();
    else if (UI.screen === 'strategy') UI.renderStrategy();
    else if (UI.screen === 'map') UI.mapSel = UI.mapSel; // 지도는 수동
    else if (UI.screen === 'char') UI.renderChar();
    else if (UI.screen === 'battle') UI.renderBattle();
    else if (UI.screen === 'duel') UI.renderDuel();
  };

  UI.toast = function (msg, kind) {
    const layer = $('#toast-layer');
    while (layer.children.length >= 4) layer.removeChild(layer.firstChild);
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    $('#toast-layer').appendChild(el);
    setTimeout(function () { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 400); }, 2200);
  };

  /* ---------------- 내비게이션 ---------------- */
  UI.bindNav = function () {
    const focusEl = $('#hud-focus');
    if (focusEl) focusEl.addEventListener('click', function () {
      if (!E.state) return;
      UI.sfx('click'); UI.showStrategy();
    });
    $$('.navbtn[data-nav]').forEach(b => b.addEventListener('click', function () {
      const n = b.dataset.nav;
      UI.sfx('click');
      if (!E.state) return;
      if (n === 'city') { UI.show('city'); UI.renderCity(); }
      else if (n === 'strategy') UI.showStrategy();
      else if (n === 'map') UI.showMap();
      else if (n === 'char') { UI.show('char'); UI.renderChar(); }
      else if (n === 'log') UI.showLog();
      else if (n === 'save') UI.showSaves();
      else if (n === 'help') UI.introModal();
      else if (n === 'sound') { Snd.toggle(); UI.renderHUD(); UI.toast(Snd.on ? '소리 켜짐' : '소리 꺼짐'); }
    }));
  };

  /* ---------------- 초기화 ---------------- */
  UI.init = function () {
    try { if (localStorage.getItem('tg_sound') === '0') Snd.on = false; } catch (e) { }
    E.hooks.onLog = function (t) { UI.renderLogbar(); };
    E.hooks.onChange = function () { };
    E.hooks.onToast = function (t, k) { UI.toast(t, k); };
    UI.bindNav();
    document.addEventListener('keydown', function (e) {
      if ($('#modal-layer') && !$('#modal-layer').classList.contains('hidden')) return;
      if (!E.state) return;
      const k = e.key.toLowerCase();
      if (k === 'm') { UI.showMap(); }
      else if (k === 'c') { UI.show('char'); UI.renderChar(); }
      else if (k === 't') { UI.showStrategy(); }
      else if (k === ' ') { e.preventDefault(); UI.advance(); }
      else if (k >= '1' && k <= '5') {
        const pl = D.places[parseInt(k, 10) - 1];
        if (pl) { UI.place = pl.id; if (UI.screen !== 'city') UI.show('city'); UI.renderCity(); }
      }
    });
    // 사운드 초기화 (첫 클릭)
    document.addEventListener('pointerdown', function once() {
      Snd.init();
      document.removeEventListener('pointerdown', once);
    });
    UI.renderTitle();
  };

  global.UI = UI;
})(window);
