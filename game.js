const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d"),
  room = new Image();
room.src = "art/sala.webp";
const ink = "#2b192c",
  cream = "#fff2cc",
  gold = "#ffca46",
  orange = "#ff7640",
  teal = "#68f4ca",
  pink = "#ff6474";
const rnd = (a, b) => a + Math.random() * (b - a),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  cash = (n) => "R$ " + Math.floor(n).toLocaleString("pt-BR"),
  clock = (n) =>
    Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
const dogs = ["Loki", "Lucky", "Ragnarok"],
  traits = [
    "+50% em calçados",
    "Recupera mais confiança",
    "+40% contra objetos pesados",
  ];
let save = {
  best: 0,
  loss: 0,
  total: 0,
  games: 0,
  treats: 0,
  dog: 0,
  band: 0,
  owned: [0],
  colors: [0],
  music: 1,
  fx: 1,
  tutorial: true,
};
try {
  Object.assign(save, JSON.parse(localStorage.wasntMe || "{}"));
} catch {}
function persist() {
  try {
    localStorage.wasntMe = JSON.stringify(save);
  } catch {}
}
const sounds = {};
for (let n of [
  "meow",
  "paws",
  "rip",
  "zoom",
  "oops",
  "swing",
  "woof",
  "bite",
  "door",
  "crash",
  "pop",
])
  sounds[n] = new Audio("audio/" + n + ".mp3");
let music = sounds.swing;
music.loop = true;
function sound(n, vol = 0.6) {
  let a = sounds[n];
  if (!save.fx) return;
  a.volume = vol;
  a.currentTime = 0;
  a.play().catch(() => {});
}
function unlock() {
  if (mode === "intro") return;
  if (save.music && music.paused) {
    music.volume = 0.29;
    music.play().catch(() => {});
  }
}
function rect(x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function oval(x, y, w, h, col) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 7);
  c.fill();
}
function panel(x, y, w, h, col = ink, b = 3) {
  rect(x + b, y, w - 2 * b, h, col);
  rect(x, y + b, b, h - 2 * b, col);
  rect(x + w - b, y + b, b, h - 2 * b, col);
}
function label(
  str,
  x,
  y,
  size = 12,
  col = cream,
  align = "center",
  edge = 0,
  max = 465,
) {
  c.font = size + "px Pixel";
  c.textAlign = align;
  c.textBaseline = "middle";
  c.lineJoin = "round";
  c.strokeStyle = ink;
  c.lineWidth = edge * 2;
  if (edge) c.strokeText(str, x, y, max);
  c.fillStyle = col;
  c.fillText(str, x, y, max);
}
function star(x, y, r, col = cream) {
  rect(x - r, y - 1, r * 2, 2, col);
  rect(x - 1, y - r, 2, r * 2, col);
  rect(x - 2, y - 2, 4, 4, col);
}
let sheets = {};
function dog(x, y, p, scale = 1, dir = 1, id = save.dog, time = T) {
  let key = id + ":" + save.band,
    sh = (sheets[key] ??= spriteSheet(id, save.band));
  let fps =
    { idle: 4, sit: 7, run: 15, walk: 10, chew: 15, shake: 18, sniff: 6 }[p] ||
    6;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir * scale, scale);
  oval(0, -1, 23, 3, "#38142855");
  c.drawImage(
    sh,
    (Math.floor(time * fps) % 8) * 64,
    poses.indexOf(p) * 40,
    64,
    40,
    -32,
    -38,
    64,
    40,
  );
  c.restore();
}
const things = [
  ["Chinelo", 35, 3, 1, "#18bfae"],
  ["Tênis", 350, 7, 1, "#fb4844"],
  ["Almofada", 120, 5, 2, "#ffbf31"],
  ["Vaso", 250, 3, 6, "#57b7ff"],
  ["Controle", 180, 5, 2, "#606582"],
  ["Papel", 65, 4, 1, "#fff9dc"],
  ["Sofá", 2500, 23, 3, "#39b398"],
  ["Urso", 150, 6, 2, "#c57b44"],
  ["Frango", 65, 3, 1, "#fba141"],
  ["Queijo", 48, 2, 1, "#ffd950"],
  ["Cenoura", 15, 2, 1, "#ff821d"],
  ["Maçã", 18, 2, 1, "#ef3939"],
  ["Melancia", 32, 3, 1, "#fa5452"],
  ["Biscoito", 25, 2, 1, "#d58a45"],
  ["Hambúrguer", 79, 4, 2, "#ffab46"],
  ["Meia", 40, 3, 1, "#ed6093"],
  ["Samambaia", 210, 6, 4, "#df7145"],
  ["Bola", 95, 4, 2, "#f4494e"],
  ["Livro", 130, 6, 2, "#34a6a2"],
  ["Fone", 790, 9, 3, "#b487fd"],
  ["Regador", 280, 7, 5, "#32a696"],
];
function object(i, x, y, damage = 0, scale = 1) {
  let col = things[i][4];
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(scale, scale);
  oval(0, 0, 12, 2, "#39162e66");
  let r = (x, y, w, h, k = col) => rect(x, y, w, h, k);
  if (i >= 8) extraObject(i, col);
  if (i == 0) {
    panel(-13, -5, 26, 6, ink, 2);
    r(-11, -4, 22, 3);
    r(-9, -5, 17, 1, teal);
    for (let j = 0; j < 7; j++) {
      r(j - 7, -6 - j / 2, 3, 2, cream);
      r(j, -9 + j / 2, 2, 2, cream);
    }
  }
  if (i == 1) {
    panel(-12, -10, 14, 10, ink, 1);
    panel(-13, -7, 26, 8, ink, 2);
    r(-11, -9, 10, 8);
    r(-10, -6, 19, 5);
    r(-11, -2, 22, 2, cream);
    r(-9, -10, 6, 2, ink);
    r(-2, -8, 4, 1, cream);
    r(0, -6, 4, 1, cream);
    r(6, -5, 5, 3, cream);
  }
  if (i == 2) {
    panel(-13, -19, 26, 20, ink);
    panel(-12, -18, 24, 17, col);
    r(-10, -16, 19, 2, "#fff09c");
    r(-10, -4, 20, 3, "#d05a27");
    star(0, -10, 4);
    for (let j of [-13, 10]) r(j, -20, 3, 3);
  }
  if (i == 3) {
    panel(-6, -23, 12, 10, ink, 1);
    panel(-10, -17, 20, 17, ink, 4);
    r(-5, -22, 10, 8);
    panel(-9, -16, 18, 15, col);
    r(-9, -11, 18, 4, cream);
    r(-6, -14, 2, 9, "#d9f9ff");
    r(5, -15, 2, 11, "#4360ab");
    r(-6, -23, 12, 2, gold);
  }
  if (i == 4) {
    panel(-12, -6, 24, 7, ink, 2);
    r(-10, -5, 20, 4);
    r(6, -5, 3, 2, pink);
    for (let j = 0; j < 4; j++) r(j * 3 - 8, -4, 2, 2, cream);
  }
  if (i == 5) {
    r(-8, -2, 21, 2);
    panel(-10, -16, 15, 16, ink);
    panel(-9, -15, 13, 14, col);
    r(-9, -7, 13, 4, "#dbcaca");
    oval(-3, -13, 4, 2, "#925649");
  }
  if (i == 7) {
    for (let j of [-8, 8]) {
      oval(j, -21, 4, 4, ink);
      oval(j, -21, 3, 3, col);
      oval(j, -4, 4, 4, col);
    }
    oval(0, -8, 7, 8, col);
    oval(0, -17, 10, 7, ink);
    oval(0, -17, 9, 6, col);
    oval(0, -15, 4, 3, cream);
    r(-1, -16, 2, 2, ink);
    for (let j of [-5, 4]) r(j, -19, 2, 2, ink);
    r(-5, -11, 10, 2, pink);
  }
  if (damage > 0) {
    for (let j = 0; j < damage * 8; j++) {
      let a = ((j * 7) % 17) - 8,
        b = -3 - (j % 4);
      r(a, b, 3, 2, ink);
      r(a, b, 1, 1, cream);
    }
  }
  c.restore();
}
function human(y) {
  c.save();
  c.translate(44, y);
  panel(-14, -51, 12, 51, "#283151");
  panel(3, -51, 12, 51, "#343a65");
  panel(-18, -5, 17, 6, ink);
  panel(2, -5, 18, 6, ink);
  panel(-21, -91, 42, 46, ink, 6);
  panel(-19, -90, 38, 42, "#d55239", 6);
  rect(-16, -79, 32, 4, "#ffab56");
  for (let j of [-22, 15]) panel(j, -72, 8, 23, "#f59b60");
  panel(-18, -119, 37, 36, ink, 7);
  panel(-16, -112, 33, 29, "#ffc182", 6);
  panel(-18, -119, 34, 10, "#552638");
  rect(-17, -112, 7, 12, "#552638");
  for (let j of [-7, 7]) {
    panel(j, -104, 11, 10, ink, 2);
    rect(j + 1, -103, 9, 7, cream);
    rect(j + 4, -100, 4, 5, ink);
    rect(j, -107, 8, 2, ink);
  }
  rect(-1, -90, 9, 2, ink);
  c.restore();
}
const perks = [
  ["Mandíbula de aço", "+30% de dano"],
  ["Patinhas de algodão", "Menos 30% de barulho"],
  ["Olhar de coitado", "Recupera mais confiança"],
  ["Fome de destruição", "Morde 20% mais rápido"],
  ["Culpa do gato", "Escapa de um flagrante"],
  ["Instinto canino", "+0,5 s de aviso"],
  ["Cauda de helicóptero", "+18% de velocidade"],
  ["Só mais uma mordida", "Mais tempo para acertar"],
  ["Destruidor de patrimônio", "+25% de prejuízo"],
  ["Energia infinita", "+2 s de Zoomies"],
  ["Barriguinha pra cima", "Reduz a próxima bronca"],
];
let T = 0,
  mode = "intro",
  focus = 0,
  buttons = [],
  controls = {},
  held = new Set(),
  touches = new Map(),
  pad = new Set(),
  device = navigator.maxTouchPoints ? "touch" : "keys",
  g,
  last = 0;
const down = (a) =>
  held.has(a) || pad.has(a) || [...touches.values()].includes(a);
function screen(m) {
  for (let n of ["paws", "bite", "door"]) sounds[n].pause();
  mode = m;
  focus = 0;
  buttons = [];
  touches.clear();
  held.clear();
}
function start(tut = false) {
  music.volume = 0.29;
  g = {
    x: 170,
    v: 0,
    dir: 1,
    score: 0,
    elapsed: 0,
    susp: 0,
    energy: 0,
    zoom: 0,
    combo: 0,
    chain: 0,
    step: tut ? 1 : 0,
    round: 1,
    seen: 0,
    safe: 0,
    perfect: 0,
    broken: 0,
    blame: 0,
    p: Array(11).fill(0),
    bits: [],
    floats: [],
    msg: "",
    note: 0,
    hit: 0,
    chew: 0,
    sat: 0,
    pose: "idle",
    bark: 0,
    scared: 0,
    shake: 0,
    cat: 0,
    slow: 0,
    freeze: 0,
    marks: [],
    eaten: 0,
    counts: Array(things.length).fill(0),
    idle: 0,
  };
  refill();
  screen("play");
}

const stages = [
  {
    name: "Sala",
    pic: room,
    spot: [313, 160],
    items: [3, 1, 4, 0, 6, 2, 13],
    extras: [7, 18, 17, 15, 19],
    hint: "Biscoitos recarregam os Zoomies",
  },
  {
    name: "Cozinha",
    spot: [353, 136],
    items: [11, 9, 8, 14, 3, 10, 12],
    extras: [13, 5],
    hint: "Frango e queijo dão energia extra",
  },
  {
    name: "Quarto",
    spot: [271, 141],
    items: [15, 18, 19, 2, 7, 13, 5],
    extras: [0, 4, 1],
    hint: "Mordidas fazem metade do barulho",
  },
  {
    name: "Quintal",
    spot: [350, 170],
    items: [20, 10, 16, 17, 12, 1, 11],
    extras: [13, 0, 7],
    hint: "Corra 20% mais rápido ao ar livre",
  },
];
function asset(name) {
  let img = new Image();
  img.src = "art/" + name + ".webp";
  return img;
}
const cover = asset("capa");
["cozinha", "quarto", "quintal"].forEach(
  (n, i) => (stages[i + 1].pic = asset(n)),
);
const snackEffects = [
  "+45% de energia",
  "+35% de energia",
  "−8% de suspeita",
  "−10% de suspeita",
  "−15% de suspeita",
  "+25% de energia",
  "+60% de energia",
];
function eat(i) {
  const n = i - 8;
  g.eaten++;
  g.energy = Math.min(100, g.energy + [45, 35, 0, 0, 0, 25, 60][n]);
  g.susp = Math.max(0, g.susp - [0, 0, 8, 10, 15, 0, 0][n]);
  say(things[i][0] + "  •  " + snackEffects[n]);
}
function refill() {
  g.zone = (g.round - 1) % 4;
  g.stage = stages[g.zone];
  g.roomSeen = 0;
  g.floats = [];
  g.hit = g.chew = g.v = g.bark = g.cat = g.idle = 0;
  g.x = g.zone === 0 ? 170 : 192;
  g.dir = 1;
  g.pose = "idle";
  g.sitting = false;
  let items = [...g.stage.items];
  if (g.round > 4) {
    const choices = g.stage.extras.slice().sort(() => Math.random() - 0.5);
    for (let index of g.zone === 0 ? [0, 1, 5] : [0, 5])
      items[index] = choices.pop();
    let slots = items.map((_, i) => i).filter((i) => g.zone !== 0 || i !== 4);
    for (let n = slots.length - 1; n > 0; n--) {
      let i = slots[n],
        j = slots[Math.floor(Math.random() * (n + 1))];
      [items[i], items[j]] = [items[j], items[i]];
    }
  }
  g.objects = [30, 94, 152, 220, 294, 363, 434].map((x, j) => ({
    x,
    i: items[j],
    h: 0,
  }));
  g.arrival = g.round === 1 ? 0 : 1.65;
  g.next = Math.max(5, 10 - g.round);
  g.phase = "away";
  g.inspect = 0;
  g.noisy = false;
  g.marks = [];
  g.bits = [];
  g.combo = 0;
}
function say(s, t = 1.5) {
  g.msg = s;
  g.note = t;
}
function float(s, x, y, col = gold) {
  g.floats.push({ s, x, y, col, t: 1 });
}
function near() {
  return g.objects
    .filter(
      (o) =>
        !o.dead &&
        (!g.step || g.step > 3 || o.i === 0) &&
        Math.abs(g.x - o.x) <= 39,
    )
    .sort((a, b) => Math.abs(g.x - a.x) - Math.abs(g.x - b.x))[0];
}
function risk() {
  return g.phase == "warn"
    ? g.next < 0.45
      ? 5
      : g.next < 1.35
        ? 3
        : 2
    : g.next < 3
      ? 1.5
      : 1;
}
function burst(o, n) {
  for (let j = 0; j < n; j++) {
    g.bits.push({
      x: o.x,
      y: 195,
      vx: rnd(-56, 56),
      vy: rnd(-115, -42),
      col: Math.random() < 0.36 ? cream : things[o.i][4],
      w: rnd(1, 5),
      ground: rnd(203, 220),
    });
    if (g.bits.length > 170) g.bits.shift();
  }
}
function bite(o) {
  let p = g.p,
    [name, value, hp, noise] = things[o.i];
  g.chew = 0.24 / (1 + 0.2 * p[3]);
  g.hit = 0.28;
  g.noisy = true;
  let power =
    (1 + 0.3 * p[0]) *
    (save.dog == 2 && hp >= 6 ? 1.4 : 1) *
    (g.zoom > 0 ? 1.7 : 1);
  o.h += power;
  if (g.phase == "away" && !g.step)
    g.next = Math.max(
      0,
      g.next - (g.zone == 2 ? 0.105 : 0.21) * noise * 0.7 ** p[1],
    );
  if (sounds.bite.paused || sounds.bite.currentTime > 0.95) sound("bite", 0.4);
  burst(o, 3);
  if (o.h >= hp) {
    o.dead = true;
    if (o.i >= 8 && o.i <= 14) eat(o.i);
    else g.broken++;
    g.counts[o.i]++;
    g.combo++;
    g.chain = 4;
    let points = Math.round(
      value *
        risk() *
        (1 + 0.25 * p[8]) *
        (g.zoom > 0 ? 2 : 1) *
        (1 + 0.1 * Math.min(g.combo - 1, 10)) *
        (save.dog == 0 && o.i <= 1 ? 1.5 : 1),
    );
    g.score += points;
    g.energy = Math.min(100, g.energy + 23);
    g.shake = 0.15;
    g.freeze = 0.045;
    float("+" + cash(points), clamp(o.x, 50, 430), 157);
    burst(o, 18);
    sound(
      [3, 16, 20].includes(o.i)
        ? "crash"
        : [2, 5, 6, 7].includes(o.i)
          ? "rip"
          : "pop",
    );
    if (g.step === 2) {
      g.step = 3;
      g.next = 1;
    }
    if (g.objects.every((v) => v.dead) && g.phase == "away") g.next = 0.3;
  }
}
function warn() {
  g.phase = "warn";
  g.next = g.step ? 4 : Math.max(1.65, 2.8 - g.seen * 0.055) + 0.5 * g.p[5];
  g.warning = g.next;
  g.note = 0;
  sound("door");
  music.volume = 0.12;
  if (g.step === 3) g.step = 4;
}
function caught() {
  if (g.p[4]) {
    g.p[4]--;
    g.blame++;
    sound("meow", 0.82);
    g.cat = 3;
    say("Foi o gato!", 2);
    return;
  }
  let penalty = g.p[10] ? 12 : 36;
  if (g.p[10]) g.p[10]--;
  g.susp = Math.min(100, g.susp + penalty);
  g.scared = 1.2;
  g.combo = 0;
  say("Flagrante!  +" + penalty + "%", 1.65);
  sound("oops");
  if (g.susp >= 100) finish();
}
function inspect() {
  g.phase = "look";
  g.inspect = g.duration = rnd(1.45, 2.75);
  g.seen++;
  if (!g.step) g.roomSeen++;
  g.fail = !g.sitting;
  if (g.fail) caught();
  else if (g.sat <= 0.42 + 0.12 * g.p[7] && g.noisy) {
    g.perfect++;
    g.score += 200;
    g.slow = 0.28;
    float("Perfeito! +R$ 200", clamp(g.x, 63, 417), 143, teal);
    sound("pop");
  }
}
function leave() {
  if (!g.fail) {
    g.safe++;
    g.susp = Math.max(0, g.susp - 4 - g.p[2] * 5 - (save.dog == 1 ? 5 : 0));
    say("Evidências insuficientes!");
  }
  g.phase = "away";
  g.next =
    Math.random() < 0.14 && g.seen > 2
      ? 1.4
      : rnd(7, 11) - Math.min(4, g.seen * 0.2);
  g.noisy = false;
  music.volume = 0.29;
  if (g.step == 4) {
    if (g.fail) {
      g.susp = 0;
      g.next = 2;
      say("Tente de novo!");
      return;
    }
    g.step = 5;
    g.energy = 100;
    return;
  }
  if (g.roomSeen >= 3 || g.objects.every((o) => o.dead)) {
    g.options = Array.from({ length: perks.length }, (_, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    screen("perks");
  }
}
function doneTut() {
  save.tutorial = false;
  persist();
  g.step = 0;
  g.next = 8;
  say("Agora é com você!");
}
function finish() {
  if (mode != "play") return;
  g.reward = 1 + Math.floor(g.score / 700) + g.perfect;
  save.treats += g.reward;
  save.best = Math.max(save.best, g.score);
  save.loss += g.score;
  save.total += g.broken;
  save.games++;
  persist();
  g.rank =
    g.score < 400
      ? "Anjinho de quatro patas"
      : g.score < 2000
        ? "Destruidor de chinelos"
        : g.score < 6000
          ? "Demônio de 8 kg"
          : g.score < 12000
            ? "Terror do condomínio"
            : "Falência da família";
  music.volume = 0.29;
  screen("result");
}
function update(dt) {
  if (g.arrival > 0) {
    g.arrival = Math.max(0, g.arrival - dt);
    return;
  }
  if (g.freeze > 0) {
    g.freeze -= dt;
    return;
  }
  if (g.slow > 0) {
    g.slow -= dt;
    dt *= 0.45;
  }
  for (let a of [
    "shake",
    "hit",
    "note",
    "chew",
    "scared",
    "zoom",
    "bark",
    "cat",
    "chain",
  ])
    g[a] = Math.max(0, g[a] - dt);
  if (!g.chain) g.combo = 0;
  if (!g.step || g.step === 5) g.elapsed += dt;
  if (g.elapsed >= 180) return finish();
  let dir = +down("right") - down("left");
  g.sitting = down("sit");
  g.sat = g.sitting ? g.sat + dt : 0;
  if (g.sitting) {
    g.v = 0;
    g.hit = 0;
    g.bark = 0;
    if (!sounds.bite.paused) sounds.bite.pause();
  } else {
    if (dir) g.dir = dir;
    let speed =
      (g.zone === 3 ? 1.2 : 1) * (g.zoom ? 166 : 96) * (1 + 0.18 * g.p[6]);
    g.v += (dir * speed - g.v) * Math.min(1, dt * 20);
    g.x = clamp(g.x + g.v * dt, 23, 456);
  }
  let o = near();
  if (g.step == 1 && o) g.step = 2;
  if (g.step == 2 && !o) g.step = 1;
  let biting =
    !g.sitting &&
    g.step !== 5 &&
    o &&
    (down("bite") || (g.zoom && dir && things[o.i][2] < 5));
  if (biting && g.phase != "look" && !g.chew) {
    g.dir = o.x < 45 ? -1 : o.x > 423 ? 1 : Math.sign(o.x - g.x) || g.dir;
    if (!dir) {
      g.v = 0;
      g.x = clamp(o.x - g.dir * 28, 22, 458);
    }
    bite(o);
  }
  if (dir && !g.sitting && sounds.paws.paused) sound("paws", 0.19);
  else if ((!dir || g.sitting) && !sounds.paws.paused) sounds.paws.pause();
  g.idle = dir || biting || g.sitting || g.phase != "away" ? 0 : g.idle + dt;
  g.pose = g.scared
    ? "caught"
    : g.sitting
      ? "sit"
      : g.hit
        ? Math.floor(T * 4) % 2
          ? "chew"
          : "shake"
        : g.bark
          ? "bark"
          : Math.abs(g.v) > 10
            ? Math.abs(g.v) > 80
              ? "run"
              : "walk"
            : g.phase == "warn"
              ? "alert"
              : g.idle > 5
                ? "lie"
                : g.idle > 2
                  ? "sniff"
                  : "idle";
  if (g.phase == "look") {
    if (!g.sitting && !g.fail) {
      g.fail = true;
      caught();
    }
    if (mode != "play") return;
    g.inspect -= dt;
    if (g.inspect <= 0) leave();
  } else if (!g.step || g.step == 3 || g.step == 4) {
    g.next -= dt;
    if (g.next <= 0) {
      if (g.phase == "away") warn();
      else if (g.step == 4 && !g.sitting) {
        g.next = 1.8;
        sound("door");
      } else inspect();
    }
  }
  for (let b of g.bits)
    if (b.y < b.ground) {
      b.vy += 235 * dt;
      b.x += b.vx * dt;
      b.y = Math.min(b.ground, b.y + b.vy * dt);
    }
  for (let f of g.floats) {
    f.y -= 29 * dt;
    f.t -= dt;
  }
  g.floats = g.floats.filter((f) => f.t > 0);
}

function btn(title, x, y, w, h, fn, primary = false) {
  let sel = focus == buttons.length,
    fill = sel ? gold : primary ? "#f99543" : "#503045";
  buttons.push({ x, y, w, h, fn });
  panel(x, y + 2, w, h, ink);
  panel(x + 1, y + 1, w - 2, h - 2, ink);
  panel(x + 2, y + 2, w - 4, h - 4, fill, 2);
  rect(x + 5, y + 2, w - 10, 1, sel ? "#fff597" : "#926076");
  label(
    title,
    x + w / 2,
    y + h / 2 + 1,
    Math.min(16, h * 0.69),
    sel || primary ? ink : cream,
    "center",
    0,
    w - 10,
  );
}
function base() {
  let bg = mode == "play" ? g.stage.pic : room;
  c.drawImage(bg.naturalWidth ? bg : room, 0, 0, 480, 270);
  for (let i = 0; i < 32; i++) {
    let x = (i * 39 + T * 3) % 480,
      y = 32 + ((i * 67 + T * 4) % 164);
    rect(x, y, 1, 1, "#fffcd28c");
  }
  if (bg === room)
    rect(
      127,
      121,
      23,
      20,
      "rgba(255,250,210," + (0.06 + 0.045 * Math.sin(T * 8)) + ")",
    );
}
function logo(x, y, scale) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.055);
  c.scale(scale, scale);
  for (let [s, py, size, col] of [
    ["WASN'T", 0, 68, cream],
    ["ME!", 53, 81, gold],
  ]) {
    for (let j = 6; j >= 0; j--)
      label(
        s,
        0,
        py + j,
        size,
        j == 0 ? col : "#ce5030",
        "center",
        j == 0 ? 0 : j == 6 ? 5 : 0,
      );
  }
  for (let i of [-1, 1]) {
    star(i * 75, 53, 7 + Math.sin(T * 4) * 1, gold);
    star(i * 87, 40, 3);
  }
  c.restore();
}
function home() {
  if (cover.naturalWidth) c.drawImage(cover, 0, 0, 480, 270);
  let shade = c.createLinearGradient(0, 0, 274, 0);
  shade.addColorStop(0, "#160f23a8");
  shade.addColorStop(1, "#25102900");
  rect(0, 0, 278, 270, shade);
  for (let j = 0; j < 28; j++) {
    let x = (37 * j + T * 5) % 480,
      y = (71 * j + T * 9) % 270;
    rect(x, y, 1, 1, "#fff1b68c");
  }
  for (let [x, y] of [
    [262, 81],
    [395, 195],
    [286, 226],
    [374, 56],
  ]) {
    c.save();
    c.globalAlpha = 0.55 + 0.45 * Math.sin(T * 3 + x);
    star(x, y, 3, cream);
    c.restore();
  }
  if (mode == "title") {
    logo(124, 72 + 1.6 * Math.sin(T * 2), 1.08);
    label("Eu já encontrei assim.", 126, 167, 18, cream, "center", 2);
    btn(
      device == "touch" ? "Toque para começar" : "Aperte para começar",
      37,
      192,
      178,
      30,
      () => screen("menu"),
      true,
    );
  } else {
    logo(119, 38, 0.64);
    ["Jogar", "Cachorros", "Recordes", "Como jogar", "Configurações"].forEach(
      (s, i) =>
        btn(
          s,
          41,
          100 + i * 28,
          156,
          24,
          [
            () => start(save.tutorial),
            () => screen("dogs"),
            () => screen("records"),
            () => screen("help"),
            () => screen("settings"),
          ][i],
        ),
    );
  }
  label("TWIN TAILS", 13, 257, 12, cream, "left", 1.5);
  label("v1.1.0", 466, 257, 10, cream, "right", 1.5);
}
function bar(x, y, w, value, col) {
  panel(x, y, w, 7, "#130f21", 1);
  if (value > 0) rect(x + 1, y + 1, (w - 2) * Math.min(1, value), 5, col);
}
function action(a, x, y, w, h, str, active = false) {
  controls[a] = { x, y, w, h };
  c.save();
  c.globalAlpha = down(a) ? 1 : 0.83;
  panel(x, y, w, h, ink, 5);
  panel(x + 2, y + 2, w - 4, h - 4, active || down(a) ? gold : "#573847", 4);
  label(
    str,
    x + w / 2,
    y + h / 2 + 1,
    h > 30 ? 22 : 13,
    active || down(a) ? ink : cream,
    "center",
    0,
    w - 5,
  );
  c.restore();
}
function key(k) {
  return {
    bite: ["Espaço", "A", "Morder"],
    sit: ["Shift", "B", "Sentar"],
    zoom: ["Q", "Y", "Raio"],
    move: ["A / D", "Analógico", "Setas"],
  }[k][device == "keys" ? 0 : device == "pad" ? 1 : 2];
}
function world() {
  let look = g.phase == "look",
    warned = g.phase == "warn",
    o = near();
  if (warned || look) {
    oval(44, 185, look ? 36 : 28 * (1 - g.next / g.warning), 6, "#250f2066");
    if (look) {
      let t = Math.min(1, (g.duration - g.inspect) * 6);
      c.save();
      c.beginPath();
      c.rect(18, 61, 58, 130);
      c.clip();
      c.translate((t - 1) * 40, Math.sin(t * Math.PI) * 3);
      human(187);
      c.restore();
      if (g.inspect < g.duration - 0.32)
        label(
          g.fail
            ? g.cat
              ? "Gato?!"
              : "Loki…".replace("Loki", dogs[save.dog])
            : "Hmm…",
          47,
          59,
          14,
          cream,
          "center",
          2,
        );
    } else {
      rect(20, 65, 52, 122, "#28152956");
      label("!", 46, 110 + Math.sin(T * 16) * 3, 42, gold, "center", 3);
      bar(24, 139, 45, g.next / g.warning, gold);
    }
  }
  cat(...g.stage.spot, g.cat || warned || look);
  for (let b of g.bits) rect(b.x, b.y, b.w, 2, b.col);
  for (let v of g.objects) {
    let hp = things[v.i][2],
      dmg = v.h / hp;
    if (v.i === 6) {
      for (let j = 0; j < Math.min(22, Math.floor(dmg * 22)); j++) {
        let x = 279 + ((j * 17) % 46),
          y = 163 + ((j * 5) % 18);
        panel(x, y, 9, 6, "#153540", 1);
        rect(x + 1, y, 4, 3, cream);
      }
      if (!v.dead && o != v) star(298, 179, 3 + Math.sin(T * 3), gold);
    } else if (!v.dead)
      object(
        v.i,
        v.x + (o == v && g.hit ? Math.sin(T * 48) * 2 : 0),
        207,
        dmg,
        1.27,
      );
    if (!v.dead && v != o && v.i !== 6)
      star(v.x + 7, 177 + Math.sin(T * 3 + v.x) * 2, 2.5, gold);
  }
  if (g.zoom)
    for (let j = 0; j < 6; j++)
      rect(g.x - g.dir * (24 + j * 4), 183 + j * 4, 10, 1, gold);
  dog(g.x, 211, g.pose, 1.36, g.dir);
  if ((g.sitting || g.pose == "alert") && !g.scared) {
    star(g.x + g.dir * 24, 162 + Math.sin(T * 5) * 2, 4, gold);
    star(g.x - g.dir * 17, 173, 2);
  }
  if (g.bark) label("AU!", g.x, 154, 16, cream, "center", 2);
  if (o && !look && !g.sitting && !g.step) {
    let [s, v, h] = things[o.i],
      x = clamp(o.x, 51, 429);
    const catX = g.stage.spot[0];
    if (Math.abs(x - catX) < 75) x = catX + (x < catX || catX > 354 ? -75 : 75);
    panel(x - 47, 125, 94, 25, ink);
    label(s + "  " + cash(v), x, 133, 12, cream, "center", 0, 87);
    if (o.i >= 8 && o.i <= 14)
      label(snackEffects[o.i - 8], x, 118, 11, teal, "center", 1.5);
    bar(x - 38, 140, 76, 1 - o.h / h, teal);
  }
  for (let f of g.floats) label(f.s, f.x, f.y, 17, f.col, "center", 2);
  panel(7, 7, 107, 32, ink);
  label("PREJUÍZO", 14, 16, 10, gold, "left");
  label(cash(g.score), 14, 29, 19, cream, "left", 0, 93);
  panel(119, 7, 99, 32, ink);
  label("SUSPEITA", 125, 17, 11, cream, "left");
  label(Math.round(g.susp) + "%", 211, 17, 11, pink, "right");
  bar(125, 25, 86, g.susp / 100, pink);
  panel(223, 7, 99, 32, ink);
  label("ZOOMIES", 230, 17, 11, teal, "left");
  label(
    g.zoom
      ? Math.ceil(g.zoom) + "s"
      : g.energy == 100
        ? key("zoom")
        : g.energy + "%",
    315,
    17,
    11,
    gold,
    "right",
  );
  bar(230, 25, 85, g.zoom ? g.zoom / (6 + 2 * g.p[9]) : g.energy / 100, teal);
  panel(327, 7, 109, 32, ink);
  label(g.round + " " + g.stage.name, 333, 23, 13, cream, "left", 0, 51);
  label(clock(180 - g.elapsed), 428, 23, 17, gold, "right");
  action("pause", 441, 7, 32, 32, "II");
  let text = look
    ? g.fail
      ? g.msg || "De olho em você…"
      : "Não levante ainda!"
    : warned
      ? "Passos! Segure " + key("sit") + " para sentar"
      : g.note
        ? g.msg
        : g.next < 3
          ? "Ouviu isso?"
          : g.combo > 1
            ? "Combo x" + g.combo
            : "";
  if (g.step && g.step < 4)
    text = [
      "",
      "Vá até o chinelo com " + key("move"),
      "Segure " + key("bite") + " para morder",
      "Alguém ouviu!",
    ][g.step];
  if (g.step == 5) text = "Use " + key("zoom") + " para ativar os Zoomies!";
  if (text) {
    let w = Math.min(g.step ? 290 : 350, text.length * 6.1 + 22);
    panel(240 - w / 2, 46, w, 20, ink);
    label(text, 240, 56, 14, warned ? gold : cream, "center", 0, w - 8);
  }
  if (g.step > 0 && g.step < 3)
    label("▼", 220, 180 + 3 * Math.sin(6 * T), 16, gold, "center", 1.5);
  if (!look && risk() > 1) label("x" + risk(), 54, 53, 20, gold, "center", 2);
  if (device == "touch") {
    action("left", 6, 224, 45, 40, "◀");
    action("right", 55, 224, 45, 40, "▶");
    action("bark", 256, 231, 39, 32, "Au");
    action("zoom", 299, 223, 43, 41, "Raio", g.energy == 100);
    action("sit", 346, 223, 60, 41, "Sentar", warned || look);
    action("bite", 410, 223, 64, 41, "Morder", !warned && !look);
  } else {
    let k =
      device == "pad"
        ? "A  Morder       B  Sentar       X  Latir       Y  Zoomies       Start  Pausa"
        : "A/D  Andar      Espaço  Morder      Shift  Sentar      E  Latir      Q  Zoomies      Esc  Pausa";
    panel(39, 242, 402, 20, "#25162be8");
    label(k, 240, 252, 12, cream, "center", 0, 390);
  }
  if (g.step) action("skip", 392, 45, 80, 21, "Pular tutorial");
}

function back() {
  screen("menu");
}
function overlay() {
  rect(0, 0, 480, 270, "#1b0b21aa");
  panel(52, 16, 376, 238, ink, 8);
  panel(55, 19, 370, 232, "#ffe9b4", 6);
  panel(57, 21, 366, 228, "#422237", 5);
  label(
    {
      pause: "Pausa",
      dogs: "Cachorros",
      records: "Recordes",
      help: "Como jogar",
      settings: "Configurações",
      perks: "Escolha uma travessura",
      result: g?.susp >= 100 ? "Pego no flagra!" : "Tempo esgotado!",
    }[mode],
    240,
    42,
    26,
    gold,
  );
  function row(s, i, fn) {
    btn(s, 120, 66 + i * 34, 240, 28, fn);
  }
  function line(s, i, col = cream) {
    label(s, 240, 76 + i * 22, 15, col, "center", 0, 348);
  }
  if (mode == "pause") {
    row("Continuar", 0, () => screen("play"));
    row("Reiniciar", 1, () => start());
    row("Menu principal", 2, back);
    if (g.step)
      row("Pular tutorial", 3, () => {
        save.tutorial = false;
        persist();
        start();
      });
  }
  if (mode == "help") {
    [
      "Coma para ganhar energia ou reduzir a suspeita!",
      "A/D ou direcional para andar • Espaço / A para morder",
      "Segure Shift / B durante toda a inspeção.",
      "E / X para latir • Q / Y para disparar os Zoomies",
      "Após 3 inspeções ou ao limpar a área, avance!",
      "Com 100% de suspeita, a brincadeira acaba.",
    ].forEach((s, i) => line(s, i));
    btn("Treinar", 94, 208, 142, 27, () => start(true));
    btn("Voltar", 245, 208, 142, 27, back);
  }
  if (mode == "records") {
    [
      "Maior prejuízo    " + cash(save.best),
      "Prejuízo acumulado    " + cash(save.loss),
      "Objetos destruídos    " + save.total,
      "Partidas    " + save.games,
      "Biscoitos    " + save.treats,
    ].forEach((s, i) => line(s, i, i == 0 ? teal : cream));
    row("Voltar", 4, back);
  }
  if (mode == "settings") {
    row("Música   " + (save.music ? "Ligada" : "Desligada"), 0, () => {
      save.music = +!save.music;
      if (!save.music) music.pause();
      else unlock();
      persist();
    });
    row("Efeitos   " + (save.fx ? "Ligados" : "Desligados"), 1, () => {
      save.fx = +!save.fx;
      sound("woof");
      persist();
    });
    if (document.fullscreenEnabled)
      row(
        document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia",
        2,
        () => {
          (document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen()
          ).catch(() => {});
        },
      );
    row("Voltar", 4, back);
  }
  if (mode == "dogs") {
    label(save.treats + " biscoitos", 240, 63, 14, teal);
    dogs.forEach((name, i) => {
      let x = 124 + i * 116,
        cost = i * 6;
      dog(x, 124, "sit", 1.5, 1, i);
      label(name, x, 137, 16, cream);
      label(traits[i], x, 151, 10, teal, "center", 0, 107);
      btn(
        save.dog == i
          ? "Em uso"
          : save.owned.includes(i)
            ? "Escolher"
            : cost + " biscoitos",
        x - 52,
        161,
        104,
        23,
        () => {
          if (!save.owned.includes(i)) {
            if (cost > save.treats) {
              sound("woof");
              return;
            }
            save.owned.push(i);
            save.treats -= cost;
          }
          save.dog = i;
          persist();
          sound("woof");
        },
      );
    });
    let next = (save.band + 1) % 3;
    btn(
      "Coleira " +
        ["vermelha", "verde", "lilás"][next] +
        (save.colors.includes(next) ? "" : " • 3 biscoitos"),
      80,
      202,
      200,
      26,
      () => {
        if (!save.colors.includes(next)) {
          if (save.treats < 3) {
            sound("woof");
            return;
          }
          save.colors.push(next);
          save.treats -= 3;
        }
        save.band = next;
        persist();
      },
    );
    btn("Voltar", 288, 202, 110, 26, back);
  }
  if (mode == "perks") {
    line(
      g.stage.name +
        "   ›   " +
        stages[g.round % 4].name +
        "    •    " +
        cash(g.score),
      0,
      teal,
    );
    g.options.forEach((n, j) => {
      let y = 92 + j * 48;
      btn(perks[n][0], 85, y, 310, 26, () => {
        g.p[n]++;
        g.round++;
        refill();
        screen("play");
        say(perks[n][0]);
      });
      label(perks[n][1], 240, y + 36, 13, cream);
    });
  }
  if (mode == "result") {
    dog(128, 142, "sit", 1.95);
    label(dogs[save.dog] + " • " + clock(g.elapsed), 128, 157, 15, gold);
    label("+" + g.reward + " biscoitos", 128, 174, 14, teal);
    label(g.rank, 296, 71, 19, teal, "center", 0, 213);
    [
      "Destruídos  " + g.broken + "    •    Lanches  " + g.eaten,
      "Flagrantes evitados   " + g.safe,
      "Culpa do gato   " + g.blame,
      "Inocências perfeitas   " + g.perfect,
    ].forEach((v, i) => label(v, 296, 94 + i * 16, 14));
    label(cash(g.score), 296, 171, 25, gold);
    btn("Outra vez", 75, 204, 110, 29, () => start());
    btn("Compartilhar", 189, 204, 110, 29, share);
    btn("Menu", 303, 204, 100, 29, back);
  }
}
async function share() {
  let a = document.createElement("canvas");
  a.width = 1080;
  a.height = 1080;
  let b = a.getContext("2d");
  b.imageSmoothingEnabled = false;
  b.scale(3, 3);
  b.drawImage(room, -140, 0, 640, 360);
  b.fillStyle = "#2b192cf2";
  b.fillRect(18, 18, 324, 324);
  b.textAlign = "center";
  function print(str, y, size, col = cream) {
    b.font = size + "px Pixel";
    b.fillStyle = col;
    b.fillText(str, 180, y, 295);
  }
  print("WASN'T ME!", 62, 42, gold);
  b.drawImage(
    sheets[save.dog + ":" + save.band],
    0,
    80,
    64,
    40,
    108,
    62,
    144,
    90,
  );
  print(dogs[save.dog] + " • " + g.rank, 178, 24, teal);
  print("Tempo sozinho em casa   " + clock(g.elapsed), 206, 17);
  print(
    g.broken + " estragos • " + g.eaten + " lanches • " + g.safe + " fugas",
    225,
    17,
  );
  print("PREJUÍZO TOTAL", 260, 16);
  print(cash(g.score), 296, 41, gold);
  print("Twin Tails   •   lochesystem.github.io/wasnt-me", 324, 14);
  let file = new File(
    [await new Promise((resolve) => a.toBlob(resolve))],
    "Wasnt-Me.png",
    { type: "image/png" },
  );
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] });
      return;
    }
  } catch (e) {
    if (e.name == "AbortError") return;
  }
  let link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
function press(a) {
  if (mode === "intro") {
    endIntro();
    return;
  }
  unlock();
  if (mode == "title") {
    screen("menu");
    sound("pop");
    return;
  }
  if (mode == "play") {
    if (a == "pause") screen("pause");
    else if (a == "skip" && g.step) {
      save.tutorial = false;
      persist();
      start();
    } else if (a == "bark" && !g.bark && !down("sit")) {
      sound("woof");
      g.bark = 0.55;
      g.cat = 1;
      if (g.phase == "away" && !g.step) g.next = Math.max(0.3, g.next - 2);
    } else if (a == "zoom" && g.energy >= 100 && !g.zoom) {
      g.zoom = 6 + g.p[9] * 2;
      g.energy = 0;
      sound("zoom");
      if (g.step == 5) doneTut();
    }
    return;
  }
  if (["left", "right", "up", "down"].includes(a) && buttons.length) {
    focus =
      (focus + (["left", "up"].includes(a) ? -1 : 1) + buttons.length) %
      buttons.length;
    sound("pop", 0.2);
  }
  if (a == "bite" || a == "ok") {
    let b = buttons[focus];
    if (b) {
      sound("pop", 0.35);
      b.fn();
    }
  }
  if (a == "sit" || a == "pause") {
    if (mode == "pause") screen("play");
    else if (mode != "perks") screen(mode == "menu" ? "title" : "menu");
  }
}
const keys = {
  KeyA: "left",
  KeyD: "right",
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  Space: "bite",
  Enter: "ok",
  ShiftLeft: "sit",
  ShiftRight: "sit",
  KeyQ: "zoom",
  KeyE: "bark",
  Escape: "pause",
};
window.onkeydown = (e) => {
  let a = keys[e.code];
  if (!a && mode != "title" && mode != "intro") return;
  e.preventDefault();
  if (e.repeat) return;
  device = "keys";
  held.add(a);
  press(a);
};
window.onkeyup = (e) => held.delete(keys[e.code]);
function locate(e) {
  let r = canvas.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 480) / r.width,
    y = ((e.clientY - r.top) * 270) / r.height;
  return (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}
canvas.onpointerdown = (e) => {
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  if (e.pointerType != "mouse") device = "touch";
  unlock();
  let inside = locate(e);
  if (mode == "title" || mode == "intro") return press("ok");
  if (mode != "play") {
    let n = buttons.findIndex(inside);
    if (n >= 0) {
      focus = n;
      press("ok");
    }
    return;
  }
  for (let [a, b] of Object.entries(controls))
    if (inside(b)) {
      touches.set(e.pointerId, a);
      press(a);
      break;
    }
};
canvas.onpointermove = (e) => {
  let inside = locate(e);
  if (mode != "play") {
    let n = buttons.findIndex(inside);
    if (n >= 0 && e.pointerType == "mouse") focus = n;
  } else if (["left", "right"].includes(touches.get(e.pointerId)))
    for (let a of ["left", "right"])
      if (controls[a] && inside(controls[a])) touches.set(e.pointerId, a);
};
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    (e) => touches.delete(e.pointerId);
window.onblur = () => {
  held.clear();
  touches.clear();
  if (mode == "play") screen("pause");
  music.pause();
};
window.onfocus = () => {
  if (mode != "title") unlock();
};
function poll() {
  let p = Array.from(navigator.getGamepads?.() || []).find(Boolean),
    next = new Set();
  if (p) {
    for (let [i, a] of Object.entries({
      0: "bite",
      1: "sit",
      2: "bark",
      3: "zoom",
      9: "pause",
      12: "up",
      13: "down",
      14: "left",
      15: "right",
    }))
      if (p.buttons[i]?.pressed) next.add(a);
    for (let i = 0; i < 2; i++)
      if (Math.abs(p.axes[i]) > 0.32)
        next.add(
          [
            ["left", "right"],
            ["up", "down"],
          ][i][+(p.axes[i] > 0)],
        );
  } else if (device == "pad")
    device = navigator.maxTouchPoints ? "touch" : "keys";
  let prev = pad;
  pad = next;
  for (let a of pad)
    if (!prev.has(a)) {
      device = "pad";
      press(a);
      break;
    }
}
function frame(now) {
  let dt = Math.min(0.06, (now - last) / 1000);
  last = now;
  T += dt;
  poll();
  if (mode === "intro") {
    requestAnimationFrame(frame);
    return;
  }
  if (mode == "play")
    while (dt > 0 && mode == "play") {
      let step = Math.min(dt, 1 / 90);
      update(step);
      dt -= step;
    }
  buttons = [];
  controls = {};
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.imageSmoothingEnabled = false;
  if (g?.shake && mode == "play")
    c.translate(Math.round(rnd(-2, 2)), Math.round(rnd(-1, 1)));
  base();
  if (mode == "title" || mode == "menu") home();
  else if (mode == "play") {
    world();
    if (g.arrival > 0) {
      c.save();
      c.globalAlpha = Math.min(1, g.arrival * 3, (1.65 - g.arrival) * 6);
      rect(0, 0, 480, 270, "#1b102470");
      panel(96, 82, 288, 89, ink, 6);
      label("FASE " + g.round, 240, 99, 14, gold);
      label(g.stage.name, 240, 124, 32, cream);
      label(g.stage.hint, 240, 153, 15, teal, "center", 0, 269);
      c.restore();
    }
  } else overlay();
  requestAnimationFrame(frame);
}
const intro = document.querySelector("#intro");
const unmute = document.querySelector("#unmute");
unmute.onclick = () => {
  if (mode !== "intro") return;
  intro.muted = false;
  unmute.hidden = true;
  intro.play().catch(endIntro);
};
function endIntro() {
  if (mode !== "intro") return;
  intro.pause();
  intro.hidden = true;
  unmute.hidden = true;
  document.querySelector("#skip").hidden = true;
  screen("title");
}
intro.onended = intro.onerror = endIntro;
intro.muted = !save.fx;
intro.play().catch(() => {
  if (mode === "intro") {
    intro.muted = true;
    unmute.hidden = !save.fx;
    intro.play().catch(endIntro);
  }
});
setTimeout(() => {
  if (mode === "intro" && intro.currentTime === 0) endIntro();
}, 7000);
Promise.all([document.fonts.load("20px Pixel"), room.decode()]).then(() =>
  requestAnimationFrame(frame),
);
