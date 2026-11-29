/* ============================================================
   삼국지 · 장수열전 — 게임 엔진
   상태 · 시간 · 경제 · 효과 · 역사 진행 · 저장
   ============================================================ */
(function (global) {
  'use strict';
  const D = global.DATA;
  const E = {};

  /* ---------------- 난수 ---------------- */
  let _seed = (Date.now() >>> 0) || 123456789;
  E.setSeed = function (n) { _seed = n >>> 0; };
  E.rand = function () { // xorshift32
    _seed ^= _seed << 13; _seed >>>= 0;
    _seed ^= _seed >> 17;
    _seed ^= _seed << 5; _seed >>>= 0;
    return _seed / 4294967296;
  };
  E.randInt = function (a, b) { return Math.floor(E.rand() * (b - a + 1)) + a; };
  E.chance = function (p) { return E.rand() * 100 < p; };
  E.pick = function (arr) { return arr[Math.floor(E.rand() * arr.length)]; };
  E.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(E.rand() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  E.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- 상태 ---------------- */
  E.state = null;
  E.hooks = { onChange: null, onLog: null, onToast: null, onNews: null };

  E.player = function () { return E.state ? E.state.player : null; };
  E.city = function (id) { return E.state ? E.state.world.cities[id] : null; };
  E.char = function (id) { return E.state ? E.state.world.chars[id] : null; };
  E.chars = function () { return D.chars; };
  E.cityDef = function (id) { return D.cities.find(c => c.id === id); };
  E.faction = function (id) { return D.factions[id] || D.factions.neutral; };
  E.ownerOf = function (cityId) { const c = E.city(cityId); return c ? c.owner : 'neutral'; };
  E.factionCities = function (fid) { return D.cities.filter(c => E.city(c.id).owner === fid).map(c => c.id); };
  E.factionTroops = function (fid) { return E.factionCities(fid).reduce((a, cid) => a + E.city(cid).troops, 0); };
  E.power = function (fid) { const f = E.state.world.factions[fid]; return f ? f.power : 0; };

  E.adjacent = function (a, b) {
    return D.routes.some(r => (r[0] === a && r[1] === b) || (r[1] === a && r[0] === b));
  };
  E.neighbors = function (id) {
    const out = [];
    D.routes.forEach(r => { if (r[0] === id) out.push(r[1]); else if (r[1] === id) out.push(r[0]); });
    return out;
  };

  E.dateString = function (s) {
    s = s || E.state;
    return s.year + '년 ' + s.month + '월';
  };
  E.eraString = function (s) {
    s = s || E.state;
    return D.eraName(s.year) + ' ' + s.month + '월';
  };
  E.age = function (s) { s = s || E.state; return s.year - s.player.birthYear; };

  /* ---------------- 관계 ---------------- */
  E.rel = function (id) {
    const s = E.state;
    if (!s.relations[id]) s.relations[id] = { affection: 0, met: false, status: 'none' };
    return s.relations[id];
  };
  E.affection = function (id) { return E.rel(id).affection; };
  E.addAffection = function (id, v) {
    const r = E.rel(id);
    r.affection = E.clamp(r.affection + v, -100, 100);
    if (v !== 0) r.met = true;
    return r.affection;
  };
  E.relationLabel = function (v) {
    if (v >= 80) return '생사지교';
    if (v >= 60) return '막역지우';
    if (v >= 40) return '친우';
    if (v >= 20) return '알음';
    if (v > -20) return '무관심';
    if (v > -50) return '경계';
    return '원한';
  };

  /* ---------------- 스탯 ---------------- */
  E.baseStat = function (key) {
    const p = E.state.player;
    let v = p.stats[key] || 0;
    // 아이템 보정
    (p.items || []).forEach(iid => {
      const it = D.items[iid];
      if (!it) return;
      if (it[key]) v += it[key];
    });
    // 칭호/특성 소량 보정
    if (p.traits.indexOf('기마') >= 0 && key === 'command') v += 2;
    return E.clamp(Math.round(v), 1, 120);
  };
  E.duelPower = function () {
    const p = E.state.player;
    let v = E.baseStat('might') * 1.0 + E.baseStat('intel') * 0.18 + E.baseStat('charm') * 0.05;
    (p.items || []).forEach(iid => { const it = D.items[iid]; if (it && it.atk) v += it.atk * 0.7; });
    v += (p.hp < 40 ? -12 : 0) + (p.injury ? -8 : 0);
    return Math.round(v);
  };
  E.battleCommand = function () {
    const p = E.state.player;
    let v = E.baseStat('command') * 1.0 + E.baseStat('intel') * 0.35 + (p.morale - 50) * 0.2;
    (p.items || []).forEach(iid => { const it = D.items[iid]; if (it && it.def) v += it.def * 0.5; });
    return Math.round(v);
  };

  /* ---------------- 로그 ---------------- */
  E.log = function (text, type) {
    const s = E.state;
    if (!s) return;
    if (E._silent) return;
    s.log.push({ t: text, type: type || 'normal', y: s.year, m: s.month });
    if (s.log.length > 400) s.log.splice(0, s.log.length - 400);
    if (E.hooks.onLog) E.hooks.onLog(text, type);
  };
  E.news = function (text) {
    const s = E.state;
    if (!s) return;
    s.world.news.unshift({ t: text, y: s.year, m: s.month });
    if (s.world.news.length > 80) s.world.news.length = 80;
    if (E.hooks.onNews) E.hooks.onNews(text);
  };
  E.toast = function (text, kind) { if (E.hooks.onToast) E.hooks.onToast(text, kind); };
  E.changed = function () { if (E.hooks.onChange) E.hooks.onChange(); };

  /* ---------------- 생성 ---------------- */
  E.newGame = function (opt) {
    const origin = D.origins.find(o => o.id === opt.originId) || D.origins[0];
    const startCity = opt.city || 'luoyang';
    const stats = { might: 30, intel: 30, politics: 30, charm: 30, command: 30 };
    for (const k in origin.stats) stats[k] += origin.stats[k];
    for (const k in (opt.stats || {})) stats[k] += opt.stats[k];
    for (const k in stats) stats[k] = E.clamp(stats[k], 1, 95);

    const now = 184;
    const player = {
      id: 'player', name: opt.name || '무명', courtesy: opt.courtesy || '',
      gender: opt.gender || 'm', birthYear: now - (opt.age || 22),
      lifespan: E.randInt(58, 80),
      origin: origin.id, originName: origin.name,
      stats: stats,
      hp: 100, maxHp: 100, injury: 0,
      gold: origin.gold, food: origin.food,
      troops: 0, army: { inf: 0, cav: 0, arc: 0 },
      morale: 60, fame: origin.fame, infamy: origin.infamy, merit: 0,
      path: 'wanderer', rankLevel: 0, title: origin.startTitle,
      factionId: null, cityId: startCity,
      items: [], traits: origin.traits.slice(),
      spouseId: null, children: [], sworn: [], kills: 0,
      battlesWon: 0, battlesLost: 0, missions: 0, generation: 1,
      flags: {}, lastMarket: {}, apMax: 3, aidAsked: {}
    };

    const world = { cities: {}, factions: {}, chars: {}, flags: {}, news: [] };

    // 도시 초기화
    const troopsSeed = {
      luoyang: 12000, changan: 8000, hongnong: 3000, xuchang: 3000, ye: 6000,
      chenliu: 2200, pingyuan: 2000, beihai: 1800, xiapi: 3000, shouchun: 3500,
      wan: 4000, xinye: 900, xiangyang: 3200, jiangling: 3000, jiangxia: 2800,
      lujiang: 1800, jianye: 2200, wujun: 2000, kuaiji: 1500, chengdu: 6000,
      hanzhong: 3200, wuwei: 3000, jincheng: 2200, anding: 1800, shangdang: 2000,
      beiping: 4200, julou: 2600, changsha: 2200
    };
    D.cities.forEach(c => {
      world.cities[c.id] = {
        owner: 'han', troops: troopsSeed[c.id] || 2000,
        walls: c.walls, dev: c.dev, order: 60, food: 400 + c.dev * 40,
        governor: null, occupied: 0
      };
    });
    // 초기 소유
    ['wuwei', 'jincheng'].forEach(id => world.cities[id].owner = 'ma');
    ['beiping'].forEach(id => world.cities[id].owner = 'gongsun');
    ['xiapi'].forEach(id => world.cities[id].owner = 'tao');

    // 세력 초기화
    const powerSeed = { han: 980, yellow: 300, dong: 260, cao: 70, liu: 60, wu: 210, yuan: 260, yuan2: 160, gongsun: 150, biao: 210, yan: 240, ma: 160, tao: 120, zhanglu: 110, lu: 60, neutral: 0 };
    Object.keys(D.factions).forEach(fid => {
      world.factions[fid] = {
        power: powerSeed[fid] || 0,
        relation: fid === 'neutral' ? 0 : 0,
        alive: fid !== 'lu',
        leader: D.factions[fid].leader
      };
    });

    // 인물 초기화
    D.chars.forEach(c => {
      world.chars[c.id] = {
        alive: !c.death || c.death >= now,
        faction: c.faction, city: c.city, hp: 100, loyalty: 70,
        relation: 'neutral', asked: false
      };
    });


    const s = {
      v: 2, year: 184, month: 2, turn: 0, ap: 3,
      player: player, world: world, relations: {}, log: [], history: [],
      pending: [], mode: 'play', death: null, fired: {}, rngUsed: [],
      focus: { points: 1, done: [], current: null, progress: 0, log: [] },
      stats: { battles: 0, wins: 0, kills: 0, months: 0 },
      settings: { sound: true, bgm: false }
    };
    E.state = s;
    // 시작 인연: 출신에 따른 기본 관계
    if (origin.id === 'noble') { E.addAffection('xunyu', 10); E.addAffection('wangyun', 8); }
    if (origin.id === 'merchant') { E.addAffection('mifuren', 8); }
    if (origin.id === 'knight') { E.addAffection('guanyu', 6); E.addAffection('taishici', 5); }
    if (origin.id === 'scribe') { E.addAffection('xunyu', 6); }
    if (origin.id === 'frontier') { E.addAffection('mateng', 8); E.addAffection('machao', 5); }

    if (opt.preset) {
      E.fastForward(opt.preset);
      E.applyPreset(opt.preset);
    } else {
      E.log(D.openingLines[startCity] || D.openingLines.default, 'story');
      E.log(origin.quote, 'quote');
    }
    E.checkTimeline();
    return s;
  };

  /* ---------------- 실존 인물 프리셋 ---------------- */
  E.fastForward = function (presetId) {
    const P = D.presets.find(x => x.id === presetId);
    if (!P) return;
    const s = E.state;
    E._silent = true;
    let guard = 0;
    while ((s.year < P.year || (s.year === P.year && s.month < P.month)) && guard++ < 1300) {
      s.month += 1;
      if (s.month > 12) { s.month = 1; s.year += 1; }
      s.turn += 1;
      D.timeline.forEach(ev => {
        if (s.fired[ev.id]) return;
        if (ev.date[0] > s.year) return;
        if (ev.date[0] === s.year && ev.date[1] > s.month) return;
        s.fired[ev.id] = true;
        if (ev.cond && !ev.cond(s)) return;
        if (ev.world) E.applyEffects(ev.world);
        if (ev.defaultEff) E.applyEffects(ev.defaultEff);
      });
    }
    E._silent = false;
  };

  E.applyPreset = function (presetId) {
    const P = D.presets.find(x => x.id === presetId);
    const c = D.chars.find(x => x.id === P.charId);
    const s = E.state, p = s.player;
    p.name = c.name;
    p.courtesy = c.hanja || '';
    p.gender = c.gender;
    p.birthYear = c.birth;
    p.lifespan = E.randInt(62, 84);
    if (c.death && c.death - c.birth > 30) p.lifespan = c.death - c.birth + E.randInt(0, 8);
    p.origin = 'preset';
    p.originName = '실존 인물';
    p.stats = Object.assign({}, c.stats);
    p.gold = P.gold; p.food = P.food;
    p.troops = 0; p.army = { inf: 0, cav: 0, arc: 0 };
    E.addTroops(P.troops || 0);
    p.morale = P.morale || 70;
    p.fame = P.fame; p.infamy = P.infamy || 0;
    p.merit = P.merit || 0;
    p.path = P.path; p.rankLevel = P.rank || 0; p.title = P.title;
    p.factionId = P.faction; p.cityId = P.city;
    p.items = (P.items || []).slice();
    p.traits = c.traits.slice();
    p.hp = 100; p.maxHp = 100;
    s.year = P.year; s.month = P.month;
    s.world.chars[c.id].alive = true;
    s.world.chars[c.id].player = true;
    s.world.chars[c.id].faction = P.faction;
    s.world.chars[c.id].city = P.city;
    // 해당 세력이 도시를 갖지 않으면 지정
    if (P.faction && !E.factionCities(P.faction).length) E.setOwner(P.city, P.faction);
    else if (P.faction && E.ownerOf(P.city) !== P.faction) E.setOwner(P.city, P.faction);
    // 인연
    (P.loves || []).forEach(l => E.addAffection(l[0], l[1]));
    s.fired = s.fired || {};
    // 시작 메시지
    E.log(P.intro, 'story');
    E.log(s.year === 184 ? (D.openingLines[P.city] || D.openingLines.default) : E.cityDef(P.city).desc, 'quote');
    E.news(P.name + '의 시대가 시작되었다. ' + P.year + '년 ' + P.month + '월.');
  };

  /* ---------------- 효과 적용 ---------------- */
  E.applyEffects = function (eff) {
    if (!eff) return;
    const s = E.state, p = s.player;
    const num = v => (typeof v === 'number' ? v : 0);

    if (eff.gold) p.gold = Math.max(0, p.gold + num(eff.gold));
    if (eff.food) p.food = Math.max(0, p.food + num(eff.food));
    if (eff.troops) E.addTroops(num(eff.troops));
    if (eff.morale) p.morale = E.clamp(p.morale + num(eff.morale), 0, 100);
    if (eff.fame) p.fame = E.clamp(p.fame + num(eff.fame), 0, 100);
    if (eff.infamy) p.infamy = E.clamp(p.infamy + num(eff.infamy), 0, 100);
    if (eff.merit) p.merit = Math.max(0, p.merit + num(eff.merit));
    if (eff.hp) p.hp = E.clamp(p.hp + num(eff.hp), 0, p.maxHp);
    if (eff.stat) for (const k in eff.stat) p.stats[k] = E.clamp((p.stats[k] || 30) + eff.stat[k], 1, 100);
    if (eff.affection) for (const k in eff.affection) E.addAffection(k, eff.affection[k]);
    if (eff.item) { E.addItem(eff.item); }
    if (eff.flag) for (const k in eff.flag) s.world.flags[k] = eff.flag[k];
    if (eff.path) p.path = eff.path;
    if (eff.rankLevel !== undefined) p.rankLevel = eff.rankLevel;
    if (eff.factionId !== undefined) { E.joinFaction(eff.factionId); }
    if (eff.title) p.title = eff.title;
    if (eff.city) { p.cityId = eff.city; }
    if (eff.owner) for (const k in eff.owner) E.setOwner(k, eff.owner[k]);
    if (eff.alive) for (const k in eff.alive) { if (s.world.chars[k]) s.world.chars[k].alive = eff.alive[k]; }
    if (eff.power) for (const k in eff.power) { if (s.world.factions[k]) s.world.factions[k].power = E.clamp(s.world.factions[k].power + eff.power[k], 0, 2000); }
    if (eff.relation) for (const k in eff.relation) { if (s.world.factions[k]) s.world.factions[k].relation = E.clamp(s.world.factions[k].relation + eff.relation[k], -100, 100); }
    if (eff.dev) for (const k in eff.dev) { const c = s.world.cities[k]; if (c) c.dev = E.clamp(c.dev + eff.dev[k], 1, 12); }
    if (eff.order) { const c = s.world.cities[p.cityId]; if (c) c.order = E.clamp(c.order + eff.order, 0, 100); }
    if (eff.orderAll) {
      D.cities.forEach(cd => {
        const c = s.world.cities[cd.id];
        if (!c) return;
        if (p.factionId ? c.owner === p.factionId : cd.id === p.cityId) c.order = E.clamp(c.order + eff.orderAll, 0, 100);
      });
    }
    if (eff.wallsAll) {
      D.cities.forEach(cd => {
        const c = s.world.cities[cd.id];
        if (!c) return;
        if (p.factionId ? c.owner === p.factionId : cd.id === p.cityId) c.walls = E.clamp(c.walls + eff.wallsAll, 1, 12);
      });
    }
    if (eff.troopsCity) for (const k in eff.troopsCity) { const c = s.world.cities[k]; if (c) c.troops = Math.max(0, c.troops + eff.troopsCity[k]); }
    if (eff.leader) for (const k in eff.leader) { if (s.world.factions[k]) s.world.factions[k].leader = eff.leader[k]; }
    if (eff.spouse) E.marry(eff.spouse, true);
    E.changed();
  };

  E.addItem = function (iid) {
    const p = E.state.player;
    const it = D.items[iid];
    if (!it) return;
    if (it.type === '소모') {
      if (iid === 'jiu') { p.morale = E.clamp(p.morale + 6, 0, 100); p.hp = E.clamp(p.hp + 3, 0, p.maxHp); }
      else if (iid === 'yao') { p.hp = E.clamp(p.hp + 25, 0, p.maxHp); p.injury = 0; }
      return;
    }
    if (p.items.indexOf(iid) < 0) p.items.push(iid);
  };

  E.setOwner = function (cityId, fid) {
    const c = E.city(cityId);
    if (!c) return;
    const prev = c.owner;
    c.owner = fid;
    if (!D.factions[fid]) c.owner = 'neutral';
    // 파벌 세력 이동
    if (E.state.world.factions[fid] && fid !== 'neutral') {
      E.state.world.factions[fid].power = E.clamp(E.state.world.factions[fid].power + 25, 0, 2000);
    }
    if (E.state.world.factions[prev] && prev !== 'neutral') {
      E.state.world.factions[prev].power = E.clamp(E.state.world.factions[prev].power - 25, 0, 2000);
    }
    E.relocateChars();
    E.changed();
  };

  E.relocateChars = function () {
    const s = E.state;
    D.chars.forEach(cd => {
      const st = s.world.chars[cd.id];
      if (!st || !st.alive) return;
      if (!st.faction || st.faction === 'neutral') return;
      const own = E.factionCities(st.faction);
      if (!own.length) return;
      if (E.ownerOf(st.city) !== st.faction) {
        st.city = own.indexOf(D.factions[st.faction].capital) >= 0 ? D.factions[st.faction].capital : own[0];
      }
    });
  };

  E.joinFaction = function (fid) {
    const p = E.state.player;
    if (fid === null) { p.factionId = null; return; }
    if (!D.factions[fid]) return;
    p.factionId = fid;
    const f = E.state.world.factions[fid];
    if (f) f.relation = E.clamp(f.relation + 10, -100, 100);
    // 해당 세력 도시로 이동
    const own = E.factionCities(fid);
    if (own.length && own.indexOf(p.cityId) < 0) p.cityId = own[0];
  };

  E.addTroops = function (n) {
    const p = E.state.player;
    p.troops = Math.max(0, p.troops + n);
    if (n > 0) p.army.inf = Math.max(0, p.army.inf + Math.round(n * 0.7));
    if (n > 0) p.army.arc = Math.max(0, p.army.arc + Math.round(n * 0.2));
    if (n > 0) p.army.cav = Math.max(0, p.army.cav + (n - Math.round(n * 0.7) - Math.round(n * 0.2)));
    if (n < 0) {
      // 비율대로 감소
      const total = p.army.inf + p.army.cav + p.army.arc;
      if (total > 0) {
        const ratio = Math.max(0, p.troops) / total;
        p.army.inf = Math.round(p.army.inf * ratio);
        p.army.cav = Math.round(p.army.cav * ratio);
        p.army.arc = Math.round(p.army.arc * ratio);
      }
    }
    // 병력과 구성 동기화
    const sum = p.army.inf + p.army.cav + p.army.arc;
    if (sum === 0 && p.troops > 0) p.army.inf = p.troops;
    if (sum > 0) p.troops = sum;
  };

  /* ---------------- 판정 ---------------- */
  E.checkOdds = function (check) {
    if (!check) return 100;
    const p = E.state.player;
    const stat = E.baseStat(check.stat || 'intel');
    let chance = 56 + (stat - check.dc) * 2.2 + (p.fame - p.infamy) * 0.12;
    if (p.hp < 30) chance -= 8;
    if (check.bonus) chance += check.bonus;
    return E.clamp(Math.round(chance), 15, 95);
  };
  E.rollCheck = function (check) { return E.chance(E.checkOdds(check)); };

  /* ---------------- 관직 ---------------- */
  E.rankName = function () {
    const p = E.state.player;
    if (p.path === 'lord') return '군주';
    if (p.path === 'governor') return '태수';
    if (p.path === 'officer') {
      const r = D.ranks[p.rankLevel] || D.ranks[1];
      return r.name;
    }
    return D.pathNames[p.path] || '재야';
  };
  E.canPromote = function () {
    const p = E.state.player;
    if (p.path !== 'officer') return false;
    const next = D.ranks[p.rankLevel + 1];
    if (!next) return false;
    return p.merit >= next.merit && p.fame >= next.fame;
  };
  E.promote = function () {
    const p = E.state.player;
    if (!E.canPromote()) return false;
    p.rankLevel += 1;
    p.title = D.ranks[p.rankLevel].name;
    if (p.rankLevel >= 3) p.fame = E.clamp(p.fame + 4, 0, 100);
    return true;
  };

  /* ---------------- 시간 ---------------- */
  E.advanceMonth = function (opt) {
    opt = opt || {};
    const s = E.state;
    if (!s || s.mode !== 'play') return;
    s.month += 1;
    if (s.month > 12) { s.month = 1; s.year += 1; }
    s.turn += 1; s.stats.months += 1;
    s.ap = s.player.apMax || 3;

    E.tickFocus();
    E.monthlyEconomy();
    E.monthlyHealth();
    E.monthlyFamily();
    E.monthlyWorld();
    E.bondMonthlyAid();
    if (!opt.noRandom) { E.rollRandomEvent(); E.rollEncounter(); }
    E.checkTimeline();
    E.checkUnification();
    E.changed();
  };

  E.checkUnification = function () {
    const s = E.state;
    if (!s || s.mode !== 'play') return false;
    const p = s.player;
    if (!p.factionId) return false;
    const all = D.cities.every(c => E.ownerOf(c.id) === p.factionId);
    if (all) {
      s.mode = 'unified';
      E.log('천하의 모든 성문이 내 깃발 아래 열렸다.', 'good');
      E.news(p.name + '이(가) 천하를 통일했다.');
      E.changed();
      return true;
    }
    return false;
  };

  E.monthlyEconomy = function () {
    const s = E.state, p = s.player;
    let income = 0, expense = 0;
    let foodGain = 0, foodUse = 0;

    // 봉급 / 통치 수입 (초반 생계가 빡빡하지 않도록 여유를 둔다)
    if (p.path === 'officer' && p.factionId) {
      income += 60 + p.rankLevel * 40;
    } else if (p.path === 'governor') {
      const c = E.city(p.cityId);
      if (c && c.owner === p.factionId) {
        income += Math.round(c.dev * 16 + c.order * 0.8);
        foodGain += Math.round(c.dev * 4);
      } else income += 90;
    } else if (p.path === 'lord') {
      const cities = E.factionCities(p.factionId);
      cities.forEach(cid => {
        const c = E.city(cid);
        income += Math.round(c.dev * 13 + c.order * 0.6);
        foodGain += Math.round(c.dev * 3.2);
      });
      if (!cities.length) income += 40;
    } else if (p.path === 'merchant') {
      income += 40 + Math.round(p.stats.politics * 1.2);
    } else if (p.path === 'bandit') {
      income += E.randInt(10, 50);
      if (E.chance(20)) { income += 60; E.news('산적들이 마을을 털어 곡식을 가져왔다.'); }
    } else {
      income += E.randInt(15, 35);
    }

    // 생활비
    expense += 10;
    // 군대 유지 (중점·인연으로 더 줄어든다)
    const cb = E.combatBonus();
    if (p.troops > 0) {
      expense += Math.round(p.troops * 0.03 * Math.max(0.5, 1 + (cb.upkeep || 0)));
      foodUse += Math.ceil(p.troops / 200);
    }
    // 가족 부양
    if (p.spouseId) expense += 12;
    expense += p.children.length * 6;

    // 전략 중점 · 인연의 매달 수입
    const fm = E.focusMonthly();
    income += fm.gold; foodGain += fm.food;

    const goldBefore = p.gold, foodBefore = p.food;
    p.gold += income - expense;
    p.food += foodGain - foodUse;

    // 이달의 정산 기록 (UI의 결산 띠가 이 값을 읽는다)
    s.stats.lastSettle = {
      y: s.year, m: s.month,
      income: income, expense: expense, gold: Math.round(p.gold - goldBefore),
      foodGain: foodGain, foodUse: foodUse, food: Math.round(p.food - foodBefore),
      salary: (p.path === 'officer' && p.factionId) ? (60 + p.rankLevel * 40) : 0,
      upkeep: p.troops > 0 ? Math.round(p.troops * 0.03 * Math.max(0.5, 1 + (cb.upkeep || 0))) : 0,
      troops: p.troops
    };

    if (p.gold < 0) {
      p.gold = 0;
      p.morale = E.clamp(p.morale - 5, 0, 100);
      p.infamy = E.clamp(p.infamy + 1, 0, 100);
      if (p.troops > 0) E.addTroops(-Math.round(p.troops * 0.03));
      E.log('자금이 바닥났다. 병사들이 수군거리고, 몇몇은 밤에 사라졌다.', 'bad');
    }
    if (p.food < 0) {
      p.food = 0;
      p.morale = E.clamp(p.morale - 6, 0, 100);
      p.hp = E.clamp(p.hp - 3, 0, p.maxHp);
      if (p.troops > 0) E.addTroops(-Math.round(p.troops * 0.05));
      E.log('군량이 떨어졌다. 굶주린 병사들이 말을 잡아먹었다.', 'bad');
    }
  };

  E.monthlyHealth = function () {
    const s = E.state, p = s.player;
    const age = E.age(s);
    // 자연 회복
    if (p.hp < p.maxHp) p.hp = E.clamp(p.hp + (p.injury ? 4 : 6), 0, p.maxHp);
    // 부상 회복
    if (p.injury > 0) {
      p.injury -= 1;
      if (p.injury <= 0) { p.injury = 0; E.log('상처가 아물었다. 흉터는 남았다.', 'good'); }
    }
    // 질병
    let sickChance = 1.2 + (age > 55 ? (age - 55) * 0.6 : 0) + (p.hp < 30 ? 5 : 0);
    if (E.chance(sickChance)) {
      p.hp = E.clamp(p.hp - E.randInt(4, 11), 0, p.maxHp);
      E.log('몸이 무겁다. 열이 오른다. 며칠을 앓았다.', 'bad');
    }
    // 노화와 수명
    if (age >= 50) {
      const over = age - 50;
      let deathChance = over * 0.22;
      if (age > p.lifespan) deathChance += (age - p.lifespan) * 2;
      if (p.hp < 25) deathChance += 5;
      if (E.chance(deathChance)) {
        E.die('병');
        return;
      }
    }
    if (p.hp <= 0) { E.die('부상'); return; }
  };

  E.monthlyFamily = function () {
    const s = E.state, p = s.player;
    if (!p.spouseId) return;
    const spouse = D.chars.find(c => c.id === p.spouseId);
    if (!spouse) return;
    // 자녀 성장
    p.children.forEach(ch => {
      ch.age = s.year - ch.birthYear;
    });
    // 출산 확률
    if (p.children.length < 6 && s.year - p.birthYear < 50) {
      let chance = 3.5;
      if (p.hp > 70) chance += 1.5;
      if (p.children.length === 0) chance += 2;
      if (E.chance(chance)) E.birthChild();
    }
  };

  E.birthChild = function () {
    const s = E.state, p = s.player;
    const spouse = D.chars.find(c => c.id === p.spouseId);
    const famNames = ['이', '왕', '조', '유', '손', '관', '장', '마', '황', '제갈', '사마', '진', '여'];
    const given = p.gender === 'm'
      ? ['웅', '호', '철', '준', '현', '무', '열', '수', '담', '윤', '강', '건']
      : ['연', '희', '란', '월', '설', '옥', '채', '서', '영', '주'];
    const surname = p.name.length ? p.name.slice(0, 1) : '한';
    const child = {
      id: 'child_' + s.year + '_' + (p.children.length + 1),
      name: surname + E.pick(given),
      gender: E.chance(52) ? 'm' : 'f',
      birthYear: s.year, age: 0,
      stats: {
        might: E.clamp(Math.round((p.stats.might + (spouse ? spouse.stats.might : 40)) / 2) + E.randInt(-12, 12), 15, 95),
        intel: E.clamp(Math.round((p.stats.intel + (spouse ? spouse.stats.intel : 40)) / 2) + E.randInt(-12, 12), 15, 95),
        politics: E.clamp(Math.round((p.stats.politics + (spouse ? spouse.stats.politics : 40)) / 2) + E.randInt(-12, 12), 15, 95),
        charm: E.clamp(Math.round((p.stats.charm + (spouse ? spouse.stats.charm : 40)) / 2) + E.randInt(-12, 12), 15, 95),
        command: E.clamp(Math.round((p.stats.command + (spouse ? spouse.stats.command : 40)) / 2) + E.randInt(-12, 12), 15, 95)
      },
      edu: 0, talent: E.pick(['무예', '학문', '정치', '인덕'])
    };
    p.children.push(child);
    E.log('아이가 태어났다. ' + child.name + '. 작은 손이 내 손가락을 붙잡았다.', 'good');
    E.toast('자녀 ' + child.name + ' 출생', 'good');
  };

  E.monthlyWorld = function () {
    const s = E.state;
    // 세력 세력 변동 (소폭)
    Object.keys(s.world.factions).forEach(fid => {
      const f = s.world.factions[fid];
      if (fid === 'neutral') return;
      const cities = E.factionCities(fid).length;
      if (cities === 0) { f.power = Math.max(0, f.power - 12); return; }
      f.power = E.clamp(f.power + Math.round(cities * 0.8) + (E.chance(30) ? 3 : 0), 0, 2000);
    });
    // 비역사적 NPC 자연사 (주요 인물은 타임라인이 처리)
    // 시장 물가 변동
    if (!s.market) s.market = {};
    D.cities.forEach(c => {
      if (!s.market[c.id]) s.market[c.id] = { food: 100, horse: 100, silk: 100 };
      const m = s.market[c.id];
      m.food = E.clamp(Math.round(m.food + E.randInt(-8, 8)), 55, 190);
      m.horse = E.clamp(Math.round(m.horse + E.randInt(-9, 9)), 60, 200);
      m.silk = E.clamp(Math.round(m.silk + E.randInt(-10, 10)), 55, 195);
    });
    // AI 세력 확장 (189년 이후)
    if (s.year >= 189 && E.chance(16)) E.aiExpand();
    // 인물 이동 (소폭)
    if (E.chance(15)) {
      const alive = D.chars.filter(c => s.world.chars[c.id].alive && c.faction && c.faction !== 'neutral' && s.world.chars[c.id].faction === c.faction);
      if (alive.length) {
        const c = E.pick(alive);
        const own = E.factionCities(c.faction);
        if (own.length > 1 && E.chance(30)) s.world.chars[c.id].city = E.pick(own);
      }
    }
  };

  E.aiExpand = function () {
    const s = E.state;
    const fids = Object.keys(s.world.factions).filter(f => f !== 'neutral' && f !== 'han' && E.factionCities(f).length > 0);
    if (!fids.length) return;
    const fid = E.pick(fids);
    const f = s.world.factions[fid];
    if (f.power < 180) return;
    const myCities = E.factionCities(fid);
    const targets = [];
    myCities.forEach(cid => {
      E.neighbors(cid).forEach(nid => {
        if (E.ownerOf(nid) !== fid) targets.push({ from: cid, to: nid });
      });
    });
    if (!targets.length) return;
    const t = E.pick(targets);
    const atk = E.city(t.from);
    const def = E.city(t.to);
    const atkPower = atk.troops * 0.6 + f.power * 3;
    const defPower = def.troops * 1.4 + (s.world.factions[def.owner] ? s.world.factions[def.owner].power * 2 : 0) + def.walls * 80;
    if (atkPower > defPower * 1.2 && E.chance(45)) {
      const prev = def.owner;
      if (prev === s.player.factionId && s.player.cityId === t.to) {
        def.attackFaction = fid;
        def.attackTroops = Math.round(atk.troops * 0.9);
        s.pending.push('DEFEND:' + t.to);
        E.news(D.factions[fid].name + '의 군이 ' + E.cityDef(t.to).name + '(으)로 향하고 있다.');
        return;
      }
      const dmg = Math.round(atk.troops * 0.25);
      atk.troops = Math.max(500, atk.troops - dmg);
      def.troops = Math.round(def.troops * 0.3);
      E.setOwner(t.to, fid);
      E.news(D.factions[fid].name + E.josa(D.factions[fid].name, 'i') + ' ' + E.cityDef(t.to).name + E.josa(E.cityDef(t.to).name, 'eul') + ' 함락했다.');
      if (prev === s.player.factionId && s.player.cityId === t.to) {
        E.log('성이 함락되었다. 나는 간신히 탈출했다.', 'bad');
        s.player.hp = E.clamp(s.player.hp - 15, 0, 100);
        const own = E.factionCities(prev);
        s.player.cityId = own.length ? own[0] : t.from;
      }
    }
  };

  /* ---------------- 역사 이벤트 ---------------- */
  E.checkTimeline = function () {
    const s = E.state;
    const due = [];
    D.timeline.forEach(ev => {
      if (s.fired[ev.id]) return;
      if (ev.date[0] > s.year) return;
      if (ev.date[0] === s.year && ev.date[1] > s.month) return;
      s.fired[ev.id] = true;
      if (ev.cond && !ev.cond(s)) return;
      due.push(ev);
    });
    due.sort((a, b) => (a.date[0] - b.date[0]) || (a.date[1] - b.date[1]));
    due.forEach(ev => { s.pending.push(ev.id); });
    return due;
  };

  E.getEvent = function (id) { return D.timeline.find(e => e.id === id); };

  E.eventChoices = function (ev) {
    if (!ev || !ev.choices) return [];
    const s = E.state;
    return ev.choices.filter(c => !c.req || c.req(s));
  };

  E.resolveEvent = function (ev, choiceIndex) {
    const s = E.state;
    // 세계 효과 먼저
    if (ev.world) E.applyEffects(ev.world);
    const choices = E.eventChoices(ev);
    let result = { text: '', effects: null, choice: null };
    if (choiceIndex !== undefined && choiceIndex !== null && choices[choiceIndex]) {
      const ch = choices[choiceIndex];
      result.choice = ch;
      if (ch.eff && ch.eff.gold && E.state.player.gold + ch.eff.gold < 0) {
        // 자금 부족: 그래도 진행하지 않음
      }
      E.applyEffects(ch.eff);
      if (ch.check) {
        const ok = E.rollCheck(ch.check);
        const branch = ok ? ch.success : ch.fail;
        if (branch) {
          if (branch.eff) E.applyEffects(branch.eff);
          result.text = branch.text;
          result.ok = ok;
        } else result.text = '';
      } else {
        result.text = ch.text || '';
      }
      E.log(result.text, result.ok === false ? 'bad' : 'good');
      if (ch.flag) for (const k in ch.flag) s.world.flags[k] = ch.flag[k];
    } else {
      if (ev.defaultEff) E.applyEffects(ev.defaultEff);
      result.text = ev.auto || ev.news || '';
    }
    if (ev.news) { E.news(ev.news); }
    s.history.push({ id: ev.id, title: ev.title, y: s.year, m: s.month, text: result.text || ev.text });
    E.changed();
    return result;
  };

  /* ---------------- 랜덤 사건 ---------------- */
  E.eventPool = function () {
    return D.randomEvents.concat(D.quickEvents || []);
  };
  E.rollRandomEvent = function () {
    const s = E.state;
    if (s.pending.length > 0) return;
    const pct = s.player.path === 'wanderer' ? 62 : 55;
    if (!E.chance(pct)) return;
    const pool = E.eventPool().filter(e => !e.cond || e.cond(s));
    if (!pool.length) return;
    const recent = s.recentEvents || (s.recentEvents = []);
    const fresh = pool.filter(e => recent.indexOf(e.id) < 0);
    const list = fresh.length ? fresh : pool;
    const total = list.reduce((a, e) => a + (e.w || 1), 0);
    let r = E.rand() * total, pickEv = list[0];
    for (const e of list) { r -= (e.w || 1); if (r <= 0) { pickEv = e; break; } }
    recent.push(pickEv.id);
    if (recent.length > 10) recent.shift();
    s.pending.push('RANDOM:' + pickEv.id);
  };

  E.getRandomEvent = function (id) {
    return E.eventPool().find(e => e.id === id) || null;
  };

  /* 행동 직후 수시로 일어나는 잔사건 (HOI의 팝업처럼) */
  E.rollQuickEvent = function () {
    const s = E.state;
    if (!s || s.mode !== 'play') return;
    if (s.pending.length > 0) return;
    if (!E.chance(24)) return;
    const pool = (D.quickEvents || []).filter(e => !e.cond || e.cond(s));
    if (!pool.length) return;
    const recent = s.recentEvents || (s.recentEvents = []);
    const fresh = pool.filter(e => recent.indexOf(e.id) < 0);
    const list = fresh.length ? fresh : pool;
    const total = list.reduce((a, e) => a + (e.w || 1), 0);
    let r = E.rand() * total, pickEv = list[0];
    for (const e of list) { r -= (e.w || 1); if (r <= 0) { pickEv = e; break; } }
    recent.push(pickEv.id);
    if (recent.length > 10) recent.shift();
    s.pending.push('RANDOM:' + pickEv.id);
  };

  /* ---------------- 이름난 인물 조우 ---------------- */
  E.getEncounter = function (id) { return (D.encounters || []).find(e => e.id === id); };
  E.encounterPool = function () {
    const s = E.state;
    return (D.encounters || []).filter(e => {
      const st = s.world.chars[e.charId];
      if (!st || !st.alive || st.player) return false;
      if (E.affection(e.charId) >= 92) return false;
      if (e.cond && !e.cond(s)) return false;
      return true;
    });
  };
  E.rollEncounter = function (force) {
    const s = E.state;
    if (!s || s.mode !== 'play') return;
    if (s.pending.length > 0 && !force) return;
    const pool = E.encounterPool();
    if (!pool.length) return;
    const chance = force ? 100 : E.clamp(12 + s.player.fame * 0.5, 12, 58) + (E.focusBonus().encounterBonus || 0);
    if (!E.chance(chance)) return;
    const recent = s.recentEncounters || (s.recentEncounters = []);
    const fresh = pool.filter(e => recent.indexOf(e.id) < 0);
    const list = fresh.length ? fresh : pool;
    const total = list.reduce((a, e) => a + (e.w || 1), 0);
    let r = E.rand() * total, pickEv = list[0];
    for (const e of list) { r -= (e.w || 1); if (r <= 0) { pickEv = e; break; } }
    recent.push(pickEv.id);
    if (recent.length > 6) recent.shift();
    s.pending.push('MEET:' + pickEv.id);
  };

  /* ---------------- 시장 ---------------- */
  E.market = function (cityId) {
    const s = E.state;
    if (!s.market) s.market = {};
    if (!s.market[cityId]) s.market[cityId] = { food: 100, horse: 100, silk: 100 };
    return s.market[cityId];
  };
  E.foodPrice = function (cityId) {
    const c = E.city(cityId);
    const base = 4;
    let price = base * (E.market(cityId).food / 100);
    if (c && c.dev >= 8) price *= 0.9;
    if (c && c.order < 40) price *= 1.2;
    return Math.max(2, Math.round(price * 10) / 10);
  };
  E.horsePrice = function (cityId) { return Math.round(120 * (E.market(cityId).horse / 100)); };
  E.silkPrice = function (cityId) { return Math.round(40 * (E.market(cityId).silk / 100)); };

  /* ---------------- 죽음/계승 ---------------- */
  E.die = function (cause) {
    const s = E.state;
    if (s.mode !== 'play') return;
    s.mode = 'dead';
    s.death = { cause: cause || '병', y: s.year, m: s.month };
    E.log(s.player.name + '이(가) 세상을 떠났다. ' + (cause === '전사' ? '칼을 쥔 채로.' : '조용히.'), 'bad');
    E.changed();
  };

  E.heirCandidates = function () {
    const s = E.state;
    return s.player.children.filter(c => s.year - c.birthYear >= 14).sort((a, b) => b.age - a.age);
  };

  E.succeed = function (childId) {
    const s = E.state, old = s.player;
    let heir;
    if (childId) heir = old.children.find(c => c.id === childId);
    if (!heir) {
      const cands = E.heirCandidates();
      if (cands.length) heir = cands[0];
    }
    if (!heir) return false;
    const newPlayer = {
      id: 'player', name: heir.name, courtesy: '', gender: heir.gender,
      birthYear: heir.birthYear, lifespan: E.randInt(52, 76),
      origin: old.origin, originName: old.originName,
      stats: Object.assign({}, heir.stats),
      hp: 100, maxHp: 100, injury: 0,
      gold: Math.round(old.gold * 0.6), food: Math.round(old.food * 0.7),
      troops: old.troops, army: { inf: old.army.inf, cav: old.army.cav, arc: old.army.arc },
      morale: Math.max(40, old.morale - 10),
      fame: Math.round(old.fame * 0.75), infamy: Math.round(old.infamy * 0.8), merit: Math.round(old.merit * 0.5),
      path: old.path, rankLevel: old.rankLevel, title: old.title,
      factionId: old.factionId, cityId: old.cityId,
      items: old.items.slice(), traits: old.traits.slice(),
      spouseId: null, children: [], sworn: old.sworn.slice(),
      kills: 0, battlesWon: 0, battlesLost: 0, missions: 0,
      generation: (old.generation || 1) + 1,
      flags: {}, lastMarket: {}, apMax: 3
    };
    s.player = newPlayer;
    s.mode = 'play';
    s.death = null;
    s.year += 0; // 시간 유지
    E.log((heir.gender === 'm' ? '아들 ' : '딸 ') + heir.name + E.josa(heir.name, 'i') + ' 아버지의 자리를 이어받았다. ' + (old.generation + 1) + '대째.', 'story');
    E.changed();
    return true;
  };

  /* ---------------- 혼인 ---------------- */
  E.canMarry = function (charId) {
    const s = E.state, p = s.player;
    if (!p || p.spouseId) return false;
    const c = D.chars.find(x => x.id === charId);
    if (!c || !c.romance) return false;
    if (!s.world.chars[charId] || !s.world.chars[charId].alive) return false;
    const aff = E.affection(charId);
    return aff >= 65 && p.fame >= 25 && p.gold >= 200;
  };
  E.marry = function (charId, force) {
    const s = E.state, p = s.player;
    if (!force && !E.canMarry(charId)) return false;
    p.spouseId = charId;
    E.rel(charId).status = 'spouse';
    E.addAffection(charId, 10);
    const c = D.chars.find(x => x.id === charId);
    if (c) s.world.chars[c.id].city = p.cityId;
    E.log(c.name + '와(과) 혼례를 올렸다. 붉은 비단이 밤을 밝혔다.', 'good');
    E.toast(c.name + '와 혼인', 'good');
    E.changed();
    return true;
  };

  /* ---------------- 저장 ---------------- */
  const SAVE_PREFIX = 'tg_save_';
  E.saveMeta = function (slot) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slot);
      if (!raw) return null;
      const d = JSON.parse(raw);
      return { slot: slot, name: d.player ? d.player.name : '?', year: d.year, month: d.month, title: d.player ? d.player.title : '', at: d.savedAt || 0, generation: d.player ? (d.player.generation || 1) : 1 };
    } catch (e) { return null; }
  };
  E.listSaves = function () {
    const out = [];
    ['auto', 1, 2, 3].forEach(sl => out.push(E.saveMeta(sl) || { slot: sl, empty: true }));
    return out;
  };
  E.save = function (slot) {
    try {
      E.state.savedAt = Date.now();
      const json = JSON.stringify(E.state);
      localStorage.setItem(SAVE_PREFIX + slot, json);
      E.toast('저장되었습니다', 'good');
      return true;
    } catch (e) {
      E.toast('저장 실패: 저장 공간이 부족합니다', 'bad');
      return false;
    }
  };
  E.load = function (slot) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slot);
      if (!raw) return false;
      const s = JSON.parse(raw);
      if (!s || !s.player) return false;
      E.state = s;
      // 사용자 정의 세력 복원
      Object.keys(s.world.factions || {}).forEach(fid => {
        if (!D.factions[fid]) {
          D.factions[fid] = { name: (s.player.factionId === fid ? s.player.name + '군' : fid + '군'), short: '군', color: '#b0392f', leader: 'player', capital: s.player.cityId, desc: '당신의 군세.' };
        }
      });
      if (!s.market) s.market = {};
      if (!s.pending) s.pending = [];
      if (!s.relations) s.relations = {};
      E.migrate(s);
      E.toast('불러왔습니다', 'good');
      E.changed();
      return true;
    } catch (e) { return false; }
  };
  E.migrate = function (s) {
    if (!s) return s;
    s.v = 2;
    if (!s.focus) s.focus = { points: 1, done: [], current: null, progress: 0, log: [] };
    if (!s.focus.done) s.focus.done = [];
    if (!s.focus.log) s.focus.log = [];
    if (!s.player.aidAsked) s.player.aidAsked = {};
    if (!s.relations) s.relations = {};
    if (!s.recentEvents) s.recentEvents = [];
    return s;
  };

  E.hasAnySave = function () {
    return ['auto', 1, 2, 3].some(sl => { try { return !!localStorage.getItem(SAVE_PREFIX + sl); } catch (e) { return false; } });
  };
  E.deleteSave = function (slot) {
    try { localStorage.removeItem(SAVE_PREFIX + slot); return true; } catch (e) { return false; }
  };
  E.autosave = function () {
    try {
      E.state.savedAt = Date.now();
      localStorage.setItem(SAVE_PREFIX + 'auto', JSON.stringify(E.state));
    } catch (e) { /* ignore */ }
  };

  /* ---------------- 유틸 ---------------- */
  E.statLabel = { might: '무력', intel: '지력', politics: '정치', charm: '매력', command: '통솔' };
  E.terrainMod = function (terrain) {
    return {
      '평야': { cav: 1.3, arc: 0.9, fire: 1.0, ambush: 0.6 },
      '산악': { cav: 0.7, arc: 1.15, fire: 0.75, ambush: 1.5 },
      '습지': { cav: 0.6, arc: 1.0, fire: 0.7, ambush: 1.2 },
      '물가': { cav: 0.7, arc: 1.1, fire: 0.8, ambush: 1.1 },
      '사막': { cav: 1.15, arc: 0.85, fire: 1.2, ambush: 0.8 }
    }[terrain] || { cav: 1, arc: 1, fire: 1, ambush: 1 };
  };
  E.cityTroopEstimate = function (cityId) {
    const c = E.city(cityId);
    const f = E.state.world.factions[c.owner];
    return Math.round(c.troops + c.walls * 120 + (f ? f.power * 0.5 : 0));
  };
  E.factionName = function (fid) { return D.factions[fid] ? D.factions[fid].name : '재야'; };
  E.npcAt = function (cityId) {
    const s = E.state;
    return D.chars.filter(c => s.world.chars[c.id] && s.world.chars[c.id].alive && !s.world.chars[c.id].player && s.world.chars[c.id].city === cityId);
  };
  E.playerItems = function () { return E.state.player.items.map(id => D.items[id]).filter(Boolean); };
  E.totalAttack = function () { return E.baseStat('might') + (E.state.player.items.reduce((a, iid) => a + ((D.items[iid] && D.items[iid].atk) || 0), 0)); };

  E.monthName = function (m) { return ['', '정월', '이월', '삼월', '사월', '오월', '유월', '칠월', '팔월', '구월', '시월', '동짓달', '섣달'][m] || m + '월'; };

  // 한글 조사 선택: type = 'i'(이/가) 'eun'(은/는) 'eul'(을/를) 'wa'(과/와)
  E.josa = function (word, type) {
    if (!word) return '';
    const w = String(word).trim();
    if (!w.length) return '';
    const code = w.charCodeAt(w.length - 1);
    const isHangul = code >= 0xAC00 && code <= 0xD7A3;
    const jong = isHangul ? (code - 0xAC00) % 28 : 0;
    const withJong = isHangul ? jong > 0 : true;
    const map = { i: ['이', '가'], eun: ['은', '는'], eul: ['을', '를'], wa: ['과', '와'], ro: ['으로', '로'] };
    const pair = map[type] || map.i;
    return pair[withJong ? 0 : 1];
  };

  /* ============================================================
     전략 중점 (Hearts of Iron 스타일) · 인연 · 천하 정세
     ============================================================ */
  E.focusState = function () {
    const s = E.state;
    if (!s) return { points: 0, done: [], current: null, progress: 0, log: [] };
    if (!s.focus) s.focus = { points: 1, done: [], current: null, progress: 0, log: [] };
    if (!s.focus.done) s.focus.done = [];
    if (!s.focus.log) s.focus.log = [];
    return s.focus;
  };
  E.focusDef = function (id) { return D.focusTree.find(f => f.id === id) || null; };
  E.hasFocus = function (id) { return E.focusState().done.indexOf(id) >= 0; };
  E.focusAvailable = function (id) {
    const f = E.focusDef(id);
    if (!f) return false;
    const st = E.focusState();
    if (st.done.indexOf(id) >= 0) return false;
    return (f.req || []).every(r => st.done.indexOf(r) >= 0);
  };

  /* 완료된 중점의 지속 효과를 모은다 */
  E.focusBonus = function () {
    const out = { attackMult: 0, upkeepMult: 0, siegeMult: 0, recruitBonus: 0, diplomacyBonus: 0, foodMonth: 0, goldMonth: 0, troopCap: 0, drillBonus: 0, encounterBonus: 0 };
    if (!E.state) return out;
    const st = E.focusState();
    st.done.forEach(id => {
      const f = E.focusDef(id);
      if (!f || !f.eff) return;
      Object.keys(out).forEach(k => { if (typeof f.eff[k] === 'number') out[k] += f.eff[k]; });
    });
    return out;
  };
  E.focusMonthly = function () {
    const b = E.focusBonus();
    return { gold: b.goldMonth || 0, food: b.foodMonth || 0 };
  };

  E.startFocus = function (id) {
    const st = E.focusState();
    const f = E.focusDef(id);
    if (!f) return { ok: false, msg: '없는 중점이다.' };
    if (st.done.indexOf(id) >= 0) return { ok: false, msg: '이미 완료한 중점이다.' };
    if (!E.focusAvailable(id)) {
      const need = (f.req || []).map(r => E.focusDef(r)).filter(Boolean).map(x => x.name).join(', ');
      return { ok: false, msg: '선행 중점이 필요하다: ' + need };
    }
    if (st.current === id) return { ok: false, msg: '이미 진행 중이다.' };
    if (st.current) {
      const cur = E.focusDef(st.current);
      return { ok: false, msg: '이미 ' + (cur ? cur.name : '다른 중점') + '을(를) 진행 중이다.' };
    }
    if (st.points < f.cost) return { ok: false, msg: '중점 포인트가 부족하다. (필요 ' + f.cost + ' · 보유 ' + st.points + ')' };
    st.points -= f.cost;
    st.current = id;
    st.progress = 0;
    E.log('전략 중점 「' + f.name + '」에 착수했다.', 'good');
    E.changed();
    return { ok: true, msg: f.name + '에 착수했다. 매달 조금씩 진척된다.' };
  };

  E.advanceFocusProgress = function (n) {
    const st = E.focusState();
    if (!st.current) return false;
    const f = E.focusDef(st.current);
    if (!f) { st.current = null; return false; }
    st.progress = (st.progress || 0) + (n || 1);
    if (st.progress >= f.cost) {
      // 완료
      st.done.push(f.id);
      st.current = null;
      st.progress = 0;
      st.log.push({ id: f.id, y: E.state.year, m: E.state.month });
      const one = {};
      const eff = f.eff || {};
      ['fame', 'stat', 'power', 'relation', 'orderAll', 'wallsAll', 'order'].forEach(k => { if (eff[k] !== undefined) one[k] = eff[k]; });
      if (Object.keys(one).length) E.applyEffects(one);
      E.log('전략 중점 「' + f.name + '」을(를) 완수했다.', 'good');
      E.news(E.state.player.name + '의 세력이 「' + f.name + '」을(를) 이루었다.');
      E.toast('중점 완료 — ' + f.name, 'good');
      E.changed();
      return true;
    }
    E.changed();
    return false;
  };

  E.tickFocus = function () {
    const st = E.focusState();
    st.points = Math.min(9, (st.points || 0) + 1);
    if (st.current) E.advanceFocusProgress(1);
  };

  E.focusProgressPct = function () {
    const st = E.focusState();
    if (!st.current) return 0;
    const f = E.focusDef(st.current);
    if (!f) return 0;
    return E.clamp(Math.round((st.progress || 0) / f.cost * 100), 0, 100);
  };

  /* ---------------- 인연 등급과 혜택 ---------------- */
  E.bondLevel = function (id) {
    const a = E.affection(id);
    for (const lv of D.bondLevels) if (a >= lv.at) return lv;
    return D.bondLevels[D.bondLevels.length - 1];
  };
  E.bondCount = function (at) {
    return D.legends.filter(id => E.affection(id) >= at).length;
  };
  E.swornBonus = function () { return (E.state.player.sworn || []).length; };

  /* 전투·경제·등용에 적용되는 인연 혜택 */
  E.combatBonus = function () {
    const fb = E.focusBonus();
    if (!E.state) return { attack: 1, upkeep: 0, siege: 0, command: 0, support: 0 };
    const b90 = E.bondCount(90), b70 = E.bondCount(70), b50 = E.bondCount(50);
    const command = Math.min(10, b50 * 1 + b70 * 1 + b90 * 1 + E.swornBonus() * 2);
    const support = Math.min(26, b90 * 8 + b70 * 4 + E.swornBonus() * 4);
    return {
      attack: 1 + (fb.attackMult || 0) + Math.min(0.2, b90 * 0.02),
      upkeep: fb.upkeepMult || 0,
      siege: fb.siegeMult || 0,
      command: command,
      support: support
    };
  };

  E.recruitBonusPct = function () {
    const fb = E.focusBonus();
    return (fb.recruitBonus || 0) + Math.min(20, E.bondCount(30) * 2);
  };
  E.troopCapMult = function () { return 1 + (E.focusBonus().troopCap || 0); };
  E.diplomacyBonusPct = function () { return E.focusBonus().diplomacyBonus || 0; };

  /* 높은 인연의 인물이 매달 원조를 보낸다 */
  E.bondMonthlyAid = function () {
    const s = E.state, p = s.player;
    const allies = D.legends.filter(id => E.affection(id) >= 70 && s.world.chars[id] && s.world.chars[id].alive);
    if (!allies.length) return;
    if (!E.chance(Math.min(50, 10 + allies.length * 7))) return;
    const id = E.pick(allies);
    const c = D.chars.find(x => x.id === id);
    const kind = E.pick(['gold', 'food', 'troops']);
    if (kind === 'gold') {
      const g = E.randInt(90, 240);
      p.gold += g;
      E.log(c.name + '이(가) 사신을 보내 금 ' + g + '을 전했다. "이 난세에 혼자 서지 마시오."', 'good');
    } else if (kind === 'food') {
      const f = E.randInt(15, 38);
      p.food += f;
      E.log(c.name + '이(가) 군량 ' + f + '섬을 보냈다. 성문 앞에 수레가 늘어섰다.', 'good');
    } else {
      const t = E.randInt(60, 150);
      E.addTroops(t);
      E.log(c.name + '이(가) 병사 ' + t + '명을 보냈다. "내 이름을 걸고 보낸 사람들이오."', 'good');
    }
    E.toast(c.name + '의 원조', 'good');
  };

  E.monthIndex = function () { const s = E.state; return s.year * 12 + s.month; };

  /* ---------------- 천하 정세 ---------------- */
  E.factionStats = function (fid) {
    const cities = E.factionCities(fid);
    const f = E.state ? E.state.world.factions[fid] : null;
    if (!cities.length) return { cities: 0, troops: 0, order: 0, walls: 0, dev: 0, stability: 0, defense: 0, power: f ? f.power : 0 };
    let troops = 0, order = 0, walls = 0, dev = 0;
    cities.forEach(cid => {
      const c = E.city(cid);
      troops += c.troops; order += c.order; walls += c.walls; dev += c.dev;
    });
    const n = cities.length;
    const power = f ? f.power : 0;
    const stability = E.clamp(Math.round(order / n * 0.7 + Math.min(30, power / 50)), 0, 100);
    const defense = E.clamp(Math.round(troops / Math.max(1, n) / 60 + walls / n * 7 + dev / n * 3), 0, 100);
    return { cities: n, troops, order: Math.round(order / n), walls: Math.round(walls / n * 10) / 10, dev: Math.round(dev / n * 10) / 10, stability, defense, power };
  };
  E.powerRanking = function () {
    const ids = Object.keys(D.factions).filter(f => f !== 'neutral' && E.factionCities(f).length > 0);
    return ids.map(f => ({ id: f, power: E.power(f), cities: E.factionCities(f).length }))
      .sort((a, b) => (b.power + b.cities * 40) - (a.power + a.cities * 40));
  };
  E.homeFaction = function () {
    const p = E.state.player;
    return p.factionId || E.ownerOf(p.cityId);
  };

  global.E = E;
})(window);
