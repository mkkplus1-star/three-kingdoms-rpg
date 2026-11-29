/* ============================================================
   삼국지 · 장수열전 — 게임 데이터
   도시 · 세력 · 인물 · 역사 타임라인 · 사건 · 아이템
   ============================================================ */
(function (global) {
  'use strict';
  const D = {};

  /* ---------------- 연호 ---------------- */
  D.eras = [
    [184, '중평'], [189, '초평'], [194, '흥평'], [196, '건안'], [220, '황초'],
    [226, '태화'], [233, '청룡'], [237, '경초'], [240, '정시'], [249, '가평'],
    [254, '정원'], [256, '감로'], [260, '경원'], [264, '함희'], [265, '태시'],
    [275, '함녕'], [280, '태강']
  ];
  D.eraName = function (year) {
    let cur = D.eras[0];
    for (const e of D.eras) { if (year >= e[0]) cur = e; }
    const n = year - cur[0] + 1;
    const num = ['', '원', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십',
      '십일', '십이', '십삼', '십사', '십오', '십육', '십칠', '십팔', '십구', '이십',
      '이십일', '이십이', '이십삼', '이십사', '이십오', '이십육', '이십칠', '이십팔', '이십구', '삼십'][n] || n;
    return cur[1] + ' ' + num + '년';
  };

  /* ---------------- 출신 ---------------- */
  D.origins = [
    {
      id: 'noble', name: '명문 세가', desc: '대대로 관직을 지낸 가문. 금은 넉넉하고 이름이 있다.',
      stats: { politics: 8, charm: 6, intel: 4 }, gold: 1600, food: 90, fame: 22, infamy: 0,
      startTitle: '세가의 자제', traits: ['명문'], quote: '가문의 이름이 곧 너의 갑옷이다.'
    },
    {
      id: 'fallen', name: '몰락한 사족', desc: '한때 이름 있던 집안이었다. 책은 남았고, 재산은 없다.',
      stats: { intel: 8, politics: 5, charm: 3 }, gold: 600, food: 70, fame: 10, infamy: 0,
      startTitle: '몰락한 선비', traits: ['학식'], quote: '남은 것은 책과 자존심뿐이다.'
    },
    {
      id: 'frontier', name: '변방 무사', desc: '서량의 바람과 피를 맞고 자란 사내. 싸움은 몸이 기억한다.',
      stats: { might: 10, command: 6, intel: 2 }, gold: 520, food: 75, fame: 8, infamy: 2,
      startTitle: '변방의 무사', traits: ['기마'], quote: '말 위에서 태어나 말 위에서 죽는다.'
    },
    {
      id: 'merchant', name: '상인 집안', desc: '값을 아는 눈과, 사람을 아는 혀를 물려받았다.',
      stats: { politics: 6, charm: 6, intel: 4 }, gold: 2600, food: 120, fame: 6, infamy: 3,
      startTitle: '상단의 젊은 주인', traits: ['상재'], quote: '세상 모든 것은 값이 매겨져 있다.'
    },
    {
      id: 'knight', name: '협객', desc: '의를 위해 칼을 뽑는 떠돌이. 거리에서 이름이 알려져 있다.',
      stats: { might: 6, charm: 8, command: 3 }, gold: 720, food: 70, fame: 14, infamy: 4,
      startTitle: '떠돌이 협객', traits: ['의협'], quote: '약한 자를 지키는 칼이라면 되었다.'
    },
    {
      id: 'farmer', name: '농민 출신', desc: '흙을 일구며 자라 몸이 단단하다. 세상은 넓고, 너는 무명이다.',
      stats: { might: 5, command: 3, intel: 3, politics: 2 }, gold: 420, food: 160, fame: 3, infamy: 0,
      startTitle: '무명의 백성', traits: ['근골'], quote: '흉년만 아니면 살 만한 세상이었다.'
    },
    {
      id: 'rebel', name: '황건 잔당', desc: '노란 수건을 두르고 봉기했으나 살아남았다. 이제 숨을 곳을 찾는다.',
      stats: { might: 5, command: 6, charm: 2 }, gold: 640, food: 85, fame: 5, infamy: 16,
      startTitle: '쫓기는 반군', traits: ['반골'], quote: '하늘이 죽는다 해도 우리는 살아남는다.'
    },
    {
      id: 'scribe', name: '군리(군중 서기)', desc: '관아의 문서를 다루며 세상의 이면을 읽었다.',
      stats: { intel: 7, politics: 7, charm: 4 }, gold: 820, food: 75, fame: 9, infamy: 1,
      startTitle: '군중 서기', traits: ['문재'], quote: '문서 한 장이 사람 목숨을 바꾼다.'
    }
  ];

  /* ---------------- 도시 ---------------- */
  D.cities = [
    { id: 'luoyang', name: '낙양', hanja: '洛陽', region: '사례', terrain: '평야', x: 620, y: 332, dev: 10, walls: 9, pop: 9, specialty: '서적', desc: '천자의 도읍. 궁궐의 금빛 아래로 거지와 시신이 나란히 잔다.' },
    { id: 'changan', name: '장안', hanja: '長安', region: '사례', terrain: '평야', x: 452, y: 348, dev: 8, walls: 8, pop: 8, specialty: '철기', desc: '서쪽의 옛 도읍. 성벽은 두껍고, 사람의 마음은 얇다.' },
    { id: 'hongnong', name: '홍농', hanja: '弘農', region: '사례', terrain: '산악', x: 518, y: 306, dev: 5, walls: 6, pop: 4, specialty: '곡물', desc: '낙양과 장안을 잇는 요충. 관문을 지나려면 누군가의 허락이 필요하다.' },
    { id: 'xuchang', name: '허창', hanja: '許昌', region: '예주', terrain: '평야', x: 646, y: 384, dev: 7, walls: 6, pop: 7, specialty: '곡물', desc: '넓은 평야와 곡창. 누가 이곳을 쥐면 북방의 식량을 쥔다.' },
    { id: 'ye', name: '업', hanja: '鄴', region: '기주', terrain: '평야', x: 660, y: 232, dev: 8, walls: 7, pop: 8, specialty: '명마', desc: '하북의 심장. 부와 군세가 모이고, 야심이 함께 모인다.' },
    { id: 'chenliu', name: '진류', hanja: '陳留', region: '연주', terrain: '평야', x: 700, y: 330, dev: 6, walls: 5, pop: 6, specialty: '곡물', desc: '사방으로 길이 뚫린 땅. 영웅이 처음 칼을 뽑는 곳이기도 하다.' },
    { id: 'pingyuan', name: '평원', hanja: '平原', region: '청주', terrain: '평야', x: 748, y: 258, dev: 5, walls: 5, pop: 5, specialty: '말', desc: '끝없이 펼쳐진 들판. 기병이 달리면 지평선이 흔들린다.' },
    { id: 'beihai', name: '북해', hanja: '北海', region: '청주', terrain: '평야', x: 806, y: 276, dev: 5, walls: 4, pop: 5, specialty: '소금', desc: '바닷바람이 부는 고을. 소금과 생선이 오가고, 학문도 깊다.' },
    { id: 'xiapi', name: '하비', hanja: '下邳', region: '서주', terrain: '평야', x: 786, y: 344, dev: 6, walls: 6, pop: 6, specialty: '비단', desc: '물길이 모이는 서주의 중심. 비단과 피가 함께 흐른다.' },
    { id: 'shouchun', name: '수춘', hanja: '壽春', region: '회남', terrain: '평야', x: 752, y: 398, dev: 6, walls: 6, pop: 6, specialty: '쌀', desc: '회남의 부요한 땅. 황제를 참칭한 자도, 패한 자도 이곳에 왔다.' },
    { id: 'wan', name: '완', hanja: '宛', region: '형주', terrain: '평야', x: 560, y: 394, dev: 6, walls: 6, pop: 6, specialty: '철', desc: '남양의 큰 고을. 낙양으로 가는 남문이며, 병기의 도시다.' },
    { id: 'xinye', name: '신야', hanja: '新野', region: '형주', terrain: '평야', x: 620, y: 430, dev: 3, walls: 3, pop: 3, specialty: '곡물', desc: '작고 조용한 현. 이름 없는 영웅이 잠시 머무는 곳.' },
    { id: 'xiangyang', name: '양양', hanja: '襄陽', region: '형주', terrain: '산악', x: 578, y: 474, dev: 7, walls: 7, pop: 7, specialty: '서적', desc: '형주의 머리. 성과 물이 함께 막아서는 천혜의 요새.' },
    { id: 'jiangling', name: '강릉', hanja: '江陵', region: '형주', terrain: '습지', x: 548, y: 516, dev: 6, walls: 5, pop: 6, specialty: '쌀', desc: '장강 중류의 곡창. 배 한 척이면 군량이 오간다.' },
    { id: 'jiangxia', name: '강하', hanja: '江夏', region: '형주', terrain: '물가', x: 682, y: 492, dev: 5, walls: 5, pop: 5, specialty: '생선', desc: '장강과 한수가 만나는 물길의 요충.' },
    { id: 'lujiang', name: '여강', hanja: '廬江', region: '회남', terrain: '물가', x: 730, y: 438, dev: 4, walls: 4, pop: 4, specialty: '쌀', desc: '강동으로 가는 나루. 배를 타면 하루, 걸으면 열흘.' },
    { id: 'jianye', name: '건업', hanja: '建業', region: '양주', terrain: '물가', x: 806, y: 424, dev: 6, walls: 6, pop: 6, specialty: '비단', desc: '장강 아래의 새 도읍. 강동의 왕기가 서린 땅.' },
    { id: 'wujun', name: '오군', hanja: '吳郡', region: '양주', terrain: '습지', x: 850, y: 448, dev: 6, walls: 5, pop: 6, specialty: '소금', desc: '물과 비단의 고장. 부유하고, 물러서지 않는 사람들이 산다.' },
    { id: 'kuaiji', name: '회계', hanja: '會稽', region: '양주', terrain: '산악', x: 844, y: 510, dev: 4, walls: 4, pop: 4, specialty: '차', desc: '남쪽 끝의 산과 바다. 오래된 가문과 오래된 원한이 있다.' },
    { id: 'chengdu', name: '성도', hanja: '成都', region: '익주', terrain: '산악', x: 386, y: 462, dev: 8, walls: 7, pop: 8, specialty: '촉금', desc: '사방이 산으로 둘러싸인 낙원. 들어가기는 쉽고 나오기는 어렵다.' },
    { id: 'hanzhong', name: '한중', hanja: '漢中', region: '익주', terrain: '산악', x: 466, y: 392, dev: 5, walls: 7, pop: 5, specialty: '곡물', desc: '익주와 관중을 잇는 관문. 한 번 막으면 만 명이 막힌다.' },
    { id: 'wuwei', name: '무위', hanja: '武威', region: '양주', terrain: '사막', x: 340, y: 268, dev: 4, walls: 4, pop: 3, specialty: '군마', desc: '서량의 말과 바람. 황량하지만 강한 자가 산다.' },
    { id: 'jincheng', name: '금성', hanja: '金城', region: '양주', terrain: '산악', x: 314, y: 320, dev: 3, walls: 3, pop: 3, specialty: '군마', desc: '황하 상류의 성. 변방의 군벌이 웅크린다.' },
    { id: 'anding', name: '안정', hanja: '安定', region: '양주', terrain: '사막', x: 408, y: 296, dev: 3, walls: 4, pop: 3, specialty: '말', desc: '관중 북쪽의 완충지. 누구의 편도 아닌 땅.' },
    { id: 'shangdang', name: '상당', hanja: '上黨', region: '병주', terrain: '산악', x: 604, y: 266, dev: 4, walls: 6, pop: 4, specialty: '철', desc: '태행산맥의 험지. 산길 하나로 대군을 막는다.' },
    { id: 'beiping', name: '북평', hanja: '北平', region: '유주', terrain: '평야', x: 712, y: 136, dev: 4, walls: 5, pop: 4, specialty: '군마', desc: '북방의 끝. 백마를 탄 기병이 국경을 지킨다.' },
    { id: 'julu', name: '거록', hanja: '鉅鹿', region: '기주', terrain: '평야', x: 690, y: 186, dev: 4, walls: 3, pop: 4, specialty: '곡물', desc: '황건이 처음 하늘을 외친 땅. 지금은 재와 노란 천이 남았다.' },
    { id: 'changsha', name: '장사', hanja: '長沙', region: '형주', terrain: '습지', x: 664, y: 536, dev: 4, walls: 4, pop: 4, specialty: '쌀', desc: '남방의 곡창. 더위와 모기, 그리고 강한 사내들이 있다.' }
  ];

  D.routes = [
    ['luoyang', 'changan'], ['luoyang', 'hongnong'], ['luoyang', 'wan'], ['luoyang', 'xuchang'],
    ['luoyang', 'chenliu'], ['luoyang', 'shangdang'], ['luoyang', 'ye'],
    ['changan', 'hongnong'], ['changan', 'hanzhong'], ['changan', 'anding'],
    ['anding', 'wuwei'], ['anding', 'jincheng'], ['wuwei', 'jincheng'],
    ['ye', 'shangdang'], ['ye', 'julu'], ['ye', 'pingyuan'], ['ye', 'chenliu'],
    ['julu', 'beiping'], ['beiping', 'pingyuan'],
    ['pingyuan', 'beihai'], ['pingyuan', 'xiapi'], ['beihai', 'xiapi'],
    ['xiapi', 'shouchun'], ['xuchang', 'chenliu'], ['xuchang', 'wan'], ['xuchang', 'shouchun'],
    ['shouchun', 'jianye'], ['shouchun', 'lujiang'], ['wan', 'xinye'], ['wan', 'xiangyang'],
    ['xinye', 'xiangyang'], ['xiangyang', 'jiangling'], ['xiangyang', 'jiangxia'],
    ['jiangling', 'changsha'], ['jiangling', 'chengdu'], ['jiangxia', 'changsha'],
    ['jiangxia', 'lujiang'], ['lujiang', 'jianye'], ['jianye', 'wujun'], ['wujun', 'kuaiji'],
    ['hanzhong', 'chengdu'], ['hanzhong', 'shangdang'], ['chengdu', 'jiangling'],
    ['changsha', 'kuaiji']
  ];

  /* ---------------- 세력 ---------------- */
  D.factions = {
    han: { name: '한실', short: '한', color: '#c8a24a', leader: '유협', capital: 'luoyang', desc: '400년의 황실. 이제 이름만 남았다.' },
    yellow: { name: '황건적', short: '황', color: '#d9b03f', leader: '장각', capital: 'julu', desc: '하늘은 죽고, 노란 하늘이 서리라.' },
    dong: { name: '동탁군', short: '동', color: '#8b2f2f', leader: '동탁', capital: 'changan', desc: '서량의 철기와 폭정.' },
    cao: { name: '조조군', short: '조', color: '#3d63a8', leader: '조조', capital: 'xuchang', desc: '천자를 끼고 제후를 명한다.' },
    liu: { name: '유비군', short: '유', color: '#2f7d5d', leader: '유비', capital: 'chengdu', desc: '의를 내세우는 유랑 군단.' },
    wu: { name: '손오', short: '오', color: '#b3452e', leader: '손견', capital: 'wujun', desc: '강동의 호랑이들.' },
    yuan: { name: '원소군', short: '원', color: '#7d5ba6', leader: '원소', capital: 'ye', desc: '사세삼공의 명문, 하북의 패자.' },
    yuan2: { name: '원술군', short: '술', color: '#a68a3a', leader: '원술', capital: 'shouchun', desc: '옥새를 품은 자의 허황된 꿈.' },
    gongsun: { name: '공손찬군', short: '공', color: '#5b7f8c', leader: '공손찬', capital: 'beiping', desc: '백마의 기병, 북방의 사나이.' },
    biao: { name: '유표군', short: '표', color: '#4e7a4e', leader: '유표', capital: 'xiangyang', desc: '형주 팔군. 지키는 데는 강하다.' },
    yan: { name: '유장군', short: '장', color: '#8a6d3b', leader: '유장', capital: 'chengdu', desc: '익주의 풍요, 지킬 줄만 아는 주인.' },
    ma: { name: '마등군', short: '마', color: '#6f5a45', leader: '마등', capital: 'wuwei', desc: '서량의 철기와 한(恨).' },
    tao: { name: '도겸군', short: '도', color: '#7a6a52', leader: '도겸', capital: 'xiapi', desc: '서주의 노인, 인덕의 군주.' },
    zhanglu: { name: '한중군', short: '로', color: '#94724a', leader: '장로', capital: 'hanzhong', desc: '오두미도의 신앙과 산세.' },
    lu: { name: '여포군', short: '여', color: '#a3452f', leader: '여포', capital: 'xiapi', desc: '천하무적의 장수, 믿을 수 없는 동맹.' },
    neutral: { name: '재야', short: '야', color: '#6b6250', leader: null, capital: null, desc: '누구의 편도 아닌 사람들.' }
  };

  D.factionList = Object.keys(D.factions);

  /* ---------------- 인물 ---------------- */
  // stats: might 무력, intel 지력, politics 정치, charm 매력, command 통솔
  D.chars = [
    { id: 'lingdi', name: '유협', hanja: '劉協', gender: 'm', birth: 156, death: 189, faction: 'han', city: 'luoyang', stats: { might: 20, intel: 45, politics: 30, charm: 50, command: 25 }, traits: ['천자', '허수아비'], title: '영제', quote: '짐은... 아무것도 결정하지 못한다.', desc: '한실의 마지막 실제 황제. 환관과 외척 사이에서 스스로 아무것도 정하지 못한 채 죽었다.' },
    { id: 'guanping', name: '관평', hanja: '關平', gender: 'm', birth: 178, death: 220, faction: 'liu', city: 'jiangling', stats: { might: 78, intel: 62, politics: 48, charm: 64, command: 70 }, traits: ['효성', '장수'], title: '아들', quote: '아버지의 칼을 잡겠습니다.', desc: '관우의 양아들. 맥성에서 아버지와 함께 싸우다 죽었다.' },
    { id: 'caocao', name: '조조', hanja: '曹操', gender: 'm', birth: 155, death: 220, faction: 'cao', city: 'luoyang', stats: { might: 72, intel: 91, politics: 94, charm: 96, command: 98 }, traits: ['간웅', '패왕지재'], title: '치세의 능신', quote: '나는 천하의 사람을 배신해도, 천하는 나를 배신하지 않는다.', desc: '환관의 손자라는 오명을 딛고 일어난 난세의 최강자. 사람을 쓰는 재주가 하늘을 찌른다.' },
    { id: 'liubei', name: '유비', hanja: '劉備', gender: 'm', birth: 161, death: 223, faction: 'liu', city: 'julu', stats: { might: 73, intel: 78, politics: 80, charm: 99, command: 86 }, traits: ['인덕', '의협'], title: '인덕의 군주', quote: '내가 세상을 버리지 않으면, 세상도 나를 버리지 않을 것이다.', desc: '돗자리를 짜던 몰락 황족. 눈물과 신의로 사람을 모은다.' },
    { id: 'guanyu', name: '관우', hanja: '關羽', gender: 'm', birth: 160, death: 220, faction: 'liu', city: 'julu', stats: { might: 97, intel: 75, politics: 62, charm: 88, command: 92 }, traits: ['무신', '의절'], title: '미염공', quote: '의를 저버린 목숨은 목숨이 아니다.', desc: '푸른 용의 칼을 든 의절의 화신. 자존심이 하늘보다 높다.' },
    { id: 'zhangfei', name: '장비', hanja: '張飛', gender: 'm', birth: 167, death: 221, faction: 'liu', city: 'julu', stats: { might: 98, intel: 45, politics: 34, charm: 58, command: 76 }, traits: ['맹장', '주정'], title: '만인지적', quote: '한 번 소리치면 다리가 무너진다!', desc: '장팔사모를 든 맹장. 술과 노여움을 이기지 못한다.' },
    { id: 'zhaoyun', name: '조운', hanja: '趙雲', gender: 'm', birth: 168, death: 229, faction: 'liu', city: 'julu', stats: { might: 96, intel: 76, politics: 61, charm: 82, command: 88 }, traits: ['충용', '호장'], title: '상산의 백룡', quote: '주공을 모시는 몸, 죽음이 두렵겠습니까.', desc: '창 하나로 군중을 뚫는 백룡. 흔들리지 않는 충절.' },
    { id: 'zhugeliang', name: '제갈량', hanja: '諸葛亮', gender: 'm', birth: 181, death: 234, faction: 'liu', city: 'xiangyang', stats: { might: 38, intel: 100, politics: 98, charm: 92, command: 96 }, traits: ['신기', '충정'], title: '와룡', quote: '하늘의 뜻을 다 알 수는 없으나, 내 힘은 다하리라.', desc: '와룡이 깨어나면 천하가 셋으로 갈린다. 병법과 정치의 극치.' },
    { id: 'pangtong', name: '방통', hanja: '龐統', gender: 'm', birth: 179, death: 214, faction: 'liu', city: 'xiangyang', stats: { might: 35, intel: 96, politics: 84, charm: 68, command: 72 }, traits: ['봉추', '기책'], title: '봉추', quote: '남의 눈에 들지 못한 것이 오히려 나의 무기다.', desc: '못생긴 얼굴에 천하를 굴리는 머리. 기이한 계책을 좋아한다.' },
    { id: 'huangzhong', name: '황충', hanja: '黃忠', gender: 'm', birth: 148, death: 220, faction: 'liu', city: 'changsha', stats: { might: 93, intel: 66, politics: 52, charm: 66, command: 80 }, traits: ['노장', '신궁'], title: '백발의 신궁', quote: '늙은 활이 얕보지 마라.', desc: '백발에도 활시위는 정확하다. 노익장의 표본.' },
    { id: 'machao', name: '마초', hanja: '馬超', gender: 'm', birth: 176, death: 222, faction: 'ma', city: 'wuwei', stats: { might: 97, intel: 56, politics: 42, charm: 82, command: 82 }, traits: ['서량기병', '혈기'], title: '금마초', quote: '아버지의 원한은 칼로 갚는다.', desc: '은빛 갑옷의 서량 기병. 복수심이 그의 채찍이다.' },
    { id: 'weiyan', name: '위연', hanja: '魏延', gender: 'm', birth: 175, death: 234, faction: 'liu', city: 'hanzhong', stats: { might: 92, intel: 61, politics: 40, charm: 54, command: 78 }, traits: ['반골', '용장'], title: '진북장군', quote: '내 계책을 쓰지 않으면 후회할 것이다.', desc: '뛰어난 재능과 고집스러운 반골. 신뢰를 얻지 못한 명장.' },
    { id: 'jiangwei', name: '강유', hanja: '姜維', gender: 'm', birth: 202, death: 264, faction: 'liu', city: 'chengdu', stats: { might: 89, intel: 90, politics: 72, charm: 76, command: 88 }, traits: ['계승', '근면'], title: '천수기린', quote: '승상의 뜻을 이어받았습니다.', desc: '제갈량의 뒤를 이은 마지막 북벌의 장수.' },
    { id: 'fazheng', name: '법정', hanja: '法正', gender: 'm', birth: 176, death: 220, faction: 'liu', city: 'chengdu', stats: { might: 42, intel: 92, politics: 88, charm: 70, command: 76 }, traits: ['기모', '은원'], title: '보좌', quote: '은혜는 은혜로, 원한은 원한으로.', desc: '익주를 판 남자. 보복을 잊지 않지만 재주는 확실하다.' },
    { id: 'xushu', name: '서서', hanja: '徐庶', gender: 'm', birth: 170, death: 232, faction: 'liu', city: 'xinye', stats: { might: 62, intel: 92, politics: 80, charm: 76, command: 74 }, traits: ['효도', '지모'], title: '단복', quote: '어머니가 계시니, 마음이 갈라지는군.', desc: '효 때문에 조조에게 간 모사. 떠나면서도 유비를 잊지 않았다.' },

    { id: 'sunquan', name: '손권', hanja: '孫權', gender: 'm', birth: 182, death: 252, faction: 'wu', city: 'wujun', stats: { might: 66, intel: 83, politics: 88, charm: 90, command: 86 }, traits: ['강동의 주', '인재'], title: '오왕', quote: '강동의 사람을 쓰는 것이 나의 병법이다.', desc: '형의 뒤를 이어 강동을 지킨 소년 군주. 인재를 알아보는 눈.' },
    { id: 'sunjian', name: '손견', hanja: '孫堅', gender: 'm', birth: 155, death: 191, faction: 'wu', city: 'changsha', stats: { might: 93, intel: 71, politics: 66, charm: 85, command: 89 }, traits: ['호랑이', '강용'], title: '강동의 호', quote: '칼을 뽑았으면 목을 가져온다.', desc: '동탁도 두려워한 강동의 호랑이.' },
    { id: 'sunce', name: '손책', hanja: '孫策', gender: 'm', birth: 175, death: 200, faction: 'wu', city: 'wujun', stats: { might: 91, intel: 73, politics: 70, charm: 89, command: 86 }, traits: ['소패왕', '혈기'], title: '소패왕', quote: '천하를 반으로 나누어 가질 만한 자신이 있다.', desc: '몇 해 만에 강동을 평정한 소패왕. 경솔함이 유일한 약점.' },
    { id: 'zhouyu', name: '주유', hanja: '周瑜', gender: 'm', birth: 175, death: 210, faction: 'wu', city: 'lujiang', stats: { might: 71, intel: 97, politics: 86, charm: 95, command: 94 }, traits: ['미주랑', '화공'], title: '미주랑', quote: '이 몸이 있으면 조조도 강을 건너지 못한다.', desc: '음악도 병법도 천하의 절정. 적벽의 불을 지른 남자.' },
    { id: 'lusu', name: '노숙', hanja: '魯肅', gender: 'm', birth: 172, death: 217, faction: 'wu', city: 'jianye', stats: { might: 56, intel: 92, politics: 91, charm: 86, command: 80 }, traits: ['대국', '동맹'], title: '분무교위', quote: '천하를 나누어 오와 촉이 맞서는 것이 낫습니다.', desc: '큰 그림을 그리는 외교가. 손유 동맹의 설계자.' },
    { id: 'luxun', name: '육손', hanja: '陸遜', gender: 'm', birth: 183, death: 245, faction: 'wu', city: 'wujun', stats: { might: 62, intel: 95, politics: 88, charm: 84, command: 96 }, traits: ['이릉', '화공'], title: '백면서생', quote: '불은 바람을 타고, 승리는 인내를 탄다.', desc: '젊은 서생, 그러나 이릉에서 유비의 대군을 불태웠다.' },
    { id: 'taishici', name: '태사자', hanja: '太史慈', gender: 'm', birth: 166, death: 206, faction: 'wu', city: 'lujiang', stats: { might: 94, intel: 71, politics: 54, charm: 76, command: 82 }, traits: ['신궁', '의리'], title: '건창도위', quote: '약속은 목숨보다 무겁다.', desc: '활과 창을 함께 쓰는 강동의 의사.' },
    { id: 'ganning', name: '감녕', hanja: '甘寧', gender: 'm', birth: 175, death: 222, faction: 'wu', city: 'jiangxia', stats: { might: 93, intel: 62, politics: 44, charm: 68, command: 78 }, traits: ['수적', '호쾌'], title: '흥패', quote: '돌격대는 나를 따르라!', desc: '수적 출신의 호쾌한 장수. 밧줄 하나로 적진을 오간다.' },
    { id: 'huanggai', name: '황개', hanja: '黃蓋', gender: 'm', birth: 145, death: 215, faction: 'wu', city: 'jiangxia', stats: { might: 80, intel: 72, politics: 58, charm: 62, command: 80 }, traits: ['노련', '고육'], title: '무봉교위', quote: '이 늙은 몸, 불배 한 척이면 충분하다.', desc: '적벽에서 고육계를 세운 노장.' },
    { id: 'chengpu', name: '정보', hanja: '程普', gender: 'm', birth: 150, death: 215, faction: 'wu', city: 'wujun', stats: { might: 79, intel: 69, politics: 62, charm: 66, command: 80 }, traits: ['노련'], title: '탕구장군', quote: '주유와 함께라면 강을 건넬 수 있다.', desc: '원로 장수. 젊은 주유를 인정하는 데 시간이 걸렸다.' },

    { id: 'dongzhuo', name: '동탁', hanja: '董卓', gender: 'm', birth: 139, death: 192, faction: 'dong', city: 'changan', stats: { might: 90, intel: 70, politics: 56, charm: 34, command: 88 }, traits: ['폭정', '서량기병'], title: '태사', quote: '천자를 쥔 내가 곧 천하다.', desc: '서량의 철기로 낙양을 삼킨 폭군. 두려움으로 세상을 지배한다.' },
    { id: 'lvbu', name: '여포', hanja: '呂布', gender: 'm', birth: 156, death: 199, faction: 'dong', city: 'luoyang', stats: { might: 100, intel: 42, politics: 28, charm: 78, command: 74 }, traits: ['천하무쌍', '배신'], title: '비장군', quote: '천하에 나와 맞설 자는 없다.', desc: '사람도 말도 천하무쌍. 다만 마음이 너무 쉽게 바뀐다.' },
    { id: 'diaochan', name: '초선', hanja: '貂蟬', gender: 'f', birth: 176, death: 235, faction: 'dong', city: 'changan', stats: { might: 18, intel: 78, politics: 70, charm: 100, command: 22 }, traits: ['절세가인', '이간'], title: '낙양의 노래', quote: '이 몸 하나로 천하를 흔들 수 있다면.', desc: '왕윤의 양녀. 노래와 눈짓으로 두 사내의 사이를 갈랐다.', romance: true },
    { id: 'wangyun', name: '왕윤', hanja: '王允', gender: 'm', birth: 137, death: 192, faction: 'han', city: 'changan', stats: { might: 30, intel: 88, politics: 92, charm: 80, command: 48 }, traits: ['충신', '모략'], title: '사도', quote: '한실을 위해서라면 내 목숨도 아깝지 않다.', desc: '연환계를 꾸민 노신. 조정의 마지막 자존심.' },
    { id: 'lijue', name: '이각', hanja: '李傕', gender: 'm', birth: 150, death: 198, faction: 'dong', city: 'changan', stats: { might: 82, intel: 60, politics: 40, charm: 38, command: 76 }, traits: ['잔혹'], title: '거기장군', quote: '장안의 주인은 우리다.', desc: '동탁의 부장. 폭정을 이어받아 장안을 피로 물들였다.' },
    { id: 'guosi', name: '곽사', hanja: '郭汜', gender: 'm', birth: 150, death: 198, faction: 'dong', city: 'changan', stats: { might: 80, intel: 55, politics: 36, charm: 34, command: 74 }, traits: ['잔혹'], title: '후장군', quote: '약탈이 곧 군량이다.', desc: '이각과 함께 장안을 쥔 서량 장수.' },

    { id: 'yuanshao', name: '원소', hanja: '袁紹', gender: 'm', birth: 154, death: 202, faction: 'yuan', city: 'ye', stats: { might: 66, intel: 80, politics: 76, charm: 88, command: 84 }, traits: ['명문', '우유'], title: '대장군', quote: '사세삼공의 가문에 부끄럽지 않은 승리를.', desc: '하북의 패자. 결단의 순간에 늘 반 박자 늦다.' },
    { id: 'yuanshu', name: '원술', hanja: '袁術', gender: 'm', birth: 155, death: 199, faction: 'yuan2', city: 'shouchun', stats: { might: 60, intel: 62, politics: 55, charm: 68, command: 64 }, traits: ['오만', '옥새'], title: '중가장군', quote: '나는 황제가 될 운명이다.', desc: '옥새를 얻고 스스로 황제를 칭한 어리석은 야심가.' },
    { id: 'tianfeng', name: '전풍', hanja: '田豐', gender: 'm', birth: 152, death: 200, faction: 'yuan', city: 'ye', stats: { might: 32, intel: 94, politics: 82, charm: 60, command: 56 }, traits: ['직언'], title: '별가', quote: '바른 말을 하면 목이 달아난다 해도 해야 한다.', desc: '옳은 말을 너무 일찍 한 모사. 감옥에서 죽었다.' },
    { id: 'jushou', name: '저수', hanja: '沮授', gender: 'm', birth: 155, death: 200, faction: 'yuan', city: 'ye', stats: { might: 40, intel: 93, politics: 86, charm: 70, command: 70 }, traits: ['지모'], title: '분무장군', quote: '관도를 버리면 하북도 버리는 것이다.', desc: '원소의 참모. 그의 계책은 늘 옳았고, 늘 무시당했다.' },
    { id: 'yanshu', name: '안량', hanja: '顔良', gender: 'm', birth: 160, death: 200, faction: 'yuan', city: 'ye', stats: { might: 92, intel: 40, politics: 30, charm: 48, command: 70 }, traits: ['용장'], title: '기장', quote: '앞을 막는 자는 벤다.', desc: '원소군의 선봉. 관우의 칼에 스러졌다.' },
    { id: 'wenchou', name: '문추', hanja: '文醜', gender: 'm', birth: 160, death: 200, faction: 'yuan', city: 'ye', stats: { might: 91, intel: 38, politics: 28, charm: 46, command: 68 }, traits: ['용장'], title: '기장', quote: '강을 건너 조조를 베겠다.', desc: '안량과 쌍벽을 이룬 원소의 장수.' },
    { id: 'gaolan', name: '고람', hanja: '高覽', gender: 'm', birth: 160, death: 210, faction: 'yuan', city: 'ye', stats: { might: 82, intel: 58, politics: 44, charm: 50, command: 70 }, traits: ['강직'], title: '편장군', quote: '싸움에 이기려면 먼저 지지 않아야 한다.', desc: '원소의 장수. 관도 이후 조조에게 귀순했다.' },

    { id: 'gongsunzan', name: '공손찬', hanja: '公孫瓚', gender: 'm', birth: 150, death: 199, faction: 'gongsun', city: 'beiping', stats: { might: 85, intel: 68, politics: 54, charm: 64, command: 80 }, traits: ['백마의종', '강경'], title: '전장군', quote: '백마를 탄 자가 먼저 죽는다.', desc: '백마 의종을 이끄는 북방의 강자.' },
    { id: 'liubiao', name: '유표', hanja: '劉表', gender: 'm', birth: 142, death: 208, faction: 'biao', city: 'xiangyang', stats: { might: 50, intel: 80, politics: 88, charm: 86, command: 78 }, traits: ['형주팔군', '수성'], title: '형주목', quote: '형주는 지키는 것으로 충분하다.', desc: '형주를 20년 지킨 군주. 야심은 없지만 인망은 있다.' },
    { id: 'huangzuran', name: '황조', hanja: '黃祖', gender: 'm', birth: 145, death: 208, faction: 'biao', city: 'jiangxia', stats: { might: 76, intel: 60, politics: 50, charm: 44, command: 74 }, traits: ['수군'], title: '강하태수', quote: '강하를 건너려면 내 배를 타야 한다.', desc: '강하의 물길을 쥔 태수. 손씨와 오래 원한을 쌓았다.' },
    { id: 'liuzhang', name: '유장', hanja: '劉璋', gender: 'm', birth: 162, death: 219, faction: 'yan', city: 'chengdu', stats: { might: 36, intel: 55, politics: 60, charm: 62, command: 48 }, traits: ['암약', '수성'], title: '익주목', quote: '싸우지 않고 지키는 것이 내 방식이다.', desc: '익주의 풍요 속에서 조용히 살고 싶은 주인.' },
    { id: 'zhanglu', name: '장로', hanja: '張魯', gender: 'm', birth: 150, death: 216, faction: 'zhanglu', city: 'hanzhong', stats: { might: 60, intel: 66, politics: 62, charm: 68, command: 70 }, traits: ['오두미도', '신앙'], title: '사군태수', quote: '신앙이 사람을 다스린다.', desc: '한중의 신앙 군주. 백성은 그를 따르고, 그는 산을 믿는다.' },
    { id: 'mateng', name: '마등', hanja: '馬騰', gender: 'm', birth: 156, death: 212, faction: 'ma', city: 'wuwei', stats: { might: 86, intel: 66, politics: 56, charm: 78, command: 82 }, traits: ['서량기병', '의협'], title: '정서장군', quote: '서량의 말발굽이 곧 나의 말이다.', desc: '서량의 군벌. 아들 마초에게 모든 것을 물려주었다.' },
    { id: 'handui', name: '한수', hanja: '韓遂', gender: 'm', birth: 138, death: 215, faction: 'ma', city: 'jincheng', stats: { might: 70, intel: 62, politics: 52, charm: 54, command: 70 }, traits: ['교활'], title: '선령강', quote: '동맹은 깨라고 있는 것이다.', desc: '서량의 오랜 군벌. 배신과 동맹의 달인.' },
    { id: 'taoqian', name: '도겸', hanja: '陶謙', gender: 'm', birth: 132, death: 194, faction: 'tao', city: 'xiapi', stats: { might: 46, intel: 70, politics: 80, charm: 76, command: 66 }, traits: ['인덕'], title: '서주목', quote: '이 늙은이가 서주를 지킨다.', desc: '서주의 노인. 인덕으로 이름이 높다.' },

    { id: 'xiahoudun', name: '하후돈', hanja: '夏侯惇', gender: 'm', birth: 157, death: 220, faction: 'cao', city: 'chenliu', stats: { might: 91, intel: 62, politics: 58, charm: 72, command: 82 }, traits: ['맹장', '충효'], title: '대장군', quote: '눈 하나를 잃어도 적을 보는 데 지장은 없다.', desc: '조조의 종제. 눈알을 빼먹고도 싸움을 멈추지 않은 사나이.' },
    { id: 'xiahouyuan', name: '하후연', hanja: '夏侯淵', gender: 'm', birth: 160, death: 219, faction: 'cao', city: 'xuchang', stats: { might: 88, intel: 66, politics: 50, charm: 62, command: 84 }, traits: ['신속', '기습'], title: '정서장군', quote: '삼일이면 충분하다.', desc: '삼일 안에 오백 리를 달리는 장수. 한중에서 황충에게 졌다.' },
    { id: 'caoren', name: '조인', hanja: '曹仁', gender: 'm', birth: 168, death: 223, faction: 'cao', city: 'xuchang', stats: { might: 86, intel: 62, politics: 55, charm: 64, command: 84 }, traits: ['수성', '철벽'], title: '대장군', quote: '성벽이 무너지면 내 몸으로 막는다.', desc: '조조군 최고의 수비수. 번성을 지켜냈다.' },
    { id: 'dianwei', name: '전위', hanja: '典韋', gender: 'm', birth: 160, death: 197, faction: 'cao', city: 'luoyang', stats: { might: 96, intel: 32, politics: 24, charm: 50, command: 56 }, traits: ['호위', '괴력'], title: '무위교위', quote: '주공 뒤에는 내가 있다.', desc: '쌍철극을 든 무인. 조조를 위해 죽음으로 길을 열었다.' },
    { id: 'xuchu', name: '허저', hanja: '許褚', gender: 'm', birth: 170, death: 230, faction: 'cao', city: 'xuchang', stats: { might: 97, intel: 36, politics: 28, charm: 54, command: 60 }, traits: ['호위', '호치'], title: '호위장군', quote: '주공을 해치려면 나를 먼저 넘어라.', desc: '호랑이처럼 싸우는 조조의 그림자.' },
    { id: 'guojia', name: '곽가', hanja: '郭嘉', gender: 'm', birth: 170, death: 207, faction: 'cao', city: 'xuchang', stats: { might: 32, intel: 97, politics: 86, charm: 82, command: 62 }, traits: ['귀재', '통찰'], title: '군사제주', quote: '적의 마음을 읽으면 병력은 필요 없다.', desc: '천재적인 통찰. 서른여덟에 요절한 것이 조조의 한이다.' },
    { id: 'xunyu', name: '순욱', hanja: '荀彧', gender: 'm', birth: 163, death: 212, faction: 'cao', city: 'xuchang', stats: { might: 42, intel: 95, politics: 96, charm: 86, command: 72 }, traits: ['왕좌지재', '충한'], title: '수상', quote: '한실을 지키는 것이 나의 뜻입니다.', desc: '조조의 왕좌를 설계했으나, 끝까지 한실의 신하였다.' },
    { id: 'jiaxu', name: '가후', hanja: '賈詡', gender: 'm', birth: 147, death: 223, faction: 'cao', city: 'changan', stats: { might: 28, intel: 98, politics: 90, charm: 62, command: 66 }, traits: ['독사', '모략'], title: '태중대부', quote: '나는 내 목숨을 지키는 계책을 씁니다.', desc: '주군을 세 번 바꾸고도 끝까지 살아남은 모략가.' },
    { id: 'zhangliao', name: '장료', hanja: '張遼', gender: 'm', birth: 169, death: 222, faction: 'cao', city: 'xiapi', stats: { might: 92, intel: 78, politics: 60, charm: 76, command: 92 }, traits: ['위진', '냉정'], title: '정동장군', quote: '합비의 이름을 기억하게 하겠다.', desc: '여포의 옛 부하, 조조의 최고 장수. 합비에서 손권을 울렸다.' },
    { id: 'xuhuang', name: '서황', hanja: '徐晃', gender: 'm', birth: 169, death: 227, faction: 'cao', city: 'xuchang', stats: { might: 89, intel: 72, politics: 56, charm: 66, command: 86 }, traits: ['치밀'], title: '우장군', quote: '군대는 질서가 곧 힘이다.', desc: '엄격한 군율의 장수. 번성에서 관우를 물리쳤다.' },
    { id: 'pangde', name: '방덕', hanja: '龐德', gender: 'm', birth: 170, death: 219, faction: 'cao', city: 'xuchang', stats: { might: 91, intel: 68, politics: 50, charm: 62, command: 80 }, traits: ['결사'], title: '입의장군', quote: '관을 메고 나왔으니, 죽어서 돌아가겠다.', desc: '마초의 옛 부하. 결사대를 이끌고 관우와 맞섰다.' },
    { id: 'simayi', name: '사마의', hanja: '司馬懿', gender: 'm', birth: 179, death: 251, faction: 'cao', city: 'xuchang', stats: { might: 52, intel: 99, politics: 95, charm: 80, command: 96 }, traits: ['인내', '독수리'], title: '대도독', quote: '기다리면 반드시 기회가 온다.', desc: '제갈량도 이기지 못한 인내. 삼국을 통일한 가문의 시조.' },
    { id: 'caopi', name: '조비', hanja: '曹丕', gender: 'm', birth: 187, death: 226, faction: 'cao', city: 'xuchang', stats: { might: 56, intel: 82, politics: 88, charm: 76, command: 72 }, traits: ['황제', '문재'], title: '위왕', quote: '한은 이미 끝났다.', desc: '조조의 아들. 한실을 끝내고 위를 세웠다.' },

    { id: 'zhangjue', name: '장각', hanja: '張角', gender: 'm', birth: 130, death: 184, faction: 'yellow', city: 'julu', stats: { might: 55, intel: 80, politics: 52, charm: 88, command: 86 }, traits: ['대현양사', '술법'], title: '대현양사', quote: '창천은 이미 죽었다.', desc: '황건의 지도자. 병을 고치고 사람을 모아 하늘을 향해 외쳤다.' },
    { id: 'zhangbao', name: '장보', hanja: '張寶', gender: 'm', birth: 133, death: 184, faction: 'yellow', city: 'julu', stats: { might: 62, intel: 66, politics: 44, charm: 70, command: 72 }, traits: ['술법'], title: '지공장군', quote: '형님의 하늘을 이어받겠다.', desc: '장각의 동생. 황건 잔당의 한 축.' },
    { id: 'guanhai', name: '관해', hanja: '管亥', gender: 'm', birth: 155, death: 195, faction: 'yellow', city: 'pingyuan', stats: { might: 82, intel: 40, politics: 30, charm: 44, command: 66 }, traits: ['황건'], title: '황건 장수', quote: '북해를 삼키겠다.', desc: '황건 잔당의 장수. 조조에게 흡수되었다.' },
    { id: 'zhangxiu', name: '장수', hanja: '張繡', gender: 'm', birth: 155, death: 207, faction: 'dong', city: 'wan', stats: { might: 84, intel: 64, politics: 50, charm: 58, command: 78 }, traits: ['서량기병'], title: '건충장군', quote: '완성은 내 땅이다.', desc: '완성을 근거지로 조조를 괴롭힌 서량 장수.' },
    { id: 'chengong', name: '진궁', hanja: '陳宮', gender: 'm', birth: 155, death: 198, faction: 'lu', city: 'xiapi', stats: { might: 42, intel: 90, politics: 82, charm: 76, command: 74 }, traits: ['모략', '의리'], title: '군사', quote: '내가 사람을 잘못 보았다.', desc: '조조를 버리고 여포를 택한 모사. 패배를 알면서도 떠나지 않았다.' },
    { id: 'gaoshun', name: '고순', hanja: '高順', gender: 'm', birth: 158, death: 199, faction: 'lu', city: 'xiapi', stats: { might: 87, intel: 64, politics: 42, charm: 60, command: 82 }, traits: ['함진영', '강직'], title: '중랑장', quote: '함진영은 무너지지 않는다.', desc: '여포의 정예 함진영을 이끈 장수. 충성은 끝까지.' },
    { id: 'huaxiong', name: '화웅', hanja: '華雄', gender: 'm', birth: 155, death: 190, faction: 'dong', city: 'luoyang', stats: { might: 88, intel: 44, politics: 30, charm: 42, command: 70 }, traits: ['용장'], title: '도위', quote: '연합군의 장수는 모두 내 칼을 받아라.', desc: '동탁의 선봉. 반동탁 연합의 장수들을 연달아 벴다.' },
    { id: 'xurong', name: '서영', hanja: '徐榮', gender: 'm', birth: 150, death: 192, faction: 'dong', city: 'luoyang', stats: { might: 82, intel: 70, politics: 48, charm: 50, command: 80 }, traits: ['명장'], title: '중랑장', quote: '추격하는 자를 먼저 친다.', desc: '동탁군의 뛰어난 장수. 조조의 추격대를 격파했다.' },
    { id: 'zhuran', name: '주연', hanja: '朱然', gender: 'm', birth: 182, death: 249, faction: 'wu', city: 'jianye', stats: { might: 78, intel: 72, politics: 60, charm: 62, command: 80 }, traits: ['수성'], title: '좌대장군', quote: '강릉은 내가 지킨다.', desc: '강릉을 지킨 오의 명장.' },
    { id: 'sunshangxiang', name: '손상향', hanja: '孫尚香', gender: 'f', birth: 187, death: 240, faction: 'wu', city: 'wujun', stats: { might: 68, intel: 74, politics: 62, charm: 92, command: 54 }, traits: ['강동의 공주', '활'], title: '궁요희', quote: '칼을 든 여자를 여자라 부르지 마라.', desc: '손권의 여동생. 시집에 갈 때도 시녀들이 칼을 들었다.', romance: true },
    { id: 'daqiao', name: '대교', hanja: '大喬', gender: 'f', birth: 175, death: 230, faction: 'wu', city: 'lujiang', stats: { might: 14, intel: 72, politics: 64, charm: 97, command: 18 }, traits: ['강동이교'], title: '강동의 교', quote: '강동의 봄은 짧습니다.', desc: '강동의 아름다움을 대표하는 여인. 손책의 아내가 되었다.', romance: true },
    { id: 'xiaoqiao', name: '소교', hanja: '小喬', gender: 'f', birth: 177, death: 232, faction: 'wu', city: 'lujiang', stats: { might: 12, intel: 70, politics: 60, charm: 98, command: 16 }, traits: ['강동이교'], title: '강동의 소교', quote: '주유의 거문고 소리는 천하에 하나뿐입니다.', desc: '대교의 여동생, 주유의 아내. 총명하고 재기 넘친다.', romance: true },
    { id: 'huangyueying', name: '황월영', hanja: '黃月英', gender: 'f', birth: 190, death: 250, faction: 'liu', city: 'xiangyang', stats: { might: 24, intel: 92, politics: 76, charm: 84, command: 30 }, traits: ['기재', '발명'], title: '와룡의 아내', quote: '목우가 스스로 걷는 세상을 상상해 보세요.', desc: '기계와 지모에 능한 여인. 제갈량의 아내가 되었다.', romance: true },
    { id: 'mifuren', name: '미부인', hanja: '糜夫人', gender: 'f', birth: 165, death: 209, faction: 'liu', city: 'xiapi', stats: { might: 16, intel: 70, politics: 66, charm: 88, command: 20 }, traits: ['현숙'], title: '소열황후', quote: '이 아이를 지켜야 합니다.', desc: '유비의 아내. 장판에서 아들을 지키고 물에 몸을 던졌다.', romance: true },
    { id: 'zhenji', name: '견희', hanja: '甄宓', gender: 'f', birth: 183, death: 221, faction: 'yuan', city: 'ye', stats: { might: 14, intel: 78, politics: 70, charm: 99, command: 18 }, traits: ['낙신', '총명'], title: '견부인', quote: '아름다움은 때로 저주가 됩니다.', desc: '하북의 절색. 원소의 며느리였다가 조비의 아내가 되었다.', romance: true },
    { id: 'zhuguo', name: '제갈근', hanja: '諸葛瑾', gender: 'm', birth: 174, death: 241, faction: 'wu', city: 'jianye', stats: { might: 52, intel: 82, politics: 88, charm: 80, command: 66 }, traits: ['외교'], title: '대장군', quote: '동맹은 오해를 풀 때 유지됩니다.', desc: '제갈량의 형. 오에서 촉과의 외교를 맡았다.' },
    { id: 'menghuo', name: '맹획', hanja: '孟獲', gender: 'm', birth: 175, death: 240, faction: 'neutral', city: 'jiangling', stats: { might: 82, intel: 44, politics: 40, charm: 74, command: 66 }, traits: ['남만', '완강'], title: '남만왕', quote: '일곱 번 져도 여덟 번째는 이긴다.', desc: '남중의 왕. 제갈량에게 일곱 번 사로잡히고 마음을 열었다.' }
  ];

  /* ---------------- 아이템 ---------------- */
  D.items = {
    qinglong: { name: '청룡언월도', type: '무기', atk: 14, desc: '관우의 칼. 무게가 곧 위엄이다.' },
    fangtian: { name: '방천화극', type: '무기', atk: 16, desc: '여포의 극. 천하무쌍의 무게.' },
    zhangba: { name: '장팔사모', type: '무기', atk: 13, desc: '장비의 창. 찌르면 하나가 아니라 넷이 뚫린다.' },
    yitian: { name: '의천검', type: '무기', atk: 12, intel: 4, desc: '조조의 검. 명검은 주인을 가린다.' },
    guding: { name: '고정도', type: '무기', atk: 10, desc: '서량의 명도. 백 명을 벤 칼.' },
    shuanggu: { name: '쌍고검', type: '무기', atk: 9, desc: '한 쌍으로 쓰는 검. 수비에 능하다.', def: 3 },
    mingguang: { name: '명광개', type: '갑주', def: 8, desc: '빛을 반사하는 투구. 적의 눈을 멀게 한다.' },
    tengjia: { name: '등갑', type: '갑주', def: 6, desc: '등나무로 엮은 갑옷. 가볍고 물에 뜬다.' },
    xuanjia: { name: '현갑', type: '갑주', def: 10, desc: '검은 철갑. 무겁지만 뚫리지 않는다.' },
    chitu: { name: '적토마', type: '명마', escape: 25, command: 4, desc: '하루 천 리. 여포의 말이 관우에게 갔다.' },
    dilu: { name: '적로', type: '명마', escape: 18, desc: '이마가 흰 명마. 주인을 재앙에서 건진다.' },
    jueying: { name: '절영', type: '명마', escape: 20, desc: '그림자도 따르지 못하는 발.' },
    sunzi: { name: '손자병법', type: '서적', intel: 6, command: 3, desc: '병법의 근본. 아는 자는 이기고 모르는 자는 진다.' },
    taiping: { name: '태평요술서', type: '서적', intel: 4, charm: 5, desc: '황건의 경전. 사람의 마음을 움직인다.' },
    yuxi: { name: '옥새', type: '보물', charm: 10, fame: 10, desc: '천자의 인장. 이것을 쥔 자는 천하를 쥐었다 믿는다.' },
    jiu: { name: '술', type: '소모', desc: '사기를 올린다. 과하면 독이 된다.', use: 'morale' },
    yao: { name: '금창약', type: '소모', desc: '부상을 치료한다.', use: 'heal' },
    bingliang: { name: '병량', type: '소모', desc: '군량 한 섬.', use: 'food' }
  };

  /* ---------------- 전술 ---------------- */
  D.tactics = {
    charge: { name: '돌격', desc: '전군 돌격. 피해가 크지만 아군도 다친다.', risk: 'high' },
    wall: { name: '철벽', desc: '방패를 세우고 버틴다. 사기가 회복된다.', risk: 'low' },
    fire: { name: '화계', desc: '지력이 높을수록 강하다. 날씨와 지형을 탄다.', risk: 'mid' },
    ambush: { name: '매복', desc: '산악·숲에서 강하다. 초반에 특히 위력적.', risk: 'mid' },
    feint: { name: '유인', desc: '적을 끌어들여 사기를 꺾는다. 피해는 적다.', risk: 'low' },
    volley: { name: '사격', desc: '궁병이 많을수록 위력적. 안정적인 피해.', risk: 'low' },
    retreat: { name: '후퇴', desc: '싸움을 피해 물러난다. 병력을 보존한다.', risk: 'mid' }
  };

  /* ---------------- 전투 상성 ---------------- */
  D.tacticMatrix = {
    charge: { wall: 0.55, fire: 1.35, ambush: 0.75, feint: 1.2, volley: 1.25, charge: 1.0 },
    wall: { charge: 1.45, fire: 0.7, ambush: 0.8, feint: 1.1, volley: 0.9, wall: 0.8 },
    fire: { charge: 0.75, wall: 1.4, ambush: 0.85, feint: 0.9, volley: 0.95, fire: 1.0 },
    ambush: { charge: 1.3, wall: 1.15, fire: 0.95, feint: 0.8, volley: 1.3, ambush: 1.0 },
    feint: { charge: 0.8, wall: 0.95, fire: 1.0, ambush: 1.15, volley: 0.9, feint: 1.0 },
    volley: { charge: 1.35, wall: 0.75, fire: 0.9, ambush: 0.8, feint: 1.05, volley: 1.0 }
  };

  /* ---------------- 신분/관직 ---------------- */
  D.ranks = [
    { lv: 0, name: '재야', merit: 0, fame: 0 },
    { lv: 1, name: '군관', merit: 0, fame: 8 },
    { lv: 2, name: '교위', merit: 20, fame: 25 },
    { lv: 3, name: '중랑장', merit: 60, fame: 45 },
    { lv: 4, name: '편장군', merit: 120, fame: 65 },
    { lv: 5, name: '사마', merit: 200, fame: 80 },
    { lv: 6, name: '대장군', merit: 320, fame: 92 }
  ];

  /* ---------------- 장소 (핵심 5개 메뉴) ---------------- */
  D.places = [
    { id: 'court', name: '내정', icon: '衙', sub: '임무 · 등용 · 통치', flavor: '관아의 마루는 낡았지만 아직 위엄이 남아 있다. 서기가 붓을 들고 나를 본다.' },
    { id: 'army', name: '군비', icon: '校', sub: '수련 · 모병 · 부대', flavor: '모래바닥에 땀이 배어 있다. 창을 든 병사들의 그림자가 길게 늘어진다.' },
    { id: 'social', name: '인연', icon: '酒', sub: '만남 · 의뢰 · 신분', flavor: '술과 기름 냄새, 웃음소리와 욕설이 뒤섞인다. 세상의 절반은 이곳에서 결정된다.' },
    { id: 'life', name: '생활', icon: '市', sub: '군량 · 병기 · 가족', flavor: '좌판이 끝없이 이어진다. 곡식, 비단, 말, 그리고 사람의 목숨까지 값이 매겨진다.' },
    { id: 'gate', name: '출정', icon: '門', sub: '전투 · 이동 · 자객', flavor: '성문은 두껍고 못은 녹슬었다. 이 문을 나서면 다른 세상이 있다.' }
  ];

  /* ---------------- 전략 중점 (HOI 스타일) ---------------- */
  D.focusBranches = {
    gov: { name: '내정', hanja: '治', color: '#5f9c7e' },
    mil: { name: '군사', hanja: '軍', color: '#b0392f' },
    pol: { name: '세력', hanja: '勢', color: '#d8b25e' }
  };
  // cost: 필요한 중점 포인트 / req: 선행 중점 / eff: 완료 효과
  D.focusTree = [
    { id: 'f_land', branch: 'gov', tier: 1, name: '둔전 개간', desc: '버려진 땅에 군사와 백성을 풀어 곡식을 심는다.', detail: '매달 병량 +12 · 소속 도시 민심 +2', cost: 1, req: [], eff: { foodMonth: 12, orderAll: 2 } },
    { id: 'f_hukou', branch: 'gov', tier: 2, name: '호적 정리', desc: '숨은 백성과 땅을 장부에 올린다. 세금이 흐르기 시작한다.', detail: '매달 금 +45 · 민심 +2', cost: 1, req: ['f_land'], eff: { goldMonth: 45, orderAll: 2 } },
    { id: 'f_academy', branch: 'gov', tier: 3, name: '학당 설립', desc: '관학을 세워 인재를 기른다. 이름난 선비들이 모인다.', detail: '등용 성공 +12% · 지력 +1 · 명성 +5', cost: 2, req: ['f_hukou'], eff: { recruitBonus: 12, stat: { intel: 1 }, fame: 5 } },
    { id: 'f_relief', branch: 'gov', tier: 3, name: '상평창 개방', desc: '곡식 창고를 열어 굶주린 이들을 먹인다.', detail: '모든 성 민심 +8 · 명성 +8', cost: 2, req: ['f_hukou'], eff: { orderAll: 8, fame: 8 } },
    { id: 'f_trade', branch: 'gov', tier: 3, name: '상로 개척', desc: '길을 닦고 관문세를 낮춰 상단을 부른다.', detail: '매달 금 +60 · 민심 +3', cost: 2, req: ['f_hukou'], eff: { goldMonth: 60, orderAll: 3 } },

    { id: 'f_drill', branch: 'mil', tier: 1, name: '군율 확립', desc: '북소리 하나에 만 명이 움직이게 한다.', detail: '통솔 +1 · 부대 훈련 효과 +50%', cost: 1, req: [], eff: { stat: { command: 1 }, drillBonus: 0.5 } },
    { id: 'f_iron', branch: 'mil', tier: 2, name: '철기 편성', desc: '철갑과 서량의 말로 중갑 기병을 만든다.', detail: '전투 피해 +12% · 병력 유지비 -15%', cost: 2, req: ['f_drill'], eff: { attackMult: 0.12, upkeepMult: -0.15 } },
    { id: 'f_wall', branch: 'mil', tier: 2, name: '성벽 보수', desc: '돌과 흙을 쌓아 성을 다시 세운다.', detail: '모든 성 성벽 +1 · 민심 +2', cost: 2, req: ['f_drill'], eff: { wallsAll: 1, orderAll: 2 } },
    { id: 'f_siege', branch: 'mil', tier: 3, name: '공성 병기', desc: '충차와 투석기를 만들고 공성법을 익힌다.', detail: '공성 시 적 성벽 보정 무시 30%', cost: 2, req: ['f_iron'], eff: { siegeMult: 0.3 } },
    { id: 'f_elite', branch: 'mil', tier: 3, name: '정예 부대', desc: '가장 강한 자들만 남겨 한 부대로 묶는다.', detail: '전투 피해 +10% · 병력 상한 +25%', cost: 3, req: ['f_iron', 'f_wall'], eff: { attackMult: 0.1, troopCap: 0.25 } },

    { id: 'f_banner', branch: 'pol', tier: 1, name: '대의를 내걸다', desc: '깃발에 쓸 한마디를 정한다. 사람은 그 말을 따라온다.', detail: '명성 +10 · 등용 성공 +8%', cost: 1, req: [], eff: { fame: 10, recruitBonus: 8 } },
    { id: 'f_alliance', branch: 'pol', tier: 2, name: '제후와 손잡다', desc: '사신의 혀와 예물로 적을 줄인다.', detail: '외교 성공 +20% · 관계 개선', cost: 2, req: ['f_banner'], eff: { diplomacyBonus: 20, relation: 15 } },
    { id: 'f_emperor', branch: 'pol', tier: 3, name: '천자를 끼다', desc: '황제의 이름으로 제후를 부른다. 명분은 칼보다 무겁다.', detail: '명성 +20 · 매달 금 +30 · 세력 +200', cost: 3, req: ['f_alliance'], eff: { fame: 20, goldMonth: 30, power: 200 } },
    { id: 'f_unify', branch: 'pol', tier: 4, name: '천하 통일의 길', desc: '천하를 하나로 묶을 큰 그림을 세운다.', detail: '전투 피해 +10% · 명성 +15 · 지휘 +2', cost: 3, req: ['f_emperor'], eff: { attackMult: 0.1, fame: 15, stat: { command: 2 } } },
    { id: 'f_renown', branch: 'pol', tier: 2, name: '인망을 얻다', desc: '이름이 곧 병력이 된다. 사람들이 스스로 찾아온다.', detail: '병력 상한 +30% · 명성 +6', cost: 2, req: ['f_banner'], eff: { troopCap: 0.3, fame: 6 } }
  ];

  /* ---------------- 인연 등급 ---------------- */
  D.bondLevels = [
    { at: 90, name: '생사지교', color: '#d8b25e', perk: '지원군 · 전용 이벤트' },
    { at: 70, name: '막역지우', color: '#9ac4a6', perk: '원조 요청 · 지휘 +3' },
    { at: 50, name: '친우', color: '#cbb98f', perk: '등용 성공 +10% · 지휘 +2' },
    { at: 30, name: '알음', color: '#a99a7f', perk: '등용 성공 +5%' },
    { at: -100, name: '무관심', color: '#7d715d', perk: '아직 인연이 없다' }
  ];

  // 이름난 인물 — 찾아가 만날 수 있는 대상
  D.legends = [
    'caocao', 'liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang', 'pangtong', 'fazheng', 'xushu',
    'zhouyu', 'sunquan', 'sunce', 'lusu', 'luxun', 'taishici', 'ganning', 'huanggai',
    'lvbu', 'diaochan', 'chengong', 'gaoshun', 'zhangliao',
    'xiahoudun', 'dianwei', 'guojia', 'xunyu', 'simayi', 'xuhuang', 'pangde',
    'huangzhong', 'machao', 'mateng', 'weiyan', 'jiangwei', 'yuanshao', 'dongzhuo', 'wangyun', 'huaxiong'
  ];

  /* ---------------- 이름난 인물 조우 이벤트 ---------------- */
  // charId 인물과의 만남. 선택에 따라 호감도가 오르고, 인연 등급이 오르면 원조·지원군이 따라온다.
  D.encounters = [
    {
      id: 'meet_caocao', charId: 'caocao', w: 6,
      cond: s => true,
      title: '술잔 너머의 간웅',
      text: '주점의 가장 안쪽 자리. 수염이 짙은 사내가 술잔을 굴리며 나를 본다. "그대, 내 이름을 아시오?" 조조다. 천하의 사람을 값으로 매기는 남자.',
      choices: [
        { label: '값을 먼저 말한다', hint: '실리 · 호감도 크게', aff: 16, text: '조조는 소리 내어 웃었다. "좋다. 값을 아는 자를 나는 아낀다." 술잔이 내 앞으로 밀려왔다.', eff: { fame: 2 } },
        { label: '천하를 논한다', hint: '지력 판정 · 성공 시 큰 호감', check: { stat: 'intel', dc: 62 }, success: { text: '내가 말을 마치자 조조의 눈이 가늘어졌다. "그대 같은 자가 내 진영에 없구나."', aff: 22, eff: { fame: 4 } }, fail: { text: '조조는 고개를 저었다. "말은 많고 근거는 적군." 그래도 기억에는 남았다.', aff: 5 } },
        { label: '조용히 예를 갖춘다', hint: '무난함', aff: 8, text: '조조는 잠깐 나를 보다가 고개를 끄덕였다. "예를 아는 사람은 적어."' }
      ]
    },
    {
      id: 'meet_liubei', charId: 'liubei', w: 7,
      cond: s => true,
      title: '눈물의 인덕',
      text: '길가에서 아이를 안고 있는 사내. 낡은 옷인데 눈빛은 깊다. 유비다. 그는 아이를 내려놓고 내게 두 손을 모았다.',
      choices: [
        { label: '아이를 함께 돌본다', hint: '인덕 · 큰 호감', aff: 20, text: '유비는 내 손을 잡았다. "이 난세에 약한 자를 먼저 보는 이가 있습니까." 그의 손은 거칠었다.', eff: { fame: 3 } },
        { label: '천하의 뜻을 묻는다', hint: '지력 판정', check: { stat: 'charm', dc: 58 }, success: { text: '유비는 오래 침묵하다가 말했다. "내가 세상을 버리지 않으면, 세상도 나를 버리지 않을 것입니다."', aff: 18, eff: { fame: 4 } }, fail: { text: '그는 웃기만 했다. 대답 대신 아이의 이불을 여미었다.', aff: 6 } },
        { label: '호의를 거절한다', hint: '무관심', aff: -2, text: '유비는 아쉬운 듯 고개를 숙였다. "언젠가 다시 뵙기를."' }
      ]
    },
    {
      id: 'meet_guanyu', charId: 'guanyu', w: 6,
      cond: s => true,
      title: '푸른 칼의 사내',
      text: '긴 수염의 사내가 칼을 닦고 있다. 칼날이 아니라 눈이 먼저 사람을 벤다. 관우. 그는 고개도 들지 않는다.',
      choices: [
        { label: '의를 말한다', hint: '의절 · 큰 호감', aff: 22, text: '관우가 칼을 세웠다. "의를 말하는 자는 많다. 의를 지키는 자는 적지." 그는 내 눈을 오래 보았다.', eff: { fame: 3 } },
        { label: '무예를 겨룬다', hint: '무력 판정 · 위험', check: { stat: 'might', dc: 72 }, success: { text: '세 합을 견뎠다. 관우가 칼을 거두었다. "그 손, 버릴 손이 아니군."', aff: 20, eff: { hp: -6, fame: 5 } }, fail: { text: '한 합에 목검을 떨어뜨렸다. 관우는 아무 말 없이 칼을 닦았다.', aff: 4, eff: { hp: -10 } } },
        { label: '술을 건넨다', hint: '소소한 호감', aff: 8, text: '관우는 술잔을 받아 단숨에 비웠다. "고맙소." 그 한마디로 충분했다.' }
      ]
    },
    {
      id: 'meet_zhangfei', charId: 'zhangfei', w: 6,
      cond: s => true,
      title: '천둥 같은 목소리',
      text: '골목이 울린다. "비켜라!" 장팔사모를 든 거구가 지나간다. 장비. 그는 나를 보고 발을 멈춘다. "너, 나를 피하지 않았군."',
      choices: [
        { label: '맞서 소리친다', hint: '무력 판정 · 호감', check: { stat: 'might', dc: 60 }, success: { text: '장비가 배를 잡고 웃었다. "하! 이 녀석 마음에 든다!"', aff: 20, eff: { fame: 3 } }, fail: { text: '목이 쉬었다. 장비는 어깨를 두드렸다. "목소리는 작아도 뼈는 있구나."', aff: 10 } },
        { label: '술을 사겠다고 한다', hint: '호탕함', aff: 16, eff: { gold: -30 }, text: '장비는 내 어깨를 잡아끌었다. "좋다! 오늘은 내가 사겠다!" 결국 내가 냈지만, 그는 웃고 있었다.' },
        { label: '조용히 비켜선다', hint: '무난함', aff: 3, text: '장비는 잠깐 나를 보다가 지나갔다.' }
      ]
    },
    {
      id: 'meet_zhaoyun', charId: 'zhaoyun', w: 5,
      cond: s => true,
      title: '백룡의 창',
      text: '성문 앞, 은빛 갑옷의 사내가 창을 세우고 서 있다. 조운. 그는 지나가는 사람마다 이름을 확인하듯 눈을 맞춘다.',
      choices: [
        { label: '지켜야 할 것을 묻는다', hint: '충용 · 호감', aff: 18, text: '조운은 잠시 생각했다. "제가 지키는 것은 사람입니다. 성이 아니라." 그의 목소리는 낮고 단단했다.', eff: { fame: 2 } },
        { label: '창술을 청한다', hint: '무력 판정', check: { stat: 'might', dc: 65 }, success: { text: '창을 맞부딪쳤다. 조운이 미소 지었다. "기초가 단단하군요."', aff: 16, eff: { hp: -5, stat: { might: 1 } } }, fail: { text: '창이 손에서 미끄러졌다. 조운은 부드럽게 말했다. "급하지 않아도 됩니다."', aff: 8, eff: { hp: -6 } } },
        { label: '이름을 기억한다고 말한다', hint: '무난함', aff: 10, text: '조운은 조금 놀란 얼굴이었다. "이 난세에 이름을 기억해 주는 이가 있군요."' }
      ]
    },
    {
      id: 'meet_zhugeliang', charId: 'zhugeliang', w: 5,
      cond: s => s.world.flags.zhuge_joined || s.player.fame >= 25 || s.player.cityId === 'xiangyang',
      title: '와룡의 초가',
      text: '대나무 숲 끝, 초가의 문이 열린다. 부채를 든 젊은 사내가 나를 본다. 제갈량. "세 번을 찾아온 이가 있어 문을 열었습니다. 그대는 몇 번째입니까."',
      choices: [
        { label: '천하를 셋으로 나누는 계책을 청한다', hint: '지력 판정 · 큰 호감', check: { stat: 'intel', dc: 70 }, success: { text: '제갈량은 부채를 접었다. "그대는 들을 귀가 있군요. 앉으십시오." 밤이 새는 줄 몰랐다.', aff: 26, eff: { fame: 5, stat: { intel: 1 } } }, fail: { text: '그는 부채로 입을 가렸다. "아직 때가 아닙니다. 때가 되면 다시 오십시오."', aff: 8 } },
        { label: '정성으로 세 번 절한다', hint: '삼고초려 · 호감', aff: 18, text: '제갈량은 한참 나를 보다가 길을 비켰다. "정성은 값이 없어서 값이 있습니다."' },
        { label: '돌아간다', hint: '무관심', aff: 0, text: '문이 조용히 닫혔다. 대나무만 남았다.' }
      ]
    },
    {
      id: 'meet_zhouyu', charId: 'zhouyu', w: 5,
      cond: s => true,
      title: '미주랑의 거문고',
      text: '누각 위에서 거문고 소리가 흐른다. 술잔을 든 사내가 연주자를 돌아본다. 주유. "음 하나 틀렸는데, 그대는 들었소?"',
      choices: [
        { label: '틀린 음을 짚는다', hint: '지력 판정 · 큰 호감', check: { stat: 'intel', dc: 62 }, success: { text: '주유가 크게 웃었다. "강동에 나를 아는 이는 많아도, 귀를 가진 이는 드물지."', aff: 22, eff: { fame: 3 } }, fail: { text: '주유는 고개를 저었다. "음은 마음에서 나오는 법." 그래도 술을 권했다.', aff: 7 } },
        { label: '음악을 청한다', hint: '풍류', aff: 14, text: '주유는 한 곡을 더 탔다. 강 건너 조조의 군영이 잠시 잊혔다.' },
        { label: '전략을 묻는다', hint: '무난함', aff: 10, text: '주유는 술잔을 내려놓았다. "전략은 말이 아니라 배치로 말하는 것."' }
      ]
    },
    {
      id: 'meet_sunquan', charId: 'sunquan', w: 4,
      cond: s => true,
      title: '강동의 소년 군주',
      text: '푸른 눈의 젊은 주인이 나를 본다. 손권. 형의 자리를 이어받은 소년은 이미 늙은 자의 눈을 하고 있다.',
      choices: [
        { label: '강동의 인재를 논한다', hint: '정치 판정', check: { stat: 'politics', dc: 58 }, success: { text: '손권의 눈이 빛났다. "사람을 아는 것이 병법이라면, 그대는 내 병법을 알아본 셈이오."', aff: 20, eff: { fame: 3 } }, fail: { text: '"강동의 사람을 함부로 논하지 마시오." 목소리는 낮았지만 차가웠다.', aff: 4 } },
        { label: '충성을 맹세한다', hint: '무난함', aff: 12, text: '손권은 한참 나를 보다가 고개를 끄덕였다. "말은 됐소. 행동으로 보이시오."' },
        { label: '조용히 물러난다', hint: '무관심', aff: 0, text: '그는 다시 지도로 눈을 돌렸다.' }
      ]
    },
    {
      id: 'meet_lvbu', charId: 'lvbu', w: 4,
      cond: s => true,
      title: '천하무쌍',
      text: '말발굽 소리가 천지를 가른다. 적토마 위의 사내가 방천화극을 세운다. 여포. "나와 겨룰 자, 나서라!" 아무도 나서지 않는다.',
      choices: [
        { label: '앞으로 나선다', hint: '무력 판정 · 매우 위험', check: { stat: 'might', dc: 80 }, success: { text: '한 합을 버텼다. 여포가 웃었다. "살아남았군. 그것만으로 이름을 얻었다."', aff: 24, eff: { fame: 8, hp: -18 } }, fail: { text: '극이 어깨를 스쳤다. 피가 흘렀지만 목숨은 붙었다. 여포는 흥미를 잃고 말을 돌렸다.', aff: 6, eff: { hp: -30 } } },
        { label: '그의 무용을 칭송한다', hint: '호감', aff: 16, text: '여포는 칭송을 싫어하지 않는다. "천하에 나를 모르는 자는 없지." 그는 웃으며 지나갔다.' },
        { label: '몸을 숨긴다', hint: '안전', aff: 0, text: '그가 지나간 자리에는 흙먼지만 남았다.' }
      ]
    },
    {
      id: 'meet_diaochan', charId: 'diaochan', w: 3,
      cond: s => true,
      title: '낙양의 노래',
      text: '연회의 끝, 붉은 등 아래에서 한 여인이 노래한다. 초선. 노래가 끝나자 그녀가 나를 본다. "장군은 무엇을 위해 싸우십니까."',
      choices: [
        { label: '사람을 위해 싸운다고 답한다', hint: '매력 판정', check: { stat: 'charm', dc: 60 }, success: { text: '그녀의 눈에 물기가 스쳤다. "그 말을 믿는 사람이 또 있었으면 좋겠습니다."', aff: 20, eff: { fame: 2 } }, fail: { text: '그녀는 잠시 웃고는 고개를 숙였다. "모두 그렇게 말합니다."', aff: 6 } },
        { label: '노래를 청한다', hint: '풍류', aff: 14, text: '그녀는 한 곡을 더 불렀다. 등불이 흔들리고, 노래가 오래 남았다.' },
        { label: '예를 갖춰 물러난다', hint: '무난함', aff: 6, text: '그녀는 조용히 답례했다.' }
      ]
    },
    {
      id: 'meet_dianwei', charId: 'dianwei', w: 3,
      cond: s => true,
      title: '쌍철극의 사내',
      text: '주점 문을 지키는 거구가 나를 막는다. 말이 없다. 눈빛만으로 길을 묻는다. 전위다.',
      choices: [
        { label: '술을 한 잔 건넨다', hint: '호감', aff: 16, eff: { gold: -20 }, text: '전위는 술잔을 받아 단숨에 비웠다. 그리고 처음으로 입을 열었다. "들어가시오."' },
        { label: '힘을 겨룬다', hint: '무력 판정', check: { stat: 'might', dc: 68 }, success: { text: '팔씨름에서 반쯤 버텼다. 전위가 낮게 웃었다. "쓸 만하군."', aff: 14 }, fail: { text: '손목이 뚝 소리를 냈다. 전위는 미안한 얼굴로 물러섰다.', aff: 5, eff: { hp: -8 } } },
        { label: '조용히 지나간다', hint: '무관심', aff: 0, text: '그는 다시 문을 지켰다.' }
      ]
    },
    {
      id: 'meet_guojia', charId: 'guojia', w: 4,
      cond: s => true,
      title: '귀재의 수수께끼',
      text: '술에 취한 젊은 사내가 탁자에 엎드려 있다. 고개를 들더니 웃는다. 곽가. "그대, 한 가지 수수께끼를 풀 수 있겠소? 적의 마음은 어디에 있소?"',
      choices: [
        { label: '적의 두려움 속에 있다', hint: '지력 판정 · 큰 호감', check: { stat: 'intel', dc: 68 }, success: { text: '곽가가 박수를 쳤다. "정답은 아니지만, 내가 원한 답이오. 천하에 나를 이긴 자는 없는데, 그대는 절반 이겼소."', aff: 24, eff: { fame: 3 } }, fail: { text: '곽가는 다시 엎드렸다. "틀렸소. 하지만 틀린 답도 술값은 되지."', aff: 7 } },
        { label: '함께 술을 마신다', hint: '호감', aff: 14, eff: { gold: -25 }, text: '곽가는 내 어깨를 두드렸다. "좋아, 오늘은 천하 이야기만 하자."' },
        { label: '자리를 뜬다', hint: '무관심', aff: 0, text: '그는 다시 잠들었다.' }
      ]
    },
    {
      id: 'meet_xunyu', charId: 'xunyu', w: 3,
      cond: s => true,
      title: '향을 피우는 재상',
      text: '관아의 조용한 방. 향이 타고 있다. 순욱이 문서에서 눈을 든다. "한실은 아직 살아 있습니다. 그것을 믿으십니까."',
      choices: [
        { label: '믿는다고 답한다', hint: '충한 · 호감', aff: 18, text: '순욱은 오래 침묵했다. "그 말을 하는 자가 아직 있다는 것만으로, 제가 버틸 이유가 생겼습니다."', eff: { fame: 2 } },
        { label: '새 시대를 논한다', hint: '정치 판정', check: { stat: 'politics', dc: 64 }, success: { text: '순욱은 향을 껐다. "시대를 논하는 자는 시대에 살아남지 못합니다. 그러나... 그대 말에도 일리가 있군요."', aff: 12 }, fail: { text: '그의 눈이 차가워졌다. "나가 주십시오."', aff: -4 } },
        { label: '조용히 물러난다', hint: '무난함', aff: 4, text: '향 연기가 문틈으로 빠져나갔다.' }
      ]
    },
    {
      id: 'meet_simayi', charId: 'simayi', w: 3,
      cond: s => true,
      title: '기다리는 자',
      text: '성벽 위, 한 사내가 지평선을 보고 있다. 사마의. "이기는 법을 아십니까? 이기지 않는 법을 아는 것이 먼저입니다."',
      choices: [
        { label: '기다림의 값을 묻는다', hint: '지력 판정', check: { stat: 'intel', dc: 66 }, success: { text: '사마의가 처음으로 나를 돌아보았다. "그대는 참을 줄 아는 눈이군. 드문 눈이오."', aff: 20, eff: { stat: { intel: 1 } } }, fail: { text: '"아직 모르는군요." 그는 다시 지평선을 보았다.', aff: 5 } },
        { label: '함께 기다린다', hint: '인내', aff: 14, text: '우리는 해가 질 때까지 아무 말도 하지 않았다. 이상하게 마음이 편했다.' },
        { label: '돌아간다', hint: '무관심', aff: 0, text: '그는 돌아보지 않았다.' }
      ]
    },
    {
      id: 'meet_huangzhong', charId: 'huangzhong', w: 3,
      cond: s => true,
      title: '백발의 활',
      text: '과녁 앞에 백발의 노장이 서 있다. 활시위가 팽 하고 울리자 백 걸음 밖의 잎이 떨어졌다. 황충. "젊은이, 활은 나이를 묻지 않네."',
      choices: [
        { label: '활을 배우겠다고 청한다', hint: '무력 판정', check: { stat: 'might', dc: 58 }, success: { text: '세 발 중 한 발을 맞혔다. 황충이 웃었다. "눈이 좋군. 활을 쓸 재목이오."', aff: 18, eff: { stat: { might: 1 } } }, fail: { text: '화살이 과녁을 스쳤다. 황충은 내 손목을 고쳐 잡아주었다. "급하면 더 틀리네."', aff: 9 } },
        { label: '노익장을 칭송한다', hint: '호감', aff: 14, text: '황충은 콧수염을 쓰다듬었다. "칭찬은 고맙지만, 활이 더 고맙지."' },
        { label: '지나간다', hint: '무관심', aff: 0, text: '뒤에서 또 한 발이 날아갔다.' }
      ]
    },
    {
      id: 'meet_taishici', charId: 'taishici', w: 3,
      cond: s => true,
      title: '약속의 활',
      text: '나루터에서 사내가 배를 기다린다. 활을 무릎에 올려놓고. 태사자. "약속을 지키러 가는 길이오. 그대는 어디로 가시오?"',
      choices: [
        { label: '같은 길이라 답한다', hint: '의리 · 호감', aff: 18, text: '태사자는 웃으며 배에 자리를 내주었다. "길이 같은 자는 적이 아니지."' },
        { label: '활을 겨뤄보자 한다', hint: '무력 판정', check: { stat: 'might', dc: 62 }, success: { text: '강 건너 닭을 맞혔다. 태사자가 눈을 크게 떴다. "강동에 이런 솜씨가!"', aff: 20, eff: { fame: 3 } }, fail: { text: '화살이 물에 떨어졌다. 태사자는 웃으며 말했다. "바람을 읽어야지."', aff: 7 } },
        { label: '조용히 기다린다', hint: '무난함', aff: 5, text: '배가 왔다. 그는 먼저 올랐다.' }
      ]
    },
    {
      id: 'meet_ganning', charId: 'ganning', w: 3,
      cond: s => true,
      title: '수적의 방울',
      text: '주점에 방울 소리가 울린다. 허리에 방울을 단 사내가 의자에 발을 올리고 앉아 있다. 감녕. "술 한 잔에 내 이야기를 들려주지."',
      choices: [
        { label: '이야기를 청한다', hint: '호쾌 · 호감', aff: 16, eff: { gold: -25 }, text: '감녕은 밧줄 하나로 적진을 오간 이야기를 했다. 술잔이 몇 번이나 비었는지 모른다. 아침에 깨어보니 그는 내 옆에서 코를 골고 있었다.' },
        { label: '배를 타보자 한다', hint: '통솔 판정', check: { stat: 'command', dc: 58 }, success: { text: '거센 물살을 함께 건넜다. 감녕이 소리쳤다. "이 정도면 내 부하로 쓸 만하겠군!"', aff: 18 }, fail: { text: '뱃멀미로 고생했다. 감녕은 배를 잡고 웃었다. "뭍 사람은 어쩔 수 없지."', aff: 8 } },
        { label: '조용히 지나간다', hint: '무관심', aff: 0, text: '방울 소리가 멀어졌다.' }
      ]
    },
    {
      id: 'meet_pangtong', charId: 'pangtong', w: 3,
      cond: s => true,
      title: '봉추의 계책',
      text: '못생긴 얼굴의 사내가 지도 위에 손가락을 굴리고 있다. 방통. "사람들은 내 얼굴을 보고 내 말을 잊지. 그대는 어떻소?"',
      choices: [
        { label: '얼굴이 아니라 계책을 보겠다', hint: '지력 판정 · 큰 호감', check: { stat: 'intel', dc: 64 }, success: { text: '방통은 지도에 손가락을 찍었다. "여기. 이 길로 가면 성 하나가 그대 것이오. 대신 내 말을 잊지 마시오."', aff: 24, eff: { merit: 8 } }, fail: { text: '그는 고개를 저었다. "말은 좋은데, 눈이 따라오지 않는군."', aff: 6 } },
        { label: '술을 사겠다고 한다', hint: '호감', aff: 12, eff: { gold: -20 }, text: '방통은 술을 받아 마시며 웃었다. "이런 대접은 오랜만이오."' },
        { label: '자리를 뜬다', hint: '무관심', aff: 0, text: '그는 다시 지도만 보았다.' }
      ]
    },
    {
      id: 'meet_yuanshao', charId: 'yuanshao', w: 3,
      cond: s => true,
      title: '명문의 그늘',
      text: '큰 저택의 연회. 사세삼공의 이름을 걸고 앉은 사내가 술잔을 든다. 원소. "이 자리에 앉은 것만으로 그대의 이름은 오를 것이오."',
      choices: [
        { label: '가문의 이름을 칭송한다', hint: '정치 판정', check: { stat: 'politics', dc: 55 }, success: { text: '원소는 흡족한 얼굴로 술을 마셨다. "그대는 예를 아는 사람이오."', aff: 16, eff: { fame: 3 } }, fail: { text: '그의 눈이 흐려졌다. "칭찬이 지나치면 값이 떨어지오."', aff: 4 } },
        { label: '하북의 군세를 논한다', hint: '무난함', aff: 12, text: '원소는 군세 자랑을 늘어놓았다. 나는 고개를 끄덕이며 그의 결단이 반 박자 늦다는 것을 생각했다.' },
        { label: '조용히 물러난다', hint: '무관심', aff: 0, text: '연회는 계속되었다.' }
      ]
    },
    {
      id: 'meet_zhangliao', charId: 'zhangliao', w: 3,
      cond: s => true,
      title: '합비의 이름',
      text: '군영의 깃발 아래, 사내가 지도를 접는다. 장료. "성을 지키는 것과 이름을 지키는 것, 어느 쪽이 무겁소?"',
      choices: [
        { label: '이름이 무겁다고 답한다', hint: '통솔 판정', check: { stat: 'command', dc: 60 }, success: { text: '장료는 잠시 나를 보다가 고개를 끄덕였다. "맞소. 성은 잃어도 이름은 남지."', aff: 18 } },
        { label: '성을 지키는 것이 먼저라 답한다', hint: '호감', aff: 14, text: '장료는 피곤한 듯 웃었다. "그 말을 하는 자가 오래 살아남지. 나처럼."' },
        { label: '대답하지 않는다', hint: '무관심', aff: 2, text: '그는 다시 지도를 폈다.' }
      ]
    }
  ];

  /* ---------------- 수시 이벤트 (전황·정세) ---------------- */
  D.quickEvents = [
    {
      id: 'q_border_clash', w: 7, cond: s => E.neighbors(s.player.cityId).length > 0,
      title: '국경의 작은 충돌',
      text: '인접한 성의 병사들이 국경 마을에 불을 질렀다는 소식이 들린다. 사람들이 성문 앞에 모여 무언가를 기다린다.',
      choices: [
        { label: '앞장서서 마을을 구한다', hint: '명성 · 체력', eff: { fame: 5, hp: -10, infamy: -1 }, text: '불길 속에서 노인을 업고 나왔다. 마을 사람들이 내 이름을 물었다.' },
        { label: '군사를 보내 막는다', hint: '병력 소모 · 공적', req: s => s.player.troops >= 100, eff: { troops: -40, merit: 6, fame: 3 }, text: '병사들이 국경에 깃발을 세웠다. 약탈자들은 물러갔다.' },
        { label: '관망한다', hint: '아무 일도 없다', eff: { fame: -1 }, text: '성문이 닫혔다. 연기가 하늘로 올라갔다.' }
      ]
    },
    {
      id: 'q_grain_convoy', w: 6, cond: s => true,
      title: '군량 수송대',
      text: '관아의 수송대가 성문을 나선다. 호위가 부족해 보인다. 관리가 내게 눈을 맞춘다.',
      choices: [
        { label: '호위를 맡는다', hint: '공적 · 금', eff: { merit: 7, gold: 120, hp: -4 }, text: '사흘 밤낮을 걸어 수송대를 지켰다. 관리가 은자를 쥐여주었다.' },
        { label: '병사를 붙여준다', hint: '병력 -20', req: s => s.player.troops >= 50, eff: { troops: -20, merit: 4, fame: 2 }, text: '내 병사들이 수송대의 뒤를 따랐다.' },
        { label: '모른 척한다', hint: '', text: '수송대는 먼지와 함께 사라졌다.' }
      ]
    },
    {
      id: 'q_refugee_wave', w: 6, cond: s => true,
      title: '밀려오는 유민',
      text: '북쪽에서 유민의 행렬이 성문 앞에 닿았다. 아이와 노인, 지친 소. 성문을 열어달라는 소리가 이어진다.',
      choices: [
        { label: '성문을 열고 곡식을 나눈다', hint: '병량 25 · 명성', req: s => s.player.food >= 25, eff: { food: -25, fame: 8, order: 4, infamy: -2 }, text: '성 안이 북적였다. 아이들이 곡식 자루 사이에서 웃었다.' },
        { label: '장정만 받아들인다', hint: '병력 +80 · 악명', eff: { troops: 80, infamy: 3, fame: 1 }, text: '사내들이 창을 들었다. 노인과 아이들은 성문 밖에서 돌아섰다.' },
        { label: '문을 닫는다', hint: '악명 +2', eff: { infamy: 2, order: -2 }, text: '성문이 닫혔다. 밤새 문을 두드리는 소리가 들렸다.' }
      ]
    },
    {
      id: 'q_hero_rumor', w: 6, cond: s => s.player.fame >= 15,
      title: '이름이 도는 밤',
      text: '주점마다 내 이름이 오간다는 이야기를 들었다. 어떤 이는 나를 영웅이라 부르고, 어떤 이는 벼락출세한 건방진 놈이라 부른다.',
      choices: [
        { label: '술값을 내고 이야기를 듣는다', hint: '금 30 · 명성', eff: { gold: -30, fame: 4 }, text: '사내들은 신이 나서 내 이야기를 했다. 절반은 거짓이었지만, 나쁘지 않았다.' },
        { label: '이름을 낮춘다', hint: '겸손', eff: { fame: -1, infamy: -2 }, text: '나는 고개를 저었다. "나는 아직 아무것도 아니다." 누군가 고개를 끄덕였다.' },
        { label: '도전자를 기다린다', hint: '공적', eff: { merit: 3, fame: 2 }, text: '주점 문이 열리고 사내가 들어왔다. "당신이 그 사람입니까?" 싸움은 짧았다.' }
      ]
    },
    {
      id: 'q_market_boom', w: 5, cond: s => true,
      title: '장시의 활기',
      text: '남쪽에서 상단이 들어왔다. 비단과 소금이 쏟아지고, 값이 하루 만에 반으로 떨어졌다.',
      choices: [
        { label: '싸게 사서 쌓아둔다', hint: '금 120 → 병량', req: s => s.player.gold >= 120, eff: { gold: -120, food: 45 }, text: '창고가 곡식으로 가득 찼다. 상인은 이상한 얼굴로 나를 보았다.' },
        { label: '값을 받고 팔아넘긴다', hint: '금 +', eff: { gold: 90, fame: 1 }, text: '내가 가진 것을 모두 팔았다. 주머니가 두둑해졌다.' },
        { label: '구경만 한다', hint: '', text: '장시의 소란은 사흘 만에 잦아들었다.' }
      ]
    },
    {
      id: 'q_spy_caught', w: 5, cond: s => s.player.factionId || s.player.troops >= 100,
      title: '잡힌 첩자',
      text: '병사들이 사내 하나를 끌고 왔다. 품에서 우리 성의 지도가 나왔다. 그는 이를 악물고 아무 말도 하지 않는다.',
      choices: [
        { label: '설득해 내 사람으로 만든다', hint: '매력 판정', check: { stat: 'charm', dc: 62 }, success: { text: '사내는 결국 입을 열었다. 적의 배치가 종이 위에 옮겨졌다.', eff: { merit: 10, fame: 3 } }, fail: { text: '그는 끝까지 침묵했다. 감옥에 갇혔지만, 다음 날 사라졌다.', eff: { infamy: 2 } } },
        { label: '역으로 거짓 정보를 흘린다', hint: '지력 판정', check: { stat: 'intel', dc: 58 }, success: { text: '거짓 배치도를 들고 돌아간 첩자는 적을 산으로 이끌었다.', eff: { merit: 8, gold: 60 } }, fail: { text: '거짓은 읽혔다. 적은 오히려 대비를 세웠다.', eff: { merit: 1 } } },
        { label: '처형한다', hint: '악명', eff: { infamy: 4, order: -2 }, text: '광장에 목이 걸렸다. 성 안은 조용해졌다. 너무 조용했다.' }
      ]
    },
    {
      id: 'q_tiger_hunt', w: 4, cond: s => true,
      title: '호랑이 사냥',
      text: '산기슭에 호랑이가 내려와 소를 물었다는 소식. 사냥꾼들이 나를 찾아왔다. "장군님, 함께 가시지요."',
      choices: [
        { label: '직접 사냥에 나선다', hint: '무력 판정', check: { stat: 'might', dc: 62 }, success: { text: '호랑이의 목덜미를 맞혔다. 사냥꾼들이 내 이름을 외쳤다.', eff: { fame: 6, gold: 80, hp: -8 } }, fail: { text: '호랑이는 내 팔을 할퀴고 산으로 올라갔다. 사냥꾼들은 고개를 저었다.', eff: { hp: -18 } } },
        { label: '사냥꾼에게 상을 준다', hint: '금 40 · 명성', eff: { gold: -40, fame: 4, order: 2 }, text: '사냥꾼들이 호랑이 가죽을 바쳤다. 나는 그것을 성문에 걸었다.' },
        { label: '산에 제사를 지낸다', hint: '민심', eff: { order: 3, fame: 1 }, text: '향을 피우자 산이 조용해졌다. 백성들은 그렇게 믿었다.' }
      ]
    },
    {
      id: 'q_poem_contest', w: 4, cond: s => true,
      title: '시회',
      text: '관아의 뜰에서 시회가 열렸다. 선비들이 술잔을 들고 시를 짓는다. 누군가 나를 청했다.',
      choices: [
        { label: '한 수 짓는다', hint: '지력 판정', check: { stat: 'intel', dc: 55 }, success: { text: '내 시를 듣던 선비들이 조용해졌다. "무인이라기에 아깝습니다."', eff: { fame: 4, stat: { intel: 1 } } }, fail: { text: '박수가 나왔지만, 웃음이 섞여 있었다. 나도 같이 웃었다.', eff: { fame: 1 } } },
        { label: '술만 마신다', hint: '사기', eff: { morale: 3 }, text: '시보다 술이 좋았다. 선비들이 고개를 저었지만 신경 쓰지 않았다.' },
        { label: '군사 훈련을 권한다', hint: '공적', eff: { merit: 3 }, text: '선비들은 얼굴을 굳혔다. 나는 훈련장으로 갔다.' }
      ]
    },
    {
      id: 'q_omen', w: 4, cond: s => true,
      title: '밤의 혜성',
      text: '밤하늘에 긴 꼬리를 단 별이 떴다. 노인들이 수군거린다. "큰 별이 떨어질 징조다."',
      choices: [
        { label: '점을 친다', hint: '금 30 · 정보', eff: { gold: -30, fame: 2, merit: 2 }, text: '점쟁이는 말했다. "북쪽에서 큰 별이 떨어지고, 남쪽에서 새 별이 뜨옵니다."' },
        { label: '백성을 다독인다', hint: '민심', eff: { order: 4, fame: 2 }, text: '광장에서 말했다. "별은 원래 떨어지는 법이다. 우리는 땅을 지킨다."' },
        { label: '무시한다', hint: '', eff: { order: -1 }, text: '며칠 뒤 모두 잊었다.' }
      ]
    },
    {
      id: 'q_sword_master', w: 4, cond: s => true,
      title: '검을 두고 간 사내',
      text: '문 앞에 낡은 검이 놓여 있었다. 자루에 이름이 새겨져 있다. 누군가 나를 시험한 모양이다.',
      choices: [
        { label: '검을 들어본다', hint: '무력 판정', check: { stat: 'might', dc: 58 }, success: { text: '검이 손에 감겼다. 담 위에서 사내가 웃으며 사라졌다.', eff: { fame: 4, stat: { might: 1 } } }, fail: { text: '검이 무거웠다. 담 위에서 한숨 소리가 들렸다.', eff: { fame: -1 } } },
        { label: '주인을 찾는다', hint: '명성', eff: { fame: 3, gold: 20 }, text: '사내는 검을 받고 고개를 숙였다. "이름을 기억하겠습니다."' },
        { label: '내버려둔다', hint: '', text: '다음 날 검이 사라졌다.' }
      ]
    },
    {
      id: 'q_faction_offer', w: 4, cond: s => !s.player.factionId && s.player.fame >= 12,
      title: '관직의 제안',
      text: '낯선 사내가 찾아왔다. "우리 주군께서 그대의 이름을 들으셨습니다. 오시면 교위 자리를 주겠답니다."',
      choices: [
        { label: '사양하고 이름을 쌓는다', hint: '명성', eff: { fame: 3, merit: 2 }, text: '사내는 아쉬운 듯 돌아갔다. 자유는 아직 내 것이다.' },
        { label: '만나러 가겠다고 한다', hint: '세력 정보', eff: { merit: 2, gold: 60 }, text: '사내는 웃으며 예물을 놓고 갔다. 선택은 아직 내 몫이다.' },
        { label: '문을 닫는다', hint: '', eff: {}, text: '사내는 조용히 물러났다.' }
      ]
    },
    {
      id: 'q_soldier_song', w: 4, cond: s => s.player.troops >= 50,
      title: '군영의 노래',
      text: '밤 군영에서 병사들이 낮게 노래한다. 사랑하는 이를 그리워하는 노래다. 사기가 조금 올라간 듯하다.',
      choices: [
        { label: '함께 노래한다', hint: '사기', eff: { morale: 6, fame: 2 }, text: '병사들이 웃었다. 장군이 노래를 부르는 것을 처음 본 모양이다.' },
        { label: '술을 풀어준다', hint: '병량 -6 · 사기', req: s => s.player.food >= 6, eff: { food: -6, morale: 8 }, text: '군영이 잠시 잔치가 되었다. 다음 날 훈련은 엉망이었다.' },
        { label: '조용히 지나간다', hint: '', eff: {}, text: '노래는 새벽까지 이어졌다.' }
      ]
    }
  ];

  /* ---------------- 랜덤 사건 ---------------- */
  D.randomEvents = [
    {
      id: 'bandit_raid', w: 8, cond: s => s.player.troops < 2000,
      title: '산적의 습격', text: '길모퉁이에서 사내 셋이 길을 막는다. "가진 것과 목숨 중에 하나만 내놔라."',
      choices: [
        { label: '칼을 뽑아 맞선다', hint: '무력 판정', check: { stat: 'might', dc: 55 }, success: { text: '단숨에 두 놈을 베고 하나를 쫓았다. 주머니에 은자가 남아 있었다.', eff: { gold: 90, fame: 3, merit: 2 } }, fail: { text: '칼을 맞대었으나 어깨를 베였다. 간신히 도망쳤다.', eff: { hp: -14, gold: -40 } } },
        { label: '돈을 준다', hint: '금 60', req: s => s.player.gold >= 60, eff: { gold: -60 }, text: '은자를 던져주자 사내들은 웃으며 사라졌다.' },
        { label: '도망친다', hint: '체력 소모', check: { stat: 'command', dc: 50 }, success: { text: '좁은 골목으로 몸을 숨겼다.', eff: { hp: -4 } }, fail: { text: '붙잡혀 주머니를 털렸다.', eff: { gold: -80, hp: -8 } } }
      ]
    },
    {
      id: 'starving', w: 6, cond: s => true,
      title: '굶주린 백성', text: '성 밖에 굶주린 가족이 웅크리고 있다. 아이의 눈이 유난히 크다.',
      choices: [
        { label: '군량을 나눈다', hint: '병량 10', req: s => s.player.food >= 10, eff: { food: -10, fame: 4, infamy: -2 }, text: '아이의 어머니가 땅에 엎드려 절했다. 마음이 무거워졌다.' },
        { label: '모른 척 지나친다', hint: '아무 일도 없다', eff: { infamy: 1 }, text: '뒤에서 기침 소리가 들렸다. 돌아보지 않았다.' },
        { label: '병사로 삼는다', hint: '병력 +12, 사기 -2', eff: { troops: 12, morale: -2, infamy: 2 }, text: '굶주린 사내들은 밥 한 끼에 목숨을 걸었다.' }
      ]
    },
    {
      id: 'wandering_swordsman', w: 7, cond: s => true,
      title: '떠돌이 검객', text: '주점 구석에서 검 한 자루를 안고 앉은 사내가 말을 건다. "한 수 겨뤄보겠나?"',
      choices: [
        { label: '겨룬다', hint: '무력 판정 · 승리 시 무력+1', check: { stat: 'might', dc: 65 }, success: { text: '사내의 검을 쳐냈다. 그는 웃으며 자리를 떠났다. 검끝이 가벼워진 느낌이다.', eff: { stat: { might: 1 }, fame: 3 } }, fail: { text: '손목을 맞았다. 사내는 술값을 대신 내고 나갔다.', eff: { hp: -10, stat: { might: 1 } } } },
        { label: '술을 산다', hint: '금 30, 인연', req: s => s.player.gold >= 30, eff: { gold: -30, fame: 2 }, text: '사내는 술을 마시며 서량의 이야기를 들려주었다.' },
        { label: '무시한다', hint: '', text: '사내는 어깨를 으쓱하고 다시 검을 닦았다.' }
      ]
    },
    {
      id: 'merchant_offer', w: 6, cond: s => s.player.gold >= 200,
      title: '상인의 제안', text: '비단 상인이 은밀히 말한다. "북쪽에 값이 두 배가 될 물건이 있습니다. 함께 하시죠."',
      choices: [
        { label: '투자한다', hint: '금 200 · 위험', check: { stat: 'politics', dc: 60 }, success: { text: '한 달 뒤, 상인은 약속대로 두 배를 가져왔다.', eff: { gold: 220, fame: 2 } }, fail: { text: '상인은 사라졌다. 창고에는 쥐만 남아 있었다.', eff: { gold: -200 } } },
        { label: '거절한다', hint: '', text: '상인은 아쉬운 듯 웃고는 다른 손님을 찾아갔다.' }
      ]
    },
    {
      id: 'assassin', w: 4, cond: s => s.player.infamy >= 15 || s.player.fame >= 40,
      title: '암살자', text: '잠든 새벽, 문틈으로 그림자가 들어온다. 칼날이 달빛을 받아 번뜩인다.',
      choices: [
        { label: '맞선다', hint: '무력 판정', check: { stat: 'might', dc: 70 }, success: { text: '칼을 받아치고 자객의 팔을 꺾었다. 그는 이빨 사이로 웃었다. "다음엔 더 강한 자가 온다."', eff: { hp: -8, fame: 4, infamy: 2 } }, fail: { text: '옆구리를 깊이 베였다. 자객은 창밖으로 사라졌다.', eff: { hp: -32, infamy: 2 } } },
        { label: '소리친다', hint: '병력 소모', eff: { hp: -6, troops: -8, morale: -2 }, text: '병사들이 몰려와 자객을 쫓았다. 잠은 잃었다.' }
      ]
    },
    {
      id: 'famine', w: 4, cond: s => true,
      title: '흉년', text: '여름비가 그치지 않아 곡식이 썩었다. 시장의 쌀값이 하루가 다르게 뛴다.',
      choices: [
        { label: '군량을 사재기한다', hint: '금 120 → 병량 40', req: s => s.player.gold >= 120, eff: { gold: -120, food: 40 }, text: '창고에 곡식이 쌓였다. 이번 겨울은 버틸 수 있다.' },
        { label: '백성을 구휼한다', hint: '금 80, 명성 상승', req: s => s.player.gold >= 80, eff: { gold: -80, fame: 6, infamy: -2 }, text: '죽 한 그릇이 사람 하나를 살린다. 성 안의 눈빛이 달라졌다.' },
        { label: '아무것도 하지 않는다', hint: '', eff: { food: -6, fame: -1 }, text: '거리에서 아이 우는 소리가 잦아들었다. 나쁜 의미로.' }
      ]
    },
    {
      id: 'old_woman', w: 5, cond: s => true,
      title: '노파의 부탁', text: '늙은 여인이 소매를 붙잡는다. "우리 아들이 군에 끌려갔습니다. 편지 한 장만 전해주십시오."',
      choices: [
        { label: '편지를 전한다', hint: '하루를 쓴다', eff: { fame: 3, hp: -3 }, text: '먼 길을 돌아 편지를 전했다. 청년은 울었다. 노파는 빚을 졌다 했다.' },
        { label: '거절한다', hint: '', eff: { infamy: 1 }, text: '노파의 손이 소매에서 미끄러졌다.' }
      ]
    },
    {
      id: 'horse_auction', w: 4, cond: s => s.player.gold >= 400,
      title: '명마 경매', text: '마방에 서량의 준마가 들어왔다. 눈빛이 사람 같다. 값은 400금.',
      choices: [
        { label: '사들인다', hint: '금 400 · 기동 상승', req: s => s.player.gold >= 400, eff: { gold: -400, item: 'dilu', fame: 2 }, text: '말이 내 손을 핥았다. 오늘부터 내 등에는 날개가 달렸다.' },
        { label: '지나친다', hint: '', text: '말은 다른 주인을 기다린다.' }
      ]
    },
    {
      id: 'deserter', w: 5, cond: s => s.player.troops >= 100,
      title: '탈영병', text: '새벽 점호에서 병사 셋이 보이지 않는다. 군량이 부족한 탓이다.',
      choices: [
        { label: '군량을 풀어 달랜다', hint: '병량 8, 사기 +6', req: s => s.player.food >= 8, eff: { food: -8, morale: 6, fame: 2 }, text: '따뜻한 죽 한 그릇에 병사들의 눈이 살아났다.' },
        { label: '본보기로 처벌한다', hint: '사기 -8, 악명 +3', eff: { morale: -8, infamy: 3 }, text: '광장에 목을 매달았다. 아무도 다시는 말하지 않았다.' },
        { label: '놓아준다', hint: '병력 -10', eff: { troops: -10, fame: -2 }, text: '쫓지 않았다. 떠난 자들의 몫까지 싸워야 한다.' }
      ]
    },
    {
      id: 'scholar_debate', w: 5, cond: s => true,
      title: '선비와 논쟁', text: '주점에서 선비들이 천하의 향방을 논하고 있다. 한 사람이 나를 보고 묻는다. "그대는 어느 쪽입니까?"',
      choices: [
        { label: '지혜로 답한다', hint: '지력 판정', check: { stat: 'intel', dc: 62 }, success: { text: '선비들이 조용해졌다. "이 사람은 쓸 만합니다." 누군가 수군거렸다.', eff: { stat: { intel: 1 }, fame: 3 } }, fail: { text: '말이 꼬였다. 웃음소리가 등 뒤까지 따라왔다.', eff: { fame: -1 } } },
        { label: '칼로 답한다', hint: '악명 +4', eff: { infamy: 4, fame: 1 }, text: '탁자를 베자 논쟁이 끝났다. 평판은 나빠졌지만 기억되기는 했다.' },
        { label: '조용히 듣는다', hint: '지력 +1', eff: { stat: { intel: 1 } }, text: '밤새 귀를 기울였다. 세상을 보는 눈이 조금 넓어졌다.' }
      ]
    },
    {
      id: 'refugee_official', w: 4, cond: s => s.year >= 190,
      title: '낙향한 관리', text: '낙양에서 쫓겨온 관리가 하소연한다. "조정은 이미 죽었습니다. 누구를 섬겨야 합니까."',
      choices: [
        { label: '함께하자고 한다', hint: '명성 4', eff: { fame: 4, stat: { politics: 1 } }, text: '그는 한참 나를 보다가 고개를 숙였다.' },
        { label: '돈을 받고 정보를 듣는다', hint: '금 60', req: s => s.player.gold >= 60, eff: { gold: -60, fame: 1 }, text: '조정의 사정을 알게 되었다. 쓸모 있는 이야기였다.' }
      ]
    },
    {
      id: 'child_hero', w: 3, cond: s => s.player.fame >= 25,
      title: '아이의 장난', text: '거리에서 아이들이 나무칼을 들고 나를 흉내 낸다. "나는 ○○ 장군이다!"',
      choices: [
        { label: '함께 놀아준다', hint: '명성 +3', eff: { fame: 3, hp: -2 }, text: '아이들은 웃으며 달아났다. 성 안의 소문은 빠르다.' },
        { label: '무시한다', hint: '', eff: {}, text: '아이들은 금세 다른 놀이를 찾았다.' }
      ]
    },
    {
      id: 'secret_letter', w: 4, cond: s => true,
      title: '밀서', text: '행인과 스쳐 지나며 손에 쥐여진 종이. "내일 밤, 북문 밖. 혼자 오시오."',
      choices: [
        { label: '나간다', hint: '위험 · 큰 보상', check: { stat: 'intel', dc: 58 }, success: { text: '밀서를 보낸 자는 적장의 심복이었다. 그는 성의 배치도를 내밀었다.', eff: { merit: 12, fame: 5, gold: 120 } }, fail: { text: '기다려도 아무도 오지 않았다. 함정이었을까. 등골이 서늘했다.', eff: { hp: -6, infamy: 2 } } },
        { label: '무시한다', hint: '', text: '종이는 화롯불에 던졌다. 재가 되어 날아갔다.' }
      ]
    },
    {
      id: 'plague', w: 3, cond: s => true,
      title: '역병', text: '성 안에 열병이 돈다. 군영에서도 기침 소리가 늘었다.',
      choices: [
        { label: '의원을 부른다', hint: '금 100, 체력 회복', req: s => s.player.gold >= 100, eff: { gold: -100, hp: 10, troops: -6, fame: 3 }, text: '의원이 약을 지었다. 병사들의 얼굴에 핏기가 돌았다.' },
        { label: '군영을 옮긴다', hint: '병력 -20', eff: { troops: -20, hp: -4 }, text: '병든 자들을 남겨두고 이동했다. 뒤에서 울음이 들렸다.' }
      ]
    },
    {
      id: 'old_friend', w: 5, cond: s => s.player.fame >= 20,
      title: '옛 친구', text: '거리에서 낯익은 얼굴이 손을 흔든다. 고향에서 함께 굴러다니던 친구다.',
      choices: [
        { label: '술을 나눈다', hint: '금 20, 사기 +4', req: s => s.player.gold >= 20, eff: { gold: -20, morale: 4, hp: 4, fame: 1 }, text: '밤새 옛이야기를 나눴다. 마음이 조금 가벼워졌다.' },
        { label: '부하로 삼는다', hint: '병력 +20', eff: { troops: 20, gold: -10 }, text: '그는 웃으며 창을 들었다. "너는 옛날부터 무모했어."' }
      ]
    },
    {
      id: 'gambling', w: 4, cond: s => s.player.gold >= 100,
      title: '노름판', text: '주점 뒤편, 사내들이 주사위를 굴린다. 판돈이 꽤 두둑하다.',
      choices: [
        { label: '판에 끼어든다', hint: '금 100 · 승부', check: { stat: 'intel', dc: 58 }, success: { text: '주사위가 내 편이었다. 사내들은 이를 갈며 돈을 밀어냈다.', eff: { gold: 180 } }, fail: { text: '세 번 연속으로 졌다. 주머니가 가벼워졌다.', eff: { gold: -100 } } },
        { label: '지켜본다', hint: '', text: '구경만 하다 나왔다. 세상에 공짜는 없다.' }
      ]
    },
    {
      id: 'skilled_artisan', w: 3, cond: s => s.player.gold >= 300,
      title: '장인', text: '갑주 장인이 찾아와 말한다. "명광개를 만들 수 있습니다. 값은 300금."',
      choices: [
        { label: '주문한다', hint: '금 300 → 명광개', req: s => s.player.gold >= 300, eff: { gold: -300, item: 'mingguang' }, text: '갑주가 몸에 맞춰졌다. 어깨가 무거워진 만큼 마음도 단단해졌다.' },
        { label: '사양한다', hint: '', text: '장인은 아쉬운 듯 고개를 저었다.' }
      ]
    },
    {
      id: 'bandit_chief', w: 3, cond: s => s.player.infamy >= 10 || s.player.troops >= 300,
      title: '산적 두목', text: '산채의 두목이 사자를 보냈다. "함께 하면 성 하나를 나누지."',
      choices: [
        { label: '동맹한다', hint: '병력 +150, 악명 +6', eff: { troops: 150, infamy: 6, fame: -2 }, text: '산채의 사내들이 내 깃발 아래로 왔다. 냄새는 좋지 않다.' },
        { label: '베어 온다', hint: '무력 판정', check: { stat: 'command', dc: 58 }, success: { text: '산채를 급습해 두목을 베었다. 성 안의 백성들이 고개를 숙였다.', eff: { fame: 8, gold: 140, merit: 8 } }, fail: { text: '산길에서 길을 잃고 병사를 잃었다.', eff: { troops: -60, hp: -12 } } }
      ]
    },
    {
      id: 'night_visitor', w: 3, cond: s => s.player.spouseId,
      title: '밤의 대화', text: '아내가 등불을 밝히고 앉아 있다. "당신, 요즘 잠을 잘 못 자는군요."',
      choices: [
        { label: '마음을 털어놓는다', hint: '체력 회복', eff: { hp: 12, morale: 4 }, text: '말을 하다 보니 어느새 새벽이었다. 마음의 무게가 조금 줄었다.' },
        { label: '웃어 넘긴다', hint: '', eff: { hp: 3 }, text: '아내는 웃지 않았다. 등불이 흔들렸다.' }
      ]
    },
    {
      id: 'river_crossing', w: 4, cond: s => true,
      title: '나루터', text: '나루터에 배가 없다. 뱃사공이 값을 부른다. "한 척에 50금."',
      choices: [
        { label: '값을 낸다', hint: '금 50', req: s => s.player.gold >= 50, eff: { gold: -50, hp: 2 }, text: '배는 조용히 물을 갈랐다.' },
        { label: '헤엄쳐 건넌다', hint: '체력 -12', eff: { hp: -12, stat: { might: 1 } }, text: '물이 차가웠다. 건너편에서 온몸이 떨렸다.' }
      ]
    }
  ];

  /* ---------------- 역사 타임라인 ---------------- */
  // eff 지원: gold, food, troops, morale, fame, infamy, hp, merit, stat{}, affection{}, flag{}, owner{}, alive{}, power{}, relation{}, item, path, rankLevel, title, city
  D.timeline = [
    {
      id: 'yellow_turban', date: [184, 2], title: '황건적의 난',
      text: '"창천은 이미 죽었고, 황천은 마땅히 서리라!" 거록에서 장각이 노란 수건을 두르고 일어섰다. 팔주가 불타고, 관군은 허둥댄다.',
      news: '거록에서 장각이 황건적을 일으켜 팔주를 휩쓸었다.',
      world: { owner: { julu: 'yellow', wan: 'yellow' }, power: { yellow: 220, han: -120 }, troops: { julu: 12000, wan: 6000 } },
      choices: [
        {
          label: '의병을 일으켜 관군을 돕는다', hint: '명성 · 공적', req: s => s.player.cityId !== 'julu',
          eff: { fame: 10, merit: 8, gold: 120, flag: { joined_han: true } },
          text: '마을의 젊은이들을 모아 관군에 합류했다. 첫 전장에서 손이 떨렸지만, 살아남았다.'
        },
        {
          label: '황건의 깃발 아래 선다', hint: '악명 · 병력', risky: true,
          eff: { infamy: 12, troops: 260, path: 'bandit', flag: { joined_yellow: true } },
          text: '노란 수건을 둘렀다. "창천은 죽었다!" 함성 속에서 내 목소리도 함께 터졌다.'
        },
        {
          label: '난을 피해 몸을 숨긴다', hint: '안전', eff: { hp: 6, food: -4 },
          text: '산으로 들어가 숨었다. 세상이 미쳐가는 동안, 나는 살아남는 법을 배웠다.'
        }
      ]
    },
    {
      id: 'yellow_zhangjue_death', date: [184, 6], title: '장각의 죽음',
      text: '장각이 병으로 죽었다. 황건의 하늘은 그렇게 허무하게 무너지는 듯했다. 그러나 잔당은 여전히 팔주에 넘친다.',
      news: '황건의 지도자 장각이 병사했다. 황건군이 흔들린다.',
      world: { alive: { zhangjue: false }, power: { yellow: -80 }, flag: { yellow_weakened: true } }
    },
    {
      id: 'yellow_end', date: [185, 1], title: '황건의 진압',
      text: '황보숭과 주준이 황건의 본진을 무너뜨렸다. 살아남은 자들은 산으로, 들로 흩어졌다. 거록의 재가 바람에 날린다.',
      news: '황건적의 본진이 무너졌다. 잔당은 각지로 흩어졌다.',
      cond: s => !s.world.flags.player_yellow_lord,
      world: { owner: { julu: 'han' }, power: { yellow: -120, han: 60 }, alive: { zhangbao: false } }
    },
    {
      id: 'liang_revolt', date: [185, 3], title: '서량의 반란',
      text: '변장과 한수가 서량에서 일어나 관중을 위협한다. 조정은 다시 군사를 보낼 돈이 없다.',
      news: '서량에서 변장과 한수가 반란을 일으켰다.',
      world: { power: { ma: 60, han: -40 }, flag: { liang_revolt: true } }
    },
    {
      id: 'empress_death', date: [189, 4], title: '영제의 붕어',
      text: '영제가 죽었다. 하진과 환관이 서로를 찌르고, 궁궐은 피비린내가 진동한다. 서량의 동탁이 낙양으로 말을 몰았다.',
      news: '영제가 붕어하고 하진이 암살당했다. 동탁이 낙양에 입성했다.',
      world: { alive: { lingdi: false }, owner: { luoyang: 'dong' }, power: { dong: 260, han: -180 }, troops: { luoyang: 20000 }, flag: { dong_in_luoyang: true } },
      choices: [
        {
          label: '동탁을 따른다', hint: '동탁군 합류', req: s => s.player.cityId === 'luoyang',
          eff: { factionId: 'dong', path: 'officer', rankLevel: 1, fame: 6, infamy: 6, flag: { joined_dong: true } },
          text: '서량의 철기 앞에서 고개를 숙였다. 동탁은 웃으며 내 어깨를 두드렸다. 그 손은 피 묻은 손이었다.'
        },
        {
          label: '낙양을 떠나 조조를 찾아간다', hint: '조조와의 인연', req: s => s.player.cityId === 'luoyang', risky: true,
          eff: { city: 'chenliu', flag: { met_caocao: true }, fame: 4, hp: -8 },
          text: '밤에 성문을 넘어 도망쳤다. 진류에서 조조를 만났다. 그는 내 눈을 오래 들여다보았다.'
        },
        {
          label: '조정에 남아 충절을 지킨다', hint: '명성 · 위험', req: s => s.player.cityId === 'luoyang',
          eff: { fame: 10, infamy: 2, hp: -6, flag: { loyal_han: true } },
          text: '동탁의 명령을 따르면서도, 문서 뒤에 한실의 이름을 남겼다. 언젠가 이 기록이 나를 살릴 것이다.'
        }
      ]
    },
    {
      id: 'coalition', date: [190, 1], title: '반동탁 연합',
      text: '원소가 맹주가 되어 18제후가 낙양으로 향한다. 깃발은 화려하나, 각자의 셈은 저마다 다르다.',
      news: '18제후가 반동탁 연합을 결성하고 낙양으로 진군했다.',
      world: { power: { yuan: 200, dong: -60 }, owner: { ye: 'yuan', chenliu: 'cao' }, flag: { coalition: true } },
      choices: [
        {
          label: '연합군에 참가한다', hint: '명성 · 전공', req: s => s.player.cityId !== 'luoyang' && s.player.cityId !== 'changan',
          eff: { fame: 8, merit: 10, gold: 80, flag: { joined_coalition: true } },
          text: '연합군의 진영은 장관이었다. 그리고 아무도 먼저 나서지 않았다. 나는 내 몫의 공을 세울 기회를 엿보았다.'
        },
        {
          label: '동탁을 위해 싸운다', hint: '동탁 충성', req: s => s.player.factionId === 'dong',
          eff: { merit: 14, infamy: 8, gold: 200, flag: { dong_loyal: true } },
          text: '호뢰관에서 연합군의 선봉을 막았다. 화웅이 쓰러지자, 나는 그 자리를 지켰다.'
        },
        {
          label: '관망한다', hint: '', text: '세상이 싸우는 동안 나는 값을 셈했다. 어느 쪽이 이겨도 나는 살아남을 것이다.'
        }
      ]
    },
    {
      id: 'huaxiong_death', date: [190, 3], title: '화웅의 죽음',
      text: '연합군 진영에 한 사내가 나섰다. 관우, 이름 없는 마궁수였다. 잔에 술이 식기 전에 화웅의 목이 돌아왔다.',
      news: '관우가 화웅을 베었다. 연합군 진영이 들썩인다.',
      world: { alive: { huaxiong: false }, power: { dong: -40, liu: 40 }, flag: { guanyu_fame: true } }
    },
    {
      id: 'luoyang_burn', date: [190, 4], title: '낙양의 불',
      text: '동탁이 장안으로 천도하며 낙양을 불태웠다. 400년의 궁궐이 재가 되어 하늘로 올라간다.',
      news: '동탁이 낙양을 불태우고 장안으로 천도했다.',
      world: { owner: { luoyang: 'dong', changan: 'dong' }, power: { dong: -30 }, flag: { luoyang_burnt: true }, dev: { luoyang: -4 } },
      choices: [
        {
          label: '불길 속에서 사람들을 구한다', hint: '명성 · 체력', req: s => s.player.cityId === 'luoyang',
          eff: { fame: 12, hp: -18, infamy: -3 },
          text: '연기 속에서 아이를 안고 나왔다. 등이 익는 줄도 몰랐다. 성 안의 사람들이 내 이름을 외웠다.'
        },
        {
          label: '옥새를 찾아 나선다', hint: '위험 · 옥새', req: s => s.player.cityId === 'luoyang', risky: true,
          check: { stat: 'intel', dc: 70 },
          success: { eff: { item: 'yuxi', fame: 8, infamy: 4 }, text: '재 더미 속에서 빛나는 것을 발견했다. 천자의 인장. 손이 떨렸다.' },
          fail: { eff: { hp: -26, infamy: 3 }, text: '불길이 나를 삼켰다. 정신을 차렸을 때 옥새는 없고, 손바닥만 남아 있었다.' }
        }
      ]
    },
    {
      id: 'sunjian_luoyang', date: [191, 4], title: '손견의 낙양 입성',
      text: '손견이 재가 된 낙양에 들어와 옥새를 찾아냈다. 그는 조용히 그것을 품고 돌아섰다.',
      news: '손견이 낙양에서 옥새를 얻었다.',
      cond: s => !s.world.flags.yuxi_player,
      world: { power: { wu: 80 }, flag: { yuxi_sunjian: true } }
    },
    {
      id: 'sunjian_death', date: [191, 12], title: '손견의 죽음',
      text: '손견이 유표와의 전투에서 돌을 맞고 죽었다. 강동의 호랑이가 이렇게 허무하게 쓰러지다니.',
      news: '손견이 형주와의 전투에서 전사했다. 아들 손책이 뒤를 잇는다.',
      cond: s => !s.world.flags.sunjian_saved,
      world: { alive: { sunjian: false }, power: { wu: -70 }, flag: { sunjian_dead: true } }
    },
    {
      id: 'dongzhuo_death', date: [192, 4], title: '동탁의 죽음',
      text: '왕윤이 초선을 이용해 여포와 동탁을 갈랐다. 여포의 극이 동탁의 목을 꿰뚫었다. 장안의 하늘이 잠시 맑아졌다.',
      news: '여포가 동탁을 죽였다. 장안이 혼란에 빠졌다.',
      defaultEff: { alive: { dongzhuo: false }, power: { dong: -200 }, flag: { dongzhuo_dead: true } },
      choices: [
        {
          label: '연환계를 돕는다', hint: '지력 판정 · 큰 공적', req: s => s.player.cityId === 'changan' && !s.world.flags.dongzhuo_dead,
          check: { stat: 'intel', dc: 72 },
          success: { eff: { alive: { dongzhuo: false }, power: { dong: -200 }, flag: { dongzhuo_dead: true }, fame: 18, merit: 20, gold: 300, affection: { diaochan: 25, wangyun: 20 } }, text: '초선이 눈짓을 보내고, 나는 여포의 귀에 한마디를 흘렸다. 사내의 자존심 하나로 천하가 바뀌었다.' },
          fail: { eff: { hp: -24, infamy: 6, flag: { dongzhuo_alive: true } }, text: '여포의 눈이 나를 향했다. 나는 재빨리 물러났지만, 등에 식은땀이 흘렀다. 계획은 틀어졌다.' }
        },
        {
          label: '동탁을 지킨다', hint: '동탁 충성', req: s => s.player.factionId === 'dong', risky: true,
          eff: { merit: 16, infamy: 10, hp: -16, alive: { dongzhuo: true }, flag: { dongzhuo_alive: true } },
          text: '여포의 칼을 막아섰다. 동탁은 살았지만, 이제 그는 나를 의심한다. 충성은 때로 목을 조른다.'
        }
      ]
    },
    {
      id: 'changan_chaos', date: [192, 6], title: '장안의 혼란',
      text: '이각과 곽사가 장안을 점령하고 왕윤을 죽였다. 황제는 이름뿐인 손님, 궁궐은 감옥이 되었다.',
      news: '이각과 곽사가 장안을 장악하고 왕윤을 처형했다.',
      cond: s => !s.world.flags.dongzhuo_alive,
      world: { alive: { wangyun: false }, owner: { changan: 'dong' }, power: { dong: -30 }, flag: { changan_chaos: true } }
    },
    {
      id: 'cao_xuzhou', date: [193, 4], title: '조조의 서주 정벌',
      text: '아버지 조숭이 서주에서 죽자 조조가 복수에 나섰다. 하비와 사수에 피가 강을 이루었다.',
      news: '조조가 서주를 정벌해 여러 성을 함락했다.',
      world: { power: { cao: 90, tao: -70 }, troopLoss: { xiapi: 2000 }, flag: { cao_xuzhou: true } },
      choices: [
        {
          label: '서주를 돕는다', hint: '의 · 명성', req: s => s.player.cityId === 'xiapi' || s.player.cityId === 'pingyuan',
          eff: { fame: 12, merit: 8, hp: -14, affection: { taoqian: 25, liubei: 15 }, flag: { helped_tao: true } },
          text: '도겸의 군사들과 함께 성벽을 지켰다. 밤새 화살이 쏟아졌고, 새벽에 조조군이 물러났다.'
        },
        {
          label: '조조를 돕는다', hint: '공적 · 악명', req: s => s.player.factionId === 'cao', risky: true,
          eff: { merit: 16, infamy: 8, gold: 200 },
          text: '성을 함락할 때마다 군량과 노획물이 쌓였다. 눈을 감으면 아이 울음소리가 들렸다.'
        }
      ]
    },
    {
      id: 'liubei_xuzhou', date: [194, 12], title: '서주의 새 주인',
      text: '도겸이 죽으며 "서주는 유비에게"라고 말했다. 떠돌이 유비가 처음으로 성 하나를 얻었다.',
      news: '도겸이 죽고 유비가 서주를 맡았다.',
      cond: s => !s.world.flags.tao_alive,
      world: { owner: { xiapi: 'liu' }, alive: { taoqian: false }, power: { liu: 150, tao: -50 }, flag: { liubei_xuzhou: true } },
      choices: [
        {
          label: '유비를 섬긴다', hint: '유비군 합류', req: s => s.player.cityId === 'xiapi' && !s.player.factionId,
          eff: { factionId: 'liu', path: 'officer', rankLevel: 2, fame: 8, affection: { liubei: 20 } },
          text: '유비는 내 손을 잡았다. "함께 천하를 바로잡읍시다." 그 눈은 거짓이 아니었다. 아마도.'
        }
      ]
    },
    {
      id: 'lvbu_xuzhou', date: [195, 6], title: '여포의 배신',
      text: '유비가 원술과 싸우는 사이, 여포가 서주를 빼앗았다. 유비는 성을 잃고 다시 떠돌이 신세가 되었다.',
      news: '여포가 서주를 탈취해 유비를 몰아냈다.',
      cond: s => !s.world.flags.lvbu_dead,
      world: { owner: { xiapi: 'lu' }, power: { lu: 120, liu: -80 }, flag: { lvbu_xuzhou: true } }
    },
    {
      id: 'han_escape', date: [195, 7], title: '황제의 탈출',
      text: '헌제가 장안을 탈출해 동쪽으로 향한다. 이각과 곽사가 뒤쫓고, 제후들은 누가 먼저 황제를 잡을지 눈치를 본다.',
      news: '헌제가 장안을 탈출해 동쪽으로 향했다.',
      world: { owner: { changan: 'dong' }, power: { dong: -80 }, flag: { emperor_fleeing: true } }
    },
    {
      id: 'cao_emperor', date: [196, 8], title: '허창의 천자',
      text: '조조가 헌제를 허창으로 모셨다. 천자를 끼고 제후를 명하니, 이제 그의 명령은 곧 조정의 명령이다.',
      news: '조조가 헌제를 허창으로 모시고 정권을 장악했다.',
      world: { owner: { xuchang: 'cao' }, power: { cao: 220, han: -60 }, flag: { cao_emperor: true }, troops: { xuchang: 15000 } },
      choices: [
        {
          label: '헌제를 지킨다', hint: '한실 충절', req: s => s.player.cityId === 'xuchang',
          eff: { fame: 10, flag: { loyal_han: true }, affection: { xunyu: 15 } },
          text: '황제의 곁에는 늘 그림자가 있다. 나는 그 그림자 속에서 한 줄기 빛을 지키려 했다.'
        },
        {
          label: '조조를 섬긴다', hint: '조조군 합류', req: s => !s.player.factionId || s.player.factionId === 'han',
          eff: { factionId: 'cao', path: 'officer', rankLevel: 2, merit: 6, fame: 4 },
          text: '조조는 내 재주를 시험했다. 나는 그 시험을 통과했고, 그는 웃으며 관직을 주었다.'
        }
      ]
    },
    {
      id: 'yuanshu_emperor', date: [197, 1], title: '원술의 참칭',
      text: '원술이 옥새를 내걸고 스스로 황제라 칭했다. 세상이 비웃었고, 그의 신하들은 밤에 도망쳤다.',
      news: '원술이 황제를 참칭했다. 천하가 그를 적으로 규정했다.',
      world: { power: { yuan2: -120, cao: 40, liu: 20 }, flag: { yuanshu_emperor: true } }
    },
    {
      id: 'lvbu_death', date: [198, 12], title: '하비성의 마지막',
      text: '조조와 유비의 연합군이 하비성을 물에 잠그고 여포를 사로잡았다. 천하무쌍의 장수가 밧줄에 묶여 끌려나왔다.',
      news: '조조가 하비성을 함락하고 여포를 처형했다.',
      cond: s => !s.world.flags.lvbu_saved,
      world: { alive: { lvbu: false, chengong: false, gaoshun: false }, owner: { xiapi: 'cao' }, power: { lu: -150, cao: 100 }, flag: { lvbu_dead: true } },
      choices: [
        {
          label: '여포를 살려달라 청한다', hint: '매력 판정 · 위험', req: s => s.player.cityId === 'xiapi',
          check: { stat: 'charm', dc: 78 },
          success: { eff: { alive: { lvbu: true }, flag: { lvbu_saved: true }, infamy: 6, fame: 6, affection: { lvbu: 30 } }, text: '조조는 오래 침묵했다. 그리고 말했다. "네가 책임져라." 여포는 나를 보았다. 처음으로 두려운 눈이었다.' },
          fail: { eff: { infamy: 4, fame: 2 }, text: '조조는 고개를 저었다. "너는 그를 모른다." 밧줄이 조여졌고, 나는 눈을 감았다.' }
        }
      ]
    },
    {
      id: 'guandu', date: [200, 2], title: '관도대전',
      text: '원소의 10만 대군이 관도로 남하하고, 조조는 2만으로 맞선다. 천하의 향방이 이 한 판에 걸렸다.',
      news: '원소와 조조가 관도에서 격돌했다. 원소군이 압도적으로 많다.',
      world: { flag: { guandu: true }, power: { yuan: 80, cao: -60 } },
      choices: [
        {
          label: '조조를 돕는다', hint: '결전 · 큰 공적', req: s => s.player.factionId === 'cao' || s.player.cityId === 'xuchang' || s.player.cityId === 'chenliu',
          eff: { merit: 30, fame: 14, gold: 300, flag: { guandu_cao: true, player_guandu: true } },
          text: '오소의 군량 창고를 불태우는 데 성공했다. 원소의 대군이 하루아침에 흔들렸다. 조조는 내 어깨를 잡고 말없이 고개를 끄덕였다.'
        },
        {
          label: '원소를 돕는다', hint: '결전 · 위험', req: s => s.player.factionId === 'yuan' || s.player.cityId === 'ye', risky: true,
          eff: { merit: 26, fame: 10, infamy: 4, flag: { guandu_yuan: true, player_guandu: true, yuan_wins_guandu: true }, power: { yuan: 160, cao: -160 } },
          text: '원소군의 선봉에서 조조군의 진을 무너뜨렸다. 허창이 눈앞에 보였다. 역사가 다른 방향으로 기울었다.'
        },
        {
          label: '관망한다', hint: '', text: '두 사내의 싸움을 멀리서 지켜보았다. 이긴 자에게 붙으면 된다.'
        }
      ]
    },
    {
      id: 'guandu_result', date: [200, 10], title: '관도의 결말',
      text: '원소의 군량이 불탔고, 장합과 고람이 투항했다. 원소는 겨우 목숨을 건져 하북으로 돌아갔다.',
      news: '조조가 관도에서 대승했다. 원소군이 붕괴했다.',
      cond: s => !s.world.flags.yuan_wins_guandu,
      world: { power: { cao: 240, yuan: -180 }, flag: { cao_wins_guandu: true } }
    },
    {
      id: 'sunce_death', date: [200, 6], title: '손책의 최후',
      text: '손책이 사냥 중에 자객의 화살을 맞았다. 강동의 소패왕이 침대 위에서 죽어간다.',
      news: '손책이 자객의 습격으로 중상을 입었다.',
      cond: s => !s.world.flags.sunce_saved,
      world: { alive: { sunce: false }, power: { wu: -90 }, flag: { sunce_dead: true }, leader: { wu: 'sunquan' } },
      choices: [
        {
          label: '명의를 불러 살린다', hint: '금 200 · 판정', req: s => s.player.cityId === 'wujun' || s.player.cityId === 'jianye',
          check: { stat: 'charm', dc: 70 },
          success: { eff: { alive: { sunce: true }, flag: { sunce_saved: true }, gold: -200, fame: 10, affection: { sunce: 35, sunquan: 15 } }, text: '화살을 뽑고 약을 지었다. 손책은 사흘 만에 눈을 떴다. "네가 아니면 강동은 끝났다."' },
          fail: { eff: { gold: -200, fame: 3 }, text: '의원은 고개를 저었다. 손책은 마지막으로 동생의 손을 잡고 숨을 거두었다.' }
        }
      ]
    },
    {
      id: 'yuan_death', date: [202, 5], title: '원소의 죽음',
      text: '관도의 충격에서 벗어나지 못한 원소가 피를 토하고 죽었다. 아들들이 가문을 나누어 싸운다.',
      news: '원소가 병사했다. 원씨 형제가 하북을 나누어 다툰다.',
      world: { alive: { yuanshao: false }, power: { yuan: -80 }, flag: { yuan_dead: true } }
    },
    {
      id: 'sanguo_caolu', date: [207, 11], title: '삼고초려',
      text: '유비가 제갈량의 초가를 세 번 찾았다. 마침내 와룡이 문을 열었다. "천하를 셋으로 나누는 계책을 드리겠습니다."',
      news: '유비가 제갈량을 세 번 찾아가 군사로 모셨다.',
      cond: s => s.world.chars.liubei ? s.world.chars.liubei.alive : true,
      world: { power: { liu: 180 }, affection: { zhugeliang: 10 }, flag: { zhuge_joined: true } }
    },
    {
      id: 'liubiao_death', date: [208, 8], title: '유표의 죽음',
      cond: s => !s.world.flags.yuan_wins_guandu,
      text: '형주목 유표가 죽었다. 아들 유종이 항복을 결정하고, 형주는 조조의 손에 떨어진다.',
      news: '유표가 죽고 형주가 조조에게 항복했다.',
      world: { alive: { liubiao: false }, owner: { xiangyang: 'cao', jiangling: 'cao', xinye: 'cao' }, power: { biao: -200, cao: 180 }, flag: { liubiao_dead: true } },
      choices: [
        {
          label: '유비를 따라 강하로 간다', hint: '유비와 함께', req: s => s.player.factionId === 'liu' || s.player.cityId === 'xiangyang',
          eff: { city: 'jiangxia', fame: 6, hp: -8, flag: { with_liubei_south: true } },
          text: '백성들이 성을 버리고 따라 나섰다. 하루에 십 리. 나는 그 느린 행렬의 맨 뒤에 섰다.'
        }
      ]
    },
    {
      id: 'chibi', date: [208, 11], title: '적벽대전',
      cond: s => !s.world.flags.yuan_wins_guandu,
      text: '조조의 20만 대군이 장강에 배를 늘어세웠다. 손권과 유비의 연합군은 5만. 강풍이 불고, 주유의 눈이 빛난다.',
      news: '조조의 대군이 장강에 집결하고 손유 연합군이 맞섰다.',
      world: { flag: { chibi: true }, troops: { jiangxia: 30000 } },
      choices: [
        {
          label: '화공을 준비한다', hint: '지력 판정 · 역사의 중심', req: s => (s.player.factionId === 'wu' || s.player.factionId === 'liu' || ['jiangxia', 'jiangling', 'jianye', 'lujiang', 'changsha'].indexOf(s.player.cityId) >= 0),
          check: { stat: 'intel', dc: 75 },
          success: { eff: { fame: 22, merit: 40, flag: { chibi_fire: true, chibi_win: true }, power: { cao: -260, wu: 160, liu: 120 }, affection: { zhouyu: 25, huanggai: 20 } }, text: '황개의 고육계, 방통의 연환계, 그리고 동남풍. 배 20척이 불타며 강이 붉게 물들었다. 조조의 천하는 강에서 멈췄다.' },
          fail: { eff: { hp: -30, fame: 6, flag: { chibi_fire_failed: true } }, text: '동남풍이 불지 않았다. 불배는 강 한가운데서 꺼졌고, 조조의 수군이 밀려왔다. 나는 겨우 배를 버리고 탈출했다.' }
        },
        {
          label: '조조의 편에 선다', hint: '위험 · 악명', req: s => s.player.factionId === 'cao' || s.player.cityId === 'xiangyang', risky: true,
          eff: { merit: 30, infamy: 12, gold: 400, flag: { chibi_cao: true }, power: { cao: 80 } },
          text: '연합군의 배를 불태우는 데 앞장섰다. 강 위에 뜬 시신을 밟고 걸었다. 이기는 것이 정의라고 배웠다.'
        },
        {
          label: '불을 끄러 나선다', hint: '역사에 저항', req: s => s.player.cityId === 'jiangxia', risky: true,
          eff: { fame: 10, infamy: 12, flag: { chibi_saved_cao: true }, power: { cao: 160, wu: -100, liu: -80 } },
          text: '불붙은 배를 끌어내고 닻을 끊었다. 조조의 수군이 살아남았다. 천하는 하나가 될 수도 있었다.'
        }
      ]
    },
    {
      id: 'zhouyu_death', date: [210, 11], title: '주유의 죽음',
      text: '주유가 강릉을 두고 유비와 다투다 병이 들었다. 서른여섯. 하늘이 너무 일찍 데려간다.',
      news: '주유가 병사했다. 손오의 큰 별이 졌다.',
      cond: s => !s.world.flags.zhouyu_saved,
      world: { alive: { zhouyu: false }, power: { wu: -80 }, flag: { zhouyu_dead: true } },
      choices: [
        {
          label: '명의를 구한다', hint: '금 300 · 판정', req: s => s.player.cityId === 'jiangling' || s.player.cityId === 'lujiang',
          check: { stat: 'intel', dc: 65 },
          success: { eff: { alive: { zhouyu: true }, flag: { zhouyu_saved: true }, gold: -300, fame: 8, affection: { zhouyu: 30 } }, text: '폐에 고인 피를 빼고 약을 먹였다. 주유는 한 달 만에 거문고를 다시 탔다. 그 소리는 오래 남았다.' },
          fail: { eff: { gold: -300 }, text: '약은 효험이 없었다. 주유는 마지막으로 강동의 노래를 부탁했다. 나는 그 노래를 아직도 기억한다.' }
        }
      ]
    },
    {
      id: 'liubei_yizhou', date: [211, 5], title: '입촉',
      text: '유장이 유비를 불러들여 장로를 막게 했다. 양 떼가 늑대에게 문을 열어준 셈이다.',
      news: '유비가 익주로 들어갔다. 유장과의 긴장이 높아진다.',
      cond: s => s.world.chars.liubei ? s.world.chars.liubei.alive : true,
      world: { flag: { liubei_yizhou: true }, power: { liu: 60 } }
    },
    {
      id: 'pangtong_death', date: [213, 7], title: '낙봉파',
      text: '봉추 방통이 낙봉파에서 매복에 걸려 죽었다. 유비는 밤새 울었다. 천하는 한 사람을 잃었다.',
      news: '방통이 낙봉파에서 전사했다.',
      cond: s => !s.world.flags.pangtong_saved,
      world: { alive: { pangtong: false }, power: { liu: -60 }, flag: { pangtong_dead: true } },
      choices: [
        {
          label: '매복을 경고한다', hint: '지력 판정', req: s => s.player.cityId === 'chengdu' || s.player.cityId === 'hanzhong' || s.player.factionId === 'liu',
          check: { stat: 'intel', dc: 72 },
          success: { eff: { alive: { pangtong: true }, flag: { pangtong_saved: true }, fame: 12, affection: { pangtong: 35, liubei: 20 } }, text: '산길의 새가 이상하게 조용했다. 나는 방통의 말고삐를 잡았다. 한 발짝 앞에서 화살이 꽂혔다.' },
          fail: { eff: { fame: 3 }, text: '경고는 닿지 않았다. 성으로 돌아온 것은 그의 말뿐이었다.' }
        }
      ]
    },
    {
      id: 'chengdu_fall', date: [214, 6], title: '성도의 함락',
      text: '유장이 항복했다. 유비가 익주를 얻고, 천하는 셋으로 나뉠 발판이 마련되었다.',
      news: '유비가 성도를 함락하고 익주를 차지했다.',
      cond: s => s.world.chars.liubei ? s.world.chars.liubei.alive : true,
      world: { owner: { chengdu: 'liu', hanzhong: 'liu' }, power: { liu: 240, yan: -200 }, alive: { liuzhang: true }, flag: { liu_yizhou: true } }
    },
    {
      id: 'hefei', date: [215, 8], title: '합비의 장료',
      text: '장료가 800명으로 손권의 10만 대군을 쳤다. 강동의 아이들은 밤에 장료의 이름을 듣고 울지 않았다.',
      news: '장료가 합비에서 손권의 대군을 격파했다.',
      world: { power: { cao: 80, wu: -90 }, flag: { zhangliao_hefei: true } }
    },
    {
      id: 'guan_yu_death', date: [219, 12], title: '맥성의 비',
      text: '관우가 번성에서 수군에 잠기고, 뒤에서 손권이 형주를 쳤다. 맥성에서 사로잡힌 관우가 사형을 기다린다.',
      news: '관우가 맥성에서 사로잡혔다. 형주가 오의 손에 떨어졌다.',
      world: { owner: { jiangling: 'wu', xiangyang: 'wu' }, power: { liu: -200, wu: 80 }, flag: { guanyu_captured: true } },
      choices: [
        {
          label: '맥성의 옥을 부순다', hint: '무력 판정 · 형주 구원', req: s => s.player.cityId === 'jiangling' || s.player.cityId === 'xiangyang' || s.player.cityId === 'jiangxia', risky: true,
          check: { stat: 'might', dc: 82 },
          success: { eff: { alive: { guanyu: true }, flag: { guanyu_saved: true }, fame: 26, merit: 40, infamy: 6, hp: -34, power: { liu: 120, wu: -80 } }, text: '밤에 옥문을 부수고 들어갔다. 관우는 피투성이로 나를 보았다. "네가 왔는가." 그 목소리는 아직 젊었다.' },
          fail: { eff: { hp: -40, fame: 5 }, text: '옥문은 열리지 않았다. 새벽에 북소리가 멈췄고, 성 안의 사람들이 고개를 숙였다.' }
        },
        {
          label: '관우의 가족을 구한다', hint: '명성 · 유비의 은혜', req: s => s.player.cityId === 'jiangling' || s.player.cityId === 'xiangyang',
          eff: { fame: 12, affection: { liubei: 25, guanyu: 10 }, flag: { guanyu_family_saved: true }, hp: -18 },
          text: '성문이 닫히기 전에 관우의 가족을 빼냈다. 장군은 끝내 돌아오지 않았지만, 그의 아이들은 살아남았다.'
        }
      ]
    },
    {
      id: 'guanyu_died', date: [220, 1], title: '관우의 죽음',
      text: '맥성에서 관우와 관평이 참수되었다. 유비는 이를 듣고 피를 토했다.',
      news: '관우가 참수되었다. 유비가 복수를 다짐했다.',
      cond: s => !s.world.flags.guanyu_saved,
      world: { alive: { guanyu: false, guanping: false }, power: { liu: -80 } }
    },
    {
      id: 'gongsun_death', date: [199, 3], title: '공손찬의 몰락',
      text: '원소의 대군 앞에 공손찬이 역경루에 틀어박혔다. 불길이 탑을 삼키고, 백마의 기병은 마지막까지 주인을 지켰다.',
      news: '공손찬이 원소에게 패해 자결했다. 하북이 원소의 손에 들어갔다.',
      world: { alive: { gongsunzan: false }, owner: { beiping: 'yuan' }, power: { gongsun: -150, yuan: 80 }, flag: { gongsun_dead: true } }
    },
    {
      id: 'ye_fall', date: [204, 8], title: '업의 함락',
      text: '조조의 군이 업을 함락했다. 원소의 아들들은 서로를 죽이고, 하북의 부는 조조의 창고로 옮겨졌다.',
      news: '조조가 업을 함락하고 하북을 평정했다.',
      cond: s => !s.world.flags.yuan_wins_guandu,
      world: { owner: { ye: 'cao', julu: 'cao', pingyuan: 'cao', beihai: 'cao' }, power: { cao: 160, yuan: -160 }, flag: { cao_hebei: true } }
    },
    {
      id: 'hanzhong_battle', date: [219, 5], title: '한중의 주인',
      text: '황충이 정군산에서 하후연을 베었다. 유비가 한중을 차지하고 한중왕을 칭한다.',
      news: '황충이 하후연을 베고 유비가 한중을 차지했다.',
      cond: s => s.world.chars.liubei ? s.world.chars.liubei.alive : false,
      world: { alive: { xiahouyuan: false }, owner: { hanzhong: 'liu' }, power: { liu: 90, cao: -90 }, flag: { liu_hanzhong: true } }
    },
    {
      id: 'chibi_aftermath', date: [209, 1], title: '형주의 분할',
      text: '조조는 북으로 물러나고, 주유는 강릉을, 유비는 형주 남부를 차지했다. 승자는 셋, 땅은 하나.',
      news: '적벽 이후 형주가 조조·유비·손오로 나뉘었다.',
      cond: s => s.world.flags.chibi_win,
      world: { owner: { jiangling: 'wu', jiangxia: 'wu', changsha: 'liu', xinye: 'liu', xiangyang: 'cao' }, power: { wu: 80, liu: 60 }, flag: { jingzhou_split: true } }
    },
    {
      id: 'chibi_alt_win', date: [209, 2], title: '강남의 항복',
      text: '불이 꺼지고 조조의 수군이 살아남았다. 형주 남부의 성들이 잇달아 성문을 열었다. 천하의 균형이 한쪽으로 기운다.',
      news: '조조가 형주 전역을 장악했다.',
      cond: s => s.world.flags.chibi_saved_cao || s.world.flags.chibi_cao,
      world: { owner: { jiangling: 'cao', jiangxia: 'cao', changsha: 'cao' }, power: { cao: 200, wu: -120, liu: -100 }, flag: { cao_south: true } }
    },
    {
      id: 'yuan_unifies', date: [206, 3], title: '하북의 승리',
      text: '원소의 군이 허창으로 들어섰다. 조조는 남으로 물러나고, 하북의 깃발이 중원을 덮었다. 역사가 다른 길로 접어든다.',
      news: '원소가 중원을 장악했다. 조조가 남으로 물러났다.',
      cond: s => s.world.flags.yuan_wins_guandu,
      world: { owner: { xuchang: 'yuan', chenliu: 'yuan', luoyang: 'yuan' }, power: { yuan: 220, cao: -120 }, flag: { yuan_hegemony: true } }
    },
    {
      id: 'caocao_death', date: [220, 3], title: '조조의 죽음',
      text: '조조가 낙양에서 숨을 거두었다. 육십육 세. 난세의 최강자가 마지막까지 "아들아"를 불렀다고 한다.',
      news: '조조가 낙양에서 병사했다. 조비가 뒤를 잇는다.',
      world: { alive: { caocao: false }, power: { cao: -120 }, leader: { cao: 'caopi' }, flag: { caocao_dead: true } }
    },
    {
      id: 'han_end', date: [220, 12], title: '한실의 종말',
      text: '조비가 헌제로부터 선양을 받아 위를 세웠다. 400년 한실이 막을 내렸다.',
      news: '조비가 황제에 올라 위를 세웠다. 한이 멸망했다.',
      cond: s => s.world.flags.caocao_dead,
      world: { owner: { luoyang: 'cao', xuchang: 'cao', changan: 'cao' }, power: { cao: 100, han: -300 }, flag: { han_ended: true } }
    },
    {
      id: 'liubei_emperor', date: [221, 4], title: '촉한의 건국',
      text: '유비가 성도에서 황제를 칭했다. 한실의 후손이라는 이름으로, 그러나 실은 슬픔과 복수를 위해.',
      news: '유비가 촉한을 세우고 황제를 칭했다.',
      cond: s => s.world.chars.liubei ? s.world.chars.liubei.alive : false,
      world: { power: { liu: 80 }, flag: { shu_founded: true } }
    },
    {
      id: 'zhangfei_death', date: [221, 7], title: '장비의 죽음',
      text: '장비가 관우의 복수를 준비하다 부하에게 목이 잘렸다. 유비의 두 형제가 모두 사라졌다.',
      news: '장비가 부하에게 암살되었다.',
      world: { alive: { zhangfei: false }, power: { liu: -60 } }
    },
    {
      id: 'yiling', date: [222, 6], title: '이릉대전',
      text: '유비의 7만 대군이 이릉에 진을 쳤다. 육손은 700리를 후퇴하며 불을 기다렸다. 여름바람이 불었다.',
      news: '유비와 손권이 이릉에서 결전을 벌였다.',
      cond: s => s.world.chars.liubei ? s.world.chars.liubei.alive : false,
      choices: [
        {
          label: '육손의 화공을 돕는다', hint: '오군 · 큰 공적', req: s => s.player.factionId === 'wu' || s.player.cityId === 'jiangxia' || s.player.cityId === 'jiangling',
          eff: { fame: 18, merit: 35, flag: { yiling_wu: true }, power: { liu: -200, wu: 100 } },
          text: '여름 바람을 타고 불이 700리를 달렸다. 유비는 겨우 백제성으로 달아났다. 나는 그 불빛을 등지고 서 있었다.'
        },
        {
          label: '유비를 구한다', hint: '촉 · 위험', req: s => s.player.factionId === 'liu' || s.player.cityId === 'chengdu', risky: true,
          eff: { fame: 12, hp: -30, affection: { liubei: 30 }, flag: { yiling_liu_saved: true } },
          text: '불길 속으로 말을 몰아 유비를 끌어냈다. 그는 내 어깨에 기대어 울었다. "내가 미쳤었소."'
        }
      ],
      world: { flag: { yiling_fire: true } }
    },
    {
      id: 'liubei_death', date: [223, 4], title: '유비의 죽음',
      text: '유비가 백제성에서 죽었다. 제갈량에게 "아들을 부탁한다"고 했다. 와룡은 고개를 숙였다.',
      news: '유비가 백제성에서 병사했다.',
      world: { alive: { liubei: false }, power: { liu: -80 }, leader: { liu: 'liushan' }, flag: { liubei_dead: true } }
    },
    {
      id: 'nanman', date: [225, 5], title: '남만 평정',
      text: '제갈량이 남만의 맹획을 일곱 번 사로잡고 일곱 번 놓아주었다. 남방이 마음을 열었다.',
      news: '제갈량이 남만을 평정했다.',
      cond: s => s.world.chars.zhugeliang ? s.world.chars.zhugeliang.alive : false,
      world: { power: { liu: 60 }, flag: { nanman: true } }
    },
    {
      id: 'qishan', date: [228, 2], title: '출사표',
      text: '제갈량이 출사표를 올리고 기산으로 나아갔다. 촉한의 마지막 꿈이 시작된다.',
      news: '제갈량이 북벌을 시작했다.',
      cond: s => s.world.chars.zhugeliang ? s.world.chars.zhugeliang.alive : false,
      world: { flag: { northern_expedition: true }, power: { liu: 40, cao: -40 } }
    },
    {
      id: 'wuzhangyuan', date: [234, 8], title: '오장원의 별',
      text: '제갈량이 오장원의 진중에서 죽었다. 오십사 세. 별 하나가 떨어졌고, 사마의는 산천을 돌아보며 말했다. "천하의 기재였다."',
      news: '제갈량이 오장원에서 병사했다.',
      world: { alive: { zhugeliang: false }, power: { liu: -120 }, flag: { zhuge_dead: true } }
    },
    {
      id: 'gaopingling', date: [249, 2], title: '고평릉의 변',
      text: '사마의가 병을 핑계로 조상을 속이고 궁궐을 장악했다. 위의 실권이 사마씨에게 넘어갔다.',
      news: '사마의가 고평릉에서 조상을 제거하고 정권을 장악했다.',
      cond: s => s.year >= 245,
      world: { power: { cao: -100 }, flag: { sima_coup: true }, leader: { cao: 'simayi' } }
    },
    {
      id: 'shu_fall', date: [263, 11], title: '촉의 멸망',
      text: '등애가 음평의 험한 길을 넘어 성도로 들어왔다. 유선이 항복했고, 촉한은 43년 만에 끝났다.',
      news: '등애가 성도를 함락했다. 촉이 멸망했다.',
      cond: s => s.year >= 260,
      world: { owner: { chengdu: 'cao', hanzhong: 'cao' }, power: { liu: -400, cao: 100 }, flag: { shu_ended: true } }
    },
    {
      id: 'jin_founded', date: [265, 12], title: '진의 건국',
      text: '사마염이 위의 선양을 받아 진을 세웠다. 삼국의 피가 마침내 하나의 강으로 모인다.',
      news: '사마염이 진을 세웠다.',
      world: { flag: { jin_founded: true }, power: { cao: 200 } }
    },
    {
      id: 'wu_fall', date: [280, 3], title: '천하통일',
      text: '진의 수군이 장강을 건너 건업에 닿았다. 손호는 항복했고, 100년의 분열이 끝났다.',
      news: '진이 오를 멸망시키고 천하를 통일했다.',
      cond: s => s.world.flags.jin_founded,
      world: { owner: { jianye: 'cao', wujun: 'cao', kuaiji: 'cao' }, flag: { jin_unified: true } }
    }
  ];

  /* ---------------- 실존 인물 프리셋 ---------------- */
  D.presets = [
    {
      id: 'caocao', charId: 'caocao', name: '조조', year: 190, month: 2, faction: 'cao', city: 'chenliu',
      path: 'lord', rank: 6, title: '군주', gold: 2500, food: 140, troops: 3000, morale: 75, fame: 35, infamy: 5,
      items: ['yitian'], loves: [['xiahoudun', 55], ['xiahouyuan', 45], ['dianwei', 45], ['guojia', 35], ['xunyu', 40]],
      tagline: '천자를 끼고 제후를 명한다', difficulty: '보통',
      intro: '진류의 관아. 서른여섯의 나이에 나는 내 이름의 군대를 가졌다. 아버지의 원수는 아직 갚지 못했고, 천하는 여전히 어지럽다. 그러나 이제, 내가 이 난세의 주인이 될 차례다.'
    },
    {
      id: 'liubei', charId: 'liubei', name: '유비', year: 194, month: 12, faction: 'liu', city: 'xiapi',
      path: 'lord', rank: 6, title: '군주', gold: 1200, food: 90, troops: 2500, morale: 80, fame: 45, infamy: 0,
      items: [], loves: [['guanyu', 85], ['zhangfei', 85], ['zhaoyun', 35], ['mifuren', 45]],
      tagline: '눈물과 신의로 사람을 모은다', difficulty: '어려움',
      intro: '도겸의 관을 붙들고 나는 울었다. 그는 죽으면서 서주를 내게 맡겼다. 돗자리를 짜던 내가 성 하나의 주인이 되었다. 이 성을 지킬 수 있을까. 이 사람들을 지킬 수 있을까.'
    },
    {
      id: 'guanyu', charId: 'guanyu', name: '관우', year: 201, month: 1, faction: 'liu', city: 'xinye',
      path: 'officer', rank: 4, title: '편장군', gold: 600, food: 60, troops: 1500, morale: 85, fame: 55, infamy: 0,
      items: ['qinglong'], loves: [['liubei', 90], ['zhangfei', 80], ['caocao', -25], ['huangzhong', 20]],
      tagline: '푸른 용의 칼, 의절의 화신', difficulty: '어려움',
      intro: '신야의 성벽에 바람이 분다. 형님은 조조에게 쫓겨 이 작은 성에 몸을 붙였다. 나는 그 곁에 있다. 내 칼은 오직 한 사람을 위한 것이다. 오늘도 나는 서쪽을 본다.'
    },
    {
      id: 'zhangfei', charId: 'zhangfei', name: '장비', year: 201, month: 1, faction: 'liu', city: 'xinye',
      path: 'officer', rank: 3, title: '중랑장', gold: 400, food: 55, troops: 1200, morale: 85, fame: 40, infamy: 8,
      items: ['zhangba'], loves: [['liubei', 85], ['guanyu', 80]],
      tagline: '만인지적, 그러나 술을 이기지 못한다', difficulty: '어려움',
      intro: '형님이 작은 성에 들어앉아 서쪽을 본다. 나는 그 앞을 지킨다. 내 창 하나면 만 명도 지나가지 못한다. 다만... 이 술 냄새가 오늘따라 나를 흔든다.'
    },
    {
      id: 'zhaoyun', charId: 'zhaoyun', name: '조운', year: 201, month: 1, faction: 'liu', city: 'xinye',
      path: 'officer', rank: 2, title: '교위', gold: 300, food: 40, troops: 800, morale: 80, fame: 25, infamy: 0,
      items: [], loves: [['liubei', 45], ['guanyu', 25], ['zhangfei', 20]],
      tagline: '백룡의 창, 흔들리지 않는 충절', difficulty: '매우 어려움',
      intro: '신야에 와서 처음 맞는 겨울이다. 공손찬은 죽었고, 나는 유비를 찾아왔다. 이 사람이 세상을 바꿀 수 있을지는 아직 모른다. 그러나 그의 눈을 보면, 목숨을 걸 만하다는 생각이 든다.'
    },
    {
      id: 'lvbu', charId: 'lvbu', name: '여포', year: 195, month: 7, faction: 'lu', city: 'xiapi',
      path: 'lord', rank: 6, title: '군주', gold: 900, food: 70, troops: 4000, morale: 70, fame: 30, infamy: 38,
      items: ['fangtian', 'chitu'], loves: [['diaochan', 70], ['chengong', 35], ['gaoshun', 30], ['liubei', -30]],
      tagline: '천하무쌍, 그러나 마음이 너무 쉽게 바뀐다', difficulty: '보통',
      intro: '하비성의 깃발이 바람에 펄럭인다. 나는 천하에서 가장 강한 사내다. 그러나 나를 따르는 자는 적고, 나를 의심하는 자는 많다. 초선이 내 어깨에 기대어 말했다. "이번엔 지키세요."'
    },
    {
      id: 'sunjian', charId: 'sunjian', name: '손견', year: 190, month: 3, faction: 'wu', city: 'changsha',
      path: 'lord', rank: 6, title: '군주', gold: 2000, food: 100, troops: 3000, morale: 80, fame: 32, infamy: 2,
      items: [], loves: [['sunce', 70], ['zhouyu', 30], ['chengpu', 45], ['huanggai', 40]],
      tagline: '강동의 호랑이', difficulty: '보통',
      intro: '낙양으로 가는 길이 열렸다. 동탁이 천자를 욕보이고 궁궐을 태웠다. 내 칼이 그를 벌할 것이다. 장사의 물안개가 걷히면, 강동의 호랑이가 무엇을 하는지 세상이 알게 될 것이다.'
    },
    {
      id: 'dongzhuo', charId: 'dongzhuo', name: '동탁', year: 189, month: 6, faction: 'dong', city: 'luoyang',
      path: 'lord', rank: 6, title: '군주', gold: 8000, food: 300, troops: 12000, morale: 75, fame: 28, infamy: 45,
      items: [], loves: [['lvbu', 35], ['lijue', 45], ['guosi', 45], ['wangyun', -20]],
      tagline: '천자를 쥔 폭군, 아니면 새 왕조의 창시자', difficulty: '매우 어려움',
      intro: '낙양의 궁궐은 내 발 아래 있다. 천자는 내 손안의 새끼 새와 같다. 그러나 이 자리에는 칼이 늘 따를 것이다. 반동탁 연합의 깃발이 모이고 있다. 나는 이 모든 것을 꺾을 수 있을까.'
    },
    {
      id: 'yuanshao', charId: 'yuanshao', name: '원소', year: 190, month: 3, faction: 'yuan', city: 'ye',
      path: 'lord', rank: 6, title: '군주', gold: 3500, food: 200, troops: 6000, morale: 70, fame: 40, infamy: 2,
      items: [], loves: [['tianfeng', 35], ['jushou', 30], ['yanliang', 40], ['wenchou', 40], ['caocao', -20]],
      tagline: '사세삼공의 명문, 하북의 패자', difficulty: '쉬움',
      intro: '하북의 업, 곡식 창고가 넘친다. 사세삼공의 가문에 걸맞은 군세를 가졌다. 그러나 맹주로서의 자리는 늘 불안하다. 결단의 순간, 나는 반 박자 늦는다는 말을 들었다. 이번에는 다를까.'
    }
  ];

  /* ---------------- 시작 도시별 첫 장면 ---------------- */
  D.openingLines = {
    luoyang: '낙양의 봄은 금빛이었다. 궁궐의 기와가 해를 받아 눈이 부셨고, 그 아래 거리에는 굶주린 자들이 누워 있었다. 184년, 세상이 뒤집히기 직전이었다.',
    changan: '장안의 성벽은 두꺼웠다. 서쪽에서 부는 바람은 모래를 실어 왔고, 사람들은 그 바람에 등을 돌리고 살았다.',
    ye: '하북의 업은 부유했다. 곡식 창고가 넘치고, 말발굽 소리가 밤낮으로 그치지 않았다. 누군가는 이 부를 탐할 것이다.',
    xuchang: '허창의 들판은 끝이 없었다. 곡식이 익으면 세상이 배부르고, 곡식이 썩으면 세상이 굶주린다.',
    chengdu: '성도의 안개는 달콤했다. 사방의 산이 세상을 막아주고, 비단과 소금이 흘러넘쳤다.',
    xiapi: '하비의 물길에는 배가 가득했다. 서주의 비단은 천하에서 가장 곱다고 했다.',
    jianye: '건업의 강바람은 아직 차가웠다. 강 건너에는 아무것도 없고, 이쪽에는 모든 것이 있었다.',
    wuwei: '무위의 바람은 칼날 같았다. 서량의 말들이 울부짖고, 모래 위에 발자국이 남았다.',
    default: '184년 봄, 하늘은 낮고 땅은 넓었다. 세상은 곧 뒤집힐 것이고, 나는 아직 아무것도 아니었다.'
  };

  /* ---------------- 인물 대사 ---------------- */
  D.greetings = [
    '그대의 이름을 들은 적이 있소. 난세에 이름이란, 칼날 위의 등불 같은 것.',
    '세상이 이 모양인데, 무엇을 하려는가?',
    '사람을 보는 눈이 있군. 허나 눈만으로는 살아남지 못하지.',
    '이 난세에 곁에 둘 사람이 필요하오. 그대가 될 수 있겠소?',
    '하늘은 죽었다지만, 나는 아직 살아 있소.',
    '한 번의 선택이 백 년을 바꾸기도 하지. 신중하시오.',
    '그대의 눈에는 아직 희망이 남아 있군. 부럽소.',
    '칼은 잘 쓰는 자보다, 칼을 넣을 줄 아는 자가 오래 산다오.',
    '천하를 논하려면 먼저 밥을 먹어야 하지. 앉으시오.',
    '나는 사람을 값으로 매기지 않소. 다만... 값을 아는 사람은 좋아하오.'
  ];
  D.hostileLines = [
    '여기서 다시 만나면, 그때는 칼을 뽑겠소.',
    '그대가 한 일을 잊지 않겠소.',
    '천하에 원한은 오래 남는 법이지.',
    '나를 배신한 자는 반드시 갚는다.'
  ];

  /* ---------------- 이벤트 공용 텍스트 ---------------- */
  D.rankNames = ['재야', '군관', '교위', '중랑장', '편장군', '사마', '대장군', '태수', '도독', '군주'];
  D.pathNames = {
    wanderer: '재야', merchant: '상인', knight: '협객', bandit: '도적',
    officer: '장수', governor: '태수', lord: '군주'
  };

  global.DATA = D;
})(window);
