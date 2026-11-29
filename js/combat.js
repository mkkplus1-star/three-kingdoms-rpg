/* ============================================================
   삼국지 · 장수열전 — 전투 & 일기토
   ============================================================ */
(function (global) {
  'use strict';
  const D = global.DATA, E = global.E;
  const C = {};
  C.battle = null;
  C.duel = null;

  /* ---------------- 부대 구성 ---------------- */
  function composition(fid, seed) {
    const base = { cao: [0.45, 0.3, 0.25], liu: [0.5, 0.25, 0.25], wu: [0.5, 0.2, 0.3], yuan: [0.4, 0.35, 0.25], dong: [0.35, 0.45, 0.2], ma: [0.35, 0.45, 0.2], gongsun: [0.35, 0.4, 0.25], han: [0.55, 0.15, 0.3] }[fid] || [0.5, 0.25, 0.25];
    return { inf: Math.round(seed * base[0]), cav: Math.round(seed * base[1]), arc: seed - Math.round(seed * base[0]) - Math.round(seed * base[1]) };
  }

  function generalOf(cityId, fid) {
    const s = E.state;
    const chars = D.chars.filter(c => s.world.chars[c.id].alive && !s.world.chars[c.id].player && c.faction === fid);
    let best = null, bestScore = -1;
    chars.forEach(c => {
      if (s.world.chars[c.id].city !== cityId) return;
      const score = c.stats.command + c.stats.might * 0.4;
      if (score > bestScore) { bestScore = score; best = c; }
    });
    if (best) return best;
    // 도시에 장수가 없으면 40%만 이름 있는 장수가 지휘한다
    if (E.chance(40) && chars.length) return E.pick(chars);
    return null;
  }

  function weather() {
    return E.pick(['맑음', '맑음', '흐림', '비', '안개', '바람']);
  }

  /* ---------------- 전투 시작 ---------------- */
  C.startBattle = function (opt) {
    // opt: {cityId, kind:'field'|'siege', playerSide:'atk'|'def', enemyFaction, enemyTroops, enemyCmd, enemyGeneral, onEnd}
    const s = E.state, p = s.player;
    const city = E.city(opt.cityId);
    const cityDef = E.cityDef(opt.cityId);
    const fid = opt.enemyFaction || city.owner;
    const enemyGeneral = opt.enemyGeneral || generalOf(opt.cityId, fid);
    const enemyTroops = Math.max(200, opt.enemyTroops || city.troops);
    const enemyComp = composition(fid, enemyTroops);
    const enemyMorale = opt.enemyMorale !== undefined ? opt.enemyMorale : E.clamp(45 + Math.round(E.power(fid) / 40) + E.randInt(-8, 8), 30, 95);
    const enemyCmd = opt.enemyCmd || (enemyGeneral ? Math.round(enemyGeneral.stats.command * 0.9 + enemyGeneral.stats.intel * 0.25) : 55);

    const playerComp = p.troops > 0 ? { inf: p.army.inf, cav: p.army.cav, arc: p.army.arc } : { inf: 0, cav: 0, arc: 0 };

    C.battle = {
      active: true, cityId: opt.cityId, kind: opt.kind || 'field', playerSide: opt.playerSide || 'atk',
      terrain: cityDef.terrain, weather: weather(),
      round: 1, maxRound: 10,
      player: { name: p.name, troops: p.troops, startTroops: p.troops, inf: playerComp.inf, cav: playerComp.cav, arc: playerComp.arc, morale: p.morale, cmd: E.battleCommand(), generalId: 'player' },
      enemy: { name: opt.enemyName || (enemyGeneral ? enemyGeneral.name : E.factionName(fid) + '군'), troops: enemyTroops, startTroops: enemyTroops, inf: enemyComp.inf, cav: enemyComp.cav, arc: enemyComp.arc, morale: enemyMorale, cmd: enemyCmd, generalId: enemyGeneral ? enemyGeneral.id : null, faction: fid },
      log: [], onEnd: opt.onEnd, canDuel: !!enemyGeneral, duelUsed: false, cityWalls: city ? city.walls : 3,
      result: null
    };
    const b = C.battle;
    // 인연·전략 중점의 지원
    const cb = E.combatBonus();
    b.player.cmd += cb.command || 0;
    if (cb.support > 0) {
      b.player.morale = E.clamp(b.player.morale + Math.round(cb.support * 0.3), 5, 100);
      b.enemy.morale = E.clamp(b.enemy.morale - Math.round(cb.support * 0.2), 5, 100);
      C.blog('인연을 맺은 이들이 보낸 지원군이 깃발을 세웠다. 적진이 술렁인다.', 'good');
    }
    if (cb.command > 0) C.blog('인연의 장수들이 조언을 보탰다. 지휘 +' + cb.command, 'good');
    C.blog('전투가 시작되었다 — ' + cityDef.name + ' (' + b.terrain + ', ' + b.weather + ')', 'turn');
    C.blog(opt.intro || '양군이 진을 펼쳤다. 북소리가 울린다.');
    return b;
  };

  C.blog = function (text, cls) {
    if (!C.battle) return;
    C.battle.log.push({ t: text, cls: cls || '' });
    if (C.battle.log.length > 60) C.battle.log.shift();
  };

  function unitMod(comp, terrain) {
    const tm = E.terrainMod(terrain);
    const total = Math.max(1, comp.inf + comp.cav + comp.arc);
    return (comp.inf * 1.0 + comp.cav * 1.15 * tm.cav + comp.arc * 1.05 * tm.arc) / total;
  }

  function moraleFactor(m) { return 0.55 + m / 110; }

  C.enemyTactic = function () {
    const b = C.battle;
    const intel = b.enemy.cmd;
    const opts = ['charge', 'wall', 'fire', 'ambush', 'feint', 'volley'];
    // 지휘관 지력이 높을수록 상성 좋은 전술 선택
    if (E.chance(35 + intel * 0.35)) {
      // 상대의 지난 전술을 카운터
      const last = b.lastPlayerTactic;
      const counters = { charge: 'wall', wall: 'fire', fire: 'charge', ambush: 'volley', feint: 'ambush', volley: 'ambush' };
      if (last && counters[last]) return counters[last];
    }
    return E.pick(opts);
  };

  C.battleChoose = function (tactic) {
    const b = C.battle;
    if (!b || !b.active) return null;
    const s = E.state, p = s.player;
    if (tactic === 'retreat') { C.retreat(); return null; }
    const eTac = C.enemyTactic();
    const matrix = D.tacticMatrix[tactic] || {};
    let mult = matrix[eTac] || 1;
    const terrainM = E.terrainMod(b.terrain);
    if (tactic === 'fire') mult *= terrainM.fire * (b.weather === '비' ? 0.45 : b.weather === '바람' ? 1.3 : 1);
    if (tactic === 'ambush') mult *= terrainM.ambush * (b.round === 1 ? 1.35 : 0.9);
    if (tactic === 'volley') mult *= 0.9 + (b.player.arc / Math.max(1, b.player.troops)) * 0.6;
    if (tactic === 'charge') mult *= 0.9 + (b.player.cav / Math.max(1, b.player.troops)) * 0.7;

    const pPower = b.player.troops * unitMod(b.player, b.terrain) * moraleFactor(b.player.morale) * (0.75 + b.player.cmd / 160);
    const cb = E.combatBonus();
    const ePower = b.enemy.troops * unitMod(b.enemy, b.terrain) * moraleFactor(b.enemy.morale) * (0.75 + b.enemy.cmd / 160) * (b.playerSide === 'atk' && b.kind === 'siege' ? 1 + b.cityWalls * 0.035 * Math.max(0, 1 - (cb.siege || 0)) : 1);

    // 아군이 주는 피해
    let dmgToEnemy = pPower * 0.079 * mult * (0.85 + E.rand() * 0.3) * (cb.attack || 1);
    // 적이 주는 피해
    const eMatrix = D.tacticMatrix[eTac] || {};
    let eMult = eMatrix[tactic] || 1;
    let dmgToPlayer = ePower * 0.052 * eMult * (0.85 + E.rand() * 0.3);

    if (tactic === 'wall') dmgToPlayer *= 0.55;
    if (tactic === 'feint') dmgToPlayer *= 0.6;
    if (tactic === 'charge') dmgToPlayer *= 1.15;
    if (eTac === 'wall') dmgToEnemy *= 0.7;

    dmgToEnemy = Math.round(dmgToEnemy);
    dmgToPlayer = Math.round(dmgToPlayer);

    C.blog('── ' + b.round + '합 ──', 'turn');
    C.blog('아군 ' + D.tactics[tactic].name + ' / 적 ' + D.tactics[eTac].name + (mult >= 1.2 ? ' — 상성이 유리하다!' : mult <= 0.85 ? ' — 상성이 불리하다.' : ''), mult >= 1.2 ? 'good' : mult <= 0.85 ? 'bad' : '');
    b.enemy.troops = Math.max(0, b.enemy.troops - dmgToEnemy);
    b.player.troops = Math.max(0, b.player.troops - dmgToPlayer);
    C.blog('적군 ' + dmgToEnemy.toLocaleString() + '명 쓰러짐 / 아군 ' + dmgToPlayer.toLocaleString() + '명 쓰러짐');

    // 사기
    if (mult >= 1.1) { b.player.morale = E.clamp(b.player.morale + 4, 5, 100); b.enemy.morale = E.clamp(b.enemy.morale - 5, 5, 100); }
    else if (mult <= 0.9) { b.player.morale = E.clamp(b.player.morale - 5, 5, 100); b.enemy.morale = E.clamp(b.enemy.morale + 3, 5, 100); }
    if (tactic === 'wall') b.player.morale = E.clamp(b.player.morale + 3, 5, 100);
    if (tactic === 'fire' && b.weather === '비') { C.blog('비가 내려 불이 붙지 않았다.', 'bad'); b.player.morale = E.clamp(b.player.morale - 3, 5, 100); }

    b.lastPlayerTactic = tactic;
    b.round += 1;
    // 부대 구성 비율 유지
    const ratio = b.player.troops / Math.max(1, b.player.startTroops);
    b.player.inf = Math.round(b.player.inf * ratio); b.player.cav = Math.round(b.player.cav * ratio); b.player.arc = Math.round(b.player.arc * ratio);

    C.checkBattleEnd();
    return { dmgToEnemy, dmgToPlayer };
  };

  C.checkBattleEnd = function () {
    const b = C.battle;
    if (!b || !b.active) return;
    const pRatio = b.player.troops / b.player.startTroops;
    const eRatio = b.enemy.troops / b.enemy.startTroops;
    if (b.enemy.troops <= 0 || b.enemy.morale <= 8 || (eRatio <= 0.2 && E.chance(50))) return C.endBattle('win');
    if (b.player.troops <= 0 || b.player.morale <= 8 || (pRatio <= 0.18 && E.chance(55))) return C.endBattle('lose');
    if (b.round > b.maxRound) {
      if (pRatio > eRatio + 0.08) return C.endBattle('win');
      if (eRatio > pRatio + 0.08) return C.endBattle('lose');
      return C.endBattle('draw');
    }
  };

  C.retreat = function () {
    const b = C.battle;
    if (!b || !b.active) return;
    const loss = Math.round(b.player.troops * 0.12);
    b.player.troops = Math.max(0, b.player.troops - loss);
    C.blog('후퇴를 명했다. 아군 ' + loss.toLocaleString() + '명을 잃고 물러났다.', 'bad');
    C.endBattle('retreat');
  };

  C.endBattle = function (result) {
    const b = C.battle;
    if (!b || !b.active) return;
    b.active = false;
    b.result = result;
    const s = E.state, p = s.player;
    p.troops = b.player.troops;
    const sumC = (b.player.inf + b.player.cav + b.player.arc) || 1;
    const target = Math.max(0, b.player.troops);
    p.army.inf = Math.round(b.player.inf / sumC * target);
    p.army.cav = Math.round(b.player.cav / sumC * target);
    p.army.arc = Math.max(0, target - p.army.inf - p.army.cav);
    p.troops = p.army.inf + p.army.cav + p.army.arc;
    p.morale = E.clamp(b.player.morale, 5, 100);
    p.battlesWon += result === 'win' ? 1 : 0;
    p.battlesLost += result === 'lose' ? 1 : 0;
    s.stats.battles += 1;
    if (result === 'win') s.stats.wins += 1;

    if (result === 'win') {
      C.blog('적군이 무너졌다. 승리다!', 'good');
      p.fame = E.clamp(p.fame + 6, 0, 100);
      p.merit = p.merit + 12;
      const city = E.city(b.cityId);
      const spoils = Math.round((b.enemy.startTroops - b.enemy.troops) * 0.06) + E.randInt(50, 200);
      p.gold += spoils;
      p.food += Math.round(spoils / 8);
      b.spoils = spoils; b.foodSpoils = Math.round(spoils / 8); b.fameGain = 6; b.meritGain = 12;
      b.playerLoss = Math.max(0, b.player.startTroops - b.player.troops);
      b.enemyLoss = Math.max(0, b.enemy.startTroops - b.enemy.troops);
      if (b.playerSide === 'atk') {
        // 성 점령
        E.setOwner(b.cityId, p.factionId || 'neutral');
        city.troops = Math.max(200, Math.round(b.enemy.troops * 0.4));
        city.order = E.clamp(city.order - 20, 0, 100);
        if (p.path === 'wanderer' || p.path === 'officer') {
          // 첫 성을 얻으면 태수/군주가 된다
          if (!p.factionId) {
            p.factionId = 'player_lord_' + Date.now();
            D.factions[p.factionId] = { name: p.name + '군', short: p.name.slice(0, 1), color: '#b0392f', leader: 'player', capital: b.cityId, desc: p.name + '의 군세.' };
            E.state.world.factions[p.factionId] = { power: 200, relation: 0, alive: true, leader: 'player' };
            p.path = 'lord'; p.title = '군주'; p.rankLevel = 6;
            E.setOwner(b.cityId, p.factionId);
            p.cityId = b.cityId;
            E.news(p.name + E.josa(p.name, 'i') + ' ' + E.cityDef(b.cityId).name + E.josa(E.cityDef(b.cityId).name, 'eul') + ' 차지하고 자립했다.');
          } else if (p.path === 'officer' && p.rankLevel >= 3) {
            p.path = 'governor'; p.title = '태수'; E.city(b.cityId).governor = 'player'; p.cityId = b.cityId;
          }
        }
        C.blog(E.cityDef(b.cityId).name + '을(를) 점령했다! 노획물 ' + spoils + '금.', 'good');
      }
      E.log('전투에서 이겼다. ' + E.cityDef(b.cityId).name + '의 하늘이 바뀌었다.', 'good');
      E.checkUnification();
    } else if (result === 'lose') {
      C.blog('진형이 무너졌다. 패배다...', 'bad');
      p.fame = E.clamp(p.fame - 3, 0, 100);
      b.playerLoss = Math.max(0, b.player.startTroops - b.player.troops);
      b.hpLoss = E.randInt(8, 20);
      p.hp = E.clamp(p.hp - b.hpLoss, 0, p.maxHp);
      p.injury = 2;
      E.log('전투에서 패했다. 몸과 마음이 모두 상했다.', 'bad');
      if (p.hp <= 0) { E.die('전사'); }
      else if (E.chance(15)) { b.captured = true; C.blog('적의 포위망에 갇혔다. 항복밖에 길이 없다.', 'bad'); }
    } else if (result === 'draw') {
      C.blog('해가 저물어 양군이 물러났다. 승부는 나지 않았다.', '');
      p.hp = E.clamp(p.hp - 6, 0, p.maxHp);
    } else {
      C.blog('아군은 전장을 떠났다. 목숨은 붙어 있다.', '');
    }
    E.changed();
    if (b.onEnd) b.onEnd(result, b);
  };

  C.captureScene = function () {
    const s = E.state, p = s.player;
    // 포로 처리: 탈옥 판정
    const escape = E.clamp(30 + p.stats.might * 0.4 + p.stats.intel * 0.3, 20, 85);
    if (E.chance(escape)) {
      C.blog('포로가 되었으나 밧줄을 끊고 탈출했다.', 'good');
      E.log('적의 포로가 되었지만, 밤에 밧줄을 끊고 달아났다.', 'good');
      p.hp = E.clamp(p.hp - 10, 1, p.maxHp);
    } else {
      C.blog('포로로 잡혔다. 적장이 내 목을 어떻게 할지 결정한다.', 'bad');
      const ransom = 200 + p.rankLevel * 150;
      p.gold = Math.max(0, p.gold - ransom);
      p.hp = E.clamp(p.hp - 20, 5, p.maxHp);
      p.fame = E.clamp(p.fame - 3, 0, 100);
      E.log('포로가 되어 몸값 ' + ransom + '금을 치렀다. 굴욕은 오래 남는다.', 'bad');
    }
    E.changed();
  };

  /* ---------------- 일기토 ---------------- */
  C.startDuel = function (opt) {
    // opt: {enemyId | enemyName/might, onEnd, practice}
    const s = E.state, p = s.player;
    let enemy = null;
    if (opt.enemyId) { enemy = D.chars.find(c => c.id === opt.enemyId); }
    const enemyName = enemy ? enemy.name : (opt.enemyName || '무명 장수');
    const enemyMight = enemy ? enemy.stats.might : (opt.enemyMight || 60);
    const enemyIntel = enemy ? enemy.stats.intel : 50;
    const playerMight = E.baseStat('might');
    const pPower = E.duelPower();
    const ePower = enemyMight + (enemy ? enemy.stats.intel * 0.12 : 0);
    C.duel = {
      active: true, practice: !!opt.practice, enemyId: enemy ? enemy.id : null,
      player: { name: p.name, hp: 100, maxHp: 100, ki: 20, might: pPower, tactics: 0 },
      enemy: { name: enemyName, hp: 100, maxHp: 100, ki: 20, might: Math.round(ePower), style: E.pick(['aggressive', 'defensive', 'tricky']) },
      round: 1, log: [], onEnd: opt.onEnd, revealed: false, enemyAction: null, result: null
    };
    C.dlog((opt.intro || '두 장수가 말을 세우고 마주 보았다. 바람이 멈췄다.'), 'turn');
    C.dlog(enemyName + '(이)가 칼을 빼 든다. ' + (C.duel.enemy.style === 'aggressive' ? '눈빛이 사납다.' : C.duel.enemy.style === 'defensive' ? '자세가 낮고 단단하다.' : '입가에 희미한 웃음이 있다.'));
    C.pickEnemyAction();
    return C.duel;
  };

  C.dlog = function (t, cls) {
    if (!C.duel) return;
    C.duel.log.push({ t: t, cls: cls || '' });
    if (C.duel.log.length > 40) C.duel.log.shift();
  };

  C.pickEnemyAction = function () {
    const d = C.duel;
    if (!d) return;
    const style = d.enemy.style;
    const hpLow = d.enemy.hp < 30;
    const opts = [];
    const add = (a, w) => { for (let i = 0; i < w; i++) opts.push(a); };
    if (style === 'aggressive') { add('attack', 5); add('taunt', 2); add('dodge', 1); add('defend', 1); if (d.enemy.ki >= 100) add('special', 6); }
    else if (style === 'defensive') { add('defend', 5); add('attack', 3); add('dodge', 2); add('taunt', 1); if (d.enemy.ki >= 100) add('special', 3); }
    else { add('dodge', 3); add('taunt', 3); add('attack', 3); add('defend', 2); if (d.enemy.ki >= 100) add('special', 4); }
    if (hpLow) { add('defend', 3); add('dodge', 2); }
    d.enemyAction = E.pick(opts);
    // 통찰
    d.revealed = E.chance(E.clamp(25 + E.baseStat('intel') * 0.5, 25, 85));
  };

  C.duelHint = function () {
    const d = C.duel;
    if (!d) return '';
    if (!d.revealed) return '적의 움직임을 읽지 못했다.';
    const hints = {
      attack: '적이 어깨를 낮추고 파고들 태세다.',
      defend: '적이 칼을 세우고 버틸 자세를 잡았다.',
      dodge: '적의 발이 가볍다. 흘릴 준비를 하는 듯하다.',
      taunt: '적이 입을 열어 도발하려 한다.',
      special: '적의 칼끝에 기운이 모인다. 필살의 예감!'
    };
    return hints[d.enemyAction] || '';
  };

  C.duelChoose = function (act) {
    const d = C.duel;
    if (!d || !d.active) return null;
    const eAct = d.enemyAction;
    let pdmg = 0, edmg = 0;
    let pText = '', eText = '';
    const pAtk = d.player.might, eAtk = d.enemy.might;
    const scale = (a, b) => E.clamp(1 + (a - b) * 0.012, 0.6, 1.6);

    // 기 소모
    if (act === 'special') {
      if (d.player.ki < 100) return { error: '기가 부족하다' };
      d.player.ki = 0;
      C.dlog(d.player.name + '의 필살기!', 'turn');
      if (eAct === 'dodge' && E.chance(45 + (eAtk - pAtk) * 0.4)) {
        pText = '적이 몸을 비틀어 필살을 흘렸다!';
        edmg = 18 * scale(eAtk, pAtk);
        d.player.ki = 30;
      } else {
        pdmg = 42 * scale(pAtk, eAtk);
        pText = '칼날이 적의 갑주를 찢었다!';
        if (E.chance(22)) { pdmg *= 1.5; pText = '필살이 정통으로 꽂혔다!'; }
      }
    } else if (act === 'attack') {
      if (eAct === 'defend') { pdmg = 9 * scale(pAtk, eAtk); edmg = 6 * scale(eAtk, pAtk); d.enemy.ki = Math.min(100, d.enemy.ki + 15); pText = '적이 막아냈지만 팔이 흔들렸다.'; }
      else if (eAct === 'dodge') {
        if (E.chance(50 + (eAtk - pAtk) * 0.4)) { pText = '적이 종잇장처럼 흘렸다.'; d.player.ki = Math.max(0, d.player.ki - 10); }
        else { pdmg = 15 * scale(pAtk, eAtk); pText = '적의 회피를 읽고 베었다!'; d.player.ki = Math.min(100, d.player.ki + 10); }
      }
      else if (eAct === 'taunt') { pdmg = 18 * scale(pAtk, eAtk); pText = '도발하는 순간, 빈틈을 찔렀다!'; d.player.ki = Math.min(100, d.player.ki + 12); }
      else if (eAct === 'special') { edmg = 34 * scale(eAtk, pAtk); pText = '적의 필살이 먼저 날아왔다!'; }
      else { pdmg = 13 * scale(pAtk, eAtk); edmg = 11 * scale(eAtk, pAtk); pText = '칼과 칼이 부딪쳤다.'; }
    } else if (act === 'defend') {
      if (eAct === 'attack') { pdmg = 4 * scale(pAtk, eAtk); edmg = 3; pText = '공격을 막고 반격했다.'; d.player.ki = Math.min(100, d.player.ki + 18); }
      else if (eAct === 'taunt') { edmg = 8; pText = '도발에 흔들려 자세가 무너졌다.'; d.player.ki = Math.max(0, d.player.ki - 12); }
      else if (eAct === 'special') { edmg = 26 * scale(eAtk, pAtk); pText = '필살을 막았지만 팔이 저리다.'; d.player.ki = Math.min(100, d.player.ki + 15); }
      else { pText = '숨을 고르며 기를 모았다.'; d.player.ki = Math.min(100, d.player.ki + 20); }
    } else if (act === 'dodge') {
      if (eAct === 'attack' && E.chance(55 + (pAtk - eAtk) * 0.35)) { pText = '적의 칼을 흘려보냈다.'; d.player.ki = Math.min(100, d.player.ki + 8); }
      else if (eAct === 'taunt') { edmg = 9; pText = '도발에 발이 꼬였다.'; }
      else if (eAct === 'special') { edmg = 30 * scale(eAtk, pAtk); pText = '필살은 피할 수 없었다.'; }
      else if (eAct === 'attack') { edmg = 12 * scale(eAtk, pAtk); pText = '회피가 늦었다.'; }
      else { pText = '거리를 벌렸다.'; d.player.ki = Math.min(100, d.player.ki + 10); }
    } else if (act === 'taunt') {
      if (eAct === 'defend') { edmg = 7; pText = '도발에 적이 앞으로 나왔다. 허를 찔렀다.'; d.player.ki = Math.min(100, d.player.ki + 15); }
      else if (eAct === 'attack') { edmg = 16 * scale(eAtk, pAtk); pText = '도발하다 역으로 얻어맞았다.'; }
      else { pText = '적의 신경을 긁었다.'; d.enemy.ki = Math.max(0, d.enemy.ki - 12); d.player.ki = Math.min(100, d.player.ki + 6); }
    }

    if (pText) C.dlog(pText, pdmg > edmg ? 'good' : edmg > pdmg ? 'bad' : '');
    if (pdmg > 0) C.dlog('적에게 ' + Math.round(pdmg) + '의 피해를 입혔다.');
    if (edmg > 0) C.dlog('아군이 ' + Math.round(edmg) + '의 피해를 입었다.');
    d.enemy.hp = Math.max(0, d.enemy.hp - Math.round(pdmg));
    d.player.hp = Math.max(0, d.player.hp - Math.round(edmg));
    d.player.ki = Math.min(100, d.player.ki + 12);
    d.enemy.ki = Math.min(100, d.enemy.ki + 12);
    if (act !== 'special' && d.player.ki >= 100) d.player.ki = 100;
    d.round++;

    if (d.enemy.hp <= 0 || d.player.hp <= 0) {
      C.endDuel(d.player.hp > 0 ? 'win' : 'lose');
      return null;
    }
    C.pickEnemyAction();
    return { pdmg, edmg };
  };

  C.endDuel = function (result) {
    const d = C.duel;
    if (!d || !d.active) return;
    d.active = false; d.result = result;
    const s = E.state, p = s.player;
    if (result === 'win') {
      C.dlog(d.enemy.name + E.josa(d.enemy.name, 'i') + ' 말에서 떨어졌다. 승리!', 'good');
      p.fame = E.clamp(p.fame + (d.practice ? 1 : 8), 0, 100);
      if (!d.practice) {
        p.merit += 15;
        p.kills += 1;
        const eid = d.enemyId;
        if (eid && s.world.chars[eid] && E.chance(12)) {
          s.world.chars[eid].alive = false;
          E.news(d.enemy.name + '이(가) 일기토에서 전사했다.');
          C.dlog(d.enemy.name + '의 목이 떨어졌다.', 'good');
        }
        if (C.battle && C.battle.active) {
          C.battle.enemy.morale = E.clamp(C.battle.enemy.morale - 25, 5, 100);
          C.battle.player.morale = E.clamp(C.battle.player.morale + 15, 5, 100);
          C.battle.enemy.troops = Math.round(C.battle.enemy.troops * 0.88);
          C.battle.canDuel = false;
          C.blog('일기토 승리! 적군의 사기가 땅에 떨어졌다.', 'good');
        }
      }
      E.log(d.practice ? '연습 일기토에서 이겼다. 손끝이 뜨겁다.' : '일기토에서 ' + d.enemy.name + '을(를) 이겼다.', 'good');
    } else {
      C.dlog(p.name + '이(가) 무릎을 꿇었다...', 'bad');
      p.hp = E.clamp(p.hp - (d.practice ? 5 : E.randInt(15, 30)), 0, p.maxHp);
      p.injury = 2;
      if (!d.practice) {
        p.fame = E.clamp(p.fame - 3, 0, 100);
        if (C.battle && C.battle.active) {
          C.battle.player.morale = E.clamp(C.battle.player.morale - 20, 5, 100);
          C.blog('일기토 패배. 아군의 사기가 꺾였다.', 'bad');
        }
        if (E.chance(10)) { E.log('일기토에서 깊은 상처를 입었다.', 'bad'); p.hp = E.clamp(p.hp - 12, 0, p.maxHp); }
      }
      E.log(d.practice ? '연습에서 졌다. 아직 멀었다.' : '일기토에서 패했다. 목숨이 붙은 것이 다행이다.', 'bad');
    }
    E.changed();
    if (d.onEnd) d.onEnd(result, d);
  };

  C.duelAccept = function (enemyId) {
    const c = D.chars.find(x => x.id === enemyId);
    if (!c) return E.chance(60);
    const brave = c.stats.might + c.traits.indexOf('용장') * 10;
    let chance = 35 + brave * 0.5;
    if (c.stats.intel > 80) chance -= 25;
    return E.chance(E.clamp(chance, 15, 92));
  };

  C.close = function () { C.battle = null; C.duel = null; };

  global.C = C;
})(window);
