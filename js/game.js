{
  /* ---------- ឧបករណ៍ជំនួយ ---------- */
  const $ = (i) => document.getElementById(i),
    R = Math.random,
    PI = Math.PI,
    { sin, cos, abs, min, max, hypot, atan2, floor, round } = Math;
  const km = (n) => String(n).replace(/\d/g, (d) => '០១២៣៤៥៦៧៨៩'[d]);
  const riel = (n) =>
    km(
      round(n)
        .toString()
        .replace(/\B(?=(\d{3})+$)/g, ','),
    ) + '៛';
  const cl = (v, a, b) => max(a, min(b, v)),
    pick = (a) => a[floor(R() * a.length)];
  const has = Object.hasOwn;
  // លេខពីក្រៅ (ម៉ាស៊ីនមេ ឬមិត្ត) ត្រូវស្ថិតក្នុងព្រំដែនជានិច្ច
  const num = (v, a = 0, b = 1e12) => (typeof v === 'number' && v === v ? cl(v, a, b) : a);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const touch = matchMedia('(pointer:coarse)').matches;
  const FONT = '"Kantumruy Pro","Khmer OS","Noto Sans Khmer",sans-serif';

  /* ---------- ទិន្នន័យហ្គេម ---------- */
  const WW = 1280,
    WH = 960,
    HZ = 200,
    TL = 66,
    FX = 640,
    FY = 580,
    DAY = 65,
    NIGHT = 75,
    GOAL = 15;
  // DAY, NIGHT = រយៈពេលជាវិនាទី · GOAL = ចំនួនយប់ដើម្បីឈ្នះ · LAND = ទំហំដី [ជួរឈរ, ជួរដេក]
  const LAND = [
    [4, 3],
    [5, 4],
    [6, 4],
    [7, 5],
  ];
  // ដំណាំ៖ n ឈ្មោះ · c ថ្លៃពូជ · s តម្លៃលក់ · g វិនាទីលូតលាស់ · d ថ្ងៃដែលចេញលក់ពូជ
  const CROP = {
    rice: { n: 'ស្រូវ', c: 100, s: 350, g: 14, d: 1 },
    corn: { n: 'ពោត', c: 300, s: 850, g: 24, d: 1 },
    pump: { n: 'ល្ពៅ', c: 800, s: 2000, g: 38, d: 2 },
    melon: { n: 'ឪឡឹក', c: 1800, s: 4100, g: 56, d: 4 },
    pepper: { n: 'ម្រេចកំពត', c: 4000, s: 8400, g: 80, d: 6 },
  };
  // អាវុធ៖ p តម្លៃ · d កម្លាំង · cd វិនាទីរង់ចាំ · r ចម្ងាយ · arc មុំកាប់ · v ល្បឿនគ្រាប់ · pel ចំនួនគ្រាប់ · pierce ទម្លុះបានប៉ុន្មានក្បាល · pw របារកម្លាំងក្នុងផ្សារ
  const WEP = {
    stick: { n: 'ដំបង', p: 0, d: 1.3, cd: 0.42, r: 54, arc: 1.2, pw: 12, t: 'អាវុធដំបូងរបស់ពូសុខ' },
    sling: { n: 'ចំពាមកៅស៊ូ', p: 4000, d: 1.8, cd: 0.48, r: 330, v: 430, pw: 20, t: 'បាញ់ពីចម្ងាយ ល្អសម្រាប់ដេញចាប' },
    sword: { n: 'ដាវ', p: 10000, d: 3.8, cd: 0.4, r: 64, arc: 1.5, pw: 40, t: 'កាប់ត្រូវសត្វច្រើនក្បាលក្នុងមួយដៃ' },
    bow: {
      n: 'ស្នា',
      p: 35000,
      d: 7.5,
      cd: 0.75,
      r: 430,
      v: 580,
      pierce: 3,
      pw: 58,
      t: 'ព្រួញទម្លុះសត្វបាន ៣ ក្បាល',
    },
    gun: {
      n: 'កាំភ្លើង',
      p: 95000,
      d: 3.6,
      cd: 0.7,
      r: 350,
      v: 780,
      pel: 6,
      pw: 82,
      t: 'បាញ់គ្រាប់រាយ កាន់តែជិតកាន់តែខ្លាំង',
    },
    gold: { n: 'ដាវមាស', p: 300000, d: 15, cd: 0.36, r: 84, arc: 2, pw: 100, t: 'ដាវបុរាណ វែង និងខ្លាំងជាងគេ' },
  };
  // សត្វ៖ hp ឈាម · v ល្បឿន · eat ល្បឿនស៊ី · full ស៊ីប៉ុន្មានឡូត៍ទើបឆ្អែត · dmg កម្លាំងបុក · b រង្វាន់ · br កម្លាំងបំបែករបង · c ទម្ងន់ក្នុងមួយរលក
  const ANI = {
    bird: { n: 'ចាប', hp: 1, v: 95, eat: 5, full: 1, b: 60, fly: 1, r: 12, c: 1, br: 0 },
    rat: { n: 'កណ្ដុរ', hp: 2.5, v: 78, eat: 6, full: 1, b: 100, r: 14, c: 1, br: 2 },
    monkey: { n: 'ស្វា', hp: 5, v: 98, eat: 0, full: 1, b: 250, r: 17, c: 2, br: 2.5 },
    boar: { n: 'ជ្រូកព្រៃ', hp: 14, v: 62, eat: 11, full: 3, dmg: 12, b: 600, r: 24, c: 4, br: 8 },
    buff: { n: 'ក្របីព្រៃ', hp: 36, v: 50, eat: 16, full: 4, dmg: 18, b: 1500, r: 32, c: 8, br: 14 },
    eleph: { n: 'ដំរី', hp: 125, v: 36, eat: 36, full: 8, dmg: 26, b: 7000, r: 46, c: 20, br: 32 },
  };
  // FROM = សត្វចាប់ផ្ដើមមកពីយប់ទីប៉ុន្មាន · FHP = ឈាមរបងតាមកម្រិត
  const FROM = { bird: 1, rat: 1, monkey: 2, boar: 3, buff: 6 };
  const FHP = [0, 16, 45, 120];
  const FN = ['', 'របងឬស្សី', 'របងឈើ', 'កំពែងថ្មបាយក្រៀម'];
  // របស់ការពារ និងរបស់ចម្ការ៖ max ចំនួនច្រើនបំផុត · n ឈ្មោះ · t ពណ៌នា · p តម្លៃតាមកម្រិត
  const DEF = [
    {
      id: 'fence',
      max: 3,
      n: (l) => FN[min(3, l + 1)],
      t: (l) =>
        ['ទប់សត្វជើងគោក តែស្វាឡើងរំលងបាន', 'រឹងជាងមុន ស្វាឡើងមិនរួច', 'រឹងមាំបំផុត ដំរីក៏បំបែកយូរដែរ', 'របងល្អបំផុតហើយ'][l],
      p: (l) => [5000, 25000, 110000][l],
    },
    { id: 'fix', n: () => 'ជួសជុលរបង', t: () => 'ធ្វើឲ្យរបងដូចថ្មីវិញ' },
    {
      id: 'scare',
      max: 4,
      n: () => 'ទីងមោង',
      t: () => 'ចាបមិនហ៊ានចុះក្បែរ សត្វផ្សេងដើរយឺត',
      p: (l) => 3000 + l * 2000,
    },
    { id: 'trap', max: 8, n: () => 'អន្ទាក់', t: () => 'ចាប់សត្វឲ្យជាប់ ៣ វិនាទី ប្រើបានម្ដង', p: () => 1000 },
    { id: 'dog', max: 3, n: () => 'ឆ្កែយាម', t: () => 'ដេញខាំសត្វដោយខ្លួនឯង', p: (l) => 18000 + l * 22000 },
    { id: 'tower', max: 2, n: () => 'ប៉មយាម', t: () => 'អ្នកយាមបាញ់ព្រួញជួយពូសុខ', p: (l) => 60000 + l * 70000 },
  ];
  const FARM = [
    {
      id: 'land',
      max: 3,
      n: () => 'ពង្រីកដី',
      t: (l) => (l < 3 ? `ដីដាំធំជាងមុន៖ ${km(LAND[l + 1][0] * LAND[l + 1][1])} ឡូត៍` : 'ដីធំបំផុតហើយ'),
      p: (l) => [12000, 45000, 150000][l],
    },
    {
      id: 'shoes',
      max: 3,
      n: () => 'ស្បែកជើងផ្ទាត់',
      t: () => 'ដើរ និងរត់លឿនជាងមុន',
      p: (l) => [8000, 30000, 80000][l],
    },
    { id: 'med', n: () => 'ថ្នាំបុរាណ', t: () => 'ព្យាបាលឈាមឲ្យពេញវិញ', p: () => 2000 },
    { id: 'life', n: () => 'ជីវិតបន្ថែម', t: () => 'មានជីវិតបានច្រើនបំផុត ៥', p: () => 30000 },
  ];

  // ទិន្នន័យពេលចាប់ផ្ដើមហ្គេមថ្មី (លុយ ជីវិត ឈាម ...)
  const fresh = () => ({
    v: 1,
    day: 1,
    ph: 'day',
    t: 0,
    money: 3000,
    lives: 3,
    hp: 100,
    seed: 'rice',
    wep: 'stick',
    own: ['stick'],
    inv: { rice: 0, corn: 0, pump: 0, melon: 0, pepper: 0 },
    price: { rice: 1, corn: 1, pump: 1, melon: 1, pepper: 1 },
    land: 0,
    plots: Array.from({ length: 12 }, () => ({ c: '', g: 0, w: 0, h: 20 })),
    fence: 0,
    fhp: [],
    scare: 0,
    trap: 0,
    dog: 0,
    tower: 0,
    shoes: 0,
    tut: 0,
    chased: 0,
    earned: 0,
    won: 0,
  });
  let S = fresh(),
    mode = 'title',
    clock = 0,
    nf = 0;

  /* ---------- គូររូប ---------- */
  const C = $('c'),
    g = C.getContext('2d');
  let X = g;
  const PC = {};
  const el = (x, y, a, b, f, r = 0) => {
    X.beginPath();
    X.ellipse(x, y, a, b, r, 0, 7);
    X.fillStyle = f;
    X.fill();
  };
  const rr = (x, y, w, h, r, f) => {
    X.beginPath();
    X.roundRect(x, y, w, h, r);
    X.fillStyle = f;
    X.fill();
  };
  const ln = (p, w, c) => {
    X.beginPath();
    p.forEach((q, i) => (i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])));
    X.lineWidth = w;
    X.strokeStyle = c;
    X.lineCap = X.lineJoin = 'round';
    X.stroke();
  };
  const pa = (d, f, s, w) => {
    const p = PC[d] || (PC[d] = new Path2D(d));
    if (f) {
      X.fillStyle = f;
      X.fill(p);
    }
    if (s) {
      X.strokeStyle = s;
      X.lineWidth = w || 2;
      X.lineCap = X.lineJoin = 'round';
      X.stroke(p);
    }
  };
  const at = (x, y, fn, sx = 1, sy = sx, r = 0) => {
    X.save();
    X.translate(x, y);
    if (r) X.rotate(r);
    X.scale(sx, sy);
    fn();
    X.restore();
  };
  const shade = (rx, ry = rx * 0.32) => el(0, 0, rx, ry, '#12300f44');

  function weapon(k) {
    if (k === 'stick') {
      ln(
        [
          [-6, 0],
          [32, 0],
        ],
        5.5,
        '#6b3f1e',
      );
      ln(
        [
          [-5, -1],
          [30, -1.4],
        ],
        1.6,
        '#a8713c',
      );
    } else if (k === 'sword' || k === 'gold') {
      const G = k === 'gold';
      ln(
        [
          [-8, 0],
          [6, 0],
        ],
        5,
        G ? '#7d101d' : '#3b2115',
      );
      pa(
        G ? 'M7,-4 L36,-7 Q48,-8 54,-15 Q52,1 34,4 L7,4Z' : 'M7,-3 L30,-5 Q38,-6 43,-11 Q42,1 28,3 L7,3Z',
        G ? '#ffc93c' : '#cfd8de',
      );
      pa(
        G
          ? 'M7,-4 L36,-7 Q48,-8 54,-15 Q48,-5 34,-3 L7,-1Z'
          : 'M7,-3 L30,-5 Q38,-6 43,-11 Q38,-3 28,-1 L7,0Z',
        G ? '#fff0b0' : '#ffffff',
      );
      rr(5, -6, 4, 12, 2, G ? '#d99612' : '#c79a2f');
    } else if (k === 'sling') {
      ln(
        [
          [-5, 0],
          [9, 0],
        ],
        5,
        '#7a4a24',
      );
      ln(
        [
          [9, 0],
          [19, -8],
        ],
        4,
        '#8f5a2d',
      );
      ln(
        [
          [9, 0],
          [19, 8],
        ],
        4,
        '#8f5a2d',
      );
      ln(
        [
          [19, -8],
          [4, -2],
          [19, 8],
        ],
        1.8,
        '#c22a3a',
      );
      rr(1, -4, 5, 5, 1, '#3b2115');
    } else if (k === 'bow') {
      ln(
        [
          [-8, 1],
          [28, 0],
        ],
        5,
        '#7a4a24',
      );
      pa('M22,-19 Q33,0 22,19', 0, '#4d2b12', 4);
      ln(
        [
          [22, -19],
          [8, 0],
          [22, 19],
        ],
        1.3,
        '#f3ead2',
      );
      ln(
        [
          [8, -1],
          [34, -1],
        ],
        2,
        '#e8d6a8',
      );
      pa('M34,-4 L40,-1 L34,2Z', '#9aa4ab');
    } else if (k === 'gun') {
      pa('M-14,-1 L4,-4 L14,-4 L14,3 L4,3 L-13,9Z', '#7a4320');
      pa('M-14,-1 L4,-4 L14,-4 L14,-2 L4,-2 L-13,2Z', '#a8683a');
      ln(
        [
          [10, -3],
          [42, -3],
        ],
        4,
        '#3a4048',
      );
      ln(
        [
          [12, -4.4],
          [41, -4.4],
        ],
        1.3,
        '#8b959e',
      );
      rr(7, 2, 5, 4, 2, '#2a2e34');
    }
  }
  // ពណ៌ក្រមារបស់អ្នកលេងម្នាក់ៗ
  const KR = [
    ['#c22a3a', '#d43c4b'],
    ['#2467b5', '#3f82d1'],
    ['#2f8a3c', '#4aa757'],
    ['#8a3fa8', '#a45cc2'],
  ];
  function farmer(t, mv, wp, ang, big, wr = 0, kr = KR[0]) {
    const s = mv ? sin(t * 13) : 0,
      b = mv ? abs(s) * 2 : sin(t * 2.4) * 0.7;
    ln(
      [
        [-5, -14],
        [-5 + s * 6, -3],
      ],
      7.5,
      '#1d3156',
    );
    ln(
      [
        [5, -14],
        [5 - s * 6, -3],
      ],
      7.5,
      '#294679',
    );
    el(-3 + s * 6, -1.5, 5.5, 3, '#a8683c');
    el(7 - s * 6, -1.5, 5.5, 3, '#c98a56');
    X.save();
    X.translate(0, -b);
    ln(
      [
        [-8, -29],
        [-13, -19],
      ],
      6.5,
      '#d8dfe2',
    );
    el(-13, -17, 3.6, 3.6, '#a8683c');
    pa('M-11,-33 Q0,-38 11,-33 L12,-12 Q0,-8 -12,-12Z', '#f6f8f7');
    pa('M-11,-33 L-3,-35 Q-6,-20 -4,-10 L-12,-12Z', '#cdd9dc');
    // ក្រមា
    pa('M-12,-16 Q0,-11 12,-16 L12,-11 Q0,-6 -12,-11Z', kr[0]);
    pa('M-9,-37 Q2,-27 11,-36 L12,-30 Q2,-21 -11,-31Z', kr[0]);
    pa('M3,-28 L10,-29 L11,-15 L5,-14Z', kr[1]);
    pa(
      'M-7,-32 L-5,-27 M-2,-30 L-1,-25 M4,-29 L5,-15 M8,-29 L8.6,-15 M3.6,-24 L10.4,-25 M4.4,-19 L10.8,-20 M-6,-14 L-6,-9.5 M0,-13 L0,-8 M6,-14 L6,-9.5',
      0,
      '#ffffffcc',
      1.3,
    );
    el(1, -44, 11.5, 10.5, '#c98a56');
    pa('M-10.5,-45 Q-10,-34 1,-33.6 Q-5,-38 -5,-47Z', '#a8683c');
    el(-9, -43, 2.6, 3.4, '#a8683c');
    el(3.4, -43.6, 1.7, 2.2, '#2a1408');
    el(9, -43.6, 1.5, 2.2, '#2a1408');
    ln(
      [
        [1.6, -47],
        [4.8, -47.2],
      ],
      1.5,
      '#3a1d0c',
    );
    ln(
      [
        [7.8, -47.2],
        [10.4, -46.8],
      ],
      1.5,
      '#3a1d0c',
    );
    pa('M1.5,-39.4 Q4,-41.6 6.6,-40 Q9,-41.6 11,-39.2 Q8.6,-38.6 6.6,-38.8 Q4,-38.4 1.5,-39.4Z', '#3a1d0c');
    if (big) pa('M4.4,-37 Q6.8,-35.6 9,-37', 0, '#7d3f22', 1);
    // មួកស្លឹកត្នោត
    X.save();
    X.translate(0, -4);
    el(0, -50, 20, 5.4, '#b98a35');
    el(0.6, -51, 19.4, 4.7, '#eccb74');
    pa('M-10,-51 Q-9,-63 1,-63 Q11,-63 11.6,-51 Q1,-47.6 -10,-51Z', '#f3d88c');
    pa('M-10,-51 Q-9,-63 1,-63 Q-4,-58 -4,-49.6Z', '#cfa24a');
    pa('M-10,-52.4 Q1,-48.6 11.4,-52.4 L11.2,-55 Q1,-51.4 -9.6,-55Z', kr[0]);
    X.restore();
    X.save();
    X.translate(8, -29);
    X.rotate(ang);
    ln(
      [
        [0, 0],
        [11, 0],
      ],
      6.5,
      '#ffffff',
    );
    X.translate(13, 0);
    X.rotate(wr);
    if (wp) weapon(wp);
    el(0, 0, 4, 4, '#c98a56');
    X.restore();
    X.restore();
  }
  const legs = (xs, L, w, c, t, mv, a = 4) =>
    xs.forEach((x, i) => {
      const s = mv ? sin(t * 9 + i * 2.1) * a : 0;
      ln(
        [
          [x, -L],
          [x + s, -w / 2],
        ],
        w,
        c,
      );
    });
  function animal(k, t, mv) {
    if (k === 'rat') {
      pa('M-11,-6 Q-24,-3 -27,-14', 0, '#d99a94', 2.6);
      legs([-7, 0, 7], 5, 3, '#4d3d30', t * 2, mv, 3);
      el(-1, -9, 14, 8.5, '#85705f');
      el(-3, -6, 11, 4.6, '#655243');
      el(12, -10, 7.6, 6, '#97816e');
      el(8, -16.5, 4.6, 4.6, '#655243');
      el(8.4, -16.3, 2.8, 2.8, '#e8a9a3');
      el(14, -11.5, 1.7, 1.9, '#160b06');
      el(19.4, -9, 1.9, 1.6, '#e58a8a');
      ln(
        [
          [17, -8],
          [24, -6],
        ],
        0.8,
        '#fff9',
      );
      ln(
        [
          [17, -9],
          [24, -11],
        ],
        0.8,
        '#fff9',
      );
    } else if (k === 'bird') {
      const f = mv ? sin(t * 26) : 0.2;
      pa('M-6,-1 L-18,-5 L-17,2 L-6,4Z', '#5d3a20');
      el(0, 0, 9, 6.6, '#96683f');
      el(1, 2.6, 7, 3.6, '#f0e0c4');
      el(8, -5, 5.8, 5.4, '#7b4826');
      el(9, -2.6, 3.6, 2.4, '#f0e0c4');
      el(9.6, -5.8, 1.3, 1.4, '#100804');
      pa('M13,-6 L18.5,-4 L13,-2.4Z', '#e0a32b');
      pa(
        `M-4,-2 Q-6,${round(-3 - f * 16)} -16,${round(-5 - f * 17)} Q-4,${round(-10 - f * 9)} 5,-3Z`,
        '#6d4325',
      );
    } else if (k === 'monkey') {
      pa('M-8,-10 Q-26,-8 -22,-26 Q-19,-33 -14,-27', 0, '#7a4d2a', 3.4);
      legs([-5, 4], 9, 5, '#6b4022', t * 1.5, mv, 5);
      el(-1, -17, 9.6, 11.5, '#94602f');
      el(2, -15, 5.6, 8, '#d9a873');
      const s = mv ? sin(t * 13) * 7 : 0;
      ln(
        [
          [4, -23],
          [12 + s, -12],
        ],
        4.4,
        '#7a4d2a',
      );
      el(3, -33, 10.4, 9.8, '#94602f');
      el(-7, -34, 3.8, 4, '#d9a873');
      pa('M3,-40 Q14,-40 13,-32 Q13,-24 6,-25 Q-1,-26 1,-33Z', '#ecc497');
      el(5.4, -34, 1.5, 1.9, '#160b06');
      el(10.4, -34, 1.5, 1.9, '#160b06');
      pa('M5,-28.4 Q8,-26.6 11,-28.4', 0, '#7a3b22', 1.3);
    } else if (k === 'boar') {
      pa('M-26,-24 Q-33,-28 -31,-18', 0, '#3c2a22', 2.4);
      legs([-17, -9, 8, 16], 12, 6.4, '#3c2a22', t, mv);
      pa(
        'M-27,-17 Q-28,-35 -6,-37 Q14,-40 22,-28 Q31,-24 36,-17 L35,-10 Q18,-4 0,-6 Q-24,-5 -27,-17Z',
        '#6d5043',
      );
      pa('M-27,-17 Q-24,-5 0,-6 Q18,-4 35,-10 L35,-14 Q12,-10 -2,-13 Q-20,-14 -27,-17Z', '#4c362c');
      pa('M-20,-32 L-18,-40 L-12,-35 L-9,-43 L-4,-37 L1,-44 L5,-38 L11,-42 L13,-34 L-4,-32Z', '#33231c');
      pa('M12,-30 L10,-41 L20,-32Z', '#4c362c');
      el(24, -23.6, 1.9, 2.1, '#fff');
      el(24.6, -23.4, 1.3, 1.5, '#160b06');
      ln(
        [
          [20, -28],
          [27, -25.6],
        ],
        1.8,
        '#33231c',
      );
      el(36, -14, 3.2, 4.6, '#c99485');
      pa('M28,-12 Q34,-14 33,-22 Q27,-18 26,-12Z', '#fff6e2');
    } else if (k === 'buff') {
      pa('M-36,-40 Q-44,-30 -41,-16', 0, '#33373f', 3);
      legs([-24, -13, 12, 22], 20, 9, '#33373f', t * 0.8, mv);
      pa('M-38,-34 Q-38,-54 -10,-55 Q16,-60 28,-46 L30,-26 Q16,-14 -8,-17 Q-36,-14 -38,-34Z', '#575d69');
      pa('M-38,-34 Q-36,-14 -8,-17 Q16,-14 30,-26 L30,-32 Q12,-24 -8,-26 Q-30,-24 -38,-34Z', '#3f444e');
      pa('M27,-50 Q6,-56 14,-72 Q18,-62 34,-56Z', '#d6cfbf');
      pa('M38,-54 Q58,-58 50,-74 Q62,-58 42,-48Z', '#efe8d6');
      pa('M22,-46 Q30,-58 42,-51 Q50,-42 52,-33 Q46,-26 38,-30 Q26,-34 22,-46Z', '#575d69');
      el(47, -32, 7, 5.6, '#9ba1ac');
      el(50, -33, 1.4, 1.7, '#33373f');
      el(37, -44, 2.4, 2.6, '#fff');
      el(37.8, -43.8, 1.6, 1.9, '#160b06');
      ln(
        [
          [32, -49],
          [41, -46],
        ],
        2.2,
        '#33373f',
      );
      pa('M24,-46 L12,-44 L22,-39Z', '#3f444e');
    } else if (k === 'eleph') {
      pa('M-52,-66 Q-62,-54 -58,-38', 0, '#747b88', 4);
      legs([-34, -20, 12, 26], 32, 16, '#747b88', t * 0.6, mv, 5);
      pa('M-54,-56 Q-54,-92 -12,-93 Q26,-94 32,-62 Q32,-32 -10,-31 Q-52,-30 -54,-56Z', '#a2a9b6');
      pa('M-54,-56 Q-52,-30 -10,-31 Q30,-32 32,-60 Q22,-42 -10,-44 Q-44,-42 -54,-56Z', '#858c9a');
      const s = sin(t * 2.6) * 6;
      X.beginPath();
      X.moveTo(56, -66);
      X.quadraticCurveTo(74, -44, 64 + s, -14);
      X.lineWidth = 12;
      X.lineCap = 'round';
      X.strokeStyle = '#939aa8';
      X.stroke();
      el(44, -72, 23, 22, '#a2a9b6');
      pa('M52,-52 Q64,-44 74,-52 Q66,-38 50,-46Z', '#fff6e2');
      pa('M34,-90 Q8,-92 12,-62 Q16,-42 30,-46 Q42,-60 34,-90Z', '#858c9a');
      pa('M30,-84 Q15,-84 18,-62 Q21,-52 28,-54 Q36,-64 30,-84Z', '#c9a4a6');
      el(54, -76, 2.7, 3, '#fff');
      el(54.8, -75.8, 1.8, 2.1, '#160b06');
      ln(
        [
          [49, -82],
          [58, -80],
        ],
        2.2,
        '#6b7280',
      );
    } else if (k === 'dog') {
      const w = sin(t * 14) * 3;
      X.beginPath();
      X.moveTo(-13, -15);
      X.quadraticCurveTo(-24, -20, -18 + w, -29);
      X.lineWidth = 4;
      X.lineCap = 'round';
      X.strokeStyle = '#c98b3f';
      X.stroke();
      legs([-10, -5, 6, 11], 10, 4.4, '#a86f2c', t * 1.7, mv, 5);
      el(-1, -14, 14.5, 7.6, '#e0a552');
      el(0, -10.6, 11, 3.8, '#f6dcae');
      el(14, -22, 8.4, 7.6, '#e0a552');
      el(20, -19.6, 5, 3.6, '#f6dcae');
      el(24, -20.6, 1.9, 1.6, '#160b06');
      pa('M8,-26 L8,-35 L14,-29Z', '#a86f2c');
      pa('M14,-29 L18,-36 L19,-27Z', '#a86f2c');
      el(16.4, -23.4, 1.5, 1.8, '#160b06');
      pa('M7,-19 Q10,-14 15,-14 L14,-10.6 Q8,-11 4.6,-16Z', '#c22a3a');
    }
  }
  const AW = { rat: 44, bird: 36, monkey: 52, boar: 66, buff: 98, eleph: 140, dog: 48 };
  function fruit(k) {
    if (k === 'rice') {
      [-9, -3, 3, 9].forEach((x, i) => {
        pa(`M${x},16 Q${x},-2 ${x + (i - 1.5) * 7},-14`, 0, '#c99a2e', 2.4);
        for (let j = 0; j < 5; j++)
          el(
            x + (i - 1.5) * (2.5 + j * 1.3),
            -1 - j * 3.4,
            2.5,
            3.6,
            j % 2 ? '#ffd65c' : '#eeb52f',
            (i - 1.5) * 0.3,
          );
      });
      rr(-11, 6, 22, 5, 2, '#b51f2e');
    } else if (k === 'corn') {
      pa('M0,-19 Q10,-12 8,8 Q0,17 -8,8 Q-10,-12 0,-19Z', '#ffcb2e');
      for (let y = -12; y < 8; y += 5) for (let x = -4; x <= 4; x += 4) el(x, y, 1.7, 2, '#e59d12');
      pa('M-13,16 Q-15,-4 -6,-6 Q-4,6 0,17Z', '#4c9a35');
      pa('M13,16 Q15,-2 6,-4 Q4,6 0,17Z', '#6bb845');
    } else if (k === 'pump') {
      el(0, 3, 17, 13, '#e8761f');
      el(-9, 3, 7, 12, '#c95c14');
      el(9, 3, 7, 12, '#f08b30');
      el(0, 3, 7.6, 13, '#f79a3c');
      pa('M-2,-9 Q-2,-17 6,-18 L7,-14 Q3,-13 3,-9Z', '#3f7a2c');
    } else if (k === 'melon') {
      el(0, 2, 18, 15, '#2f8a3c');
      [-12, -5, 3, 10].forEach((x) =>
        pa(`M${x},${-10 + abs(x) * 0.5} q4,6 0,12 q-3,6 1,11`, 0, '#165a26', 3.4),
      );
      el(-6, -5, 5, 3, '#8fd48a88', -0.5);
      pa('M0,-13 q2,-6 8,-5', 0, '#3f7a2c', 2.6);
    } else if (k === 'pepper') {
      pa('M0,-18 Q3,0 -1,16', 0, '#3f7a2c', 2.4);
      for (let i = 0; i < 12; i++)
        el((i % 2 ? 5 : -5) * (1 - i * 0.03), -13 + i * 2.6, 3.8, 3.8, i % 3 ? '#c22a3a' : '#5aa53a');
      pa('M0,-16 Q14,-24 18,-12 Q8,-8 0,-16Z', '#4c9a35');
    }
  }
  function crop(k, p, t, ripe, sd) {
    const w = sin(t * 1.7 + sd) * (ripe ? 1.6 : 1);
    X.save();
    X.transform(1, 0, -w * 0.022, 1, 0, 0);
    if (p < 0.18) {
      ln(
        [
          [0, 0],
          [0, -7],
        ],
        2.4,
        '#4c9a35',
      );
      el(-4, -8, 4.6, 2.4, '#7cc653', 0.5);
      el(4, -9, 4.6, 2.4, '#5cae3e', -0.5);
    } else if (k === 'rice') {
      const h = 14 + p * 24,
        c = ripe ? '#d9b13a' : p > 0.7 ? '#9dbb3d' : '#57ad3b',
        d = ripe ? '#a97f1d' : '#3c8a30';
      for (let i = -3; i <= 3; i++)
        [0, 1].forEach((z) => {
          const x = i * 6.4 + (z ? 3 : 0),
            l = h * (z ? 0.88 : 1);
          X.beginPath();
          X.moveTo(x * 0.75, z ? 5 : -3);
          X.quadraticCurveTo(x, -l * 0.7, x + i * 2.4 + 3, -l);
          X.lineWidth = 2.8;
          X.lineCap = 'round';
          X.strokeStyle = z ? c : d;
          X.stroke();
          if (ripe) el(x + i * 2.4 + 5.4, -l + 4, 2.6, 5.4, '#ffd65c', -0.5);
        });
    } else if (k === 'corn') {
      const h = 16 + p * 38;
      [-11, 11].forEach((x, i) => {
        ln(
          [
            [x, i * 5 - 2],
            [x, -h + i * 4],
          ],
          4,
          '#4c9a35',
        );
        for (let j = 0; j < 3; j++) {
          const y = -h * (0.28 + j * 0.25),
            q = j % 2 ? 1 : -1;
          X.beginPath();
          X.moveTo(x, y);
          X.quadraticCurveTo(x + q * 10, y - 13, x + q * 18 * p, y - 1);
          X.quadraticCurveTo(x + q * 9, y - 5, x, y + 4);
          X.fillStyle = j % 2 ? '#7cc653' : '#5cae3e';
          X.fill();
        }
        if (p > 0.7)
          pa(`M${x},${round(-h)} l-4,-9 M${x},${round(-h)} l0,-11 M${x},${round(-h)} l4,-9`, 0, '#e6c56a', 2);
        if (ripe) at(x + 5, -h * 0.5, () => fruit('corn'), 0.55);
      });
    } else if (k === 'pump' || k === 'melon') {
      const L = [
        [-19, -2],
        [-9, -12],
        [8, -13],
        [19, -3],
        [-13, 7],
        [14, 8],
      ];
      L.forEach(([x, y], i) => {
        const q = (0.4 + p * 0.6) * (i % 2 ? 8.6 : 9.8);
        el(x * (0.4 + p * 0.6), y * (0.4 + p * 0.6) - 3, q, q * 0.72, i % 2 ? '#6bb845' : '#4c9a35');
      });
      if (p > 0.45) {
        const q = cl((p - 0.45) / 0.55, 0.15, 1);
        at(0, -5, () => fruit(k), q);
      }
    } else {
      ln(
        [
          [0, 3],
          [0, -18 - p * 34],
        ],
        5,
        '#8a5a30',
      );
      const n = round(p * 13);
      for (let i = 0; i < n; i++) {
        const y = -i * 3.8 - 3,
          q = i % 2 ? 1 : -1;
        el(q * 8, y, 8, 5.4, i % 3 ? '#3f8a34' : '#66b34a', q * 0.5);
      }
      if (p > 0.7)
        for (let i = 0; i < 7; i++) el(i % 2 ? 7 : -7, -9 - i * 6, 3, 4.6, ripe ? '#c22a3a' : '#8ed06a');
    }
    X.restore();
  }
  function scarecrow(t) {
    shade(16);
    ln(
      [
        [0, 0],
        [0, -52],
      ],
      4.5,
      '#7a4a24',
    );
    ln(
      [
        [-22, -34],
        [22, -36],
      ],
      4,
      '#8f5a2d',
    );
    at(
      0,
      0,
      () => {
        pa(
          'M-21,-39 L21,-41 L20,-30 L10,-30 L12,-10 L4,-14 L-2,-9 L-7,-14 L-12,-10 L-10,-29 L-21,-28Z',
          '#2f6fae',
        );
        pa('M-10,-30 L-12,-10 L-7,-14 L-4,-39 L-10,-39Z', '#22548a');
        rr(2, -24, 8, 8, 1, '#ffc93c');
        pa('M-9,-43 Q0,-36 9,-43 L8,-37 Q0,-32 -8,-37Z', '#c22a3a');
        el(0, -51, 11, 10.6, '#f0dcae');
        el(-4, -52, 2, 2.4, '#2a1408');
        el(4.4, -52, 2, 2.4, '#2a1408');
        pa('M-5,-46 l2,2 l2,-2 l2,2 l2,-2 l2,2', 0, '#2a1408', 1.5);
        el(0, -58, 18, 4.6, '#a97f34');
        pa('M-9,-59 L1,-73 L10,-59Z', '#dcb65c');
      },
      1,
      1,
      sin(t * 1.8) * 0.04,
    );
  }
  function tower(t) {
    shade(34, 11);
    ln(
      [
        [-24, 0],
        [-17, -86],
      ],
      5.5,
      '#6b4a22',
    );
    ln(
      [
        [24, 0],
        [17, -86],
      ],
      5.5,
      '#8d6a34',
    );
    ln(
      [
        [-22, -20],
        [19, -62],
      ],
      3.4,
      '#a98848',
    );
    ln(
      [
        [22, -20],
        [-19, -62],
      ],
      3.4,
      '#8d6a34',
    );
    at(0, -86, () => farmer(t, 0, 'bow', 0.1), 0.72);
    rr(-25, -92, 50, 10, 3, '#a98848');
    rr(-25, -106, 50, 5, 2, '#8d6a34');
    [-22, -8, 8, 22].forEach((x) =>
      ln(
        [
          [x, -104],
          [x, -88],
        ],
        3,
        '#a98848',
      ),
    );
    ln(
      [
        [-22, -104],
        [-20, -134],
      ],
      3.4,
      '#6b4a22',
    );
    ln(
      [
        [22, -104],
        [20, -134],
      ],
      3.4,
      '#8d6a34',
    );
    pa('M-35,-130 Q-10,-138 0,-160 Q10,-138 35,-130 Q0,-122 -35,-130Z', '#d9b45a');
    pa('M-35,-130 Q-10,-138 0,-160 Q-4,-138 -8,-126 Q-24,-126 -35,-130Z', '#b08a38');
  }
  function palm(h, lean = 0) {
    shade(26, 8);
    const x = lean,
      y = -h;
    pa(
      `M-9,0 Q${-4 + x * 0.4},${-h * 0.5} ${x - 6},${y} L${x + 6},${y} Q${8 + x * 0.4},${-h * 0.5} 10,0Z`,
      '#6f6052',
    );
    pa(
      `M-9,0 Q${-4 + x * 0.4},${-h * 0.5} ${x - 6},${y} L${x - 1},${y} Q${1 + x * 0.4},${-h * 0.5} -1,0Z`,
      '#4e4238',
    );
    for (let i = 1; i < h / 13; i++) {
      const k = (i * 13) / h;
      ln(
        [
          [x * k * k - 6, -i * 13],
          [x * k * k + 6, -i * 13 + 2],
        ],
        1,
        '#3d332b55',
      );
    }
    at(x, y - 8, () => {
      const fan = (a, r, c, d) =>
        at(
          cos(a) * r * 0.42,
          sin(a) * r * 0.42,
          () => {
            X.beginPath();
            X.moveTo(-4, 0);
            for (let j = -5; j <= 5; j++) {
              const b = j * 0.25;
              X.lineTo(cos(b) * r * 0.52, sin(b) * r * 0.52);
              X.lineTo(cos(b + 0.12) * r * 0.36, sin(b + 0.12) * r * 0.36);
            }
            X.closePath();
            X.fillStyle = c;
            X.fill();
            ln(
              [
                [-6, 0],
                [r * 0.28, 0],
              ],
              1.6,
              d,
            );
          },
          1,
          1,
          a,
        );
      [1.1, 1.6, 2.1].forEach((a) => fan(a, 46, '#a08748', '#7d672f'));
      el(0, -2, 36, 33, '#256030');
      for (let i = 0; i < 11; i++) fan(i * 0.571 + 0.2, 66, '#2b6b35', '#1d5227');
      for (let i = 0; i < 9; i++) fan(i * 0.7 - 0.3, 54, i % 2 ? '#3f8d40' : '#357d3a', '#256030');
      el(0, -2, 22, 20, '#357d3a');
      for (let i = 0; i < 6; i++) fan(-PI * 0.92 + i * 0.42, 42, '#62ab4c', '#3f8d40');
      [
        [-9, 17],
        [2, 21],
        [12, 16],
      ].forEach(([a, b]) => {
        el(a, b, 6, 6, '#3b1f2e');
        el(a - 1.5, b - 2, 2, 2, '#7d4a62');
      });
    });
  }
  function house() {
    el(6, 2, 104, 17, '#12300f44');
    [-76, -38, 6, 48, 80].forEach((x) => rr(x - 4, -58, 8, 60, 2, '#5a3a22'));
    rr(-86, -60, 176, 58, 0, '#24140b33');
    rr(-94, -66, 190, 10, 3, '#7a4a28');
    rr(-84, -124, 170, 60, 2, '#a8683a');
    for (let x = -76; x < 86; x += 12)
      ln(
        [
          [x, -122],
          [x, -67],
        ],
        1.2,
        '#8a5028',
      );
    rr(-84, -124, 170, 13, 0, '#5a2f1788');
    [-62, 38].forEach((x) => {
      rr(x, -108, 28, 30, 2, '#4d2b12');
      rr(x + 3, -105, 22, 24, 1, '#ffdc85');
      ln(
        [
          [x + 14, -105],
          [x + 14, -81],
        ],
        2,
        '#4d2b12',
      );
      rr(x - 9, -109, 9, 32, 1, '#2f7f86');
      rr(x + 28, -109, 9, 32, 1, '#3f9aa0');
    });
    rr(-12, -112, 32, 47, 2, '#4d2b12');
    rr(-9, -109, 26, 44, 1, '#7d4a26');
    pa('M-114,-118 Q-76,-134 -58,-184 L62,-184 Q80,-134 116,-118 Q0,-108 -114,-118Z', '#b8452c');
    pa('M-114,-118 Q-76,-134 -58,-184 L-36,-184 Q-48,-136 -66,-114Z', '#943322');
    for (let i = 1; i < 5; i++)
      pa(
        `M${-60 - i * 9},${-184 + i * 13} Q0,${-178 + i * 14} ${64 + i * 9},${-184 + i * 13}`,
        0,
        '#8c2f1f88',
        2,
      );
    pa(
      'M-60,-183 Q-74,-194 -72,-204 Q-60,-192 -50,-190 L54,-190 Q66,-192 78,-204 Q80,-194 64,-183Z',
      '#ffc93c',
    );
    pa('M-16,-62 L24,-62 L36,2 L-28,2Z', '#6b3f1e');
    for (let i = 0; i < 6; i++) rr(-18 - i * 1.9, -60 + i * 10.4, 44 + i * 3.8, 5.4, 2, '#c08a4e');
  }
  function stall() {
    el(0, 2, 78, 13, '#12300f44');
    [-60, 60].forEach((x) => rr(x - 3, -92, 6, 94, 2, '#6b3f1e'));
    rr(-66, -42, 132, 44, 4, '#8f5a2d');
    rr(-66, -42, 132, 8, 3, '#c08a4e');
    for (let x = -54; x < 60; x += 18)
      ln(
        [
          [x, -30],
          [x, 0],
        ],
        1.4,
        '#6b3f1e',
      );
    [
      ['pump', -44],
      ['melon', -14],
      ['corn', 14],
      ['pepper', 42],
    ].forEach(([k, x]) => {
      at(x, -55, () => fruit(k), 0.72);
      at(x + 9, -51, () => fruit(k), 0.6);
      pa(`M${x - 14},-50 L${x + 18},-50 L${x + 14},-40 L${x - 10},-40Z`, '#d9a95c');
    });
    for (let i = 0; i < 8; i++) {
      const x = -76 + i * 19;
      pa(
        `M${x * 0.86},-112 L${(x + 19) * 0.86},-112 L${x + 19},-84 Q${x + 9.5},-74 ${x},-84Z`,
        i % 2 ? '#ffffff' : '#c22a3a',
      );
    }
    rr(-67, -116, 134, 7, 3, '#7d101d');
    rr(-34, -142, 68, 26, 6, '#ffc93c');
    X.fillStyle = '#7d101d';
    X.font = '700 18px ' + FONT;
    X.textAlign = 'center';
    X.textBaseline = 'middle';
    X.fillText('ផ្សារ', 0, -129);
  }
  function angkor(c) {
    pa(
      'M-150,0 L-150,-10 L-120,-10 L-120,-20 L-74,-20 L-74,-30 Q-72,-52 -62,-62 Q-52,-52 -50,-30 L-34,-30 L-34,-38 Q-32,-60 -25,-68 Q-18,-60 -16,-42 Q-14,-78 0,-94 Q14,-78 16,-42 Q18,-60 25,-68 Q32,-60 34,-38 L34,-30 L50,-30 Q52,-52 62,-62 Q72,-52 74,-30 L74,-20 L120,-20 L120,-10 L150,-10 L150,0Z',
      c,
    );
  }

  /* ---------- ផ្ទៃខាងក្រោយ ---------- */
  let W = 0,
    H = 0,
    D = 1,
    Z = 1,
    BG = null;
  const SPR = {};
  function seeded(s) {
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }
  const PALM = [
    [96, 470, 150, 14],
    [52, 790, 170, -10],
    [1196, 520, 160, -16],
    [1232, 860, 150, -8],
    [1110, 262, 96, 6],
    [396, 250, 88, -6],
    [330, 945, 130, 10],
    [30, 300, 110, 8],
  ];
  function paint(q) {
    const c = document.createElement('canvas');
    c.width = WW * q;
    c.height = WH * q;
    X = c.getContext('2d');
    X.scale(q, q);
    const r = seeded(77);
    let G = X.createLinearGradient(0, 0, 0, HZ);
    G.addColorStop(0, '#3fb1cf');
    G.addColorStop(1, '#d9f3e2');
    X.fillStyle = G;
    X.fillRect(0, 0, WW, HZ + 2);
    el(985, 72, 30, 30, '#fff6c9');
    [
      [180, 58, 1],
      [520, 40, 0.8],
      [820, 88, 0.7],
      [1160, 44, 1],
    ].forEach(([x, y, s]) =>
      at(
        x,
        y,
        () => {
          el(0, 0, 46, 13, '#ffffffcc');
          el(-18, -9, 20, 13, '#fff');
          el(12, -13, 24, 17, '#fff');
        },
        s,
      ),
    );
    pa(
      'M0,200 L0,150 Q120,112 250,152 Q390,176 520,150 Q700,120 860,158 Q1010,124 1150,150 Q1230,136 1280,156 L1280,200Z',
      '#8fd0b8',
    );
    at(640, HZ - 4, () => angkor('#6db39c'), 0.82);
    pa('M0,204 L0,178 Q160,160 330,182 Q560,192 760,180 Q980,160 1280,182 L1280,204Z', '#62ab6c');
    for (let i = 0; i < 26; i++) {
      const x = r() * WW,
        h = 14 + r() * 26;
      ln(
        [
          [x, HZ],
          [x + 2, HZ - h],
        ],
        2.2,
        '#3c7d55',
      );
      el(x + 2, HZ - h - 3, 9, 7, '#3c8a55');
    }
    G = X.createLinearGradient(0, HZ, 0, WH);
    G.addColorStop(0, '#a8d35c');
    G.addColorStop(0.35, '#7fbd48');
    G.addColorStop(1, '#57a03a');
    X.fillStyle = G;
    X.fillRect(0, HZ, WW, WH - HZ);
    // ស្រែ
    const paddy = (x, y, w, h, k) => {
      pa(`M${x + k},${y} L${x + w + k * 0.4},${y} L${x + w},${y + h} L${x},${y + h}Z`, '#8a7040');
      pa(
        `M${x + k + 4},${y + 3} L${x + w + k * 0.4 - 4},${y + 3} L${x + w - 5},${y + h - 4} L${x + 5},${y + h - 4}Z`,
        '#8fd3d6',
      );
      for (let j = 0; j < h / 11; j++)
        for (let i = 0; i < w / 11; i++) {
          const a = x + 9 + i * 11 + k * (1 - (j * 11) / h) * 0.9,
            b = y + 9 + j * 11;
          if (a < x + w - 6) {
            const e = r() * 5 - 2.5;
            ln(
              [
                [a + e, b + 3],
                [a + e + r() * 4 - 1, b - 5 - r() * 3],
              ],
              2.4,
              r() > 0.35 ? '#4fa83a' : '#86d056',
            );
          }
        }
    };
    paddy(0, 212, 170, 34, 14);
    paddy(186, 212, 160, 28, 10);
    paddy(470, 210, 190, 26, 4);
    paddy(676, 210, 200, 26, -4);
    paddy(1120, 300, 170, 120, -16);
    paddy(-20, 560, 160, 150, 16);
    paddy(420, 872, 300, 90, 12);
    // ផ្លូវដី
    const road = (p, w, c) => pa(p, 0, c, w);
    const Q =
      'M250,372 Q330,470 460,500 M990,372 Q930,470 830,500 M250,372 Q600,300 990,372 M640,760 Q700,860 860,970';
    road(Q, 54, '#b98d52');
    road(Q, 44, '#d6ad6c');
    el(FX, FY, 300, 226, '#c89c5e');
    el(FX, FY - 3, 292, 218, '#d6ad6c');
    for (let i = 0; i < 90; i++) {
      const a = r() * 7,
        d = 0.35 + r() * 0.6;
      el(
        FX + cos(a) * 290 * d,
        FY + sin(a) * 214 * d,
        3 + r() * 4,
        2 + r() * 2,
        r() > 0.5 ? '#c39858' : '#e4c084',
      );
    }
    // ស្រះឈូក
    el(1050, 770, 132, 82, '#7d9a45');
    el(1050, 768, 120, 72, '#2f8f9e');
    el(1050, 776, 112, 62, '#46b0b8');
    el(1012, 752, 40, 9, '#8fdcdc99');
    [
      [990, 790],
      [1030, 812],
      [1094, 786],
      [1120, 752],
      [1060, 742],
    ].forEach(([x, y], i) => {
      el(x, y, 17, 8.6, '#2f7f3c');
      el(x + 2, y - 1.6, 14, 6.4, '#57ab4b');
      if (i % 2 === 0)
        at(x + 4, y - 7, () => {
          for (let j = -2; j <= 2; j++)
            el(j * 3.6, -4 + abs(j) * 1.6, 3.4, 8, abs(j) === 2 ? '#e0669b' : '#ff9ac0', j * 0.4);
          el(0, -2, 3, 2.6, '#ffd65c');
        });
    });
    for (let i = 0; i < 420; i++) {
      const x = r() * WW,
        y = HZ + 30 + r() * (WH - HZ - 30);
      if (
        hypot((x - FX) / 300, (y - FY) / 226) < 1.02 ||
        hypot((x - 1050) / 134, (y - 770) / 84) < 1 ||
        (y > 866 && x > 415 && x < 730) ||
        (x < 165 && y > 555 && y < 715) ||
        (x > 1100 && y < 425) ||
        y < 248
      )
        continue;
      const c = r() > 0.5 ? '#4c9235' : '#92cf58';
      if (r() > 0.9) el(x, y, 3, 2.6, pick(['#fff', '#ff9ac0', '#ffd65c']));
      else
        pa(
          `M${round(x)},${round(y)} l-3,-7 M${round(x)},${round(y)} l1,-9 M${round(x)},${round(y)} l5,-6`,
          0,
          c,
          1.8,
        );
    }
    BG = c;
    const spr = (k, w, u, d, fn) => {
      const s = document.createElement('canvas');
      s.width = w * 2 * q;
      s.height = (u + d) * q;
      X = s.getContext('2d');
      X.scale(q, q);
      X.translate(w, u);
      fn();
      SPR[k] = { s, w, u, h: u + d };
    };
    spr('house', 124, 212, 24, house);
    spr('stall', 86, 150, 20, stall);
    PALM.forEach((p, i) => spr('palm' + i, 92, p[2] + 84, 14, () => palm(p[2], p[3])));
    X = g;
  }
  const put = (k, x, y) => {
    const o = SPR[k];
    X.drawImage(o.s, x - o.w, y - o.u, o.w * 2, o.h);
  };
  function size() {
    W = innerWidth;
    H = innerHeight;
    D = min(2, devicePixelRatio || 1);
    C.width = W * D;
    C.height = H * D;
    const m = min(W, H);
    Z = max(W / WW, H / WH, m / (m < 500 ? 450 : 800));
    LC.width = max(1, W >> 2);
    LC.height = max(1, H >> 2);
    if (!BG) paint(min(2, max(1, Z * D)));
  }
  const LC = document.createElement('canvas'),
    lg = LC.getContext('2d');

  /* ---------- ពិភពហ្គេម ---------- */
  // ពូសុខម្នាក់៖ hp ឈាម · wep អាវុធកាន់ · seed ពូជដែលរើស · down វិនាទីសន្លប់ · id លេខក្នុងបន្ទប់ (០ ពេលលេងម្នាក់ឯង)
  const hero = (id = 0) => ({
    id,
    x: FX,
    y: FY + 150,
    d: 1,
    cd: 0,
    sw: 0,
    aim: 0,
    mv: 0,
    hurt: 0,
    ac: 0,
    hp: 100,
    wep: 'stick',
    seed: 'rice',
    down: 0,
  });
  const P = hero(), // អ្នកលេងនៅលើម៉ាស៊ីននេះ
    mates = new Map(), // អ្នកលេងផ្សេងទៀតក្នុងបន្ទប់
    team = () => [P, ...mates.values()];
  // Set while playing on somebody else's farm. That farm must never reach our own save.
  let visiting = 0;
  const hosting = () => !visiting && !!Net.room;
  // What happened on the host's farm since the last packet, replayed by the guests (sounds, texts, sparks).
  // `who` is the guest whose own screen has already shown it.
  let EV = null,
    who = 0,
    full = 0;
  const emit = (...e) => EV && EV.push([who, ...e]);
  const tell = (...e) => {
    full = 1;
    emit(...e);
  };
  let beasts = [],
    shots = [],
    parts = [],
    texts = [],
    dogs = [],
    guards = [],
    traps = [],
    queue = [],
    rep = null,
    cam = { x: 0, y: 0 },
    shake = 0,
    birdT = 8,
    uid = 0;
  const grid = () => LAND[S.land],
    fr = () => {
      const [c, r] = grid();
      return { x: FX - (c * TL) / 2, y: FY - (r * TL) / 2, w: c * TL, h: r * TL };
    };
  const pxy = (i) => {
    const [c] = grid(),
      f = fr();
    return [f.x + ((i % c) + 0.5) * TL, f.y + (floor(i / c) + 0.5) * TL];
  };
  const under = (x, y) => {
    const [c, r] = grid(),
      f = fr(),
      a = floor((x - f.x) / TL),
      b = floor((y - f.y) / TL);
    return a >= 0 && b >= 0 && a < c && b < r ? b * c + a : -1;
  };
  let FE = [];
  function geo() {
    const f = fr(),
      p = 30,
      x0 = f.x - p,
      y0 = f.y - p,
      x1 = f.x + f.w + p,
      y1 = f.y + f.h + p;
    FE = [];
    const side = (ax, ay, bx, by, s) => {
      const n = round(hypot(bx - ax, by - ay) / 46);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        FE.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, s, l: hypot(bx - ax, by - ay) / n });
      }
    };
    side(x0, y0, x1, y0, 0);
    side(x0, y1, x1, y1, 0);
    side(x0, y0, x0, y1, 1);
    side(x1, y0, x1, y1, 1);
    FE.r = [x0, y0, x1, y1];
  }
  const inF = (x, y) => x > FE.r[0] && x < FE.r[2] && y > FE.r[1] && y < FE.r[3];
  const seg = (x, y) => {
    let b = 0,
      m = 1e9;
    FE.forEach((s, i) => {
      const d = hypot(s.x - x, s.y - y);
      if (d < m) {
        m = d;
        b = i;
      }
    });
    return b;
  };
  const scPos = (i) => {
    const [x0, y0, x1, y1] = FE.r;
    return [
      [x0 + 16, y0 + 24],
      [x1 - 16, y1 - 4],
      [x1 - 16, y0 + 24],
      [x0 + 16, y1 - 4],
    ][i];
  };
  const twPos = (i) => {
    const [x0, y0, x1, y1] = FE.r;
    return i ? [x1 + 44, y1 - 30] : [x0 - 44, y1 - 30];
  };
  function sync() {
    geo();
    const n = FE.length;
    if (S.fhp.length !== n) S.fhp = Array(n).fill(FHP[S.fence]);
    while (dogs.length < S.dog)
      dogs.push({ x: FX - 120 + dogs.length * 70, y: FE.r[3] + 36, d: 1, cd: 0, mv: 0 });
    dogs.length = S.dog;
    while (guards.length < S.tower) guards.push({ cd: 1 });
    guards.length = S.tower;
    while (traps.length < S.trap) {
      const i = traps.length,
        a = i * 2.4 + 0.3,
        [x0, y0, x1, y1] = FE.r;
      traps.push({ x: FX + cos(a) * ((x1 - x0) / 2 + 46), y: FY + sin(a) * ((y1 - y0) / 2 + 44) });
    }
    traps.length = S.trap;
  }
  const say = (x, y, s, c = '#fff') => {
    texts.push({ x, y, s, c, l: 1.1 });
    emit('t', round(x), round(y), s, c);
  };
  const burst = (x, y, c, n = 8, v = 90) => {
    emit('u', round(x), round(y), c, n, v);
    for (let i = 0; i < n; i++) {
      const a = R() * 7,
        q = v * (0.4 + R());
      parts.push({
        x,
        y,
        vx: cos(a) * q,
        vy: sin(a) * q - 40,
        l: 0.5 + R() * 0.3,
        c: Array.isArray(c) ? pick(c) : c,
        r: 2 + R() * 3,
      });
    }
  };
  let bt = 0;
  function banner(s) {
    emit('b', s);
    const b = $('ban');
    b.textContent = s;
    b.classList.remove('on');
    void b.offsetWidth;
    b.classList.add('on');
    if (calm) {
      b.style.opacity = 1;
      clearTimeout(bt);
      bt = setTimeout(() => (b.style.opacity = 0), 2400);
    }
  }
  const earn = (n) => {
    S.money += n;
    if (n > 0) S.earned += n;
  };

  function wave(n) {
    const L = [],
      av = Object.keys(FROM).filter((k) => FROM[k] <= n);
    // អ្នកលេងកាន់តែច្រើន សត្វកាន់តែច្រើន
    let b = (4 + n * 3.6 + n * n * 0.32) * (1 + 0.5 * mates.size);
    av.forEach((k) => {
      if (FROM[k] === n) {
        L.push(k);
        if (n === 1) L.push(k);
        b -= ANI[k].c;
      }
    });
    if (n % 5 === 0) for (let i = 0; i < n / 5; i++) L.push('eleph');
    while (b >= 1) {
      const k = pick(av.filter((k) => ANI[k].c <= b));
      if (!k) break;
      L.push(k);
      b -= ANI[k].c;
    }
    L.sort(() => R() - 0.5);
    const sp = min(40, 15 + n * 2);
    return L.map((k, i) => ({ k, at: 1 + (sp * i) / L.length + R() })).sort((a, b) => a.at - b.at);
  }
  function spawn(k) {
    const a = ANI[k],
      n = S.day,
      q = R();
    let x, y;
    if (n > 2 && q < 0.3) {
      x = 300 + R() * 680;
      y = WH + 40;
    } else {
      x = q < 0.65 ? -50 : WW + 50;
      y = 360 + R() * 480;
    }
    const hp = a.hp * (1 + 0.09 * (n - 1));
    beasts.push({
      id: ++uid,
      k,
      x,
      y,
      hp,
      mh: hp,
      d: x < FX ? 1 : -1,
      tg: -1,
      st: 0,
      full: a.full,
      fl: 0,
      ang: 0,
      cd: 0,
      stun: 0,
      sl: 1,
      mv: 1,
      age: R() * 9,
      idle: 0,
      z: a.fly ? 34 : 0,
    });
  }
  function night() {
    S.ph = 'night';
    S.t = 0;
    rep = { ch: {}, b: 0, lost: 0 };
    queue = wave(S.day);
    banner(`យប់ទី ${km(S.day)}៖ សត្វមកហើយ!`);
    sfx('night');
    if (S.tut < 5) S.tut = 5;
    bars();
  }
  function dawn(faint) {
    const n = S.day;
    beasts.forEach((a) => (a.out = 1));
    queue = [];
    S.day++;
    S.ph = 'day';
    S.t = 0;
    birdT = 10;
    for (const k in S.price) S.price[k] = round((0.8 + R() * 0.65) * 20) / 20;
    for (const h of team()) {
      if (!faint) h.hp = min(100, h.hp + 40);
      h.down = 0;
    }
    sfx('dawn');
    bars();
    save();
    if (S.lives <= 0) {
      tell('o');
      return over();
    }
    if (n === GOAL && !S.won && !faint) {
      S.won = 1;
      save();
      tell('w');
      return win();
    }
    tell('r', n, faint ? 1 : 0, rep);
    report(n, faint);
  }
  function faint() {
    S.lives--;
    const l = round((S.money * 0.2) / 100) * 100;
    S.money -= l;
    rep.lostM = l;
    team().forEach((h, i) => {
      h.hp = 100;
      h.down = 0;
      h.x = 250 + i * 38;
      h.y = 400;
      if (h !== P) {
        h.tx = h.x;
        h.ty = h.y;
        emit('p', h.id, h.x, h.y);
      }
    });
    sfx('faint');
    dawn(1);
  }
  // Out of hp. Alone, the night is lost; in a room friends can hold on until this player is back up.
  // Returns true when the night is over.
  function fell(h) {
    if (mates.size) {
      h.hp = 0;
      h.down = 12;
      h.sw = 0;
      say(h.x, h.y - 84, 'សន្លប់!', '#ffb3b3');
      sfx('faint');
      if (team().some((m) => !m.off && m.down <= 0)) return false;
    }
    faint();
    return true;
  }

  function chase(a) {
    if (a.out) return;
    a.out = 1;
    a.diz = 1;
    a.stun = 0;
    const b = ANI[a.k].b;
    earn(b);
    S.chased++;
    if (rep && S.ph === 'night') {
      rep.ch[a.k] = (rep.ch[a.k] || 0) + 1;
      rep.b += b;
    }
    say(a.x, a.y - 46, '+' + riel(b), '#ffe27a');
    burst(a.x, a.y - 16, ['#fff', '#ffe27a', '#d6ad6c'], 12);
    sfx('chase');
    if (a.got) {
      S.inv[a.got]++;
      say(a.x, a.y - 68, 'បានផលមកវិញ!');
      a.got = '';
    }
  }
  function hit(a, d, an, foe) {
    if (a.out) return;
    a.hp -= d;
    a.fl = 0.12;
    const k = cl(9 - ANI[a.k].r * 0.16, 1, 8);
    a.x += cos(an) * k;
    a.y += sin(an) * k * 0.7;
    burst(a.x, a.y - ANI[a.k].r * 0.7 - a.z, '#fff', 3, 60);
    if (ANI[a.k].dmg) {
      a.ang = 5;
      a.foe = foe || a.foe;
    }
    if (a.hp <= 0) chase(a);
    else sfx('hit');
  }
  const nearest = (x, y, r, fly = 1) => {
    let b = null,
      m = r;
    for (const a of beasts) {
      if (a.out || (!fly && ANI[a.k].fly)) continue;
      const d = hypot(a.x - x, a.y - y) - ANI[a.k].r;
      if (d < m) {
        m = d;
        b = a;
      }
    }
    return b;
  };
  // តម្រង់ទៅសត្វជិតបំផុត បើគ្មានប្រើមុំ a
  const aimAt = (P, a) => {
    const w = WEP[P.wep],
      n = nearest(P.x, P.y, w.v ? w.r : w.r + 26);
    return n ? atan2(n.y - ANI[n.k].r * 0.5 - n.z * 0.8 - (P.y - 22), n.x - P.x) : a;
  };
  function attack(P) {
    if (P.cd > 0 || P.down > 0) return;
    let a = P.d > 0 ? 0 : PI;
    if (P.mx != null) a = atan2(P.my - (P.y - 22), P.mx - P.x);
    else if (P.mv) a = P.face;
    a = aimAt(P, a);
    swing(P, a);
    if (visiting) Net.send({ k: 'a', a, x: round(P.x), y: round(P.y), w: P.wep });
    else if (!WEP[P.wep].v) strike(P, a);
  }
  // The visible part of an attack. Guests replay it from a single event.
  function swing(P, a) {
    const w = WEP[P.wep],
      ev = EV;
    emit('a', P.id, round(P.x), round(P.y), a, P.wep);
    EV = null;
    P.cd = w.cd;
    P.sw = 1;
    P.aim = a;
    P.d = cos(a) >= 0 ? 1 : -1;
    if (w.v) {
      const m = w.pel || 1;
      for (let i = 0; i < m; i++) {
        const b = a + (m > 1 ? (i - (m - 1) / 2) * 0.085 + (R() - 0.5) * 0.05 : 0);
        shots.push({
          x: P.x + cos(b) * 30,
          y: P.y - 24 + sin(b) * 26,
          vx: cos(b) * w.v,
          vy: sin(b) * w.v,
          d: w.d,
          l: w.r / w.v,
          k: P.wep,
          n: w.pierce || 1,
          h: [],
          o: P,
        });
      }
      if (m > 1) {
        burst(P.x + cos(a) * 46, P.y - 24 + sin(a) * 40, ['#ffe27a', '#fff'], 7, 120);
        if (!calm) shake = 5;
      }
      sfx(P.wep);
    } else sfx('swing');
    EV = ev;
  }
  function strike(P, a) {
    const w = WEP[P.wep];
    for (const b of beasts) {
      if (b.out) continue;
      const r = ANI[b.k].r,
        dx = b.x - P.x,
        dy = b.y - r * 0.4 - (P.y - 14),
        d = hypot(dx, dy) - r;
      let q = abs(atan2(dy, dx) - a);
      if (q > PI) q = 2 * PI - q;
      if (d < w.r && (q < w.arc || d < 6)) hit(b, w.d, atan2(dy, dx), P);
    }
  }
  const nearShop = () => hypot(P.x - 1000, P.y - 350) < 92;
  function ctx() {
    if (nearShop()) return 'shop';
    const i = under(P.x, P.y);
    if (i < 0) return '';
    const p = S.plots[i];
    if (!p.c) return 'plant';
    if (p.g >= 1) return 'pick';
    return p.w > 0 ? '' : 'water';
  }
  function reap(i) {
    const p = S.plots[i],
      [x, y] = pxy(i);
    S.inv[p.c]++;
    say(x, y - 34, '+១ ' + CROP[p.c].n);
    burst(x, y - 12, ['#ffd65c', '#7cc653'], 7);
    p.c = '';
    p.g = 0;
    p.w = 0;
    sfx('pick');
    if (S.tut === 2) S.tut = 3;
  }
  function act() {
    const k = ctx();
    if (k === 'shop') {
      F.f = 0;
      return shop('sell');
    }
    const i = under(P.x, P.y);
    if (i < 0 || P.ac > 0) return;
    if (k !== 'plant' && k !== 'water') return;
    const ok = work(i, k, P.seed);
    P.ac = ok ? 0.13 : 0.6;
    if (visiting && ok) {
      keep[i] = clock + 3;
      Net.send({ k: 'f', i, d: k, s: P.seed });
    }
  }
  // ដាំ ឬស្រោចទឹកឡូត៍ i
  function work(i, k, seed) {
    const p = S.plots[i],
      [x, y] = pxy(i);
    if (k === 'plant') {
      const c = CROP[seed];
      if (S.money < c.c) {
        if (seed === 'rice') {
          say(x, y - 30, 'អ្នកជិតខាងឲ្យពូជ');
        } else {
          say(x, y - 30, 'លុយមិនគ្រប់', '#ffd0d0');
          sfx('no');
          return false;
        }
      } else {
        S.money -= c.c;
        say(x, y - 30, '−' + riel(c.c), '#ffd0d0');
      }
      p.c = seed;
      p.g = 0;
      p.w = 0;
      p.h = 20;
      burst(x, y, '#8a5a30', 5, 50);
      sfx('plant');
      if (S.tut === 0 && S.plots.filter((p) => p.c).length >= 4) S.tut = 1;
    } else {
      p.w = 14;
      burst(x, y - 14, ['#8fdcec', '#46b0d8'], 8, 60);
      sfx('water');
      if (S.tut === 1 && S.plots.filter((p) => p.w > 0).length >= 3) S.tut = 2;
    }
    return true;
  }

  function step(dt) {
    clock += dt;
    S.t += dt;
    const dayT = S.ph === 'day';
    nf += ((dayT ? 0 : 1) - nf) * min(1, dt * 1.6);
    if (dayT) {
      if (S.t >= DAY) night();
      else if (S.day > 1 && (birdT -= dt) < 0) {
        birdT = 16 - min(8, S.day);
        spawn('bird');
      }
    } else {
      while (queue.length && queue[0].at < S.t) spawn(queue.shift().k);
      if ((!queue.length && !beasts.some((a) => !a.out)) || S.t > NIGHT) {
        dawn();
        return;
      }
    }
    // ពូសុខ
    walk(dt);
    for (const h of team()) {
      tick(h, dt);
      if (h.down > 0 && (h.down -= dt) <= 0) {
        h.down = 0;
        h.hp = 50;
      }
      if (dayT && h.down <= 0) h.hp = min(100, h.hp + dt * 1.5);
    }
    if (K.Space || K.KeyJ || F.a || P.md) attack(P);
    if (K.KeyE || K.KeyK || F.f) act();
    if (mode !== 'play' && !hosting()) return;
    for (const h of team()) {
      const u = h.down > 0 ? -1 : under(h.x, h.y);
      if (u >= 0 && S.plots[u].c && S.plots[u].g >= 1) reap(u);
    }
    for (const p of S.plots)
      if (p.c) {
        if (p.w > 0) p.w -= dt;
        if (p.g < 1) {
          p.g = min(1, p.g + (dt / CROP[p.c].g) * (p.w > 0 ? 2 : 1));
        }
        if (p.h < 20 && !p.e) p.h = min(20, p.h + dt);
        p.e = 0;
      }
    // សត្វ
    for (const a of beasts) {
      const A = ANI[a.k];
      a.age += dt;
      a.fl -= dt;
      a.cd -= dt;
      a.mv = 0;
      if (a.stun > 0) {
        a.stun -= dt;
        continue;
      }
      if (a.out) {
        const tx = a.x < FX ? -90 : WW + 90;
        a.d = tx > a.x ? 1 : -1;
        a.x += a.d * (A.v * 1.4 + 70) * dt;
        a.mv = 1;
        if (A.fly) a.z += dt * 60;
        if (a.x < -80 || a.x > WW + 80) {
          a.gone = 1;
          if (a.got && !a.diz && rep) rep.lost++;
        }
        continue;
      }
      let slow = 1;
      for (let i = 0; i < S.scare; i++) {
        const [x, y] = scPos(i);
        if (hypot(a.x - x, a.y - y) < 125) slow = 0.62;
      }
      let tx, ty;
      const foe = a.ang > 0 && A.dmg ? target(a) : null;
      if (a.ang > 0) a.ang -= dt;
      if (foe) {
        tx = foe.x;
        ty = foe.y;
        slow *= 1.45;
        if (hypot(tx - a.x, ty - a.y) < A.r + 13) {
          a.mv = 1;
          if (a.cd <= 0) {
            a.cd = 0.9;
            foe.hp -= A.dmg;
            foe.hurt = 0.35;
            const q = atan2(foe.y - a.y, foe.x - a.x);
            foe.x += cos(q) * 24;
            foe.y += sin(q) * 18;
            if (foe !== P) emit('k', foe.id, cos(q) * 24, sin(q) * 18);
            say(foe.x, foe.y - 66, '−' + km(A.dmg), '#ffb3b3');
            sfx('hurt');
            if (!calm && foe === P) shake = 7;
            if (foe.hp <= 0 && fell(foe)) return;
          }
          continue;
        }
      } else {
        let p = S.plots[a.tg];
        if (!p || !p.c) {
          a.tg = -1;
          let m = 1e9;
          S.plots.forEach((q, i) => {
            if (!q.c) return;
            const [x, y] = pxy(i);
            if (A.fly) {
              for (let j = 0; j < S.scare; j++) {
                const s = scPos(j);
                if (hypot(x - s[0], y - s[1]) < 125) return;
              }
            }
            let d = hypot(x - a.x, y - a.y) + R() * 70;
            if (a.k === 'monkey' && q.g >= 1) d -= 600;
            if (d < m) {
              m = d;
              a.tg = i;
            }
          });
        }
        if (a.tg < 0) {
          a.idle += dt;
          if (a.idle > 5) {
            a.out = 1;
            continue;
          }
          tx = FX + sin(a.age * 0.6 + a.y) * 220;
          ty = FY + cos(a.age * 0.5) * 150;
        } else {
          a.idle = 0;
          [tx, ty] = pxy(a.tg);
          tx -= a.d * A.r * 0.75;
          ty += 5;
          if (hypot(tx - a.x, ty - a.y) < 9) {
            p = S.plots[a.tg];
            p.e = 1;
            if (A.fly) a.z = max(5, a.z - dt * 90);
            a.bite = 0.2;
            if (a.k === 'monkey') {
              a.st += dt;
              if (a.st > 1.3) {
                a.got = p.c;
                p.c = '';
                p.g = 0;
                a.out = 1;
                say(a.x, a.y - 54, 'ស្វាលួច!', '#ffd0d0');
              }
            } else {
              p.h -= A.eat * dt;
              if (R() < dt * 7) burst(tx + a.d * A.r * 0.75, ty - 10, ['#7cc653', '#4c9a35'], 2, 45);
              if (p.h <= 0) {
                p.c = '';
                p.g = 0;
                if (rep) rep.lost++;
                sfx('crunch');
                if (--a.full <= 0) a.out = 1;
                a.tg = -1;
              }
            }
            continue;
          }
        }
      }
      if (A.fly) a.z = min(34, a.z + dt * 70);
      const q = atan2(ty - a.y, tx - a.x),
        v = A.v * slow * dt,
        nx = a.x + cos(q) * v,
        ny = a.y + sin(q) * v;
      if (abs(tx - a.x) > 5) a.d = tx > a.x ? 1 : -1;
      if (S.fence && !A.fly && !inF(a.x, a.y) && inF(nx, ny)) {
        const s = seg(a.x, a.y);
        if (S.fhp[s] > 0 && !(a.k === 'monkey' && S.fence === 1)) {
          S.fhp[s] -= A.br * dt;
          a.bite = 0.2;
          if (R() < dt * 4) burst(FE[s].x, FE[s].y - 14, ['#c08a4e', '#e4c084'], 2, 50);
          if (S.fhp[s] <= 0) {
            S.fhp[s] = 0;
            burst(FE[s].x, FE[s].y - 12, ['#8a5a30', '#c08a4e'], 12);
            sfx('crack');
          }
          continue;
        }
      }
      a.x = nx;
      a.y = ny;
      a.mv = 1;
      if (!A.fly)
        for (let i = traps.length; i--;)
          if (hypot(traps[i].x - a.x, traps[i].y - a.y) < A.r * 0.6 + 10) {
            traps.splice(i, 1);
            S.trap--;
            a.stun = 3;
            say(a.x, a.y - 44, 'ជាប់អន្ទាក់!');
            hit(a, 6, 0);
            sfx('crack');
            break;
          }
    }
    beasts = beasts.filter((a) => !a.gone);
    fly(dt);
    dogs.forEach((o, i) => {
      o.cd -= dt;
      const n = nearest(o.x, o.y, 420, 0);
      let tx = FE.r[0] + 70 + i * 90,
        ty = FE.r[3] + 34;
      if (n) {
        tx = n.x;
        ty = n.y;
      }
      const q = hypot(tx - o.x, ty - o.y),
        r = n ? ANI[n.k].r + 12 : 6;
      o.mv = q > r;
      if (q > r) {
        const v = (n ? 185 : 110) * dt;
        o.x += ((tx - o.x) / q) * v;
        o.y += ((ty - o.y) / q) * v;
        if (abs(tx - o.x) > 3) o.d = tx > o.x ? 1 : -1;
      } else if (n && o.cd <= 0) {
        o.cd = 0.55;
        const an = n.ang;
        hit(n, 1.6 + S.day * 0.12, atan2(n.y - o.y, n.x - o.x));
        n.ang = an;
        if (R() < 0.3) sfx('bark');
      }
    });
    guards.forEach((o, i) => {
      o.cd -= dt;
      const [x, y] = twPos(i);
      if (o.cd <= 0) {
        const n = nearest(x, y, 330);
        if (n) {
          o.cd = 1.05;
          const q = atan2(n.y - ANI[n.k].r * 0.6 - n.z - (y - 100), n.x - x);
          emit('g', x, y - 100, q);
          shots.push({
            x,
            y: y - 100,
            vx: cos(q) * 560,
            vy: sin(q) * 560,
            d: 3.4 + S.day * 0.15,
            l: 0.8,
            k: 'bow',
            n: 1,
            h: [],
          });
          sfx('bow');
        }
      }
    });
  }
  // សត្វខឹងដេញអ្នកដែលវាយវា បើអ្នកនោះសន្លប់ ដេញអ្នកជិតបំផុត
  function target(a) {
    const up = team().filter((h) => h.down <= 0 && !h.off);
    if (up.includes(a.foe)) return a.foe;
    return up.sort((p, q) => hypot(p.x - a.x, p.y - a.y) - hypot(q.x - a.x, q.y - a.y))[0] || null;
  }
  // គ្រាប់ និងព្រួញ។ On a guest's screen they are only for show: the host decides the hits.
  function fly(dt) {
    for (const s of shots) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.l -= dt;
      for (const a of beasts) {
        const r = ANI[a.k].r;
        if (a.out || s.h.includes(a)) continue;
        if (hypot(a.x - s.x, a.y - r * 0.6 - a.z - s.y) < r + 7) {
          s.h.push(a);
          if (!visiting) hit(a, s.d, atan2(s.vy, s.vx), s.o);
          if (--s.n <= 0) {
            s.l = 0;
            break;
          }
        }
      }
    }
    shots = shots.filter((s) => s.l > 0);
  }
  // ដំណើររបស់អ្នកលេងនៅលើម៉ាស៊ីននេះ
  function walk(dt) {
    if (P.down > 0) {
      P.mv = 0;
      return;
    }
    let mx = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + J.x,
      my = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0) + J.y;
    const m = hypot(mx, my);
    P.mv = m > 0.12 ? 1 : 0;
    if (P.mv) {
      const q = (min(1, m) / m) * (172 + S.shoes * 30) * dt;
      P.x += mx * q;
      P.y += my * q * 0.92;
      P.face = atan2(my, mx);
      if (abs(mx) > 0.1 && P.sw <= 0) P.d = mx > 0 ? 1 : -1;
    }
    P.x = cl(P.x, 24, WW - 24);
    P.y = cl(P.y, HZ + 60, WH - 14);
    const box = (x, y, w, h) => {
      const dx = P.x - x,
        dy = P.y - y;
      if (abs(dx) < w && abs(dy) < h) {
        if (w - abs(dx) < h - abs(dy)) P.x = x + (dx > 0 ? w : -w);
        else P.y = y + (dy > 0 ? h : -h);
      }
    };
    box(212, 322, 92, 18);
    box(1000, 330, 74, 14);
    {
      const dx = (P.x - 1050) / 120,
        dy = (P.y - 768) / 72,
        q = hypot(dx, dy);
      if (q < 1 && q > 0) {
        P.x = 1050 + (dx / q) * 120;
        P.y = 768 + (dy / q) * 72;
      }
    }
  }
  function tick(P, dt) {
    P.cd -= dt;
    P.ac -= dt;
    P.hurt -= dt;
    P.sw = max(0, P.sw - dt / (WEP[P.wep].cd * 0.8));
    if (P.tx != null) {
      const q = min(1, dt * 14);
      P.x += (P.tx - P.x) * q;
      P.y += (P.ty - P.y) * q;
    }
  }
  function fx(dt) {
    for (const p of parts) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      p.l -= dt;
    }
    parts = parts.filter((p) => p.l > 0);
    for (const t of texts) {
      t.y -= 34 * dt;
      t.l -= dt;
    }
    texts = texts.filter((t) => t.l > 0);
    shake = max(0, shake - dt * 26);
  }

  /* ---------- បង្ហាញលើអេក្រង់ ---------- */
  const COL = ['', '#d8c25a', '#9a6434', '#b5603f'],
    COD = ['', '#9f8a33', '#6f4422', '#8a432b'];
  function fence(s, hp) {
    const L = S.fence,
      m = FHP[L],
      b = hp <= 0,
      c = COL[L],
      d = COD[L],
      h = L === 3 ? 27 : 26,
      k = hp / m;
    X.save();
    X.translate(s.x, s.y);
    if (b) {
      el(-6, 0, 8, 3, d);
      ln(
        [
          [-12, -2],
          [8, 3],
        ],
        4,
        c,
      );
      ln(
        [
          [2, -5],
          [14, 1],
        ],
        3,
        d,
      );
      X.restore();
      return;
    }
    if (s.s === 0) {
      if (L === 3) {
        rr(-s.l / 2, -h, s.l, h + 3, 2, d);
        rr(-s.l / 2, -h, s.l, 8, 2, '#d07c58');
        [
          [-s.l / 2 + 2, -17, 20],
          [-s.l / 2 + 24, -17, 20],
          [-s.l / 2 + 2, -6, 10],
          [-s.l / 2 + 14, -6, 20],
          [-s.l / 2 + 36, -6, 8],
        ].forEach(([x, y, w]) => rr(x, y, w, 9, 1.5, c));
      } else {
        ln(
          [
            [-s.l / 2, -18],
            [s.l / 2, -18],
          ],
          4,
          d,
        );
        ln(
          [
            [-s.l / 2, -8],
            [s.l / 2, -8],
          ],
          4,
          d,
        );
        for (let i = 0; i < 4; i++) {
          const x = -s.l / 2 + (s.l * (i + 0.5)) / 4,
            q = k < 0.6 && i === 1 ? 9 : 0;
          if (L === 1) {
            ln(
              [
                [x, 2],
                [x, -h + q],
              ],
              5.6,
              c,
            );
            ln(
              [
                [x - 2.4, -11],
                [x + 2.4, -11],
              ],
              1.3,
              d,
            );
            el(x, -h + q, 2.8, 1.6, '#f4e7a4');
          } else {
            pa(
              `M${x - 5},2 L${x - 5},${-h + q + 3} L${x},${-h + q - 3} L${x + 5},${-h + q + 3} L${x + 5},2Z`,
              c,
            );
            ln(
              [
                [x - 3.4, 0],
                [x - 3.4, -h + q + 5],
              ],
              1.4,
              '#c08a4e',
            );
          }
        }
      }
    } else {
      if (L === 3) {
        rr(-7, -h - s.l / 2 + 6, 14, s.l + h - 4, 2, d);
        rr(-7, -h - s.l / 2 + 6, 14, s.l, 2, c);
        rr(-7, -h - s.l / 2 + 6, 5, s.l, 2, '#d07c58');
      } else {
        ln(
          [
            [0, -s.l / 2 - 14],
            [0, s.l / 2 - 14],
          ],
          4,
          d,
        );
        for (let i = 0; i < 2; i++) {
          const y = -s.l / 2 + (s.l * (i + 0.75)) / 2;
          ln(
            [
              [0, y],
              [0, y - h],
            ],
            L === 1 ? 5.6 : 9,
            c,
          );
          el(0, y - h, L === 1 ? 2.8 : 4.4, 2, L === 1 ? '#f4e7a4' : '#c08a4e');
        }
      }
    }
    if (k < 0.99) rr(-14, 6, 28 * k, 3.6, 2, k < 0.4 ? '#e23b3b' : '#ffc93c');
    X.restore();
  }
  function plot(i) {
    const [x, y] = pxy(i),
      p = S.plots[i];
    rr(x - 30, y - 28, 60, 58, 10, '#5f3a1f');
    rr(x - 30, y - 30, 60, 56, 10, p.w > 0 ? '#6b4326' : '#94602f');
    for (let j = 0; j < 4; j++) rr(x - 25, y - 24 + j * 13, 50, 5.6, 3, p.w > 0 ? '#54321b' : '#7c4d25');
  }
  function drawWorld(t) {
    X = g;
    const vw = W / Z,
      vh = H / Z;
    cam.x += (cl(P.x - vw / 2, 0, WW - vw) - cam.x) * 0.14;
    cam.y += (cl(P.y - 30 - vh / 2, 0, WH - vh) - cam.y) * 0.14;
    const sx = shake ? (R() - 0.5) * shake : 0,
      sy = shake ? (R() - 0.5) * shake : 0;
    g.setTransform(D * Z, 0, 0, D * Z, (-cam.x + sx) * D * Z, (-cam.y + sy) * D * Z);
    g.drawImage(BG, 0, 0, WW, WH);
    const vis = (x, y, m = 90) =>
      x > cam.x - m && x < cam.x + vw + m && y > cam.y - m && y < cam.y + vh + m * 2;
    S.plots.forEach((p, i) => plot(i));
    const u = under(P.x, P.y);
    if (u >= 0) {
      const [x, y] = pxy(u);
      X.beginPath();
      X.roundRect(x - 31, y - 31, 62, 60, 11);
      X.lineWidth = 3;
      X.strokeStyle = '#ffffffd0';
      X.stroke();
    }
    for (const p of traps)
      at(p.x, p.y, () => {
        el(0, 0, 15, 7, '#4a3a2a');
        pa('M-13,0 L-9,-7 L-6,-1 L-2,-8 L1,-1 L5,-8 L8,-1 L12,-6 L13,1 Q0,8 -13,0Z', '#9aa4ab');
        el(0, 2, 4, 2, '#b51f2e');
      });
    const Q = [];
    const add = (y, f) => Q.push({ y, f });
    add(330, () => put('house', 212, 330));
    add(338, () => put('stall', 1000, 338));
    PALM.forEach((p, i) => add(p[1], () => put('palm' + i, p[0], p[1])));
    S.plots.forEach((p, i) => {
      if (!p.c) return;
      const [x, y] = pxy(i);
      add(y + 12, () => {
        at(x, y + 13, () => crop(p.c, p.g, t, p.g >= 1, i * 1.3));
        if (p.h < 19.5) rr(x - 18, y + 20, (36 * p.h) / 20, 4, 2, '#e23b3b');
        if (p.g >= 1) {
          const q = sin(t * 4 + i) * 2;
          at(x + 20, y - 40 + q, () => pa('M0,-7 L2,-2 L7,0 L2,2 L0,7 L-2,2 L-7,0 L-2,-2Z', '#fff6c9'));
        } else if (p.w <= 0 && S.ph === 'day')
          at(x + 23, y - 16, () => pa('M0,-7 Q6,1 0,5 Q-6,1 0,-7Z', '#46b0d8dd'), 0.9);
      });
    });
    if (S.fence) FE.forEach((s, i) => add(s.y + (s.s ? s.l / 2 - 4 : 0), () => fence(s, S.fhp[i])));
    for (let i = 0; i < S.scare; i++) {
      const [x, y] = scPos(i);
      add(y, () => at(x, y, () => scarecrow(t + i)));
    }
    guards.forEach((o, i) => {
      const [x, y] = twPos(i);
      add(y, () => at(x, y, () => tower(t), i ? -1 : 1, 1));
    });
    dogs.forEach((o) =>
      add(o.y, () =>
        at(
          o.x,
          o.y,
          () => {
            shade(15);
            animal('dog', t, o.mv);
          },
          o.d,
          1,
        ),
      ),
    );
    for (const a of beasts) {
      if (!vis(a.x, a.y, 120)) continue;
      const A = ANI[a.k];
      add(a.y, () =>
        at(a.x, a.y, () => {
          shade(A.r * (A.fly ? 0.7 : 1.1));
          X.save();
          X.translate(0, -a.z);
          if (a.bite > 0) {
            a.bite -= 0.016;
            X.rotate(abs(sin(t * 11)) * 0.09);
          }
          X.scale(a.d, 1);
          if (a.fl > 0) X.globalAlpha = 0.55;
          animal(a.k, a.age, a.mv);
          if (a.ang > 0 && !a.out)
            at(A.r, -A.r * 2.1, () => pa('M-5,-5 L5,5 M5,-5 L-5,5 M0,-7 L0,7', 0, '#e23b3b', 2.6));
          if (a.got) at(2, -54, () => fruit(a.got), 0.7);
          X.restore();
          if (a.diz)
            for (let i = 0; i < 3; i++) {
              const q = t * 6 + i * 2.1;
              at(cos(q) * A.r * 0.8, -A.r * 2 - 10 - a.z + sin(q) * 4, () =>
                pa('M0,-6 L1.7,-1.7 L6,0 L1.7,1.7 L0,6 L-1.7,1.7 L-6,0 L-1.7,-1.7Z', '#ffe27a'),
              );
            }
          if (a.hp < a.mh && !a.out) {
            const w = A.r * 1.6;
            rr(-w / 2 - 1.5, -A.r * 2 - 19 - a.z, w + 3, 7, 3.5, '#2b0d10bb');
            rr(-w / 2, -A.r * 2 - 17.5 - a.z, w * max(0, a.hp / a.mh), 4, 2, '#ff5a4d');
          }
        }),
      );
    }
    for (const P of team())
      add(P.y, () =>
        at(P.x, P.y, () => {
          shade(17);
          if (P.down > 0) {
            at(-20, -8, () => farmer(t, 0, '', 0.3, 0, 0, KR[max(0, P.id - 1) % 4]), P.d, 1, PI / 2);
            return;
          }
          if (P.hurt > 0 && floor(t * 18) % 2) X.globalAlpha = 0.4;
          const w = WEP[P.wep];
          let a = 0.3,
            wr = -1.05;
          const la = P.d > 0 ? P.aim : PI - P.aim;
          if (P.sw > 0 || P.cd > -0.35)
            ((wr = 0), (a = w.v ? atan2(sin(la), cos(la)) : atan2(sin(la), cos(la)) - 1.7 * P.sw + 0.7));
          if (w.v && P.sw > 0) a -= P.sw * 0.18;
          X.scale(P.d * 1.06, 1.06);
          farmer(t, P.mv, P.wep, a, 0, wr, KR[max(0, P.id - 1) % 4]);
          if (!w.v && P.sw > 0.25) {
            X.save();
            X.translate(8, -29);
            X.rotate(a);
            X.beginPath();
            X.arc(0, 0, w.r * 0.86, -1.1 * P.sw, 0.12);
            X.lineWidth = 9 * P.sw;
            X.strokeStyle = P.wep === 'gold' ? '#ffe27acc' : '#ffffffb0';
            X.lineCap = 'round';
            X.stroke();
            X.restore();
          }
        }),
      );
    Q.sort((a, b) => a.y - b.y);
    for (const q of Q) q.f();
    for (const s of shots)
      at(
        s.x,
        s.y,
        () => {
          if (s.k === 'bow') {
            ln(
              [
                [-14, 0],
                [8, 0],
              ],
              2.6,
              '#f3ead2',
            );
            pa('M8,-4 L15,0 L8,4Z', '#7f8a92');
            pa('M-14,0 L-18,-4 L-10,0 L-18,4Z', '#c22a3a');
          } else if (s.k === 'gun') {
            ln(
              [
                [-12, 0],
                [0, 0],
              ],
              2.4,
              '#ffe27a99',
            );
            el(0, 0, 3.2, 3.2, '#fff6c9');
          } else el(0, 0, 4.4, 4.4, '#5a3a22');
        },
        1,
        1,
        atan2(s.vy, s.vx),
      );
    for (const p of parts) {
      X.globalAlpha = cl(p.l * 2.4, 0, 1);
      el(p.x, p.y, p.r, p.r, p.c);
    }
    X.globalAlpha = 1;
    // ពន្លឺ
    const dusk = S.ph === 'day' && mode !== 'title' ? cl((S.t - DAY * 0.72) / (DAY * 0.28), 0, 1) : 0;
    g.setTransform(D, 0, 0, D, 0, 0);
    if (dusk > 0 && nf < 0.5) {
      g.fillStyle = `rgba(255,120,40,${0.24 * dusk})`;
      g.fillRect(0, 0, W, H);
    }
    if (nf > 0.02) {
      const q = Z / 4;
      lg.globalCompositeOperation = 'source-over';
      lg.clearRect(0, 0, LC.width, LC.height);
      lg.fillStyle = `rgba(12,20,66,${0.66 * nf})`;
      lg.fillRect(0, 0, LC.width, LC.height);
      lg.globalCompositeOperation = 'destination-out';
      const lamp = (x, y, r, a) => {
        const X0 = (x - cam.x) * q,
          Y0 = (y - cam.y) * q,
          G = lg.createRadialGradient(X0, Y0, 0, X0, Y0, r * q);
        G.addColorStop(0, `rgba(0,0,0,${a})`);
        G.addColorStop(0.45, `rgba(0,0,0,${a * 0.7})`);
        G.addColorStop(1, 'rgba(0,0,0,0)');
        lg.fillStyle = G;
        lg.fillRect(X0 - r * q, Y0 - r * q, r * q * 2, r * q * 2);
      };
      for (const h of team()) lamp(h.x, h.y - 20, 215, 0.92);
      lamp(FX, FY, 330, 0.5);
      lamp(212, 250, 150, 0.85);
      lamp(1000, 280, 130, 0.8);
      guards.forEach((o, i) => {
        const p = twPos(i);
        lamp(p[0], p[1] - 100, 150, 0.8);
      });
      g.imageSmoothingEnabled = true;
      g.drawImage(LC, 0, 0, W, H);
      g.save();
      g.setTransform(D * Z, 0, 0, D * Z, -cam.x * D * Z, -cam.y * D * Z);
      g.globalAlpha = nf;
      const r = seeded(9);
      for (let i = 0; i < 46; i++) el(r() * WW, r() * 130, 1.3, 1.3, '#fff');
      el(870, 64, 26, 26, '#fdf6d8');
      el(861, 58, 5, 5, '#e3d8ae');
      el(878, 72, 7, 6, '#e3d8ae');
      if (!calm)
        for (let i = 0; i < 22; i++) {
          const x = r() * WW + sin(t * 0.7 + i) * 30,
            y = 280 + r() * 640 + cos(t * 0.9 + i * 2) * 18;
          g.globalAlpha = nf * (0.35 + 0.65 * abs(sin(t * 1.6 + i)));
          el(x, y, 2.4, 2.4, '#e8ff8a');
        }
      g.restore();
    }
    g.setTransform(D * Z, 0, 0, D * Z, -cam.x * D * Z, -cam.y * D * Z);
    X.textAlign = 'center';
    X.textBaseline = 'middle';
    X.font = '700 17px ' + FONT;
    X.lineJoin = 'round';
    // ឈ្មោះ និងឈាមរបស់មិត្ត
    for (const h of mates.values()) {
      const y = h.y - (h.down > 0 ? 40 : 86);
      X.globalAlpha = h.off ? 0.5 : 1;
      X.lineWidth = 4;
      X.font = '700 14px ' + FONT;
      X.strokeStyle = '#2b0d10';
      X.strokeText(nameOf(h.id), h.x, y);
      X.fillStyle = '#fff';
      X.fillText(nameOf(h.id), h.x, y);
      rr(h.x - 19, y + 11, 38, 6, 3, '#2b0d10bb');
      rr(h.x - 18, y + 12, max(0, (36 * h.hp) / 100), 4, 2, KR[max(0, h.id - 1) % 4][1]);
    }
    X.globalAlpha = 1;
    X.font = '700 17px ' + FONT;
    for (const q of texts) {
      X.globalAlpha = cl(q.l * 2.5, 0, 1);
      X.lineWidth = 5;
      X.strokeStyle = '#2b0d10';
      X.strokeText(q.s, q.x, q.y);
      X.fillStyle = q.c;
      X.fillText(q.s, q.x, q.y);
    }
    X.globalAlpha = 1;
    g.setTransform(D, 0, 0, D, 0, 0);
    // សញ្ញាសត្វនៅក្រៅអេក្រង់
    for (const a of beasts) {
      if (a.out) continue;
      const x = (a.x - cam.x) * Z,
        y = (a.y - 20 - cam.y) * Z;
      if (x > -18 && x < W + 18 && y > -18 && y < H + 18) continue;
      const q = atan2(y - H / 2, x - W / 2),
        ex = cl(x, W <= 640 ? 74 : 26, W - (W <= 640 ? 74 : 26)),
        ey = cl(y, 120, H - (W <= 640 ? 130 : 96));
      at(ex, ey, () => {
        el(0, 0, 15, 15, '#b51f2e');
        at(0, 0, () => pa('M-5,-7 L9,0 L-5,7Z', '#fff'), 1, 1, q);
      });
    }
    if (J.on) {
      el(J.ox, J.oy, 58, 58, '#ffffff30');
      X.beginPath();
      X.arc(J.ox, J.oy, 58, 0, 7);
      X.lineWidth = 3;
      X.strokeStyle = '#ffffffa0';
      X.stroke();
      el(J.ox + J.x * 42, J.oy + J.y * 42, 26, 26, '#ffffffdd');
    } else if (touch && mode === 'play') {
      X.globalAlpha = 0.7;
      X.beginPath();
      X.arc(82, H - 84, 46, 0, 7);
      X.lineWidth = 3;
      X.strokeStyle = '#ffffff90';
      X.stroke();
      el(82, H - 84, 20, 20, '#ffffff90');
      X.globalAlpha = 1;
    }
  }
  function poster(t) {
    X = g;
    g.setTransform(D, 0, 0, D, 0, 0);
    const hz = H * 0.6,
      q = max(W / 1100, H / 900, 0.62),
      wide = W > H * 1.05;
    let G = g.createLinearGradient(0, 0, 0, hz);
    G.addColorStop(0, '#f2694b');
    G.addColorStop(0.55, '#ff9f5c');
    G.addColorStop(1, '#ffe19a');
    g.fillStyle = G;
    g.fillRect(0, 0, W, hz + 2);
    const cx = wide ? W * 0.68 : W * 0.56;
    el(cx, hz - 70 * q, 150 * q, 150 * q, '#ffd98099');
    el(cx, hz - 70 * q, 112 * q, 112 * q, '#fff2c4');
    at(cx - 20 * q, hz + 2, () => angkor('#d8744f'), 1.55 * q);
    at(
      0,
      hz,
      () => pa('M0,4 L0,-34 Q150,-74 330,-30 Q520,-10 760,-40 Q940,-66 1100,-28 L1100,4Z', '#b9583f'),
      W / 1100,
      q,
    );
    [
      [0.05, wide ? 84 : 170, 1],
      [0.14, wide ? 60 : 120, 0.7],
      [0.9, 190, 1.05],
      [0.8, 120, 0.66],
    ].forEach(([x, h, s], i) => at(W * x, hz + (i % 2 ? 6 : 26) * q, () => palm(h, i % 2 ? -6 : 10), s * q));
    G = g.createLinearGradient(0, hz, 0, H);
    G.addColorStop(0, '#d7a53a');
    G.addColorStop(0.3, '#8fae3a');
    G.addColorStop(1, '#2f6b34');
    g.fillStyle = G;
    g.fillRect(0, hz, W, H - hz);
    const row = (y, s, c1, c2, n0) => {
      const st = 15 * s;
      for (let i = -1; i < W / st + 2; i++) {
        const x = i * st + ((n0 % 2) * st) / 2,
          w = sin(t * 1.3 + i * 0.35 + n0) * 4 * s,
          h = (34 + ((((i * 37 + n0 * 11) % 13) + 13) % 13)) * s;
        X.beginPath();
        X.moveTo(x - 3 * s, y);
        X.quadraticCurveTo(x, y - h * 0.7, x + 7 * s + w, y - h);
        X.quadraticCurveTo(x + 4 * s, y - h * 0.6, x + 4 * s, y);
        X.fillStyle = i % 2 ? c1 : c2;
        X.fill();
        if (i % 2) el(x + 10 * s + w, y - h + 5 * s, 2.8 * s, 6.4 * s, '#ffe08a', -0.6);
      }
    };
    row(hz + 30 * q, 0.75 * q, '#c79a35', '#b08a30', 1);
    row(hz + 66 * q, 1 * q, '#a8a63a', '#8a9434', 2);
    const fs = min(4.3 * q, (H * 0.4) / 64, W / 92),
      fx = wide ? W * 0.7 : W * 0.62,
      fy = hz + H * 0.2;
    at(fx - (wide ? 250 : 150) * q, fy - 26 * q, () => animal('boar', t, 0), 2.1 * q);
    at(fx + (wide ? 205 : 125) * q, fy - 46 * q, () => animal('monkey', t, 0), -1.9 * q, 1.9 * q);
    row(fy - 6 * q, 1.35 * q, '#6f9a38', '#5b8a33', 3);
    at(
      fx,
      fy,
      () => {
        shade(20);
        farmer(t, 0, 'sword', 0.15, 1, -1.15 + sin(t * 2) * 0.05);
      },
      fs,
    );
    at(fx - (wide ? 330 : 190) * q, fy + 26 * q, () => animal('rat', t, 0), 1.9 * q);
    at(fx - (wide ? 120 : 70) * q, hz - 190 * q + sin(t * 1.5) * 10, () => animal('bird', t, 1), 1.5 * q);
    at(
      fx + (wide ? 170 : 90) * q,
      hz - 240 * q + cos(t * 1.3) * 9,
      () => animal('bird', t + 1, 1),
      -1.2 * q,
      1.2 * q,
    );
    row(fy + 62 * q, 1.9 * q, '#437f35', '#37702f', 4);
    row(fy + 128 * q, 2.3 * q, '#2f6b34', '#285c2d', 5);
    row(H + 34 * q, 2.5 * q, '#27592c', '#214c26', 6);
  }

  /* ---------- សំឡេង ---------- */
  let AC = null,
    mute = 0,
    mt = 0,
    mi = 4;
  try {
    mute = +localStorage.getItem('psok-mute') || 0;
  } catch (e) {}
  const tone = (f, d, ty = 'triangle', v = 0.12, to = 0, w = 0) => {
    if (!AC || mute) return;
    const o = AC.createOscillator(),
      a = AC.createGain(),
      n = AC.currentTime + w;
    o.type = ty;
    o.frequency.setValueAtTime(f, n);
    if (to) o.frequency.exponentialRampToValueAtTime(to, n + d);
    a.gain.setValueAtTime(v, n);
    a.gain.exponentialRampToValueAtTime(0.0008, n + d);
    o.connect(a).connect(AC.destination);
    o.start(n);
    o.stop(n + d);
  };
  const noise = (d, v = 0.14, f = 1200) => {
    if (!AC || mute) return;
    const n = (AC.sampleRate * d) | 0,
      b = AC.createBuffer(1, n, AC.sampleRate),
      c = b.getChannelData(0);
    for (let i = 0; i < n; i++) c[i] = (R() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(),
      q = AC.createBiquadFilter(),
      a = AC.createGain();
    q.type = 'lowpass';
    q.frequency.value = f;
    a.gain.value = v;
    s.buffer = b;
    s.connect(q).connect(a).connect(AC.destination);
    s.start();
  };
  const SF = {
    swing: () => noise(0.12, 0.1, 2400),
    hit: () => {
      tone(210, 0.09, 'square', 0.05, 120);
      noise(0.05, 0.08);
    },
    chase: () => {
      tone(660, 0.09, 'triangle', 0.1);
      tone(990, 0.14, 'triangle', 0.1, 0, 0.07);
    },
    pick: () => {
      tone(780, 0.08);
      tone(1170, 0.12, 'triangle', 0.1, 0, 0.05);
    },
    plant: () => tone(300, 0.08, 'triangle', 0.12, 200),
    water: () => noise(0.18, 0.09, 3000),
    no: () => tone(160, 0.16, 'square', 0.05, 110),
    buy: () => [520, 660, 880].forEach((f, i) => tone(f, 0.12, 'triangle', 0.11, 0, i * 0.07)),
    sell: () => [880, 1100, 1320, 1760].forEach((f, i) => tone(f, 0.1, 'triangle', 0.09, 0, i * 0.05)),
    sling: () => tone(420, 0.1, 'triangle', 0.12, 900),
    bow: () => {
      tone(300, 0.12, 'sawtooth', 0.05, 120);
      noise(0.05, 0.05, 4000);
    },
    gun: () => {
      noise(0.28, 0.3, 1500);
      tone(120, 0.2, 'square', 0.09, 45);
    },
    crunch: () => noise(0.14, 0.14, 900),
    crack: () => {
      noise(0.16, 0.18, 700);
      tone(150, 0.12, 'square', 0.05, 70);
    },
    hurt: () => tone(260, 0.2, 'sawtooth', 0.08, 90),
    faint: () => [400, 320, 240, 160].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, 0, i * 0.16)),
    bark: () => tone(420, 0.07, 'sawtooth', 0.05, 240),
    night: () => [196, 165, 131].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, 0, i * 0.2)),
    dawn: () => [392, 494, 587, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, 0, i * 0.12)),
  };
  const sfx = (k) => {
    emit('s', k);
    if (has(SF, k)) SF[k]();
  };
  const ron = [262, 294, 330, 392, 440, 523, 587, 659, 784];
  function music(dt) {
    if (!AC || mute || (mt -= dt) > 0) return;
    const n = S.ph === 'night';
    mt = n ? 0.34 : 0.29;
    if (R() < 0.24) return;
    mi = cl(mi + pick([-2, -1, -1, 1, 1, 2]), 0, 8);
    const f = ron[mi] * (n ? 0.5 : 1);
    tone(f, 0.42, 'sine', 0.045);
    tone(f * 4, 0.08, 'sine', 0.012);
    if (n && R() < 0.45) tone(82, 0.16, 'sine', 0.12, 48);
  }
  const audio = () => {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume().catch(() => {});
    } catch (e) {}
  };

  /* ---------- ផ្ទាំងបញ្ជា ---------- */
  const K = {},
    J = { on: 0, x: 0, y: 0, ox: 0, oy: 0, id: -1 },
    F = { a: 0, f: 0 };
  const seen = {};
  const set = (id, v) => {
    if (seen[id] !== v) {
      seen[id] = v;
      $(id).textContent = v;
    }
  };
  function icon(c, k) {
    X = c.getContext('2d');
    X.setTransform(1, 0, 0, 1, 0, 0);
    X.clearRect(0, 0, c.width, c.height);
    const s = c.width / 48;
    X.scale(s, s);
    X.translate(24, 24);
    if (CROP[k]) at(0, 2, () => fruit(k), 1.05);
    else if (WEP[k]) {
      const q = { gold: 0.74, gun: 0.8, sling: 1.3, bow: 0.92 }[k] || 1,
        o = { gold: 22, gun: 14, sling: 7, bow: 13, sword: 17, stick: 13 }[k];
      at(-o * 0.7 * q, o * 0.7 * q, () => weapon(k), q, q, -PI / 4);
    } else if (k === 'water') pa('M0,-18 Q16,2 10,11 Q0,22 -10,11 Q-16,2 0,-18Z', '#36a3cf');
    else if (k === 'plant') {
      ln(
        [
          [0, 16],
          [0, -6],
        ],
        4,
        '#4c9a35',
      );
      el(-9, -8, 10, 5.4, '#7cc653', 0.6);
      el(9, -10, 10, 5.4, '#4c9a35', -0.6);
      el(0, 17, 16, 4.4, '#94602f');
    } else if (k === 'shop') at(0, 20, () => stall(), 0.29);
    else if (k === 'med') {
      rr(-9, -10, 18, 26, 5, '#2f8a3c');
      rr(-6, -18, 12, 9, 2, '#8a5a30');
      rr(-9, -3, 18, 11, 0, '#fff');
      rr(-2, -1, 4, 7, 1, '#b51f2e');
      rr(-4, 1, 8, 3, 1, '#b51f2e');
    } else if (k === 'life')
      pa('M0,16 C-26,-2 -16,-18 -7,-16 Q-2,-15 0,-9 Q2,-15 7,-16 C16,-18 26,-2 0,16Z', '#c22a3a');
    else if (k === 'shoes') {
      [
        [-9, 3],
        [9, -3],
      ].forEach(([x, y]) =>
        at(x, y, () => {
          pa('M-7,-14 Q0,-20 7,-14 Q9,0 6,14 Q0,19 -6,14 Q-9,0 -7,-14Z', '#36a3cf');
          pa('M0,-12 L-6,2 M0,-12 L6,2', 0, '#fff', 3);
        }),
      );
    } else if (k === 'land') {
      rr(-19, -15, 38, 32, 6, '#94602f');
      [-9, 1, 11].forEach((y) => rr(-15, y - 2, 30, 5, 2, '#6b4326'));
      at(-8, 0, () => crop('rice', 0.5, 0, 0, 0), 0.5);
      at(9, 8, () => crop('rice', 0.5, 0, 0, 0), 0.5);
    } else if (k === 'scare') at(0, 20, () => scarecrow(0), 0.58);
    else if (k === 'tower') at(0, 21, () => tower(0), 0.27);
    else if (k === 'trap') {
      el(0, 4, 18, 9, '#4a3a2a');
      pa('M-17,4 L-12,-9 L-8,2 L-3,-11 L1,2 L6,-11 L10,2 L15,-8 L17,4 Q0,15 -17,4Z', '#9aa4ab');
      el(0, 6, 5, 3, '#b51f2e');
    } else if (k === 'fix') {
      ln(
        [
          [-13, 14],
          [7, -6],
        ],
        6,
        '#8a5a30',
      );
      at(9, -9, () => rr(-12, -7, 24, 13, 3, '#7f8a92'), 1, 1, PI / 4);
    } else if (k.startsWith('fence')) {
      const f = S.fence;
      S.fence = +k[5] || 1;
      at(-1, 14, () => fence({ x: 0, y: 0, s: 0, l: 40 }, FHP[S.fence]), 1);
      S.fence = f;
    } else if (AW[k]) {
      const q = 44 / AW[k];
      at(k === 'buff' || k === 'boar' ? -2 : -1, k === 'bird' ? 4 : 18, () => animal(k, 0.4, 0), q);
    }
    X = g;
  }
  const icons = (r) => r.querySelectorAll('canvas[data-i]').forEach((c) => icon(c, c.dataset.i));
  const cv = (k) => `<canvas width="96" height="96" data-i="${k}"></canvas>`;
  function bars() {
    $('seeds').innerHTML = Object.entries(CROP)
      .filter(([k, c]) => c.d <= S.day)
      .map(
        ([k, c]) =>
          `<button data-s="${k}" aria-pressed="${k === P.seed}" title="ពូជ${c.n} ${riel(c.c)}" aria-label="ពូជ${c.n}">${cv(k)}</button>`,
      )
      .join('');
    $('weps').innerHTML = S.own
      .map(
        (k, i) =>
          `<button data-w="${k}" aria-pressed="${k === P.wep}" title="${WEP[k].n}" aria-label="${WEP[k].n}">${cv(k)}${touch ? '' : `<span>${km(i + 1)}</span>`}</button>`,
      )
      .join('');
    icons($('bars'));
    icon($('bA').firstChild, P.wep);
    $('bA').lastChild.textContent = WEP[P.wep].v ? 'បាញ់' : 'វាយ';
  }
  const TUT = [
    'ដើរទៅលើដី រួចចុច «ដាំ» ឲ្យបាន ៤ ឡូត៍',
    'ចុច «ស្រោចទឹក» ដើម្បីឲ្យដំណាំលូតលាស់លឿនទ្វេដង',
    'ពេលផលទុំ ដើរកាត់ពីលើដើម្បីប្រមូល',
    'បើក «ផ្សារ» ដើម្បីលក់ផល ហើយទិញអាវុធ ឬរបង',
    'ដាំបន្តសិន រួចចុច «ចូលយប់ឥឡូវ» ពេលត្រៀមរួច',
    'ចុចប៊ូតុងក្រហម ដើម្បីដេញសត្វចេញពីចម្ការ',
  ];
  // ដំណឹងសំខាន់ដែលត្រូវបង្ហាញជំនួសការណែនាំ
  const notice = () => {
    if (visiting && (!Net.link || clock - heard > 2.5)) return 'កំពុងរង់ចាំម្ចាស់ចម្ការ…';
    if (hosting() && !Net.link) return 'ដាច់អ៊ីនធឺណិត កំពុងភ្ជាប់ទៅមិត្តវិញ…';
    if (P.down > 0) return `ពូសុខសន្លប់ នឹងដឹងខ្លួនវិញក្នុង ${km(Math.ceil(P.down))} វិនាទី`;
    if (Net.user && !visiting && Net.state === 'err') return 'រក្សាទុកលើគណនីមិនទាន់បាន កំពុងព្យាយាមម្ដងទៀត';
    if (Net.user && !visiting && Net.state === 'auth') return 'គណនីបានចាកចេញ សូមទៅទំព័រដើម ហើយចូលគណនីម្ដងទៀត';
    return '';
  };
  let lastA = '';
  function hud() {
    set('mv', riel(S.money));
    set('pt', (S.ph === 'day' ? 'ថ្ងៃទី ' : 'យប់ទី ') + km(S.day));
    $('pb').style.width = (S.ph === 'day' ? 1 - S.t / DAY : 1 - S.t / NIGHT) * 100 + '%';
    $('pb').style.background = S.ph === 'day' ? '#ffc93c' : '#4a5bb0';
    $('hp').style.width = max(0, P.hp) + '%';
    $('skip').hidden = S.ph !== 'day' || S.tut < 3 || !!visiting;
    $('bRoom').hidden = !Net.room;
    if (Net.room) set('rn', km(Net.room.players.length) + '/' + km(4));
    if (seen.h !== S.lives) {
      seen.h = S.lives;
      $('hearts').innerHTML =
        '<svg viewBox="-9 -9 18 17"><path d="M0 7C-13-1-8-9-3.5-8Q-1-7.5 0-4.5Q1-7.5 3.5-8C8-9 13-1 0 7Z" fill="#c22a3a"/></svg>'.repeat(
          S.lives,
        );
    }
    const n = Object.values(S.inv).reduce((a, b) => a + b, 0);
    $('bag').hidden = !n;
    set('bag', km(n));
    const h =
      notice() || (S.tut < TUT.length && !(S.tut === 5 && (S.ph === 'day' || S.day > 1)) ? TUT[S.tut] : '');
    $('hint').hidden = !h;
    set('hint', h);
    let a = ctx();
    const i = a || 'plant',
      key = a + P.seed;
    if (key !== lastA) {
      lastA = key;
      icon($('bF').firstChild, i === 'plant' ? P.seed : i === 'pick' ? S.plots[under(P.x, P.y)].c : i);
      $('bF').lastChild.textContent = { plant: 'ដាំ', water: 'ស្រោចទឹក', shop: 'ចូលផ្សារ', pick: 'ប្រមូល' }[i];
      $('bF').classList.toggle('off', !a);
    }
  }

  /* ---------- ផ្ទាំងផ្សារ និងរបាយការណ៍ ---------- */
  let tab = 'sell';
  const box = $('box');
  const open = (html, cls = '') => {
    if (mode !== 'title') mode = 'menu';
    Object.keys(K).forEach((k) => (K[k] = 0));
    F.a = F.f = P.md = 0;
    J.on = J.x = J.y = 0;
    document.querySelectorAll('.dn').forEach((b) => b.classList.remove('dn'));
    box.className = cls;
    box.innerHTML = html;
    icons(box);
    $('veil').hidden = false;
    const b = box.querySelector('input:not([type=checkbox])') || box.querySelector('footer .btn');
    b && b.focus({ preventScroll: true });
  };
  const close = () => {
    $('veil').hidden = true;
    if (mode === 'title') return;
    mode = 'play';
    save();
  };
  const price = (k) => round((CROP[k].s * S.price[k]) / 10) * 10;
  const total = () => Object.keys(CROP).reduce((s, k) => s + S.inv[k] * price(k), 0);
  const fixCost = () =>
    S.fence
      ? round((S.fhp.reduce((s, h) => s + 1 - h / FHP[S.fence], 0) * [0, 150, 420, 1000][S.fence]) / 50) * 50
      : 0;
  const buyB = (id, p, off) =>
    `<button class="btn" data-b="${id}" ${off || S.money < p ? 'disabled' : ''}>${off || riel(p)}</button>`;
  function shop(t) {
    tab = t || tab;
    const keep = box.querySelector('#in') && mode === 'menu' ? box.querySelector('#in').scrollTop : 0;
    let h = '';
    if (tab === 'sell') {
      const L = Object.keys(CROP).filter((k) => CROP[k].d <= S.day);
      h = L.map((k) => {
        const q = S.price[k],
          n = S.inv[k];
        return `<div class="it">${cv(k)}<div><b>${CROP[k].n} × ${km(n)}</b><p>តម្លៃថ្ងៃនេះ ${riel(price(k))} <span class="${q >= 1 ? 'up' : 'dn2'}">${q > 1 ? '▲ ឡើងថ្លៃ' : q < 1 ? '▼ ចុះថ្លៃ' : ''}</span></p></div><button class="btn" data-l="${k}" ${n ? '' : 'disabled'}>${n ? riel(n * price(k)) : 'គ្មានផល'}</button></div>`;
      }).join('');
    } else if (tab === 'wep')
      h = Object.entries(WEP)
        .map(
          ([k, w]) =>
            `<div class="it">${cv(k)}<div><b>${w.n}</b><p>${w.t}</p><span class="pw" role="img" aria-label="កម្លាំង ${km(w.pw)} ភាគរយ"><i style="width:${w.pw}%"></i></span></div>${S.own.includes(k) ? `<button class="btn w" data-e="${k}" ${P.wep === k ? 'disabled' : ''}>${P.wep === k ? 'កំពុងកាន់' : 'កាន់'}</button>` : buyB(k, w.p)}</div>`,
        )
        .join('');
    else
      h = (tab === 'def' ? DEF : FARM)
        .map((d) => {
          if (d.id === 'fix') {
            if (!S.fence) return '';
            const c = fixCost();
            return `<div class="it">${cv('fix')}<div><b>${d.n()}</b><p>${d.t()}</p></div>${buyB('fix', c, c ? '' : 'នៅល្អ')}</div>`;
          }
          const l = S[d.id] || 0,
            mx = d.max && l >= d.max,
            full =
              d.id === 'med' && P.hp >= 99
                ? 'ឈាមពេញ'
                : d.id === 'life' && S.lives >= 5
                  ? 'ពេញហើយ'
                  : mx
                    ? 'ពេញហើយ'
                    : '';
          const cnt =
            d.max && d.id !== 'fence' ? ` <span style="color:#6a4a4c">${km(l)}/${km(d.max)}</span>` : '';
          return `<div class="it">${cv(d.id === 'fence' ? 'fence' + min(3, l + 1) : d.id)}<div><b>${d.n(l)}${cnt}</b><p>${d.t(l)}</p></div>${buyB(d.id, mx ? 0 : d.p(l), full)}</div>`;
        })
        .join('');
    const T = [
      ['sell', 'លក់ផល'],
      ['wep', 'អាវុធ'],
      ['def', 'ការពារ'],
      ['farm', 'ចម្ការ'],
    ];
    open(
      `<header class="krama"><h2 id="bt">ផ្សារភូមិ</h2><span class="chip">${riel(S.money)}</span></header><div id="tabs" role="tablist">${T.map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div><div id="in">${h}</div><footer>${tab === 'sell' ? `<button class="btn" data-l="all" ${total() ? '' : 'disabled'}>លក់ទាំងអស់ ${total() ? riel(total()) : ''}</button>` : ''}<button class="btn w" data-x>ត្រឡប់ទៅចម្ការ</button></footer>`,
    );
    box.querySelector('#in').scrollTop = keep;
  }
  // Prices and limits are checked again here: two players can press the same button together.
  function buy(id, h = P) {
    if (visiting) {
      if (has(WEP, id)) want = id;
      sfx('buy');
      return Net.send({ k: 'b', id });
    }
    const w = has(WEP, id) && WEP[id];
    if (w) {
      if (S.money < w.p || S.own.includes(id)) return;
      S.money -= w.p;
      S.own.push(id);
      h.wep = id;
    } else if (id === 'fix') {
      const c = fixCost();
      if (S.money < c || !c) return;
      S.money -= c;
      S.fhp.fill(FHP[S.fence]);
    } else {
      const d = [...DEF, ...FARM].find((d) => d.id === id),
        l = S[id] || 0;
      if (!d || (d.max && l >= d.max) || (id === 'life' && S.lives >= 5) || (id === 'med' && h.hp >= 99)) return;
      const p = d.p(l);
      if (S.money < p) return;
      S.money -= p;
      if (id === 'med') h.hp = 100;
      else if (id === 'life') S.lives++;
      else if (id === 'land') {
        const [oc, or] = grid(),
          old = S.plots;
        S.land++;
        const [nc, nr] = grid(),
          dx = floor((nc - oc) / 2),
          dy = floor((nr - or) / 2);
        S.plots = Array.from({ length: nc * nr }, () => ({ c: '', g: 0, w: 0, h: 20 }));
        old.forEach((q, i) => (S.plots[(floor(i / oc) + dy) * nc + (i % oc) + dx] = q));
        S.fhp = [];
        traps = [];
        beasts.forEach((a) => (a.tg = -1));
      } else {
        S[id]++;
        if (id === 'fence') S.fhp = FE.map(() => FHP[S.fence]);
      }
      sync();
    }
    if (S.tut === 3) S.tut = 4;
    sfx('buy');
    bars();
    if (h === P) shop();
  }
  function sell(k, h = P) {
    if (visiting) {
      sfx('sell');
      return Net.send({ k: 'l', id: k });
    }
    const L = k === 'all' ? Object.keys(CROP) : [k];
    let s = 0;
    L.forEach((q) => {
      s += S.inv[q] * price(q);
      S.inv[q] = 0;
    });
    if (!s) return;
    earn(s);
    sfx('sell');
    if (h === P) shop();
  }
  const foot = (a, b) =>
    `<footer>${a ? `<button class="btn w" data-m="${a[0]}">${a[1]}</button>` : ''}<button class="btn" data-m="${b[0]}">${b[1]}</button></footer>`;
  const NEW = { 2: 'monkey', 3: 'boar', 5: 'eleph', 6: 'buff', 10: 'eleph', 15: 'eleph' },
    NT = {
      monkey: 'ស្វាលួចផលទុំ ហើយឡើងរំលងរបងឬស្សី',
      boar: 'ជ្រូកព្រៃខឹង ហើយដេញបុកពេលត្រូវវាយ',
      eleph: 'ដំរីមាំណាស់ ត្រូវការអាវុធខ្លាំង និងរបងរឹង',
      buff: 'ក្របីព្រៃបំបែករបងលឿន',
    };
  function report(n, ft) {
    // In a room the farm keeps running behind open dialogs: do not replace the one being used.
    if (Net.room && mode === 'menu') return note(`ថ្ងៃទី ${km(S.day)}`);
    const c = Object.entries(rep.ch),
      k = NEW[S.day],
      s = Object.entries(CROP).find(([a, b]) => b.d === S.day);
    open(
      `<header class="krama"><h2 id="bt">${ft ? 'ពូសុខសន្លប់' : 'ភ្លឺហើយ!'}</h2><span class="chip">ថ្ងៃទី ${km(S.day)}</span></header><div id="in">${ft ? `<p class="note">អ្នកភូមិជួយសង្គ្រោះពូសុខទាន់។ បាត់ជីវិតមួយ និងលុយ ${riel(rep.lostM)}។</p>` : ''}
 <div class="row"><span>ដេញសត្វបាន</span><b>${km(c.reduce((a, b) => a + b[1], 0))} ក្បាល</b></div><div class="row"><span>រង្វាន់ពីភូមិ</span><b class="up">${riel(rep.b)}</b></div><div class="row"><span>ដំណាំបាត់បង់</span><b>${km(rep.lost)} ឡូត៍</b></div>
 ${s ? `<div class="new">${cv(s[0])}<div><b>ពូជថ្មី៖ ${s[1].n}</b><br>ពូជ ${riel(s[1].c)} លក់បានប្រហែល ${riel(s[1].s)}</div></div>` : ''}${k ? `<div class="new">${cv(k)}<div><b>យប់នេះ ${ANI[k].n}នឹងមក</b><br>${NT[k]}</div></div>` : ''}</div>${foot(['play', 'ធ្វើចម្ការ'], ['shop', 'ទៅផ្សារ'])}`,
      's',
    );
  }
  function over() {
    let best = 0;
    if (!visiting) {
      if (Net.user) {
        best = Net.user.best;
        Net.push(null, S.day - 1);
      } else
        try {
          best = +localStorage.getItem('psok-best') || 0;
          localStorage.setItem('psok-best', max(best, S.day - 1));
          localStorage.removeItem('psok');
        } catch (e) {}
      snap = null;
    }
    const mine = visiting
      ? '<p class="note">រង់ចាំម្ចាស់ចម្ការចាប់ផ្ដើមម្ដងទៀត ឬចេញពីបន្ទប់។</p>'
      : `<div class="row"><span>កំណត់ត្រាល្អបំផុត</span><b>${km(max(best, S.day - 1))} យប់</b></div>`;
    open(
      `<header class="krama"><h2 id="bt">ចប់ហ្គេម</h2></header><div id="in"><p class="note">ពូសុខអស់ជីវិតហើយ តែលើកក្រោយអាចការពារបានយូរជាងនេះ។</p><div class="row"><span>ការពារបាន</span><b>${km(S.day - 1)} យប់</b></div>${mine}<div class="row"><span>ដេញសត្វបានសរុប</span><b>${km(S.chased)} ក្បាល</b></div><div class="row"><span>រកលុយបានសរុប</span><b>${riel(S.earned)}</b></div></div>${visiting ? foot(null, ['title', 'ចេញពីបន្ទប់']) : foot(['title', 'ទំព័រដើម'], ['new', 'លេងម្ដងទៀត'])}`,
      's',
    );
  }
  function win() {
    sfx('dawn');
    open(
      `<header class="krama"><h2 id="bt">ជ័យជំនះ!</h2></header><div id="in"><p class="note">ពូសុខការពារចម្ការបាន ${km(GOAL)} យប់ ភូមិទាំងមូលអរគុណគាត់។ អាចលេងបន្ត ដើម្បីបំបែកកំណត់ត្រា។</p><div class="row"><span>ដេញសត្វបានសរុប</span><b>${km(S.chased)} ក្បាល</b></div><div class="row"><span>រកលុយបានសរុប</span><b>${riel(S.earned)}</b></div></div>${foot(['title', 'ទំព័រដើម'], ['play', 'លេងបន្ត'])}`,
      's',
    );
  }
  const HELP = touch
    ? 'អូសលើអេក្រង់ដើម្បីដើរ។ ប៊ូតុងពណ៌សប្រើដាំ និងស្រោចទឹក ប៊ូតុងក្រហមប្រើវាយសត្វ។'
    : 'ដើរ៖ WASD ឬព្រួញ · វាយ៖ Space ឬចុចម៉ៅស៍ · ដាំ និងស្រោចទឹក៖ E · ប្ដូរពូជ៖ Q · អាវុធ៖ 1–6 · ផ្សារ៖ B';
  function pause() {
    open(
      `<header class="krama"><h2 id="bt">ផ្អាក</h2></header><div id="in"><p class="note">${HELP}</p><p class="note">សត្វមិនស្លាប់ទេ វារត់ត្រឡប់ចូលព្រៃវិញ។ ការពារឲ្យបាន ${km(GOAL)} យប់ដើម្បីឈ្នះ។</p>${Net.room ? '<p class="note">ពេលលេងជាមួយគ្នា ចម្ការមិនឈប់ទេ ទោះបើកផ្ទាំងនេះក៏ដោយ។</p>' : ''}<button class="btn w wide" data-m="mute">សំឡេង៖ ${mute ? 'បិទ' : 'បើក'}</button>${Net.user ? `<button class="btn w wide" data-m="room">${Net.room ? 'បន្ទប់លេង' : 'អញ្ជើញមិត្តមកជួយ'}</button>` : ''}${visiting ? '' : `<p class="note" id="svd">${esc(saved())}</p>`}</div>${foot(['title', visiting ? 'ចេញពីបន្ទប់' : 'ទំព័រដើម'], ['play', 'លេងបន្ត'])}`,
      's',
    );
  }
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.t) shop(d.t);
    else if (d.b) buy(d.b);
    else if (d.l) sell(d.l);
    else if (d.e) {
      P.wep = d.e;
      bars();
      shop();
    } else if ('x' in d) close();
    else if (d.m === 'play') close();
    else if (d.m === 'shop') shop('sell');
    else if (d.m === 'new') begin(null);
    else if (d.m === 'title') home();
    else if (d.m === 'mute') {
      mute = +!mute;
      try {
        localStorage.setItem('psok-mute', mute);
      } catch (e) {}
      pause();
    } else if (d.m === 'room') {
      if (Net.room) roomBox();
      else {
        busy('កំពុងបង្កើតបន្ទប់…');
        Net.host();
      }
    } else if (d.m === 'copy') copyLink(b);
    else if (d.m === 'part') {
      if (visiting) home();
      else {
        Net.leave();
        endRoom();
        close();
      }
    } else if (d.m === 'reload') {
      mode = 'title'; // so that home() does not save the outdated farm over the newer one
      Net.accept();
      snap = null;
      home();
    } else if (d.a) authBox(d.a);
  });

  /* ---------- គណនី ---------- */
  const ERR = {
    offline: 'ភ្ជាប់ទៅម៉ាស៊ីនមេមិនបាន សូមព្យាយាមម្ដងទៀត',
    server: 'ម៉ាស៊ីនមេមានបញ្ហា សូមព្យាយាមម្ដងទៀត',
    denied: 'គណនីមិនទាន់ដំណើរការ៖ ត្រូវដាក់ច្បាប់ក្នុង Firebase សិន',
    bad_name: 'ឈ្មោះត្រូវមាន ២ ដល់ ២០ តួ ហើយប្រើបានតែអក្សរ និងលេខ',
    bad_password: 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួ',
    bad_login: 'ឈ្មោះ ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ',
    name_taken: 'ឈ្មោះនេះមានគេប្រើហើយ សូមជ្រើសឈ្មោះផ្សេង',
    rate: 'សាកច្រើនដងពេក សូមរង់ចាំបន្តិចសិន',
    no_room: 'រកបន្ទប់នេះមិនឃើញ សូមពិនិត្យលេខកូដម្ដងទៀត',
    full: 'បន្ទប់នេះពេញហើយ (៤ នាក់)',
    own_room: 'នេះជាបន្ទប់របស់អ្នកផ្ទាល់ មិត្តត្រូវចូលដោយគណនីផ្សេង',
    busy: 'បន្ទប់ពេញអស់ហើយ សូមព្យាយាមពេលក្រោយ',
    host_left: 'ម្ចាស់ចម្ការបានបិទបន្ទប់',
    replaced: 'គណនីនេះបានចូលលេងនៅកន្លែងផ្សេង',
    lost: 'ដាច់ការតភ្ជាប់ជាមួយបន្ទប់',
    silent: 'ម្ចាស់ចម្ការមិនទាន់ឆ្លើយតប សូមព្យាយាមម្ដងទៀត',
  };
  const why = (c) => ERR[c] || ERR.server;
  const saved = () =>
    !Net.user
      ? Net.online
        ? 'រក្សាទុកតែក្នុងឧបករណ៍នេះ។ ចូលគណនីនៅទំព័រដើម ដើម្បីរក្សាទុកលើអ៊ីនធឺណិត។'
        : 'រក្សាទុកស្វ័យប្រវត្តិក្នុងឧបករណ៍នេះ។'
      : Net.state === 'ok' || Net.state === 'wait'
        ? `រក្សាទុកស្វ័យប្រវត្តិក្នុងគណនី ${Net.user.name}`
        : 'មិនទាន់បានរក្សាទុកលើគណនីទេ ទុកក្នុងឧបករណ៍នេះសិន។';
  const busy = (s, stop) =>
    open(`<div id="in"><p class="note mid">${s}</p></div>${stop ? foot(null, ['title', 'បោះបង់']) : ''}`, 's lock');
  const oops = (s) =>
    open(
      `<header class="krama"><h2 id="bt">ពូសុខ</h2></header><div id="in"><p class="note">${s}</p></div>${foot(null, ['play', 'យល់ព្រម'])}`,
      's',
    );

  let after = null; // អ្វីដែលត្រូវធ្វើបន្ទាប់ពីចូលគណនីរួច
  function authBox(t = 'login') {
    const old = box.querySelector('#fa');
    const name = old ? old.elements.name.value : Net.user ? Net.user.name : '';
    const neu = t === 'register';
    open(
      `<header class="krama"><h2 id="bt">គណនី</h2></header><div id="tabs" role="tablist">${[
        ['login', 'ចូលគណនី'],
        ['register', 'បង្កើតគណនី'],
      ]
        .map(([k, n]) => `<button role="tab" data-a="${k}" aria-selected="${k === t}">${n}</button>`)
        .join('')}</div><form id="fa" data-f="${t}"><div id="in">
<label>ឈ្មោះ<input name="name" value="${esc(name)}" maxlength="40" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
<label>ពាក្យសម្ងាត់<input name="password" type="password" ${neu ? 'minlength="8" ' : ''}maxlength="128" autocomplete="${neu ? 'new-password' : 'current-password'}" required></label>
<label class="ck"><input type="checkbox" data-show>បង្ហាញពាក្យសម្ងាត់</label>
<p class="err" role="alert"></p>
<p class="note">${neu ? 'ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួ។ សូមចាំទុកឲ្យបានល្អ ព្រោះបើភ្លេច មិនអាចយកគណនីមកវិញបានទេ។' : 'ចូលគណនីដើម្បីបន្តចម្ការរបស់អ្នកពីឧបករណ៍ណាក៏បាន។'}</p>
</div><footer><button type="button" class="btn w" data-x>ថយក្រោយ</button><button class="btn" type="submit">${neu ? 'បង្កើតគណនី' : 'ចូលគណនី'}</button></footer></form>`,
      's',
    );
  }
  async function submitAuth(f) {
    const e = f.elements,
      go = f.querySelector('[type=submit]'),
      err = f.querySelector('.err');
    if (go.disabled) return;
    go.disabled = true;
    err.textContent = '';
    try {
      await Net[f.dataset.f](e.name.value, e.password.value);
    } catch (x) {
      err.textContent = why(x.code);
      go.disabled = false;
      return;
    }
    // ចម្ការដែលលេងមុនមានគណនី ត្រូវយកទៅដាក់ក្នុងគណនីថ្មី
    const s = Net.isNew() && !Net.save && (local() || snap);
    snap = null;
    if (s) {
      let best = 0;
      try {
        best = floor(num(+localStorage.getItem('psok-best'), 0, 9999));
        localStorage.removeItem('psok');
      } catch (_) {}
      Net.push(s, best);
    }
    home();
    const next = after;
    after = null;
    if (next) next();
  }
  async function logout() {
    busy('កំពុងចាកចេញ…');
    try {
      await Net.logout();
    } catch (x) {
      return oops(why(x.code));
    }
    snap = null;
    home();
  }

  /* ---------- បន្ទប់លេងជាមួយគ្នា ---------- */
  const digits = (s) => s.replace(/[០-៩]/g, (d) => d.charCodeAt(0) - 0x17e0).replace(/\D/g, '');
  const nameOf = (id) => {
    const p = Net.room && Net.room.players.find((p) => p.id === id);
    return p ? p.name : '';
  };
  function coopBox(code = '', e = '') {
    if (!Net.user || Net.state === 'auth') {
      after = () => coopBox(code);
      return authBox(Net.user ? 'login' : 'register');
    }
    open(
      `<header class="krama"><h2 id="bt">លេងជាមួយមិត្ត</h2></header><form id="fj" data-f="join"><div id="in">
<p class="note">ចូលទៅជួយចម្ការរបស់មិត្ត ដោយប្រើលេខកូដ ៦ ខ្ទង់ដែលមិត្តផ្ញើមក។</p>
<label>លេខកូដបន្ទប់<input name="code" class="code" value="${esc(code)}" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="000000"></label>
<p class="err" role="alert">${e}</p>
<button class="btn wide" type="submit">ចូលបន្ទប់</button>
<p class="note">ឬបើកចម្ការរបស់អ្នក ឲ្យមិត្តមកជួយបានដល់ ៣ នាក់។</p>
<button type="button" class="btn w wide" data-m="room">បើកបន្ទប់របស់ខ្ញុំ</button>
</div></form><footer><button class="btn w" data-x>ថយក្រោយ</button></footer>`,
      's',
    );
  }
  const link = () => `${location.origin}${location.pathname}?room=${Net.room.code}`;
  function roomBox() {
    const r = Net.room;
    open(
      `<header class="krama"><h2 id="bt">បន្ទប់លេង</h2><span class="chip">${km(r.players.length)}/${km(4)}</span></header><div id="in"><p class="note mid">លេខកូដបន្ទប់</p><p class="big">${esc(r.code)}</p>
<button class="btn w wide" data-m="copy">ចម្លងតំណសម្រាប់ផ្ញើឲ្យមិត្ត</button>
${r.players.map((p) => `<div class="row"><span><i class="dot" style="background:${KR[(num(p.id, 1, 9) - 1) % 4][0]}"></i>${esc(p.name)}${p.id === r.me ? ' (អ្នក)' : ''}</span><b>${p.id === 1 ? 'ម្ចាស់ចម្ការ' : p.on ? '' : 'ដាច់…'}</b></div>`).join('')}
<p class="note">${visiting ? 'អ្នកកំពុងជួយចម្ការរបស់មិត្ត។ ចម្ការរបស់អ្នកផ្ទាល់នៅដដែល។' : 'លុយ អាវុធ និងដំណាំប្រើរួមគ្នា ហើយរក្សាទុកក្នុងគណនីរបស់អ្នក។ បើអ្នកចេញ បន្ទប់នឹងបិទ។'}</p></div>${foot(['part', visiting ? 'ចេញពីបន្ទប់' : 'បិទបន្ទប់'], ['play', 'លេងបន្ត'])}`,
      's room',
    );
  }
  async function copyLink(b) {
    const s = link();
    let ok = true;
    try {
      await navigator.clipboard.writeText(s);
    } catch (e) {
      // The clipboard API needs https; plain http on a home network does not have it.
      const i = document.createElement('input');
      i.value = s;
      box.append(i);
      i.select();
      ok = document.execCommand('copy');
      i.remove();
    }
    b.textContent = ok ? 'ចម្លងរួចហើយ' : s;
  }
  function endRoom() {
    mates.clear();
    EV = null;
    P.id = 0;
    if (visiting) {
      visiting = 0;
      S = fresh();
      Object.assign(P, { hp: 100, wep: 'stick', seed: 'rice', down: 0 });
      beasts = [];
      sync();
    }
  }
  Net.on = {
    room(fresh) {
      const r = Net.room;
      P.id = r.me;
      full = 1;
      if (!r.host) {
        Net.send({ k: 'hi' });
        return fresh && busy('កំពុងចូលទៅចម្ការរបស់មិត្ត…', 1);
      }
      roll();
      if (!fresh) return;
      if (mode === 'title') begin(load() || snap);
      roomBox();
    },
    players(came, gone) {
      const r = Net.room;
      if (r.host) roll();
      if (r.host || visiting) {
        const p = came.concat(gone)[0];
        if (p) note(came.length ? `${p.name} មកជួយហើយ!` : `${p.name} ចេញទៅវិញហើយ`);
      }
      if (box.classList.contains('room') && !$('veil').hidden) roomBox();
    },
    data(from, d) {
      if (!d || typeof d !== 'object') return;
      if (Net.room.host) order(mates.get(from), d);
      else receive(d);
    },
    fail(e) {
      if (mode === 'title') coopBox(asked, why(e));
      else oops(why(e));
    },
    end(e) {
      if (visiting || mode === 'title') {
        home();
        oops(why(e));
      } else {
        endRoom();
        note(why(e));
        if (box.classList.contains('room') && !$('veil').hidden) close();
      }
    },
    state(s) {
      if (s === 'conflict') {
        if (visiting) return;
        if (mode === 'title') {
          Net.accept();
          snap = null;
          return home();
        }
        open(
          `<header class="krama"><h2 id="bt">មានចម្ការថ្មីជាងនេះ</h2></header><div id="in"><p class="note">គណនីនេះបានលេងនៅឧបករណ៍ ឬផ្ទាំងផ្សេង ហើយចម្ការនៅទីនោះថ្មីជាង។ សូមបន្តពីចម្ការថ្មីនោះ។</p></div>${foot(null, ['reload', 'ទៅទំព័រដើម'])}`,
          's lock',
        );
      } else if ($('svd')) $('svd').textContent = saved();
    },
  };
  let asked = '';
  // A message about the room itself: every player's page makes its own.
  const note = (s) => {
    const ev = EV;
    EV = null;
    banner(s);
    EV = ev;
  };
  // ម្ចាស់ចម្ការ៖ ធ្វើឲ្យបញ្ជីពូសុខត្រូវនឹងបញ្ជីអ្នកលេង
  function roll() {
    const L = Net.room.players.filter((p) => p.id !== Net.room.me);
    for (const id of mates.keys()) if (!L.some((p) => p.id === id)) mates.delete(id);
    for (const p of L) {
      let h = mates.get(p.id);
      if (!h) {
        h = hero(p.id);
        h.x = h.tx = FX + (p.id - 1) * 44;
        h.y = h.ty = FY + 150;
        mates.set(p.id, h);
        full = 1;
      }
      if (h.off && p.on) full = 1;
      h.off = !p.on;
      if (h.off) h.mv = 0;
    }
    EV = L.length ? EV || [] : null;
  }

  /* ---------- ម្ចាស់ចម្ការផ្ញើ មិត្តទទួល ---------- */
  // The host's page runs the farm. 10 times a second it sends where everything is; the farm itself
  // (plots, money, fences) goes out when it changes. Guests move, swing and let crops grow on their own
  // screens at once and ask the host for everything else.
  const SEND = 1 / 10;
  const AK = Object.keys(ANI),
    WK = Object.keys(WEP),
    CK = Object.keys(CROP);
  let castT = 0,
    farmT = 0,
    farm = '',
    heard = 0, // ពេលដែលទទួលដំណឹងចុងក្រោយពីម្ចាស់ចម្ការ
    want = '', // អាវុធដែលទើបទិញ
    moveT = 0,
    moved = '',
    keep = {}; // ឡូត៍ដែលទើបធ្វើ រង់ចាំម្ចាស់ចម្ការបញ្ជាក់
  const r1 = (v) => round(v * 10) / 10;
  function cast(dt) {
    if (!EV || !Net.clear()) return;
    castT -= dt;
    farmT -= dt;
    if (castT > 0 && !full) return;
    castT = SEND;
    const d = {
      t: r1(S.t),
      p: S.ph === 'night' ? 1 : 0,
      h: team().map((h) => [
        h.id,
        round(h.x),
        round(h.y),
        h.d,
        h.mv ? 1 : 0,
        round(h.hp),
        WK.indexOf(h.wep),
        r1(max(0, h.down)),
        h.hurt > 0 ? 1 : 0,
      ]),
      b: beasts.map((a) => [
        a.id,
        AK.indexOf(a.k),
        round(a.x),
        round(a.y),
        round(a.z),
        (a.d > 0 ? 1 : 0) |
          (a.mv ? 2 : 0) |
          (a.out ? 4 : 0) |
          (a.diz ? 8 : 0) |
          (a.ang > 0 ? 16 : 0) |
          (a.bite > 0 ? 32 : 0),
        Math.ceil((100 * max(0, a.hp)) / a.mh),
        a.got ? CK.indexOf(a.got) : -1,
      ]),
      g: dogs.map((o) => [round(o.x), round(o.y), o.d, o.mv ? 1 : 0]),
    };
    if (full || farmT <= 0) {
      const s = {
        ...S,
        fhp: S.fhp.map(r1),
        plots: S.plots.map((p) => ({ c: p.c, g: round(p.g * 1000) / 1000, w: r1(max(0, p.w)), h: r1(p.h) })),
      };
      // Growing crops and nibbled fences alone are not news: every guest can work those out.
      const j = JSON.stringify([
        { ...s, t: 0, hp: 0, plots: 0, fhp: S.fhp.map((h) => Math.ceil(h / 4)) },
        S.plots.map((p) => [p.c, p.w > 0, p.g >= 1, Math.ceil(p.h / 4)]),
        traps.length,
      ]);
      if (full || j !== farm || farmT < -2) {
        farm = j;
        farmT = 0.22;
        d.s = s;
        d.q = traps.map((q) => [round(q.x), round(q.y)]);
      }
    }
    full = 0;
    if (EV.length) d.e = EV.splice(0, 400);
    EV.length = 0;
    Net.send(d);
  }
  // ម្ចាស់ចម្ការទទួលការស្នើពីមិត្ត h
  function order(h, d) {
    if (!h || !d) return;
    // A guest has just arrived or come back and needs the whole farm.
    if (d.k === 'hi') return void (full = 1);
    if (d.k === 'm' || d.k === 'a') {
      h.tx = num(d.x, 24, WW - 24);
      h.ty = num(d.y, HZ + 60, WH - 14);
      if (S.own.includes(d.w)) h.wep = d.w;
    }
    if (d.k === 'm') {
      h.mv = d.m ? 1 : 0;
      if (h.sw <= 0) h.d = d.d < 0 ? -1 : 1;
      return;
    }
    if (S.lives <= 0 || h.down > 0) return;
    if (d.k === 'a') {
      // Packets arrive unevenly, so allow a little less than the full wait between swings.
      if (h.cd > 0.15) return;
      const a = aimAt(h, num(d.a, -7, 7));
      swing(h, a);
      if (!WEP[h.wep].v) strike(h, a);
      return;
    }
    who = h.id;
    farm = ''; // answer with the real farm even if the wish cannot be granted
    if (d.k === 'f') {
      const p = Number.isInteger(d.i) && S.plots[d.i];
      if (p && d.d === 'plant' && !p.c && has(CROP, d.s) && CROP[d.s].d <= S.day) work(d.i, 'plant', d.s);
      else if (p && d.d === 'water' && p.c && p.g < 1 && p.w <= 0) work(d.i, 'water');
    } else if (d.k === 'b' && typeof d.id === 'string') buy(d.id, h);
    else if (d.k === 'l' && (d.id === 'all' || has(CROP, d.id))) sell(d.id, h);
    who = 0;
    farmT = min(farmT, 0.03);
  }

  const sendMove = () =>
    Net.send({ k: 'm', x: round(P.x), y: round(P.y), d: P.d, m: P.mv, w: P.wep });
  // មិត្ត៖ មួយស៊ុមនៅក្នុងចម្ការអ្នកដទៃ
  function visit(dt) {
    clock += dt;
    S.t += dt;
    nf += ((S.ph === 'day' ? 0 : 1) - nf) * min(1, dt * 1.6);
    walk(dt);
    for (const h of team()) {
      h.down = max(0, h.down - dt);
      tick(h, dt);
    }
    if (K.Space || K.KeyJ || F.a || P.md) attack(P);
    if (K.KeyE || K.KeyK || F.f) act();
    const q = min(1, dt * 12);
    for (const a of beasts) {
      a.age += dt;
      a.fl -= dt;
      a.x += (a.tx - a.x) * q;
      a.y += (a.ty - a.y) * q;
      a.z += (a.tz - a.z) * q;
    }
    for (const o of dogs)
      if (o.tx != null) {
        o.x += (o.tx - o.x) * q;
        o.y += (o.ty - o.y) * q;
      }
    fly(dt);
    for (const p of S.plots)
      if (p.c) {
        // Ripe only when the host says so.
        if (p.g < 1) p.g = min(0.99, p.g + (dt / CROP[p.c].g) * (p.w > 0 ? 2 : 1));
        p.w = max(0, p.w - dt);
      }
    // Standing still needs no news, only a sign of life now and then.
    moveT -= dt;
    const k = [round(P.x), round(P.y), P.d, P.mv, P.wep].join();
    if (moveT <= 0 && (k !== moved || moveT < -2)) {
      moveT = SEND;
      moved = k;
      sendMove();
    }
  }
  const list = (v, n = 400) => (Array.isArray(v) ? v.slice(0, n).filter(Array.isArray) : []);
  const pos = (v) => num(v, -300, 2000);
  function receive(d) {
    if (d.s) {
      const s = clean(d.s);
      if (!s) return;
      const first = !visiting,
        key = S.own.length + '/' + S.day;
      // Our own work shows at once. Older news from the host must not undo it, until he confirms or time is up.
      if (!first && s.land === S.land)
        for (const i in keep) {
          const a = S.plots[i],
            b = s.plots[i];
          if (keep[i] < clock || (a.c === b.c && a.w > 0 === b.w > 0)) delete keep[i];
          else s.plots[i] = a;
        }
      if (first || s.land !== S.land) keep = {};
      if (first) {
        visiting = 1;
        Object.assign(P, { hp: 100, wep: 'stick', seed: 'rice' });
        history.replaceState(null, '', location.pathname);
      }
      S = s;
      if (first) {
        enter();
        note(`ចម្ការរបស់ ${nameOf(1)}`);
      }
      traps = list(d.q, 8).map(([x, y]) => ({ x: pos(x), y: pos(y) }));
      S.trap = traps.length;
      sync();
      if (want && S.own.includes(want)) {
        P.wep = want;
        want = '';
        bars();
      } else if (!S.own.includes(P.wep)) P.wep = 'stick';
      if (CROP[P.seed].d > S.day) P.seed = 'rice';
      if (key !== S.own.length + '/' + S.day) bars();
    }
    if (!visiting) return;
    heard = clock;
    S.t = num(d.t, 0, NIGHT);
    S.ph = d.p ? 'night' : 'day';
    const seenIds = new Set();
    for (const [id, x, y, dir, mv, hp, w, down, hurt] of list(d.h, 4)) {
      let h = P;
      if (id !== P.id) {
        h = mates.get(id);
        if (!h) {
          h = hero(num(id, 1, 9));
          h.x = pos(x);
          h.y = pos(y);
          mates.set(id, h);
        }
        seenIds.add(id);
        h.tx = pos(x);
        h.ty = pos(y);
        h.mv = mv ? 1 : 0;
        if (h.sw <= 0) h.d = dir < 0 ? -1 : 1;
        h.wep = WK[w] || 'stick';
      }
      h.hp = num(hp, 0, 100);
      h.down = num(down, 0, 60);
      if (hurt && h.hurt <= 0) h.hurt = 0.12;
    }
    for (const id of mates.keys()) if (!seenIds.has(id)) mates.delete(id);
    const old = new Map(beasts.map((a) => [a.id, a]));
    beasts = [];
    for (const [id, k, x, y, z, f, hp, got] of list(d.b)) {
      if (!AK[k]) continue;
      const a = old.get(id) || { id, k: AK[k], x: pos(x), y: pos(y), z: pos(z), mh: 100, hp: 100, age: R() * 9, fl: 0 };
      if (hp < a.hp) a.fl = 0.12;
      a.tx = pos(x);
      a.ty = pos(y);
      a.tz = pos(z);
      a.d = f & 1 ? 1 : -1;
      a.mv = f & 2;
      a.out = f & 4;
      a.diz = f & 8;
      a.ang = f & 16 ? 1 : 0;
      a.bite = f & 32 ? 0.2 : 0;
      a.hp = num(hp, 0, 100);
      a.got = CK[got] || '';
      beasts.push(a);
    }
    list(d.g, 3).forEach(([x, y, dir, mv], i) => {
      const o = dogs[i];
      if (o) Object.assign(o, { tx: pos(x), ty: pos(y), d: dir < 0 ? -1 : 1, mv });
    });
    for (const [by, k, ...v] of list(d.e)) replay(k, v, by === P.id);
  }
  // Repeats on this screen something that happened on the host's. \`mine\` = already shown here.
  function replay(k, v, mine) {
    if (k === 't' && !mine) say(pos(v[0]), pos(v[1]), String(v[2]).slice(0, 60), String(v[3]));
    else if (k === 'u' && !mine) burst(pos(v[0]), pos(v[1]), v[2], num(v[3], 0, 20), num(v[4], 0, 200));
    else if (k === 's' && !mine) sfx(v[0]);
    else if (k === 'b') banner(String(v[0]).slice(0, 80));
    else if (k === 'a') {
      const h = mates.get(v[0]);
      if (!h || !has(WEP, v[4])) return;
      h.wep = v[4];
      swing(h, num(v[3], -7, 7));
    } else if (k === 'g') {
      const q = num(v[2], -7, 7);
      const s = { x: pos(v[0]), y: pos(v[1]), vx: cos(q) * 560, vy: sin(q) * 560, l: 0.8, k: 'bow', n: 1, h: [] };
      shots.push(s);
    } else if (k === 'k' && v[0] === P.id) {
      P.x = cl(P.x + num(v[1], -40, 40), 24, WW - 24);
      P.y = cl(P.y + num(v[2], -40, 40), HZ + 60, WH - 14);
      P.hurt = 0.35;
      if (!calm) shake = 7;
    } else if (k === 'p' && v[0] === P.id) {
      P.x = num(v[1], 24, WW - 24);
      P.y = num(v[2], HZ + 60, WH - 14);
    } else if (k === 'n') {
      Object.assign(P, { wep: 'stick', seed: 'rice' });
      keep = {};
      enter();
    } else if (k === 'o') over();
    else if (k === 'w') win();
    else if (k === 'r') {
      const r = v[2] || {},
        ch = {};
      for (const a of AK) if (r.ch && r.ch[a]) ch[a] = num(r.ch[a], 0, 9999);
      rep = { ch, b: num(r.b), lost: num(r.lost, 0, 9999), lostM: num(r.lostM) };
      report(num(v[0], 1, 9999), v[1] ? 1 : 0);
    }
  }
  // ផ្សារដែលកំពុងបើក ត្រូវបង្ហាញលុយ និងផលថ្មី ពេលមិត្តទិញ ឬលក់
  let shown = '',
    shownT = 0,
    press = 0;
  function freshen(dt) {
    if ((shownT -= dt) > 0 || press || mode !== 'menu' || !box.querySelector('[data-t]')) return;
    shownT = 0.25;
    const { money, inv, own, price, fence, scare, trap, dog, tower, land, shoes, lives, day } = S;
    const k = JSON.stringify([
      [money, inv, own, price, fence, scare, trap, dog, tower, land, shoes, lives, day],
      [P.wep, P.hp >= 99, fixCost(), tab],
    ]);
    if (k === shown) return;
    shown = k;
    const at = [...box.querySelectorAll('button')].indexOf(document.activeElement);
    shop();
    const b = box.querySelectorAll('button')[at];
    if (b) b.focus({ preventScroll: true });
  }
  box.addEventListener('pointerdown', () => (press = 1));
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(() => (press = 0)));
  box.addEventListener('change', (e) => {
    if ('show' in e.target.dataset)
      e.target.form.elements.password.type = e.target.checked ? 'text' : 'password';
  });
  box.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.dataset.f !== 'join') return submitAuth(f);
    asked = digits(f.elements.code.value);
    if (asked.length !== 6) {
      f.querySelector('.err').textContent = 'លេខកូដមាន ៦ ខ្ទង់';
      return;
    }
    audio();
    busy('កំពុងចូលបន្ទប់…', 1);
    Net.join(asked);
  });
  $('bAcct').onclick = () => {
    after = null;
    if (Net.user && Net.state !== 'auth') logout();
    else authBox('login');
  };
  $('bCoop').onclick = () => {
    audio();
    coopBox();
  };
  $('bRoom').onclick = () => {
    if (mode === 'play') roomBox();
  };
  // ពេលបើកទំព័រ៖ រកម៉ាស៊ីនមេ ហើយយកចម្ការពីគណនី
  async function online() {
    await Net.start();
    if (mode !== 'title') return;
    home();
    const code = digits(new URLSearchParams(location.search).get('room') || '');
    if (Net.online && code) coopBox(code);
  }

  /* ---------- រក្សាទុក និងចាប់ផ្ដើម ---------- */
  let snap = null,
    svT = 0;
  // A night is saved as it stands: nt = { q: animals still to come, b: animals on the farm, ch and the rest: the tally }.
  const pack = () =>
    JSON.parse(
      JSON.stringify({
        ...S,
        hp: P.down > 0 ? 50 : P.hp,
        wep: P.wep,
        seed: P.seed,
        nt:
          S.ph === 'night'
            ? {
                q: queue.map((q) => [AK.indexOf(q.k), r1(q.at)]),
                b: beasts.map((a) => [
                  AK.indexOf(a.k),
                  round(a.x),
                  round(a.y),
                  r1(a.hp),
                  a.full,
                  r1(max(0, a.ang)),
                  a.got ? CK.indexOf(a.got) : -1,
                  a.out ? 1 : 0,
                  a.diz ? 1 : 0,
                ]),
                ch: rep.ch,
                sum: rep.b,
                lost: rep.lost,
              }
            : undefined,
      }),
    );
  // tick = the regular autosave, which has nothing to send while the farm stands still.
  function save(tick) {
    if (visiting || S.lives <= 0) return;
    const s = pack(),
      j = JSON.stringify(s);
    if (tick && j === JSON.stringify(snap)) return;
    // The account takes 40000 characters. A night too big for that keeps its last save.
    if (s.nt && j.length > 39000) return;
    snap = s;
    if (Net.user) return Net.push(snap);
    try {
      localStorage.setItem('psok', JSON.stringify(snap));
    } catch (e) {}
  }
  const good = (s) =>
    s &&
    s.v === 1 &&
    s.day > 0 &&
    s.lives >= 0 &&
    LAND[s.land] &&
    Array.isArray(s.plots) &&
    s.plots.length === LAND[s.land][0] * LAND[s.land][1] &&
    has(WEP, s.wep) &&
    has(CROP, s.seed);
  // Rebuilds a farm from known fields only. Saves and other players' farms both pass through here,
  // so nothing from outside can reach the page as anything but plain numbers and known names.
  function clean(s) {
    if (!good(s)) return null;
    const o = fresh(),
      int = (k, a, b) => (o[k] = floor(num(s[k], a, b)));
    int('day', 1, 9999);
    int('lives', 0, 5);
    int('fence', 0, 3);
    int('scare', 0, 4);
    int('trap', 0, 8);
    int('dog', 0, 3);
    int('tower', 0, 2);
    int('shoes', 0, 3);
    int('tut', 0, 9);
    int('chased', 0, 1e9);
    int('won', 0, 1);
    o.land = s.land;
    o.ph = s.ph === 'night' ? 'night' : 'day';
    o.t = num(s.t, 0, NIGHT);
    o.money = num(s.money);
    o.earned = num(s.earned);
    o.hp = num(s.hp, 1, 100);
    o.seed = s.seed;
    o.own = ['stick', ...Object.keys(WEP).filter((k) => k !== 'stick' && Array.isArray(s.own) && s.own.includes(k))];
    if (Array.isArray(s.own)) o.own.sort((a, b) => s.own.indexOf(a) - s.own.indexOf(b));
    o.wep = o.own.includes(s.wep) ? s.wep : 'stick';
    for (const k in CROP) {
      o.inv[k] = floor(num(s.inv && s.inv[k], 0, 1e6));
      o.price[k] = num(s.price && s.price[k], 0.1, 10);
    }
    o.plots = s.plots.map((p) => ({
      c: p && has(CROP, p.c) ? p.c : '',
      g: num(p && p.g, 0, 1),
      w: num(p && p.w, 0, 99),
      h: num(p && p.h, 0, 20),
    }));
    o.fhp = Array.isArray(s.fhp) ? s.fhp.slice(0, 200).map((h) => num(h, 0, FHP[o.fence])) : [];
    const nt = o.ph === 'night' && s.nt;
    if (nt && typeof nt === 'object') {
      const known = ([k]) => typeof k === 'number' && !!AK[k];
      o.nt = {
        q: list(nt.q, 5000)
          .filter(known)
          .map(([k, at]) => [k, num(at, 0, NIGHT)]),
        b: list(nt.b, 5000)
          .filter(known)
          .map(([k, x, y, hp, full, ang, got, out, diz]) => [
            k,
            num(x, -90, WW + 90),
            num(y, 0, WH + 90),
            num(hp, 0.1, 1e6),
            floor(num(full, 1, 9)),
            num(ang, 0, 5),
            floor(num(got, -1, CK.length - 1)),
            out ? 1 : 0,
            diz ? 1 : 0,
          ]),
        ch: {},
        sum: num(nt.sum),
        lost: floor(num(nt.lost, 0, 1e6)),
      };
      for (const k of AK) if (nt.ch && num(nt.ch[k]) > 0) o.nt.ch[k] = floor(num(nt.ch[k], 0, 1e6));
    }
    return o;
  }
  const alive = (s) => (s && s.lives > 0 ? s : null);
  const local = () => {
    try {
      return alive(clean(JSON.parse(localStorage.getItem('psok'))));
    } catch (e) {
      return null;
    }
  };
  const load = () => (Net.user ? alive(clean(Net.save)) : local());
  function begin(s) {
    S = Object.assign(fresh(), s || {});
    const nt = S.nt,
      dark = S.ph === 'night';
    delete S.nt;
    if (!dark && S.t > DAY - 12) S.t = DAY - 12;
    P.hp = S.hp;
    P.wep = S.wep;
    P.seed = S.seed;
    for (const h of mates.values()) {
      h.hp = 100;
      h.wep = 'stick';
    }
    tell('n');
    enter();
    if (dark) resume(nt);
    banner(`${dark ? 'យប់' : 'ថ្ងៃ'}ទី ${km(S.day)}`);
  }
  // បន្តយប់ដែលបានរក្សាទុក
  function resume(nt) {
    nf = 1;
    if (!nt) {
      S.t = 0;
      queue = wave(S.day);
      return;
    }
    queue = nt.q.map(([k, at]) => ({ k: AK[k], at }));
    for (const [k, x, y, hp, full, ang, got, out, diz] of nt.b) {
      spawn(AK[k]);
      const a = beasts[beasts.length - 1];
      Object.assign(a, { x, y, hp: min(hp, a.mh), full, ang, got: CK[got] || '', out, diz });
    }
    rep = { ch: { ...nt.ch }, b: nt.sum, lost: nt.lost };
  }
  // ចូលទៅក្នុងចម្ការ S ពីដំបូង
  function enter() {
    beasts = [];
    shots = [];
    parts = [];
    texts = [];
    dogs = [];
    guards = [];
    traps = [];
    queue = [];
    nf = 0;
    rep = { ch: {}, b: 0, lost: 0 };
    P.x = FX + max(0, P.id - 1) * 44;
    P.y = FY + 150;
    P.hurt = P.ac = 0;
    team().forEach((h) => (h.down = 0));
    P.md = 0;
    P.mx = null;
    P.cd = P.sw = 0;
    lastA = '';
    sync();
    const vw = W / Z,
      vh = H / Z;
    cam = { x: cl(P.x - vw / 2, 0, WW - vw), y: cl(P.y - 30 - vh / 2, 0, WH - vh) };
    $('title').hidden = true;
    $('veil').hidden = true;
    $('hud').hidden = false;
    bars();
    mode = 'play';
    hud();
  }
  function home() {
    if (mode !== 'title') save();
    Net.leave();
    endRoom();
    mode = 'title';
    $('veil').hidden = true;
    $('hud').hidden = true;
    $('title').hidden = false;
    const s = load() || snap;
    $('bCont').hidden = !s;
    if (s) {
      $('bCont').textContent = `លេងបន្ត ថ្ងៃទី ${km(s.day)}`;
      $('bNew').textContent = 'លេងថ្មី';
      $('bNew').className = 'btn w';
    } else {
      $('bNew').textContent = 'ចាប់ផ្ដើមលេង';
      $('bNew').className = 'btn';
    }
    $('bCoop').hidden = !Net.online;
    $('acct').hidden = !Net.online;
    const on = Net.user && Net.state !== 'auth';
    $('who').hidden = !on;
    $('who').textContent = on ? Net.user.name : '';
    $('bAcct').textContent = on ? 'ចាកចេញ' : 'ចូលគណនី';
  }
  $('ctl').textContent = HELP;
  $('bNew').onclick = () => {
    audio();
    begin(null);
  };
  $('bCont').onclick = () => {
    audio();
    begin(load() || snap);
  };
  $('bShop').onclick = () => {
    if (mode === 'play') shop();
  };
  $('bPause').onclick = () => {
    if (mode === 'play') pause();
  };
  $('skip').onclick = () => {
    if (mode === 'play' && S.ph === 'day') {
      if (S.tut === 4) S.tut = 5;
      night();
    }
  };
  $('bars').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.s) P.seed = b.dataset.s;
    else P.wep = b.dataset.w;
    b.blur();
    bars();
  });
  for (const [id, k] of [
    ['bA', 'a'],
    ['bF', 'f'],
  ]) {
    const b = $(id),
      off = () => {
        F[k] = 0;
        b.classList.remove('dn');
      };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      audio();
      F[k] = 1;
      b.classList.add('dn');
      try {
        b.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => b.addEventListener(n, off));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  const world = (e) => {
    P.mx = e.clientX / Z + cam.x;
    P.my = e.clientY / Z + cam.y;
  };
  C.addEventListener('pointerdown', (e) => {
    if (mode !== 'play') return;
    audio();
    if (e.pointerType === 'mouse') {
      world(e);
      P.md = 1;
    } else if (!J.on) {
      J.on = 1;
      J.id = e.pointerId;
      J.ox = e.clientX;
      J.oy = e.clientY;
      J.x = J.y = 0;
    }
    try {
      C.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  C.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      if (mode === 'play') world(e);
    } else if (J.on && e.pointerId === J.id) {
      const x = e.clientX - J.ox,
        y = e.clientY - J.oy,
        d = hypot(x, y),
        m = max(d, 46);
      J.x = x / m;
      J.y = y / m;
      if (d > 70) {
        J.ox += (x / d) * (d - 70);
        J.oy += (y / d) * (d - 70);
      }
    }
  });
  const up = (e) => {
    if (e.pointerType === 'mouse') P.md = 0;
    else if (e.pointerId === J.id) {
      J.on = J.x = J.y = 0;
      J.id = -1;
    }
  };
  C.addEventListener('pointerup', up);
  C.addEventListener('pointercancel', up);
  C.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const c = e.code;
    if (mode === 'title') {
      if (c === 'Escape' && !box.classList.contains('lock')) close();
      return;
    }
    if (mode === 'menu') {
      if (box.classList.contains('lock')) return;
      if (c === 'Escape' || (c === 'KeyB' && box.querySelector('#tabs'))) {
        if (S.lives > 0) close();
      }
      return;
    }
    if (mode !== 'play') return;
    if (/^(Key[WASDEJKQBPM]|Arrow|Space|Digit[1-6]|Escape)/.test(c)) {
      e.preventDefault();
      document.activeElement && document.activeElement.blur();
    }
    audio();
    if (e.repeat) return;
    K[c] = 1;
    if (c === 'KeyB') shop();
    else if (c === 'KeyP' || c === 'Escape') pause();
    else if (c === 'KeyM') {
      mute = +!mute;
    } else if (c === 'KeyQ') {
      const L = Object.keys(CROP).filter((k) => CROP[k].d <= S.day);
      P.seed = L[(L.indexOf(P.seed) + 1) % L.length];
      bars();
    } else if (/^Digit/.test(c)) {
      const w = S.own[+c[5] - 1];
      if (w) {
        P.wep = w;
        bars();
      }
    }
  });
  addEventListener('keyup', (e) => (K[e.code] = 0));
  addEventListener('blur', () => {
    for (const k in K) K[k] = 0;
    F.a = F.f = P.md = 0;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (mode === 'play') pause();
      if (mode !== 'title') save();
      if (visiting) {
        P.mv = 0;
        sendMove();
      }
      Net.flush();
      if (AC) AC.suspend().catch(() => {});
    } else if (AC) AC.resume().catch(() => {});
  });
  addEventListener('resize', size);
  addEventListener('pagehide', () => {
    if (mode !== 'title') save();
    Net.flush();
    if (Net.room) Net.leave();
  });
  // A page restored from the back/forward cache has lost its room and may hold an old farm.
  addEventListener('pageshow', (e) => e.persisted && location.reload());

  let last = 0,
    T = 0;
  function loop(n) {
    const dt = min(0.05, (n - last) / 1000 || 0);
    last = n;
    T += dt;
    if (mode === 'title') poster(calm ? 1 : T);
    else {
      if (mode === 'play' || Net.room) {
        if (visiting) visit(dt);
        else if (S.lives > 0) step(dt);
        music(dt);
        fx(dt);
      }
      if ((svT += dt) > 5) {
        svT = 0;
        save(1);
      }
      if (hosting()) cast(dt);
      if (Net.room) freshen(dt);
      hud();
      drawWorld(T);
    }
    requestAnimationFrame(loop);
  }
  function boot(d) {
    size();
    sync();
    const s = d && alive(clean(d.s));
    if (s) {
      begin(s);
      pause();
    } else {
      home();
      // Wait for the account before play can start, or a new farm could replace the saved one.
      $('bNew').disabled = $('bCont').disabled = true;
      online().finally(() => ($('bNew').disabled = $('bCont').disabled = false));
    }
    requestAnimationFrame(loop);
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ s: mode === 'title' ? null : snap }));
  if (hot && hot.ready) hot.ready(boot);
  else boot((hot && hot.data) || {});
  if (document.fonts && document.fonts.load)
    Promise.all([
      document.fonts.load('700 17px "Kantumruy Pro"', 'ផ្សារ'),
      document.fonts.load('30px Moul', 'ពូ'),
    ])
      .then(() => {
        if (BG) {
          BG = null;
          size();
        }
      })
      .catch(() => {});
}
