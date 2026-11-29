/* ============================================================
   삼국지 · 장수열전 — 도시 행동
   ============================================================ */
(function (global) {
  'use strict';
  const D = global.DATA, E = global.E, C = global.C;
  const A = {};

  function res(title, html) { return { type: 'text', title: title, html: html }; }
  function ap(n) { return { ap: n === undefined ? 1 : n }; }
  A.hasAP = function (n) { return E.state.ap >= (n || 1); };
  function spend(n) {
    E.state.ap = Math.max(0, E.state.ap - (n || 1));
    E.changed();
    if (A.afterAction) A.afterAction();
  }
  A.spend = spend;

  A.cityName = function () { return E.cityDef(E.state.player.cityId).name; };
  A.here = function () { return E.state.player.cityId; };

  /* ---------------- 세력 가담 ---------------- */
  A.joinList = function () {
    const s = E.state, p = s.player;
    if (p.factionId) return [];
    const here = E.ownerOf(p.cityId);
    const near = E.neighbors(p.cityId).map(cid => E.ownerOf(cid));
    const ids = [];
    [here].concat(near).forEach(f => {
      if (f && f !== 'neutral' && f !== 'yellow' && ids.indexOf(f) < 0 && E.factionCities(f).length) ids.push(f);
    });
    return ids;
  };

  A.join = function (fid) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('지원', '이번 달에는 더 움직일 수 없다.');
    if (p.fame < 8) return res('지원', '아직 이름이 알려지지 않았다. 명성 8 이상이 필요하다.');
    const f = D.factions[fid];
    if (!f) return res('지원', '없는 세력이다.');
    spend(1);
    const troops = 350 + E.randInt(0, 250) + p.fame * 6;
    E.joinFaction(fid);
    p.path = 'officer'; p.rankLevel = 1; p.title = '군관';
    p.gold += 200; p.food += 30;
    E.addTroops(troops);
    p.morale = E.clamp(p.morale + 5, 0, 100);
    E.log(f.name + '에 몸을 담았다. 군관이 되었다.', 'good');
    E.news(p.name + '이(가) ' + f.name + '에 가담했다.');
    return res('지원', '<p>' + f.name + '의 관아에서 인장과 갑주를 받았다. 병사 ' + troops + '명이 내 명을 기다린다.</p><p class="quote">"오늘부터 그대는 우리 군의 사람이오."</p><p class="dim small">신분: 군관 · 병력 +' + troops + ' · 금 +200 · 병량 +30</p>');
  };

  A.canGovern = function () {
    const s = E.state, p = s.player;
    if (p.path !== 'officer' || !p.factionId) return false;
    if (p.rankLevel < 3 || p.merit < 80) return false;
    return E.factionCities(p.factionId).length >= 2;
  };
  A.governCandidates = function () {
    const s = E.state, p = s.player;
    return E.factionCities(p.factionId).filter(cid => cid !== p.cityId || true);
  };
  A.requestGovern = function (cityId) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('태수', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    const odds = E.clamp(30 + p.merit * 0.2 + p.fame * 0.3 + p.stats.politics * 0.2, 20, 92);
    if (E.chance(odds)) {
      p.path = 'governor'; p.title = '태수'; p.cityId = cityId; p.factionId = p.factionId;
      E.city(cityId).governor = 'player';
      const c = E.city(cityId);
      c.order = E.clamp(c.order - 5, 0, 100);
      E.log(E.cityDef(cityId).name + '의 태수가 되었다.', 'good');
      E.news(p.name + '이(가) ' + E.cityDef(cityId).name + '의 태수가 되었다.');
      return res('태수 임명', '<p>주군이 인장을 내밀었다. <span class="em">' + E.cityDef(cityId).name + ' 태수</span>. 이제 그 성의 백성과 곡식, 그리고 성벽이 내 책임이다.</p><p class="dim small">매달 세금과 군량을 얻는다. 통치 정책을 펼 수 있다.</p>');
    }
    p.merit = Math.max(0, p.merit - 10);
    return res('태수 청원', '<p>주군은 한참 나를 보다가 고개를 저었다. "아직 때가 아니다."</p><p class="dim small">공적 -10</p>');
  };

  /* ---------------- 관아 ---------------- */
  A.mission = function () {
    const s = E.state, p = s.player;
    if (!p.factionId || (p.path !== 'officer' && p.path !== 'governor')) {
      return res('임무', '아직 섬기는 군주가 없다. 먼저 세력에 몸을 담아야 임무를 받을 수 있다.');
    }
    if (!A.hasAP(1)) return res('임무', '이번 달에는 더 움직일 수 없다.');
    const city = E.city(p.cityId);
    const owner = city.owner;
    if (owner !== p.factionId) return res('임무', '이 도시는 우리 세력의 땅이 아니다. 먼저 돌아가야 한다.');
    spend(1);
    const luck = E.randInt(0, 100);
    const stat = E.pick(['might', 'intel', 'politics', 'command']);
    const val = E.baseStat(stat);
    const label = E.statLabel[stat];
    p.missions += 1;
    if (luck < val * 1.0 + 30) {
      const merit = E.randInt(6, 14) + Math.round(val / 15);
      const gold = E.randInt(30, 90);
      const food = E.randInt(2, 7);
      E.applyEffects({ merit: merit, gold: gold, food: food, fame: 2 });
      E.log('임무를 완수했다. ' + label + '을(를) 써서 공적을 세웠다. (+공적 ' + merit + ', +' + gold + '금)', 'good');
      return res('임무 완수', '<p>' + E.pick([
        '군량 수송대를 무사히 호송했다. 길에서 마주친 산적들은 내 얼굴을 보고 물러났다.',
        '국경의 척후를 정리하고 돌아왔다. 적의 움직임을 보고서에 담았다.',
        '성 안의 다툼을 중재했다. 두 집안이 칼을 거두었다.',
        '세금 장부를 정리했다. 숫자 속에서 누군가의 거짓이 드러났다.',
        '훈련 중인 신병을 이끌고 산적 소굴을 쓸었다.'
      ]) + '</p><p class="dim small">공적 +' + merit + ' · 금 +' + gold + ' · 병량 +' + food + ' · 명성 +2</p>');
    }
    p.hp = E.clamp(p.hp - E.randInt(3, 10), 0, p.maxHp);
    E.applyEffects({ merit: 2 });
    E.log('임무를 마쳤지만 성과는 신통치 않았다. 몸만 상했다.', 'bad');
    return res('임무', '<p>' + E.pick([
      '산길에서 길을 잃고 하루를 허비했다. 돌아오니 보고 기한이 지나 있었다.',
      '적의 척후와 마주쳐 싸웠지만, 놓치고 말았다.',
      '장부의 숫자가 맞지 않는다. 누군가 손을 댔다. 그러나 증거는 없다.'
    ]) + '</p><p class="dim small">공적 +2 · 체력 감소</p>');
  };

  A.promote = function () {
    const s = E.state, p = s.player;
    if (!E.canPromote()) {
      const next = D.ranks[p.rankLevel + 1];
      return res('승진', next ? '아직 이르다. 다음 관직에는 공적 ' + next.merit + ', 명성 ' + next.fame + '이(가) 필요하다.' : '이미 최고 관직이다.');
    }
    if (!A.hasAP(1)) return res('승진', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    E.promote();
    E.log('승진하여 ' + E.rankName() + '이(가) 되었다.', 'good');
    return res('승진', '<p>관아의 문이 열리고, 상관이 내게 인장을 건넸다. <span class="em">' + E.rankName() + '</span>.</p><p>이제 더 많은 병사를 거느릴 수 있다. 그만큼 책임도 무겁다.</p>');
  };

  A.recruitList = function () {
    const s = E.state, p = s.player;
    return E.npcAt(p.cityId).filter(c => {
      const st = s.world.chars[c.id];
      return st.alive && c.id !== 'player' && (c.faction !== p.factionId);
    });
  };

  A.recruit = function (charId) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('등용', '그런 인물은 없다.');
    if (!A.hasAP(1)) return res('등용', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    const aff = E.affection(charId);
    const st = s.world.chars[charId];
    const loyalty = st.loyalty || 60;
    let chance = 18 + aff * 0.45 + p.stats.charm * 0.45 + p.fame * 0.2 - loyalty * 0.35 + E.recruitBonusPct();
    if (cd.faction === 'neutral') chance += 20;
    if (cd.traits.indexOf('충절') >= 0 || cd.traits.indexOf('충한') >= 0) chance -= 20;
    if (cd.traits.indexOf('야심') >= 0) chance += 10;
    chance = E.clamp(chance, 3, 92);
    if (E.chance(chance)) {
      st.faction = p.factionId || 'neutral';
      st.city = p.cityId;
      st.loyalty = 55;
      E.addAffection(charId, 20);
      p.fame = E.clamp(p.fame + 4, 0, 100);
      E.log(cd.name + '을(를) 등용했다.', 'good');
      return res('등용 성공', '<p>' + cd.name + '이(가) 오래 나를 보다가 고개를 숙였다.</p><p class="quote">"' + cd.quote + '"</p><p>이제 그의 재주는 내 편이다. 다만 충성은 시간이 만든다.</p>');
    }
    E.addAffection(charId, -6);
    E.log(cd.name + '의 등용에 실패했다.', 'bad');
    return res('등용 실패', '<p>' + cd.name + '이(가) 고개를 저었다.</p><p class="quote">"아직 내가 설 자리는 여기가 아니오."</p><p class="dim small">호감도 -6</p>');
  };

  A.governPolicies = function () {
    const s = E.state, p = s.player;
    if (p.path !== 'governor' && p.path !== 'lord') return null;
    return [
      { id: 'taxcut', name: '세금 감면', desc: '민심 +12, 금 -80', cost: 80, run: function () { return A.policy('taxcut'); } },
      { id: 'granary', name: '군량 비축', desc: '병량 +45, 금 -100', cost: 100, run: function () { return A.policy('granary'); } },
      { id: 'walls', name: '성벽 보수', desc: '성벽 +1, 금 -150', cost: 150, run: function () { return A.policy('walls'); } },
      { id: 'drill', name: '군사 훈련', desc: '사기 +10, 병량 -20', cost: 0, run: function () { return A.policy('drill'); } },
      { id: 'market', name: '시장 육성', desc: '발전도 +1, 금 -120', cost: 120, run: function () { return A.policy('market'); } }
    ];
  };

  A.policy = function (id) {
    const s = E.state, p = s.player;
    const c = E.city(p.cityId);
    if (!A.hasAP(1)) return res('통치', '이번 달에는 더 움직일 수 없다.');
    if (id === 'taxcut') {
      if (p.gold < 80) return res('통치', '금이 부족하다.');
      p.gold -= 80; c.order = E.clamp(c.order + 12, 0, 100); spend(1);
      return res('세금 감면', '<p>세금을 낮추자 백성들의 얼굴이 조금 밝아졌다. 성 안에 웃음소리가 늘었다.</p><p class="dim small">민심 +12 · 금 -80</p>');
    }
    if (id === 'granary') {
      if (p.gold < 100) return res('통치', '금이 부족하다.');
      p.gold -= 100; p.food += 45; spend(1);
      return res('군량 비축', '<p>창고에 곡식이 쌓였다. 겨울이 와도 굶지 않을 것이다.</p><p class="dim small">병량 +45 · 금 -100</p>');
    }
    if (id === 'walls') {
      if (p.gold < 150) return res('통치', '금이 부족하다.');
      p.gold -= 150; c.walls = E.clamp(c.walls + 1, 1, 12); spend(1);
      return res('성벽 보수', '<p>돌을 쌓고 흙을 다졌다. 성벽이 한 뼘 높아졌다.</p><p class="dim small">성벽 +1 · 금 -150</p>');
    }
    if (id === 'drill') {
      if (p.food < 20) return res('통치', '병량이 부족하다.');
      p.food -= 20; p.morale = E.clamp(p.morale + 10, 0, 100); spend(1);
      return res('군사 훈련', '<p>북소리에 맞춰 병사들이 창을 세웠다. 발소리가 하나가 되었다.</p><p class="dim small">사기 +10 · 병량 -20</p>');
    }
    if (id === 'market') {
      if (p.gold < 120) return res('통치', '금이 부족하다.');
      p.gold -= 120; c.dev = E.clamp(c.dev + 1, 1, 12); spend(1);
      return res('시장 육성', '<p>길을 넓히고 좌판을 세웠다. 상인들의 발길이 잦아진다.</p><p class="dim small">발전도 +1 · 금 -120</p>');
    }
    return null;
  };

  /* ---------------- 반란/거병 ---------------- */
  A.rebelOdds = function () {
    const s = E.state, p = s.player;
    const c = E.city(p.cityId);
    if (!c) return 0;
    const garrison = c.troops;
    let odds = 20 + (p.troops / Math.max(500, garrison)) * 45 + p.stats.command * 0.3 + p.fame * 0.15 + (c.order < 40 ? 12 : 0);
    if (p.path === 'governor') odds += 20;
    if (p.rankLevel >= 4) odds += 10;
    return E.clamp(Math.round(odds), 5, 92);
  };

  A.rebel = function () {
    const s = E.state, p = s.player;
    const c = E.city(p.cityId);
    if (!A.hasAP(1)) return res('모반', '이번 달에는 더 움직일 수 없다.');
    if (!p.factionId) return res('모반', '이미 자유의 몸이다. 거병은 세력을 만들면 가능하다.');
    const odds = A.rebelOdds();
    spend(1);
    if (E.chance(odds)) {
      const prev = p.factionId;
      p.factionId = 'player_lord_' + Date.now();
      D.factions[p.factionId] = { name: p.name + '군', short: p.name.slice(0, 1), color: '#b0392f', leader: 'player', capital: p.cityId, desc: p.name + '의 군세.' };
      E.state.world.factions[p.factionId] = { power: 240, relation: 0, alive: true, leader: 'player' };
      E.setOwner(p.cityId, p.factionId);
      p.path = 'lord'; p.title = '군주';
      p.infamy = E.clamp(p.infamy + 18, 0, 100);
      p.fame = E.clamp(p.fame + 5, 0, 100);
      E.state.world.factions[prev].power = E.clamp(E.state.world.factions[prev].power - 90, 0, 2000);
      E.log('거병했다! ' + E.cityDef(p.cityId).name + '이(가) 내 것이 되었다.', 'good');
      E.news(p.name + '이(가) ' + E.cityDef(p.cityId).name + '에서 거병했다.');
      return res('거병 성공', '<p>새벽, 성문을 지키던 병사들이 내 편에 섰다. 관아의 깃발이 내려지고, 내 이름의 깃발이 올라갔다.</p><p class="em">' + E.cityDef(p.cityId).name + '의 새 주인은 나다.</p><p class="dim small">악명 +18 · 명성 +5 · 신분: 군주</p>');
    }
    p.hp = E.clamp(p.hp - E.randInt(12, 26), 0, p.maxHp);
    p.injury = 2;
    p.infamy = E.clamp(p.infamy + 10, 0, 100);
    E.addTroops(-Math.round(p.troops * 0.25));
    if (E.chance(10)) {
      E.die('모반 실패');
      return res('거병 실패', '<p>밀고자가 있었다. 새벽에 관아가 포위되었고, 나는 마지막까지 싸웠다.</p><p class="em">칼이 목에 닿는 순간, 하늘이 붉었다.</p>');
    }
    E.log('거병이 실패했다. 간신히 목숨만 건졌다.', 'bad');
    return res('거병 실패', '<p>밀고자가 있었다. 관아의 문이 열리자 병사들이 나를 둘러쌌다. 나는 성벽을 넘어 도망쳤다.</p><p class="dim small">체력 -20~40 · 병력 -30% · 악명 +12</p>');
  };

  A.setPath = function (kind) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('신분', '이번 달에는 더 움직일 수 없다.');
    if (kind === 'merchant') {
      if (p.gold < 400) return res('상단', '상단을 열려면 400금이 필요하다.');
      p.gold -= 400; p.path = 'merchant'; p.title = '상인';
      p.stats.politics = E.clamp(p.stats.politics + 3, 1, 100);
      p.fame = E.clamp(p.fame + 3, 0, 100);
      spend(1);
      return res('상단을 열었다', '<p>주점 뒤방에서 계약서에 이름을 썼다. 비단과 소금, 그리고 사람의 욕망이 오갈 것이다.</p><p class="dim small">신분: 상인 · 금 -400 · 정치 +3</p>');
    }
    if (kind === 'knight') {
      if (p.fame < 10) return res('협객', '아직 이름이 알려지지 않았다. (명성 10 필요)');
      p.path = 'knight'; p.title = '협객';
      p.fame = E.clamp(p.fame + 6, 0, 100);
      p.infamy = E.clamp(p.infamy - 2, 0, 100);
      spend(1);
      return res('협객의 길', '<p>칼을 다시 메고 거리로 나섰다. 누군가 나를 알아보고 고개를 숙였다. 이 길은 외롭지만, 적어도 내 것이다.</p><p class="dim small">신분: 협객 · 명성 +6</p>');
    }
    if (kind === 'bandit') {
      if (p.troops < 100) return res('산채', '산채를 세우려면 병력 100 이상이 필요하다.');
      p.path = 'bandit'; p.title = '두목';
      p.infamy = E.clamp(p.infamy + 10, 0, 100);
      p.fame = E.clamp(p.fame - 4, 0, 100);
      spend(1);
      return res('산채를 세웠다', '<p>산길에 목책을 세우고 깃발을 걸었다. 아래 길을 지나가는 상단이 이제 우리의 먹이다.</p><p class="dim small">신분: 도적 · 악명 +10</p>');
    }
    return null;
  };

  A.raid = function () {
    const s = E.state, p = s.player;
    if (p.path !== 'bandit') return res('약탈', '산적이 아니면 길을 털 수 없다.');
    if (!A.hasAP(1)) return res('약탈', '이번 달에는 더 움직일 수 없다.');
    if (p.troops < 50) return res('약탈', '병력이 부족하다.');
    spend(1);
    const success = E.chance(50 + p.troops / 200 + p.stats.command * 0.3);
    if (success) {
      const gold = E.randInt(80, 200) + Math.round(p.troops * 0.05);
      E.applyEffects({ gold: gold, food: E.randInt(5, 15), infamy: 5, fame: -2, morale: 3 });
      return res('약탈', '<p>' + E.pick([
        '상단을 덮쳤다. 값나가는 비단과 곡식을 실어왔다.',
        '길목에 나무를 세워 길을 막았다. 상인들은 저항하지 않았다.',
        '밤에 야영지를 포위했다. 창을 든 사내들이 스스로 짐을 내놓았다.'
      ]) + '</p><p class="dim small">금 +' + gold + ' · 악명 +5 · 명성 -2</p>');
    }
    p.hp = E.clamp(p.hp - E.randInt(8, 18), 0, p.maxHp);
    E.applyEffects({ troops: -Math.round(p.troops * 0.08), morale: -4 });
    return res('약탈', '<p>' + E.pick([
      '상단에는 호위 무사가 있었다. 싸움 끝에 병사를 잃고 물러났다.',
      '호위가 허수아비가 아니었다. 칼을 부딪치다 어깨를 베였다.',
      '산길에서 역습을 당했다. 짐을 버리고 달아났다.'
    ]) + '</p><p class="dim small">병력 감소 · 체력 감소</p>');
  };

  A.swornCandidates = function () {
    const s = E.state, p = s.player;
    return E.npcAt(p.cityId).filter(c => c.gender === 'm' && p.sworn.indexOf(c.id) < 0 && E.affection(c.id) >= 60);
  };

  A.swear = function (charId) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('의형제', '그런 사람은 없다.');
    if (!A.hasAP(1)) return res('의형제', '이번 달에는 더 움직일 수 없다.');
    if (p.sworn.length >= 3) return res('의형제', '이미 세 사람과 의를 맺었다. 그 이상은 하늘도 허락하지 않는다.');
    if (E.affection(charId) < 60) return res('의형제', cd.name + E.josa(cd.name, 'wa') + '는 아직 그런 사이가 아니다. (호감 60 필요)');
    if (p.gold < 50) return res('의형제', '제물과 술에 50금이 든다.');
    spend(1); p.gold -= 50;
    if (E.chance(E.clamp(55 + E.affection(charId) * 0.35, 55, 95))) {
      p.sworn.push(charId);
      E.addAffection(charId, 12);
      p.fame = E.clamp(p.fame + 5, 0, 100);
      p.stats.command = E.clamp(p.stats.command + 1, 1, 100);
      E.log(cd.name + E.josa(cd.name, 'wa') + ' 의형제를 맺었다.', 'good');
      return res('도원의 맹세', '<p>복숭아나무 아래에 술을 올리고 하늘에 맹세했다.</p><p class="quote">"같은 날 태어나지 못했으나, 같은 날 죽기를 바란다."</p><p class="em">' + cd.name + E.josa(cd.name, 'eun') + ' 이제 내 형제다.</p><p class="dim small">명성 +5 · 통솔 +1 · 금 -50</p>');
    }
    E.addAffection(charId, -4);
    return res('의형제', '<p>' + cd.name + E.josa(cd.name, 'eun') + ' 술잔을 내려놓았다.</p><p>"마음은 알겠으나, 아직은 아닙니다."</p><p class="dim small">호감 -4 · 금 -50</p>');
  };

  /* ---------------- 주점 ---------------- */
  A.rumors = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('정보', '이번 달에는 더 움직일 수 없다.');
    if (p.gold < 10) return res('정보', '술값이 없다.');
    spend(1); p.gold -= 10;
    const lines = [];
    // 인접 도시 병력
    E.neighbors(p.cityId).slice(0, 3).forEach(cid => {
      const c = E.city(cid);
      lines.push('<b>' + E.cityDef(cid).name + '</b> — ' + E.factionName(c.owner) + ', 병력 약 ' + c.troops.toLocaleString() + ', 성벽 ' + c.walls);
    });
    // 인물 소문
    const chars = D.chars.filter(c => s.world.chars[c.id].alive && s.world.chars[c.id].city !== p.cityId);
    if (chars.length) {
      const c = E.pick(chars);
      lines.push('<b>' + c.name + '</b>이(가) ' + E.cityDef(s.world.chars[c.id].city).name + '에 있다는 소문이 있다.');
    }
    // 시장 정보
    const prices = D.cities.slice(0, 4).map(c => E.cityDef(c.id).name + ' 쌀 ' + E.foodPrice(c.id) + '금').join(' · ');
    lines.push('<span class="dim">시세 — ' + prices + '</span>');
    E.applyEffects({ fame: 1 });
    return res('주점의 소문', '<p>술잔 사이로 세상의 소식이 흐른다.</p><div class="infobox">' + lines.join('<br>') + '</div><p class="dim small">금 -10 · 명성 +1</p>');
  };

  A.drink = function (charId) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('술자리', '이번 달에는 더 움직일 수 없다.');
    if (p.gold < 30) return res('술자리', '금이 부족하다. 술 한 잔 값도 없다니.');
    spend(1); p.gold -= 30;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('술자리', '함께 앉을 사람이 없다.');
    const gain = E.randInt(6, 14) + Math.round(p.stats.charm / 10);
    E.addAffection(charId, gain);
    p.hp = E.clamp(p.hp + 4, 0, p.maxHp);
    E.log(cd.name + '와(과) 술을 나눴다. (호감도 +' + gain + ')', 'good');
    return res(cd.name + '와의 술자리', '<p>' + E.pick(D.greetings) + '</p><p>취기가 오르자 ' + cd.name + '은(는) 조용히 말했다.</p><p class="quote">"' + cd.quote + '"</p><p class="dim small">호감도 +' + gain + ' · 금 -30</p>');
  };

  A.hireMercenaries = function (n) {
    const s = E.state, p = s.player;
    const cost = n * 4;
    if (p.gold < cost) return res('용병', '금이 부족하다.');
    spend(1);
    p.gold -= cost;
    E.addTroops(n);
    p.morale = E.clamp(p.morale + 2, 0, 100);
    return res('용병 고용', '<p>주점 뒤편에서 사내들이 일어섰다. ' + n + '명. 눈빛이 거칠지만 창은 단단하다.</p><p class="dim small">병력 +' + n + ' · 금 -' + cost + '</p>');
  };

  A.quests = function () {
    const s = E.state, p = s.player;
    const list = [];
    list.push({ id: 'bandits', name: '산적 소굴 토벌', desc: '인근 산적을 쓸어버린다. 전투 발생.', run: function () { return A.questBandits(); } });
    list.push({ id: 'escort', name: '상단 호송', desc: '위험한 길을 지킨다. 금과 명성.', run: function () { return A.questEscort(); } });
    list.push({ id: 'spy', name: '밀정 심기', desc: '적 도시의 사정을 알아낸다.', run: function () { return A.questSpy(); } });
    return list;
  };

  A.questBandits = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('의뢰', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    const enemyTroops = 200 + E.randInt(0, 300) + Math.round(p.fame * 4);
    C.startBattle({
      cityId: p.cityId, kind: 'field', playerSide: 'atk',
      enemyFaction: 'neutral', enemyName: '산적 두목', enemyTroops: enemyTroops, enemyCmd: 40, enemyMorale: 50,
      intro: '산길 협곡, 산적들이 길을 막고 있다. 두목의 칼이 햇빛을 받는다.',
      onEnd: function (result) {
        if (result === 'win') {
          E.applyEffects({ fame: 5, gold: 120, merit: 6 });
          E.log('산적 소굴을 쓸었다. 노획물과 명성을 얻었다.', 'good');
        } else if (result === 'lose') {
          E.applyEffects({ fame: -2, gold: -40 });
          E.log('산적에게 당했다. 체면이 구겨졌다.', 'bad');
        }
      }
    });
    return { type: 'battle' };
  };

  A.questEscort = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('의뢰', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    const val = E.baseStat('command');
    if (E.chance(45 + val * 0.55)) {
      const gold = E.randInt(90, 180);
      E.applyEffects({ gold: gold, fame: 3, merit: 4 });
      return res('호송 완료', '<p>' + E.pick([
        '사흘 밤낮을 걸어 상단을 무사히 국경까지 데려다주었다. 상인은 약속보다 후하게 쳐주었다.',
        '밤새 길을 지켰다. 어둑한 숲에서 들린 발소리는 끝내 다가오지 않았다.',
        '수레바퀴가 한 번 빠졌지만, 어깨로 밀어 올려 해 지기 전에 성문을 통과했다.',
        '마지막 고갯길에서 말을 세우고 뒤를 봤다. 아무도 쫓아오지 않았다. 그것이 최고의 칭찬이었다.'
      ]) + '</p><p class="dim small">금 +' + gold + ' · 명성 +3</p>');
    }
    p.hp = E.clamp(p.hp - E.randInt(6, 16), 0, p.maxHp);
    E.applyEffects({ gold: 40, fame: 1 });
    return res('호송', '<p>' + E.pick([
      '길에서 습격을 받았다. 상단의 절반을 잃었지만, 끝까지 버텼다. 상인은 그래도 고맙다 했다.',
      '강도를 만나 수레 하나를 내주었다. 상인은 말없이 남은 짐을 다시 묶었다.',
      '말이 다리를 저는 바람에 하루를 늦었다. 값을 깎였지만 목숨은 모두 건졌다.'
    ]) + '</p><p class="dim small">금 +40 · 체력 감소</p>');
  };

  A.questSpy = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('의뢰', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    const near = E.neighbors(p.cityId);
    if (!near.length) return res('밀정', '주변에 도시가 없다.');
    const target = E.pick(near);
    const c = E.city(target);
    if (E.chance(40 + E.baseStat('intel') * 0.6)) {
      E.applyEffects({ merit: 5, fame: 2 });
      return res('밀정 파견', '<p>밀정이 돌아와 적의 배치를 알려주었다.</p><div class="infobox"><b>' + E.cityDef(target).name + '</b> — ' + E.factionName(c.owner) + '<br>병력 약 ' + c.troops.toLocaleString() + ' · 성벽 ' + c.walls + ' · 민심 ' + c.order + '</div><p class="dim small">공적 +5 · 명성 +2</p>');
    }
    E.applyEffects({ fame: -1 });
    return res('밀정 파견', '<p>밀정은 돌아오지 않았다. 아마 다시는 오지 않을 것이다.</p>');
  };

  /* ---------------- 훈련장 ---------------- */
  A.train = function (kind) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('수련', '이번 달에는 더 움직일 수 없다.');
    if (p.hp < 15) return res('수련', '몸이 말을 듣지 않는다. 먼저 쉬어야 한다.');
    spend(1);
    let gain = 0;
    const stat = kind === 'command' ? 'command' : (kind === 'intel' ? 'intel' : 'might');
    const base = E.baseStat(stat);
    const chance = E.clamp(70 - base * 0.5, 12, 75);
    if (E.chance(chance)) { p.stats[stat] = E.clamp(p.stats[stat] + 1, 1, 100); gain = 1; }
    p.hp = E.clamp(p.hp - E.randInt(6, 13), 0, p.maxHp);
    const label = E.statLabel[stat];
    E.log('수련했다. ' + label + (gain ? ' +1' : '은 늘지 않았다'), gain ? 'good' : 'normal');
    return res('수련', '<p>' + E.pick({
      might: ['목검을 만 번 휘둘렀다. 손바닥에 물집이 잡히고, 다시 터졌다.',
        '빈터의 허수아비가 반나절 만에 갈가리 찢겼다. 팔이 떨렸다.',
        '창을 메고 성벽을 서른 번 올랐다. 숨이 턱까지 차올랐다.',
        '비 오는 날에도 마당을 쓸었다. 칼은 손에서 미끄러졌다.'],
      command: ['병사들을 세워두고 진형을 바꿔보았다. 소리가 하나가 될 때까지.',
        '북소리에 맞춰 발을 맞췄다. 스무 걸음에 한 번씩 틀렸다.',
        '훈련장 끝까지 군기를 세워두고 이름을 하나씩 불렀다.',
        '진형을 네 번 바꿨다. 마지막에는 소리가 하나였다.'],
      intel: ['병서를 밤새 읽었다. 글자들이 눈앞에서 진형으로 변했다.',
        '지도에 산과 물을 옮겨 그렸다. 길이 보이기 시작했다.',
        '옛 전투의 기록을 베끼며 왜 졌는지 생각했다.',
        '등불을 돋우고 손자(孫子)를 세 번째 읽었다. 이제야 한 줄이 보인다.']
    }[stat]) + '</p><p class="dim small">' + label + (gain ? ' +1' : ' 변화 없음') + ' · 체력 소모</p>');
  };

  A.drillTroops = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('부대 훈련', '이번 달에는 더 움직일 수 없다.');
    if (p.food < 5) return res('부대 훈련', '병량이 부족해 훈련할 수 없다.');
    if (p.troops <= 0) return res('부대 훈련', '훈련시킬 병사가 없다.');
    spend(1); p.food -= 5;
    const gain = E.randInt(6, 12) + Math.round(E.baseStat('command') / 20);
    p.morale = E.clamp(p.morale + gain, 0, 100);
    E.log('부대를 훈련했다. 사기 +' + gain, 'good');
    return res('부대 훈련', '<p>먼지를 일으키며 병사들이 진형을 바꾼다. 북소리에 발이 맞춰진다.</p><p class="dim small">사기 +' + gain + ' · 병량 -5</p>');
  };

  A.practiceDuel = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('일기토 연습', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    C.startDuel({
      practice: true, enemyName: '훈련 교관', enemyMight: E.clamp(E.baseStat('might') - 8, 30, 85),
      intro: '훈련장의 교관이 목검을 들어 올린다. "자, 와 보시오."',
      onEnd: function (result) {
        if (result === 'win') { E.state.player.stats.might = E.clamp(E.state.player.stats.might + 1, 1, 100); E.log('연습 일기토에서 이겨 무력이 늘었다.', 'good'); }
        else E.log('연습에서 졌다. 교관이 웃으며 말했다. "아직이오."', 'normal');
      }
    });
    return { type: 'duel' };
  };

  A.recruitTroops = function (n) {
    const s = E.state, p = s.player;
    n = n || 100;
    const cost = n * 4;
    if (p.gold < cost) return res('모병', '금이 부족하다. 병사 한 명도 값이 있다.');
    if (!A.hasAP(1)) return res('모병', '이번 달에는 더 움직일 수 없다.');
    const city = E.city(p.cityId);
    const maxByFame = Math.round((200 + p.fame * 40 + city.dev * 60) * E.troopCapMult());
    if (p.troops + n > maxByFame) return res('모병', '지금의 명성으로는 ' + maxByFame.toLocaleString() + '명 이상을 거느릴 수 없다. 더 큰 이름을 만들어야 한다.');
    spend(1); p.gold -= cost;
    E.addTroops(n);
    E.log(n + '명을 모병했다. 금 -' + cost, 'good');
    return res('모병', '<p>광장에 모인 사내들에게 이름을 불렀다. ' + n + '명이 창을 들었다.</p><p class="dim small">병력 +' + n + ' · 금 -' + cost + '</p>');
  };

  A.tournament = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('무예 시합', '이번 달에는 더 움직일 수 없다.');
    if (p.gold < 50) return res('무예 시합', '참가비 50금이 필요하다.');
    spend(1); p.gold -= 50;
    const power = E.duelPower();
    const rival = 55 + E.randInt(-10, 25) + Math.round(p.fame * 0.2);
    if (power > rival) {
      E.applyEffects({ fame: 8, gold: 160, merit: 6 });
      return res('무예 시합 우승', '<p>결승전, 상대의 창이 내 어깨를 스쳤다. 나는 그 틈에 발을 걸었다. 관중이 함성으로 성을 흔들었다.</p><p class="dim small">명성 +8 · 금 +160 · 공적 +6</p>');
    }
    E.applyEffects({ fame: 2, hp: -8 });
    return res('무예 시합', '<p>준결승에서 졌다. 상대는 나보다 빨랐다. 박수는 그래도 나에게도 왔다.</p><p class="dim small">명성 +2 · 체력 -8</p>');
  };

  /* ---------------- 시장 ---------------- */
  A.marketItems = function () {
    const s = E.state;
    const avail = ['mingguang', 'tengjia', 'shuanggu', 'sunzi', 'jiu', 'yao'];
    if (s.player.cityId === 'changan') avail.push('guding');
    if (s.player.cityId === 'luoyang') avail.push('yitian');
    if (s.player.cityId === 'chengdu') avail.push('qinglong');
    if (s.player.cityId === 'ye') avail.push('jueying');
    if (s.player.cityId === 'wuwei') avail.push('chitu');
    return avail;
  };

  A.itemPrice = function (iid) {
    const base = { mingguang: 380, tengjia: 240, shuanggu: 300, sunzi: 420, guding: 500, yitian: 800, qinglong: 900, jueying: 650, chitu: 900, jiu: 15, yao: 40 }[iid] || 100;
    return base;
  };

  A.buyItem = function (iid) {
    const s = E.state, p = s.player;
    const price = A.itemPrice(iid);
    const it = D.items[iid];
    if (!it) return res('구매', '없는 물건이다.');
    if (p.gold < price) return res('구매', '금이 부족하다.');
    if (it.type !== '소모' && p.items.indexOf(iid) >= 0) return res('구매', '이미 가지고 있다.');
    p.gold -= price;
    if (iid === 'jiu') { p.morale = E.clamp(p.morale + 6, 0, 100); p.hp = E.clamp(p.hp + 3, 0, p.maxHp); }
    else if (iid === 'yao') { p.hp = E.clamp(p.hp + 30, 0, p.maxHp); p.injury = 0; }
    else { p.items.push(iid); E.applyEffects({ fame: iid === 'yitian' || iid === 'qinglong' || iid === 'chitu' ? 3 : 1 }); }
    E.log(it.name + '을(를) 샀다. 금 -' + price, 'good');
    return res('구매', '<p>' + it.name + '을(를) 손에 넣었다.</p><p class="quote">' + it.desc + '</p><p class="dim small">금 -' + price + '</p>');
  };

  A.buyFood = function (amt) {
    const s = E.state, p = s.player;
    const price = E.foodPrice(p.cityId);
    const cost = Math.round(price * amt);
    if (p.gold < cost) return res('군량 매입', '금이 부족하다. 필요 금액: ' + cost);
    p.gold -= cost; p.food += amt;
    return res('군량 매입', '<p>곡식 ' + amt + '섬을 실었다.</p><p class="dim small">병량 +' + amt + ' · 금 -' + cost + '</p>');
  };

  A.sellFood = function (amt) {
    const s = E.state, p = s.player;
    if (p.food < amt) return res('군량 매각', '군량이 부족하다.');
    const price = E.foodPrice(p.cityId);
    const gain = Math.round(price * amt * 0.9);
    p.food -= amt; p.gold += gain;
    return res('군량 매각', '<p>곡식 ' + amt + '섬을 팔았다.</p><p class="dim small">병량 -' + amt + ' · 금 +' + gain + '</p>');
  };

  A.buyHorse = function () {
    const s = E.state, p = s.player;
    const price = E.horsePrice(p.cityId);
    if (p.gold < price) return res('군마', '금이 부족하다.');
    if (p.troops < 10) return res('군마', '기병을 붙일 병사가 없다.');
    p.gold -= price;
    const n = Math.max(5, Math.round(p.troops * 0.05));
    p.army.cav = Math.min(p.troops, p.army.cav + n);
    p.army.inf = Math.max(0, p.army.inf - n);
    return res('군마 매입', '<p>서량의 말 ' + n + '필을 들여왔다. 말발굽 소리가 무거워졌다.</p><p class="dim small">기병 +' + n + ' · 금 -' + price + '</p>');
  };

  A.buyBow = function () {
    const s = E.state, p = s.player;
    const price = 80;
    if (p.gold < price) return res('궁병', '금이 부족하다.');
    if (p.troops < 10) return res('궁병', '병사가 없다.');
    p.gold -= price;
    const n = Math.max(5, Math.round(p.troops * 0.05));
    p.army.arc = Math.min(p.troops, p.army.arc + n);
    p.army.inf = Math.max(0, p.army.inf - n);
    return res('궁병 양성', '<p>활과 화살을 나눠주었다. ' + n + '명이 궁병이 되었다.</p><p class="dim small">궁병 +' + n + ' · 금 -80</p>');
  };

  A.tradeGoods = function () {
    const p = E.state.player;
    if (!p.goods) p.goods = {};
    return p.goods;
  };

  A.buySpecialty = function () {
    const s = E.state, p = s.player;
    const cd = E.cityDef(p.cityId);
    const price = Math.round(A.specialtyPrice(cd) * 0.55);
    if (p.gold < price) return res('교역', '금이 부족하다.');
    if (!p.goods) p.goods = {};
    p.gold -= price;
    p.goods[cd.specialty] = (p.goods[cd.specialty] || 0) + 1;
    return res('교역', '<p>' + cd.name + '의 ' + cd.specialty + ' 한 꾸러미를 샀다. 다른 곳에서 팔면 이익이 날 것이다.</p><p class="dim small">금 -' + price + '</p>');
  };

  A.specialtyPrice = function (cd) {
    const base = { '서적': 160, '철기': 120, '곡물': 60, '명마': 300, '말': 240, '소금': 90, '비단': 180, '쌀': 55, '철': 110, '생선': 45, '촉금': 220, '차': 140, '군마': 320 }[cd.specialty] || 100;
    return base;
  };

  A.sellSpecialty = function (name) {
    const s = E.state, p = s.player;
    if (!p.goods || !p.goods[name]) return res('교역', '팔 물건이 없다.');
    const cd = E.cityDef(p.cityId);
    let price = 100;
    D.cities.forEach(c => { if (c.specialty === name) price = A.specialtyPrice(c); });
    if (cd.specialty === name) price = Math.round(price * 0.6);
    p.gold += price;
    p.goods[name] -= 1;
    if (p.goods[name] <= 0) delete p.goods[name];
    return res('교역', '<p>' + name + '을(를) ' + price + '금에 팔았다.</p><p class="dim small">금 +' + price + '</p>');
  };

  /* ---------------- 저택 ---------------- */
  A.rest = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('휴식', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    p.hp = E.clamp(p.hp + 22, 0, p.maxHp);
    p.morale = E.clamp(p.morale + 4, 0, 100);
    if (p.injury > 0) p.injury = Math.max(0, p.injury - 1);
    return res('휴식', '<p>문을 닫고 사흘을 잤다. 꿈에 오래된 얼굴들이 나왔다.</p><p class="dim small">체력 +22 · 사기 +4</p>');
  };

  A.familyTime = function () {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('가족', '이번 달에는 더 움직일 수 없다.');
    spend(1);
    p.hp = E.clamp(p.hp + 10, 0, p.maxHp);
    p.morale = E.clamp(p.morale + 6, 0, 100);
    if (p.spouseId) E.addAffection(p.spouseId, 6);
    const kids = p.children.map(c => c.name).join(', ');
    return res('가족과의 시간', '<p>아이들이 마당에서 뛰논다. ' + (kids ? kids + '의 웃음소리가 지붕을 넘는다.' : '집이 조용하다.') + '</p><p class="dim small">체력 +10 · 사기 +6</p>');
  };

  A.educateChild = function (childId, kind) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('교육', '이번 달에는 더 움직일 수 없다.');
    if (p.gold < 30) return res('교육', '금이 부족하다.');
    const child = p.children.find(c => c.id === childId);
    if (!child) return res('교육', '그런 아이는 없다.');
    spend(1); p.gold -= 30;
    child.edu = (child.edu || 0) + 1;
    const stat = kind === 'might' ? 'might' : kind === 'intel' ? 'intel' : kind === 'politics' ? 'politics' : 'charm';
    child.stats[stat] = E.clamp(child.stats[stat] + E.randInt(1, 3), 10, 100);
    return res('자녀 교육', '<p>' + child.name + '에게 ' + { might: '창을 잡는 법', intel: '글과 병서', politics: '사람을 다루는 법', charm: '예와 말투' }[stat] + '을(를) 가르쳤다.</p><p>' + child.name + '은(는) 생각보다 빨리 배운다.</p><p class="dim small">교육도 +1 · 금 -30</p>');
  };

  A.marriageCandidates = function () {
    const s = E.state, p = s.player;
    if (p.spouseId) return [];
    return D.chars.filter(c => c.romance && s.world.chars[c.id].alive && E.affection(c.id) >= 20);
  };

  A.propose = function (charId) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('청혼', '그런 사람은 없다.');
    if (!A.hasAP(1)) return res('청혼', '이번 달에는 더 움직일 수 없다.');
    const aff = E.affection(charId);
    if (p.spouseId) return res('청혼', '이미 배우자가 있다.');
    if (aff < 40) return res('청혼', cd.name + '은(는) 아직 나를 그렇게 보지 않는다. (호감도 ' + aff + '/40)');
    if (p.gold < 200) return res('청혼', '혼례 비용 200금이 필요하다.');
    let chance = E.clamp(aff * 0.85 + p.stats.charm * 0.3 + p.fame * 0.25 - 20, 8, 96);
    if (aff >= 85) chance = 100;
    spend(1);
    if (E.chance(chance)) {
      p.gold -= 200;
      E.marry(charId, true);
      return res('혼인', '<p>붉은 비단이 방을 가득 채웠다. ' + cd.name + '의 손이 떨렸다.</p><p class="quote">"' + cd.quote + '"</p><p class="em">이제 이 사람은 내 사람이다.</p>');
    }
    E.addAffection(charId, -8);
    return res('청혼', '<p>' + cd.name + '은(는) 한참 나를 보다가 고개를 저었다.</p><p>"아직은... 아닙니다."</p><p class="dim small">호감도 -8</p>');
  };

  /* ---------------- 성문 ---------------- */
  A.travel = function (cityId) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('이동', '이번 달에는 더 움직일 수 없다.');
    if (!E.adjacent(p.cityId, cityId)) return res('이동', '길이 닿지 않는다.');
    const from = E.cityDef(p.cityId);
    const to = E.cityDef(cityId);
    const cost = 15 + Math.round(to.dev * 2);
    if (p.gold < cost) return res('이동', '노잣돈이 부족하다. (필요 ' + cost + '금)');
    p.gold -= cost;
    spend(1);
    p.cityId = cityId;
    E.log(from.name + '에서 ' + to.name + '(으)로 이동했다.', 'normal');
    if (E.chance(16) && p.hp > 10) {
      p.hp = E.clamp(p.hp - E.randInt(5, 14), 0, p.maxHp);
      E.log('길에서 도적을 만나 몸을 다쳤다.', 'bad');
      return res('이동', '<p>' + to.name + '에 도착했다. 길에서 도적을 만나 옷자락이 찢어졌다.</p><p class="dim small">체력 감소 · 금 -' + cost + '</p>');
    }
    return res('이동', '<p>' + from.name + '을(를) 떠나 ' + to.name + '에 닿았다.</p><p class="quote">' + to.desc + '</p><p class="dim small">금 -' + cost + '</p>');
  };

  A.canAttack = function (cityId) {
    const s = E.state, p = s.player;
    if (E.ownerOf(cityId) === p.factionId) return false;
    if (!E.adjacent(p.cityId, cityId)) return false;
    return true;
  };

  A.attack = function (cityId) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('출진', '이번 달에는 더 움직일 수 없다.');
    if (p.troops < 50) return res('출진', '병력이 너무 적다. 최소 50명은 필요하다.');
    const c = E.city(cityId);
    const cd = E.cityDef(cityId);
    spend(1);
    const gen = C.generalOf ? null : null;
    C.startBattle({
      cityId: cityId, kind: 'siege', playerSide: 'atk',
      enemyFaction: c.owner, enemyTroops: c.troops, enemyMorale: E.clamp(40 + E.power(c.owner) / 35, 25, 95),
      intro: cd.name + '의 성벽이 눈앞에 솟았다. 성문 위로 화살이 날아온다.',
      onEnd: function (result) {
        if (result === 'win') {
          E.news(E.cityDef(cityId).name + '이(가) ' + p.name + '의 손에 들어갔다.');
          E.applyEffects({ fame: 12, merit: 20 });
        } else if (result === 'lose') {
          E.news(p.name + '의 군이 ' + E.cityDef(cityId).name + '에서 패퇴했다.');
        }
      }
    });
    return { type: 'battle' };
  };

  A.desert = function () {
    const s = E.state, p = s.player;
    if (!p.factionId) return res('유랑', '이미 자유의 몸이다.');
    const prev = p.factionId;
    p.factionId = null;
    p.path = 'wanderer';
    p.rankLevel = 0;
    p.title = '재야';
    p.infamy = E.clamp(p.infamy + 10, 0, 100);
    p.fame = E.clamp(p.fame - 6, 0, 100);
    E.log('세력을 떠나 유랑의 길에 올랐다.', 'normal');
    return res('유랑', '<p>관직을 버리고 성문을 나섰다. 뒤에서 누군가 내 이름을 불렀지만, 돌아보지 않았다.</p><p class="dim small">신분: 재야 · 악명 +10 · 명성 -6</p>');
  };

  A.assassinateTargets = function () {
    const s = E.state, p = s.player;
    return E.npcAt(p.cityId).filter(c => s.world.chars[c.id].faction !== p.factionId);
  };

  A.assassinate = function (charId) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('암살', '이번 달에는 더 움직일 수 없다.');
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('암살', '대상이 없다.');
    spend(1);
    const chance = E.clamp(15 + p.stats.intel * 0.35 + p.stats.might * 0.2 + p.infamy * 0.1 - cd.stats.intel * 0.25 - cd.stats.might * 0.15, 3, 80);
    if (E.chance(chance)) {
      s.world.chars[charId].alive = false;
      p.infamy = E.clamp(p.infamy + 20, 0, 100);
      p.fame = E.clamp(p.fame + 4, 0, 100);
      E.news(cd.name + '이(가) 자객에게 살해되었다.');
      E.log(cd.name + '을(를) 암살했다.', 'bad');
      return res('암살 성공', '<p>밤, 칼 한 자루와 독 한 봉지. 새벽에 ' + cd.name + '의 집에서 곡소리가 터졌다.</p><p>세상은 나를 저주할 것이다. 그러나 이제 길이 열렸다.</p><p class="dim small">악명 +20 · 명성 +4</p>');
    }
    p.infamy = E.clamp(p.infamy + 8, 0, 100);
    p.hp = E.clamp(p.hp - E.randInt(15, 30), 0, p.maxHp);
    E.log('암살에 실패하고 쫓겼다.', 'bad');
    return res('암살 실패', '<p>문을 열자 경비병이 있었다. 나는 창을 맞고 담을 넘었다. 얼굴이 드러났을지도 모른다.</p><p class="dim small">악명 +8 · 체력 감소</p>');
  };

  A.scout = function () {
    const s = E.state, p = s.player;
    const cd = E.cityDef(p.cityId);
    const c = E.city(p.cityId);
    const near = E.neighbors(p.cityId).map(cid => {
      const cc = E.city(cid);
      return E.cityDef(cid).name + '(' + E.factionName(cc.owner) + ' ' + cc.troops.toLocaleString() + ')';
    }).join(' · ');
    return res(cd.name + ' 시찰', '<p>' + cd.desc + '</p><div class="infobox">소속: ' + E.factionName(c.owner) + '<br>병력 ' + c.troops.toLocaleString() + ' · 성벽 ' + c.walls + ' · 민심 ' + c.order + ' · 발전 ' + c.dev + '<br>주변: ' + near + '</div>');
  };

  /* ---------------- 외교 (군주/태수) ---------------- */
  A.diplomacyTargets = function () {
    const s = E.state, p = s.player;
    if (!p.factionId) return [];
    return Object.keys(D.factions).filter(f => f !== p.factionId && f !== 'neutral' && E.factionCities(f).length > 0);
  };

  A.diplomacy = function (target, kind) {
    const s = E.state, p = s.player;
    if (!A.hasAP(1)) return res('외교', '이번 달에는 더 움직일 수 없다.');
    const f = s.world.factions[target];
    if (!f) return res('외교', '없는 세력이다.');
    spend(1);
    const charm = E.baseStat('charm') + E.baseStat('politics');
    if (kind === 'gift') {
      if (p.gold < 200) return res('외교', '선물할 금이 부족하다.');
      p.gold -= 200;
      f.relation = E.clamp(f.relation + E.randInt(12, 26), -100, 100);
      return res('선물', '<p>' + E.factionName(target) + '의 사신에게 금과 비단을 보냈다. 사신은 웃으며 돌아갔다.</p><p class="dim small">관계 + · 금 -200</p>');
    }
    if (kind === 'ally') {
      if (f.relation < 20) return res('동맹', '아직 동맹을 맺을 만한 사이가 아니다. (관계 ' + f.relation + '/20)');
      if (E.chance(30 + charm * 0.35 + f.relation * 0.3 + E.diplomacyBonusPct())) {
        f.relation = E.clamp(f.relation + 20, -100, 100);
        E.state.world.flags['ally_' + target] = true;
        E.news(p.name + '과 ' + E.factionName(target) + '이(가) 동맹을 맺었다.');
        return res('동맹', '<p>사신이 돌아와 맹서를 바쳤다. 피를 섞지는 않았지만, 종이 위에 이름이 나란히 놓였다.</p><p class="em">' + E.factionName(target) + '과(와) 동맹을 맺었다.</p>');
      }
      f.relation = E.clamp(f.relation - 5, -100, 100);
      return res('동맹', '<p>사신은 돌아오지 않았다. 혹은 돌아왔지만 대답은 거절이었다.</p><p class="dim small">관계 -5</p>');
    }
    if (kind === 'truce') {
      if (E.chance(40 + charm * 0.4)) {
        f.relation = E.clamp(f.relation + 15, -100, 100);
        return res('정전', '<p>양군이 창을 거두었다. 며칠은 피 흘리지 않아도 된다.</p><p class="dim small">관계 +15</p>');
      }
      return res('정전', '<p>상대는 고개를 저었다. "이미 칼을 뽑았소."</p>');
    }
    if (kind === 'spy') {
      const intel = 40 + E.baseStat('intel') * 0.6;
      if (E.chance(intel)) {
        const cities = E.factionCities(target);
        const cid = cities.length ? E.pick(cities) : null;
        const c = cid ? E.city(cid) : null;
        return res('첩보', '<div class="infobox"><b>' + E.factionName(target) + '</b><br>세력 ' + f.power + ' · 도시 ' + cities.length + '<br>' + (c ? E.cityDef(cid).name + ' 병력 ' + c.troops.toLocaleString() + ' · 성벽 ' + c.walls : '도시 없음') + '</div><p class="dim small">공적 +4</p>');
      }
      E.applyEffects({ merit: 2 });
      return res('첩보', '<p>첩자는 붙잡혔다. 그의 이름은 끝까지 말하지 않았다.</p>');
    }
    if (kind === 'sow') {
      if (p.gold < 150) return res('이간', '금이 부족하다.');
      p.gold -= 150;
      if (E.chance(35 + E.baseStat('intel') * 0.45)) {
        f.power = Math.max(0, f.power - 60);
        E.news(E.factionName(target) + ' 내부에서 분란이 일었다.');
        return res('이간질', '<p>밀서 몇 장이 적진의 장수들 사이를 돌았다. 의심은 칼보다 깊게 베는 법이다.</p><p class="dim small">세력 약화 · 금 -150</p>');
      }
      return res('이간질', '<p>밀서는 읽히지 않았다. 오히려 상대는 우리를 의심하게 되었다.</p><p class="dim small">금 -150</p>');
    }
    return null;
  };

  /* ---------------- 수비 전투 ---------------- */
  A.defend = function (cityId) {
    const s = E.state, p = s.player;
    const c = E.city(cityId);
    if (!c) return null;
    C.startBattle({
      cityId: cityId, kind: 'siege', playerSide: 'def',
      enemyFaction: c.attackFaction || c.owner, enemyTroops: c.attackTroops || Math.round(c.troops * 1.3),
      enemyMorale: 65,
      intro: '적군이 성벽 아래로 밀려온다. 성문을 닫고 활을 당겨라!',
      onEnd: function (result) {
        if (result === 'win') {
          E.applyEffects({ fame: 14, merit: 18 });
          E.news(p.name + '이(가) ' + E.cityDef(cityId).name + '을(를) 지켜냈다.');
        } else {
          E.setOwner(cityId, c.attackFaction || c.owner);
          E.log('성을 내주었다.', 'bad');
        }
      }
    });
    return { type: 'battle' };
  };

  /* ---------------- 인연: 실존 인물 만남 · 관계 ---------------- */
  A.prefOf = function (cd) {
    const t = cd.traits || [];
    const has = arr => arr.some(x => t.indexOf(x) >= 0);
    if (has(['간웅', '야심', '오만', '교활', '잔혹', '반골', '패왕지재'])) return 'li';
    if (has(['신기', '모략', '기책', '통찰', '독사', '지모', '대국', '왕좌지재', '문재', '기모'])) return 'ji';
    if (has(['천하무쌍', '맹장', '호장', '용장', '무신', '괴력', '호위', '기습', '수적', '호쾌', '강용', '혈기', '소패왕'])) return 'mu';
    if (has(['인덕', '충한', '인재', '충정', '효성', '의협', '대현양사', '신앙'])) return 'ye';
    return 'ui';
  };
  A.approaches = [
    { id: 'ui', name: '의를 말한다', hint: '충절과 의리로 마음을 연다' },
    { id: 'ji', name: '지략을 논한다', hint: '병법과 셈으로 관심을 끈다' },
    { id: 'mu', name: '무용을 겨룬다', hint: '칼과 술로 가까워진다' },
    { id: 'li', name: '실리를 내민다', hint: '금 60 · 값으로 말한다' },
    { id: 'ye', name: '예를 갖춘다', hint: '공손함과 인덕으로 다가간다' }
  ];
  const APPRO_NAME = { ui: '의', ji: '지략', mu: '무용', li: '실리', ye: '예' };
  A.prefName = function (cd) { return APPRO_NAME[A.prefOf(cd)]; };

  function bondHtml(cd, charId, before) {
    const aff = E.affection(charId);
    const lv = E.bondLevel(charId);
    const nxt = D.bondLevels.slice().reverse().find(l => l.at > aff);
    let out = '<div class="bond-line"><b>' + lv.name + '</b> · 호감 ' + aff + (nxt ? ' <span class="dim">(다음 등급 ' + nxt.name + '까지 ' + (nxt.at - aff) + ')</span>' : ' <span class="dim">(최고 등급)</span>') + '</div>';
    out += '<div class="hint">' + lv.perk + '</div>';
    if (before !== lv.at) {
      out += '<div class="bond-up">인연이 깊어졌다 — ' + lv.name + '. ' + lv.perk + '</div>';
      E.applyEffects({ fame: 2 });
      E.news(cd.name + '과(와) ' + lv.name + '의 인연을 맺었다.');
      if (lv.at >= 90) {
        E.applyEffects({ fame: 4 });
        E.addTroops(300);
        out += '<div class="bond-up">' + cd.name + E.josa(cd.name, 'i') + ' 내 앞에서 맹세했다. "이 목숨, 그대와 함께하겠소." 지원군 300명이 깃발 아래 모였다.</div>';
        E.news(cd.name + E.josa(cd.name, 'i') + ' ' + E.state.player.name + '과(와) 생사지교를 맺었다.');
      } else if (lv.at >= 70) {
        out += '<div class="hint">이제 그에게 원조를 청할 수 있다. (인연 → 인연을 맺는다 → 원조를 청한다 · 6개월에 한 번)</div>';
      }
    }
    return out;
  }

  A.befriend = function (charId, approach) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('만남', '그런 사람은 없다.');
    if (!A.hasAP(1)) return res('만남', '이번 달에는 더 움직일 수 없다.');
    const st = s.world.chars[charId];
    if (!st || !st.alive) return res('만남', cd.name + '은(는) 이미 세상에 없다.');
    if (approach === 'li' && p.gold < 60) return res('만남', '실리를 내밀려면 금 60이 필요하다.');
    spend(1);
    if (approach === 'li') p.gold -= 60;
    const before = E.bondLevel(charId).at;
    const pref = A.prefOf(cd);
    const match = pref === approach;
    let gain = E.randInt(5, 9) + Math.round(E.baseStat('charm') / 14);
    if (match) gain += 6;
    if (approach === 'li') gain += 2;
    if (approach === 'mu') p.hp = E.clamp(p.hp - 4, 0, p.maxHp);
    E.addAffection(charId, gain);
    const prefName = APPRO_NAME[pref];
    let text;
    if (match) {
      text = {
        ui: '그는 내 말을 끝까지 들었다. "의를 말하는 자는 많지만, 의를 지키는 자는 적지." 그의 눈이 조금 부드러워졌다.',
        ji: '지도 위에 손가락을 얹자 그는 고개를 끄덕였다. "그대와 나는 같은 것을 보고 있소."',
        mu: '칼을 맞대고 술을 나눴다. 그는 웃으며 내 어깨를 두드렸다. "이 정도면 친구라 불러도 되겠군."',
        li: '금을 밀자 그는 겉치레 없이 받았다. "값을 아는 자와는 말이 통하지."',
        ye: '예를 갖추자 그는 한참 나를 보다가 답례했다. "이 난세에 예를 잊지 않는 이가 있군."'
      }[pref];
    } else {
      text = {
        ui: '그는 고개를 끄덕였지만, 눈은 다른 곳을 보고 있었다.',
        ji: '말은 길었지만 그는 별로 관심이 없어 보였다.',
        mu: '내가 내민 칼을 그는 잠시 보다가 지나갔다.',
        li: '금은 받았지만, 표정은 여전히 딱딱했다.',
        ye: '예는 갖췄지만, 그저 예일 뿐이었다.'
      }[pref];
    }
    E.log(cd.name + '와(과) 시간을 보냈다. (호감 +' + gain + ')', 'good');
    return res(cd.name + '와의 만남', '<p>' + text + '</p><p class="quote">"' + cd.quote + '"</p>' + bondHtml(cd, charId, before) + '<p class="dim small">호감도 +' + gain + (approach === 'li' ? ' · 금 -60' : '') + (match ? ' · 그는 이런 태도를 좋아한다' : ' · 다른 화법이라면 더 가까워질지도') + '</p>');
  };

  A.gift = function (charId) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('선물', '그런 사람은 없다.');
    if (!A.hasAP(1)) return res('선물', '이번 달에는 더 움직일 수 없다.');
    if (p.gold < 120) return res('선물', '선물할 금이 부족하다. (120금)');
    spend(1); p.gold -= 120;
    const before = E.bondLevel(charId).at;
    const gain = E.randInt(7, 12) - (E.affection(charId) > 60 ? 2 : 0);
    E.addAffection(charId, gain);
    E.log(cd.name + '에게 선물을 보냈다. (호감 +' + gain + ')', 'good');
    return res('선물', '<p>비단과 향, 그리고 그가 좋아할 만한 것을 골라 보냈다. 사신이 돌아와 말했다. "받으시고 웃으셨습니다."</p>' + bondHtml(cd, charId, before) + '<p class="dim small">호감도 +' + gain + ' · 금 -120</p>');
  };

  A.legendList = function () {
    const s = E.state, p = s.player;
    const here = p.cityId, near = E.neighbors(here);
    return D.legends.map(id => {
      const st = s.world.chars[id];
      const cd = D.chars.find(c => c.id === id);
      if (!st || !st.alive || !cd || st.player) return null;
      const dist = st.city === here ? 'here' : (near.indexOf(st.city) >= 0 ? 'near' : 'far');
      return { id: id, name: cd.name, title: cd.title || '', city: st.city, cityName: E.cityDef(st.city).name, faction: E.factionName(st.faction), aff: E.affection(id), level: E.bondLevel(id).name, dist: dist };
    }).filter(Boolean).sort((a, b) => {
      const rank = d => (d === 'here' ? 0 : d === 'near' ? 1 : 2);
      return rank(a.dist) - rank(b.dist) || b.aff - a.aff || a.name.localeCompare(b.name);
    });
  };

  A.seekLegend = function (charId) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    const st = s.world.chars[charId];
    if (!cd || !st) return res('방문', '그런 인물은 없다.');
    if (!st.alive) return res('방문', cd.name + '은(는) 이미 세상에 없다.');
    if (!A.hasAP(1)) return res('방문', '이번 달에는 더 움직일 수 없다.');
    const near = E.neighbors(p.cityId);
    if (st.city !== p.cityId && near.indexOf(st.city) < 0) {
      return res('방문', '<p>' + cd.name + '은(는) <b>' + E.cityDef(st.city).name + '</b>에 있다. 여기서는 길이 닿지 않는다.</p><p class="dim small">그곳으로 가려면 여러 달을 걸어야 한다. 중간 도시를 거쳐 가라.</p>');
    }
    let travelNote = '';
    if (st.city !== p.cityId) {
      const to = E.cityDef(st.city);
      const cost = 15 + Math.round(to.dev * 2);
      if (p.gold < cost) return res('방문', '노잣돈이 부족하다. (필요 ' + cost + '금)');
      p.gold -= cost;
      p.cityId = st.city;
      travelNote = '<p>' + E.cityDef(p.cityId).name + '에 닿았다. ' + to.desc + '</p>';
    }
    spend(1);
    const before = E.bondLevel(charId).at;
    const gain = E.randInt(9, 15) + Math.round(E.baseStat('charm') / 12);
    E.addAffection(charId, gain);
    E.log(cd.name + '을(를) 찾아가 만났다. (호감 +' + gain + ')', 'good');
    let greet = E.pick(D.greetings);
    return res(cd.name + '을(를) 찾아가다', travelNote +
      '<p>' + cd.name + '은(는) ' + (cd.title ? cd.title + '의 자리에서 ' : '') + '나를 맞았다.</p><p class="quote">"' + greet + '"</p>' +
      '<p>한나절을 이야기했다. ' + cd.name + '의 ' + (cd.desc || '').split('.')[0] + '.</p>' +
      bondHtml(cd, charId, before) + '<p class="dim small">호감도 +' + gain + ' · 행동 1</p>');
  };

  A.canRequestAid = function (charId) {
    const p = E.state.player;
    if (E.affection(charId) < 70) return false;
    const last = (p.aidAsked || {})[charId] || 0;
    return E.monthIndex() - last >= 6;
  };

  A.requestAid = function (charId) {
    const s = E.state, p = s.player;
    const cd = D.chars.find(c => c.id === charId);
    if (!cd) return res('원조', '그런 사람은 없다.');
    if (E.affection(charId) < 70) return res('원조', cd.name + '과(와)는 아직 그런 부탁을 할 사이가 아니다. (막역지우 · 호감 70)');
    if (!A.hasAP(1)) return res('원조', '이번 달에는 더 움직일 수 없다.');
    if (!A.canRequestAid(charId)) return res('원조', cd.name + '에게 원조를 청한 지 얼마 되지 않았다. (6개월에 한 번)');
    spend(1);
    p.aidAsked = p.aidAsked || {};
    p.aidAsked[charId] = E.monthIndex();
    const kind = E.pick(['troops', 'gold', 'food']);
    let html = '';
    if (kind === 'troops') {
      const t = E.randInt(150, 320);
      E.addTroops(t);
      p.morale = E.clamp(p.morale + 4, 0, 100);
      html = '<p>' + cd.name + '은(는) 편지를 써서 부하를 불렀다. "내 이름으로 보내는 병사들이오. 잃지 마시오."</p><p class="dim small">병력 +' + t + ' · 사기 +4</p>';
    } else if (kind === 'gold') {
      const g = E.randInt(220, 420);
      p.gold += g;
      html = '<p>' + cd.name + '은(는) 말없이 궤짝을 밀어냈다. "값을 묻지 마시오. 나중에 갚으시오."</p><p class="dim small">금 +' + g + '</p>';
    } else {
      const f = E.randInt(30, 65);
      p.food += f;
      html = '<p>' + cd.name + '은(는) 수레를 세워 보냈다. "굶는 군대는 싸우지 못하지."</p><p class="dim small">병량 +' + f + ' 섬</p>';
    }
    E.addAffection(charId, 3);
    E.log(cd.name + '에게 원조를 청했다.', 'good');
    return res(cd.name + '의 원조', html + '<p class="dim small">호감 +3 · 6개월에 한 번 청할 수 있다.</p>');
  };

  /* ---------------- 전략 중점 ---------------- */
  A.focusWork = function () {
    const s = E.state;
    if (!A.hasAP(1)) return res('전략 중점', '이번 달에는 더 움직일 수 없다.');
    const st = E.focusState();
    spend(1);
    if (st.current) {
      const def = E.focusDef(st.current);
      const done = E.advanceFocusProgress(1);
      if (done) return res('중점 완수', '<p>「' + def.name + '」이(가) 완성되었다. 세상이 조금씩 다른 모양이 된다.</p><p class="dim small">' + def.detail + '</p>');
      return res('중점에 매진', '<p>「' + (def ? def.name : '중점') + '」에 매달렸다. 밤새 문서와 지도를 펼쳐두었다.</p><p class="dim small">진척 +1 · ' + E.focusProgressPct() + '%</p>');
    }
    st.points = Math.min(9, (st.points || 0) + 1);
    return res('중점 정비', '<p>관아에 앉아 사람을 만나고, 형편을 챙겼다. 다음 중점을 세울 힘이 모인다.</p><p class="dim small">중점 포인트 +1 (보유 ' + st.points + ')</p>');
  };

  /* 행동 뒤 수시 사건 · 인연 조우 */
  A.afterAction = function () {
    if (!E.state || E.state.mode !== 'play') return;
    E.rollQuickEvent();
    E.rollEncounter();
  };

  global.A = A;
})(window);
