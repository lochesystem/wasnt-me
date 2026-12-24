// Each chapter ends with a separate, timed encounter. Save only earned upgrades,
// never a previous run's score or consumable rewards.
const bosses = [
  {
    name: "Papa-Pelos",
    color: "#ff794d",
    zone: 0,
    pattern: ["dash"],
    hint: "Fuja da faixa vermelha.",
  },
  {
    name: "Sentinela",
    color: "#52ceef",
    zone: 2,
    pattern: ["scan", "dash"],
    hint: "Sente no raio azul e fuja da faixa.",
  },
  {
    name: "Rei Bigodes",
    color: "#ce87ff",
    zone: 3,
    pattern: ["pulse", "dash", "scan"],
    hint: "Interrompa a onda roxa com um latido.",
  },
];
const chapter = () => Math.floor((g.round - 1) / 4);
function checkpoint(id) {
  save.routes ??= {};
  save.routes[id] = g.p.slice();
  persist();
}
function resumeRoute(id) {
  start(false);
  g.p = save.routes[id].slice();
  g.round = 2 * id + (id % 2 ? 2 : 1);
  if (id % 2) enterBoss();
  else refill();
}
function enterBoss() {
  const i = chapter();
  checkpoint(i * 2 + 1);
  g.zone = bosses[i].zone;
  g.stage = stages[g.zone];
  g.boss = {
    i,
    hp: 3 + i,
    total: 3 + i,
    turn: 0,
    time: [30, 36, 41][i],
    x: 240,
    flash: 0,
    px: 240,
    py: 155,
  };
  g.x = 205;
  g.dir = 1;
  g.pose = "idle";
  g.sitting = false;
  g.susp = Math.min(g.susp, 30);
  g.energy = 100;
  g.arrival =
    g.v =
    g.scared =
    g.bark =
    g.chew =
    g.hit =
    g.freeze =
    g.zoom =
    g.shake =
      0;
  g.objects = [];
  g.bits = [];
  g.floats = [];
  g.phase = "boss";
  setScene("brief");
}
function phaseBoss(state, seconds) {
  const b = g.boss;
  b.state = state;
  b.left = b.span = seconds;
}
function bossAttack() {
  const b = g.boss,
    sequence = bosses[b.i].pattern;
  const rage = b.hp <= Math.ceil(b.total / 2);
  b.target = g.x;
  b.radius = 52 + 4 * b.i;
  b.interrupted = false;
  // Introduce each move first, then vary the order without repeating the last one.
  if (b.i === 2 && b.turn >= sequence.length && b.turn % 3 === 0) {
    const first = sequence.filter((a) => a !== b.last)[
      Math.floor(Math.random() * 2)
    ];
    const rest = sequence.filter((a) => a !== first);
    if (Math.random() < 0.5) rest.reverse();
    b.order = [first, ...rest];
  }
  const type = (b.order || sequence)[b.turn++ % sequence.length];
  phaseBoss(type, 1.42 - 0.12 * b.i - (rage ? 0.14 : 0) + 0.1 * g.p[5]);
  sound(type === "dash" ? "swing" : "meow", 0.6);
}
function resolveAttack() {
  const b = g.boss;
  const safe =
    b.state === "dash"
      ? Math.abs(g.x - b.target) > b.radius
      : b.state === "scan"
        ? g.sitting
        : b.interrupted;
  b.last = b.state;
  b.safe = safe;
  if (!safe) {
    g.shake = 0.21;
    g.scared = 0.45;
    const cost = g.p[10] ? 12 : 34 + 5 * b.i;
    if (g.p[10]) g.p[10]--;
    g.susp = Math.min(100, g.susp + cost);
    sound("oops");
    if (g.susp >= 100) return finish();
  } else sound("pop", 0.35);
  phaseBoss("impact", 0.38);
}
function bossStep(dt, dir) {
  const b = g.boss;
  b.time = Math.max(0, b.time - dt);
  if (!b.time) return finish();
  b.flash = Math.max(0, b.flash - dt);
  b.left -= dt;
  const grounded = b.state === "open" || b.state === "broken";
  const diving = b.state === "impact" && b.last === "dash";
  const tx = grounded
    ? b.x
    : diving || b.state === "dash"
      ? b.target
      : 240 + Math.sin(T * 2) * 70;
  const ty =
    grounded || diving ? 207 : (b.i === 2 ? 166 : 145) + Math.sin(T * 6) * 3;
  b.px += (tx - b.px) * Math.min(1, dt * 16);
  b.py += (ty - b.py) * Math.min(1, dt * (diving ? 32 : 18));
  if (b.i === 0 && b.state === "dash" && b.hp < 3) {
    // The vacuum pulls back towards its marked zone.
    g.x += (b.target - g.x) * Math.min(1, dt * 0.37);
  }
  const close = Math.abs(g.x - b.x) <= 41;
  g.pose = g.scared
    ? "caught"
    : g.sitting
      ? "sit"
      : g.hit
        ? "chew"
        : g.bark
          ? "bark"
          : dir
            ? "run"
            : "idle";
  if (b.state === "open" && close && !g.sitting && down("bite") && !g.chew) {
    g.dir = Math.sign(b.x - g.x) || g.dir;
    g.chew = 0.24 / (1 + 0.2 * g.p[3]);
    g.hit = 0.21;
    b.flash = 0.13;
    b.damage += (1 + 0.3 * g.p[0]) * (g.zoom ? 1.7 : 1);
    sound("bite", 0.5);
    if (b.damage >= b.armor) {
      b.hp--;
      g.shake = 0.14;
      g.score += 500 * (b.i + 1);
      g.energy = Math.min(100, g.energy + 32);
      sound("crash", 0.65);
      if (!b.hp) {
        g.score += Math.ceil(b.time) * 100;
        save.crowns = Math.max(save.crowns || 0, b.i + 1);
        if (b.i === 2) {
          g.won = true;
          persist();
          return finish();
        }
        checkpoint(b.i * 2 + 2);
        return setScene("chapterWin");
      }
      phaseBoss("broken", 0.72);
      return;
    }
  }
  if (b.left > 0) return;
  if (b.state === "impact") {
    if (!b.safe) return bossAttack();
    if (--b.combo > 0) return bossAttack();
    b.damage = 0;
    b.armor = 3 + b.i;
    b.x = Math.round(g.x + (g.x < 240 ? 1 : -1) * rnd(108, 150));
    phaseBoss("open", 2.65 - 0.12 * b.i);
  } else if (b.state === "broken" || b.state === "open") {
    b.combo = b.i === 2 && b.hp <= 2 ? 3 : b.i > 0 || b.hp === 1 ? 2 : 1;
    bossAttack();
  } else resolveAttack();
}
function nextChapter() {
  g.boss = null;
  g.round++;
  g.susp = 0;
  g.energy = 100;
  g.zoom = 0;
  g.clockStart = g.elapsed;
  refill();
  setScene("play");
}
function routeScreen() {
  for (let i = 0; i < 3; i++) {
    const y = 69 + 48 * i;
    label("CAP. " + (i + 1), 85, y + 14, 13, gold);
    for (let j = 0; j < 2; j++) {
      const id = i * 2 + j,
        x = 113 + 148 * j,
        title = j
          ? bosses[i].name
          : "Fases " + (4 * i + 1) + " a " + (4 * i + 4);
      if (!id || save.routes?.[id])
        btn(title, x, y, 140, 28, () =>
          id ? resumeRoute(id) : start(save.tutorial),
        );
      else {
        panel(x, y, 140, 28, ink);
        label(title, x + 70, y + 14, 13, "#ac8999");
      }
    }
    if (save.crowns > i) star(74, y + 14, 4, gold);
  }
  btn("Voltar", 162, 213, 156, 26, back);
}
function bossBrief() {
  const b = g.boss,
    d = bosses[b.i],
    won = mode === "chapterWin";
  machine(240, 111, b.i, b.i === 2 ? 0.9 : 1.08, false);
  label(d.name, 240, 127, 20, d.color);
  label(
    won ? "Capítulo " + (b.i + 2) + " liberado!" : d.hint,
    240,
    150,
    15,
    cream,
  );
  label(
    won
      ? "Mais 3 minutos • Suspeita zerada"
      : "Aproxime-se e morda o núcleo verde!",
    240,
    168,
    14,
    teal,
  );
  label(
    won
      ? "Melhorias mantidas"
      : b.total +
          " núcleos   •   " +
          b.time +
          " s   •   100% de suspeita = derrota",
    240,
    186,
    13,
    gold,
  );
  btn(won ? "Continuar" : "Enfrentar", 141, 201, 198, 31, () => {
    if (won) return nextChapter();
    setScene("play");
    b.combo = 1;
    bossAttack();
  });
}
// Pixel chassis, track treads, side jets, faceplate and pilot.
function machine(x, y, i, s, open) {
  const color = bosses[i].color;
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.scale(s, s);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    panel(14, -19, 18, 19, ink, 4);
    for (let j = 0; j < 3; j++) rect(18 + j * 4, -6, 2, 4, "#806679");
    if (i === 0) {
      for (let j = 0; j < 3; j++) {
        rect(28 + j * 3, -12 + j * 3, 5, 5, ink);
        rect(29 + j * 3, -11 + j * 3, 3, 3, color);
      }
      rect(33, -5, 11, 4, ink);
      for (let j = 0; j < 3; j++) rect(33 + j * 4, -2, 2, 3, gold);
    }
    if (i === 1) {
      for (let j = 0; j < 3; j++) {
        panel(29, -22 + j * 6, 20 - j * 4, 7, ink, 2);
        rect(31, -20 + j * 6, 16 - j * 4, 3, color);
      }
      panel(22, -31, 9, 20, ink);
      rect(25, -28, 3, 12, color);
      star(26, -31, 3 + Math.sin(T * 9), cream);
    }
    if (i === 2) {
      panel(25, -24, 13, 16, ink);
      panel(27, -22, 9, 11, gold, 2);
      rect(30, -19, 6, 3, "#ba533e");
    }
    c.restore();
  }
  if (i === 2) {
    cat(0, -22, true);
    rect(-16, -53, 14, 6, ink);
    rect(-15, -53, 12, 5, gold);
    for (let k = 0; k < 3; k++)
      rect(-15 + k * 5, -56 - (k === 1 ? 2 : 0), 3, 6, gold);
    rect(-10, -52, 3, 3, pink);
  } else {
    rect(-2, -36, 4, 11, ink);
    panel(-5, -40, 10, 8, ink, 2);
    rect(-3, -38, 6, 4, pink);
  }
  panel(-29, -26, 58, 22, ink, 6);
  panel(-26, -24, 52, 15, color, 4);
  rect(-20, -24, 40, 2, cream);
  panel(-18, -21, 36, 12, "#331f3a", 3);
  if (open) {
    panel(-12, -21, 24, 12, teal, 2);
    rect(-9, -19, 18, 3, cream);
  } else
    for (const sign of [-1, 1]) {
      rect(sign * 9 - 4, -16, 8, 4, gold);
      rect(sign * 12 - 2, -18, 4, 3, gold);
    }
  for (let j = 0; j < 7; j++)
    rect(
      -15 + j * 5,
      -7,
      3,
      2,
      j === Math.floor(T * 10) % 7 ? cream : "#996280",
    );
  c.restore();
}
function drawBoss() {
  const b = g.boss,
    d = bosses[b.i],
    state = b.state,
    impact = state === "impact",
    type = impact ? b.last : state,
    open = state === "open";
  const color =
    type === "dash"
      ? pink
      : type === "scan"
        ? "#6ae7ff"
        : type === "pulse"
          ? "#df94ff"
          : teal;
  const msg = {
    dash:
      b.i === 0 && b.hp < 3
        ? "Sucção! Saia da faixa!"
        : "Saia da faixa vermelha!",
    scan:
      device === "touch" ? "Segure Sentar!" : "Sente agora!   " + key("sit"),
    pulse: b.interrupted
      ? "Onda anulada!"
      : "Use o latido!   " +
        (device === "pad" ? "X" : device === "touch" ? "Au" : "E"),
    open:
      Math.abs(g.x - b.x) <= 41
        ? device === "touch"
          ? "Segure Morder!"
          : "Morda!   " + key("bite")
        : "Corra até o núcleo verde!",
    impact: b.safe ? "Defesa perfeita!" : "Atingido!",
    broken: "Núcleo destruído!",
  }[state];
  rect(0, 0, 480, 270, "#210e304a");
  if (type === "dash") {
    const x = b.target - b.radius,
      w = 2 * b.radius;
    rect(x, 88, w, 128, impact ? "#ff3259bb" : "#ed215640");
    for (const edge of [x, x + w - 2]) rect(edge, 88, 2, 128, pink);
    for (let j = 0; j < w - 7; j += 9) rect(x + j, 211, 6, 4, gold);
    label("!", b.target, 105, 26, gold, "center", 2);
  } else if (type === "scan" || type === "pulse") {
    for (let j = 0; j < 3; j++)
      rect(
        -extraX,
        impact ? 150 + j * 5 : 127 + j * 8 + Math.sin(T * 7) * 6,
        480 + extraX * 2,
        2,
        color,
      );
  }
  const x = b.px,
    y = b.py;
  if (y < 198) {
    for (const side of [-1, 1]) {
      const h = 9 + Math.round(3 * Math.sin(T * 32));
      rect(x + side * 29 - 5, y - 5, 10, h, d.color);
      rect(x + side * 29 - 2, y - 5, 4, h + 5, cream);
    }
  }
  oval(x, 209, 39, 5, "#1a102688");
  machine(x + (b.flash ? Math.sin(T * 83) * 3 : 0), y, b.i, 1.3, open);
  if (open) {
    label("▼", x, b.i === 2 ? 104 : 132, 15, teal, "center", 2);
    bar(x - 25, b.i === 2 ? 112 : 140, 50, 1 - b.damage / b.armor, teal);
  }
  dog(g.x, 211, g.pose, 1.36, g.dir);
  if (g.bark) label("AU!", g.x, 156, 18, gold, "center", 2);
  panel(7, 7, 429, 32, ink);
  label(d.name, 16, 17, 15, d.color, "left");
  for (let j = 0; j < b.total; j++)
    panel(16 + j * 23, 26, 20, 7, j < b.hp ? d.color : "#60465c", 2);
  label("SUSPEITA " + Math.round(g.susp) + "%", 209, 17, 12, cream);
  bar(157, 25, 104, g.susp / 100, pink);
  label(g.zoom ? "ZOOMIES!" : "RAIO " + g.energy + "%", 311, 23, 12, teal);
  label(clock(Math.ceil(b.time)), 396, 23, 19, b.time < 10 ? pink : gold);
  panel(105, 45, 270, 34, ink);
  label(msg, 240, 57, 16, impact && !b.safe ? pink : color);
  bar(116, 66, 248, Math.max(0, b.left / b.span), color);
  action("pause", 441, 7, 32, 32, "II");
  playControls(state === "scan", false);
}
