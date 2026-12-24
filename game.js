// Rotate the entire stage (including the video) if native landscape lock is unavailable.
const mobileView =
  matchMedia("(pointer: coarse)").matches ||
  (navigator.maxTouchPoints > 0 &&
    (navigator.userAgentData?.mobile ||
      /Android|iPhone|iPad|Macintosh/i.test(navigator.userAgent)));
const portraitView = matchMedia("(orientation: portrait)");
document.documentElement.classList.toggle("mobile", mobileView);
async function lockLandscape() {
  if (!mobileView) return;
  try {
    await window.screen.orientation.lock("landscape");
  } catch {
    // The portrait CSS rule keeps the same landscape layout.
  }
}
if (mobileView) {
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) lockLandscape();
    else window.screen.orientation?.unlock?.();
  });
  // A touch release provides the user activation needed by mobile browsers.
  document.addEventListener(
    "pointerup",
    async () => {
      if (document.fullscreenEnabled && !document.fullscreenElement) {
        try {
          await document.documentElement.requestFullscreen();
          return;
        } catch {}
      }
      lockLandscape();
    },
    { once: true, capture: true },
  );
  portraitView.addEventListener?.("change", () => touches.clear());
}
const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d"),
  room = new Image();
// Keep the 480x270 playfield centered. Extend only scenery, never sprite or hitbox scale.
let extraX = 0,
  extraY = 0,
  reach = 0;
function resizeStage() {
  const stage = canvas.parentElement;
  const w = stage.clientWidth,
    h = stage.clientHeight;
  if (!w || !h) return;
  const css = getComputedStyle(document.body);
  const cutout = Math.max(
    ...(portraitView.matches
      ? [css.paddingTop, css.paddingBottom]
      : [css.paddingLeft, css.paddingRight]
    ).map(parseFloat),
  );
  stage.style.setProperty("--cutout", cutout + 8 + "px");
  const scale = Math.min(Math.max(w - 2 * cutout, w * 0.8) / 480, h / 270);
  extraX = Math.max(0, Math.round((w / scale - 480) * 1.5) / 3);
  extraY = Math.max(0, Math.round((h / scale - 270) * 1.5) / 3);
  reach = Math.max(0, Math.round(extraX - cutout / scale));
  const width = 1440 + Math.round(6 * extraX),
    height = 810 + Math.round(6 * extraY);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}
if (mobileView) {
  resizeStage();
  window.addEventListener("resize", resizeStage);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(resizeStage);
    observer.observe(canvas.parentElement);
    observer.observe(document.body);
  }
}
const sceneX = (x) => x + ((x - 240) * extraX) / 240;
function scenery(img, title = false) {
  const w = 480 + 2 * extraX;
  // Extend the shaded wall on the title screen, leaving the illustrated pets at their original aspect.
  if (title && extraX) {
    const split = (img.naturalWidth * 7) / 16;
    c.drawImage(
      img,
      0,
      0,
      split,
      img.naturalHeight,
      -extraX,
      0,
      210 + 2 * extraX,
      270,
    );
    c.drawImage(
      img,
      split,
      0,
      img.naturalWidth - split,
      img.naturalHeight,
      210 + extraX,
      0,
      270,
      270,
    );
  } else c.drawImage(img, -extraX, 0, w, 270);
  if (extraY) {
    // Extend the ceiling and floor on taller tablets.
    const slice = img.naturalHeight / 15;
    for (const [src, dst] of [
      [0, -extraY],
      [img.naturalHeight - slice, 252],
    ])
      c.drawImage(
        img,
        0,
        src,
        img.naturalWidth,
        slice,
        -extraX,
        dst,
        w,
        18 + extraY,
      );
  }
}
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
  if (x === 0 && y === 0 && w === 480 && h === 270)
    c.fillRect(-extraX, -extraY, 480 + 2 * extraX, 270 + 2 * extraY);
  else c.fillRect(x, y, w, h);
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
// Profiles are independent of purchased skills. Originals migrate on first edit.
const fields = [
  ["body", "Porte", ["Salsicha", "Compacto", "Atlético", "Peludinho"]],
  [
    "coat",
    "Pelagem",
    [
      "Preto e canela",
      "Caramelo",
      "Chocolate",
      "Mel",
      "Creme",
      "Cinza",
      "Ruivo",
      "Preto",
    ],
  ],
  [
    "marks",
    "Marcas",
    ["Sem marcas", "Malhado", "Tigrado", "Pintado", "Coração"],
  ],
  ["ears", "Orelhas", ["Caídas", "Em pé", "Redondas", "Peludas"]],
  ["tail", "Cauda", ["Fina", "Enrolada", "Felpuda", "Curta"]],
  [
    "band",
    "Coleira",
    ["Vermelha", "Turquesa", "Lilás", "Dourada", "Azul", "Rosa", "Verde"],
  ],
  ["skill", "Talento", ["Sapateiro", "Carinha de anjo", "Mandíbula forte"]],
];
function template(i) {
  return {
    name: dogs[i],
    body: 0,
    coat: i,
    marks: 0,
    tail: 0,
    ears: 0,
    band: save.band,
    skill: save.owned.includes(i) ? i : 0,
  };
}
const activeDog = () => save.pets?.[save.slot] || template(save.dog);
const petName = () => activeDog().name;
let working,
  slot,
  playAfter,
  poseIndex = 0,
  typing = "",
  keyIndex = 0,
  replaceName = false;
let cachedSheet, cachedLook;
function sheetFor(pet) {
  const key = [
    pet.coat,
    pet.ears,
    pet.body,
    pet.marks,
    pet.tail,
    pet.band,
  ].join("/");
  if (key !== cachedLook) {
    cachedLook = key;
    cachedSheet = spriteSheet(pet.coat, pet.band, pet);
  }
  return cachedSheet;
}
function openEditor(play = false) {
  working = dogs.map((_, i) => ({ ...(save.pets?.[i] || template(i)) }));
  slot = save.slot ?? save.dog;
  playAfter = play;
  poseIndex = 0;
  setScene("dogs");
}
function price(pet) {
  const band = pet.band === 1 || pet.band === 2 ? 3 : 0;
  return (
    (save.colors.includes(pet.band) ? 0 : band) +
    (save.owned.includes(pet.skill) ? 0 : pet.skill * 6)
  );
}
function savePet() {
  const pet = working[slot],
    cost = price(pet);
  if (cost > save.treats) {
    focus = save.owned.includes(pet.skill) ? 7 : 8;
    sound("oops");
    return;
  }
  save.treats -= cost;
  if (!save.owned.includes(pet.skill)) save.owned.push(pet.skill);
  if (!save.colors.includes(pet.band)) save.colors.push(pet.band);
  save.pets ??= dogs.map((_, i) => template(i));
  save.pets[slot] = { ...pet };
  save.slot = slot;
  save.dog = pet.skill;
  save.band = pet.band;
  persist();
  sound("woof");
  if (playAfter) start(save.tutorial);
  else back();
}
function randomPet() {
  const pet = working[slot];
  for (const [k, , values] of fields) {
    if (k === "skill") continue;
    do {
      pet[k] = Math.floor(Math.random() * values.length);
    } while (
      k === "band" &&
      [1, 2].includes(pet.band) &&
      !save.colors.includes(pet.band)
    );
  }
  sound("woof");
}
function rename() {
  typing = working[slot].name;
  replaceName = true;
  keyIndex = 0;
  setScene("naming");
}
function endName(commit) {
  if (commit && typing.trim()) working[slot].name = typing.trim();
  setScene("dogs");
  focus = 1;
}
const nameKeys = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚÃÕÇÊÔÀÜÂÈ",
  "Espaço",
  "Apagar",
  "Voltar",
  "Pronto",
];
function character(ch) {
  if (ch === "Pronto") return endName(true);
  if (ch === "Voltar") return endName(false);
  if (ch === "Apagar") typing = replaceName ? "" : typing.slice(0, -1);
  else {
    if (replaceName) typing = "";
    if (typing.length < 12)
      typing +=
        ch === "Espaço"
          ? " "
          : typing.length
            ? ch.toLowerCase()
            : ch.toUpperCase();
  }
  replaceName = false;
}
function nameScreen() {
  rect(0, 0, 480, 270, "#200e24be");
  panel(32, 11, 416, 248, ink, 7);
  panel(35, 14, 410, 242, "#422438", 6);
  label("Qual é o nome?", 240, 36, 23, gold);
  panel(85, 54, 310, 29, ink);
  label(
    typing + (T % 1 < 0.6 ? "_" : ""),
    240,
    68,
    19,
    replaceName ? teal : cream,
  );
  focus = keyIndex;
  nameKeys.forEach((ch, i) => {
    if (i < 40)
      btn(ch, 51 + (i % 10) * 38, 92 + 30 * Math.floor(i / 10), 36, 27, () =>
        character(ch),
      );
    else
      btn(ch, 51 + (i - 40) * 95, 216, 92, 27, () => character(ch), i === 43);
  });
}
function nameNav(a) {
  if (a === "sit" || a === "pause") return endName(false);
  if (a === "bite" || a === "ok") return character(nameKeys[keyIndex]);
  if (a === "left" || a === "right") {
    const start = Math.floor(keyIndex / 10) * 10,
      cols = start === 40 ? 4 : 10;
    keyIndex =
      start + ((keyIndex - start + cols + (a === "left" ? -1 : 1)) % cols);
  }
  if (a === "up")
    keyIndex =
      keyIndex < 10
        ? 40 + Math.floor(keyIndex * 0.4)
        : keyIndex >= 40
          ? 30 + Math.floor((keyIndex - 40) * 2.5)
          : keyIndex - 10;
  if (a === "down")
    keyIndex =
      keyIndex >= 40
        ? Math.floor((keyIndex - 40) * 2.5)
        : keyIndex >= 30
          ? 40 + Math.floor((keyIndex - 30) * 0.4)
          : keyIndex + 10;
}
const previewPoses = ["idle", "run", "sit", "chew", "bark", "lie"];
function editOption(row, d) {
  if (row === 0) {
    slot = (slot + d + 3) % 3;
    return;
  }
  if (row === 1) return rename();
  if (row === 9) {
    poseIndex = (poseIndex + d + previewPoses.length) % previewPoses.length;
    return;
  }
  if (row < 2 || row > 8) return;
  const [field, , values] = fields[row - 2],
    pet = working[slot];
  pet[field] = (pet[field] + d + values.length) % values.length;
}
function editor() {
  let pet = working[slot],
    cost = price(pet);
  rect(0, 0, 480, 270, "#200f23c7");
  panel(10, 8, 460, 254, ink, 7);
  panel(12, 10, 456, 250, cream, 6);
  panel(14, 12, 452, 246, "#432339", 5);
  label("Meu cachorro", 27, 30, 23, gold, "left");
  if (device === "pad") label("X Sortear   Y Pose", 254, 30, 13, cream);
  label(save.treats + " biscoitos", 452, 30, 15, teal, "right");
  panel(24, 48, 192, 136, ink, 5);
  c.save();
  c.beginPath();
  c.rect(27, 51, 186, 130);
  c.clip();
  const bg = stages[3].pic;
  c.drawImage(bg.naturalWidth ? bg : room, 0, 0, 720, 405, -31, 13, 309, 180);
  rect(27, 51, 186, 130, "#35152832");
  dog(119, 166, previewPoses[poseIndex], 2.43, 1, pet);
  c.restore();
  label(pet.name, 120, 67, 20, cream, "center", 2, 162);
  function option(text, x, y, w, h, i, col) {
    let hot = focus === i;
    buttons.push({ x, y, w, h, fn: () => editOption(i, 1) });
    panel(x, y, w, h, hot ? gold : ink, 2);
    let color = hot ? ink : cream;
    if (i !== 1) {
      label("‹", x + 10, y + h / 2, 19, color);
      label("›", x + w - 10, y + h / 2, 19, color);
    }
    if (col) {
      panel(x + 22, y + 5, 12, 12, cream, 2);
      rect(x + 23, y + 6, 10, 10, col);
    }
    label(
      text,
      x + w / 2 + (col ? 7 : 0),
      y + h / 2 + 1,
      15,
      color,
      "center",
      0,
      w - (col ? 58 : 32),
    );
  }
  option("Cão " + (slot + 1) + " de 3", 225, 46, 105, 24, 0);
  option("Nome • " + pet.name, 334, 46, 121, 24, 1);
  fields.forEach(([id, field, values], j) => {
    const y = 74 + j * 22;
    label(field, 227, y + 11, 14, cream, "left");
    let color =
      id === "coat"
        ? coats[pet.coat][2]
        : id === "band"
          ? collars[pet.band]
          : null;
    let fee =
      id === "skill" && !save.owned.includes(pet.skill)
        ? pet.skill * 6
        : id === "band" &&
            [1, 2].includes(pet.band) &&
            !save.colors.includes(pet.band)
          ? 3
          : 0;
    option(
      values[pet[id]] + (fee ? " • " + fee : ""),
      298,
      y,
      157,
      20,
      j + 2,
      color,
    );
  });
  option(
    ["Parado", "Correndo", "Sentado", "Mordendo", "Latindo", "Deitado"][
      poseIndex
    ],
    24,
    188,
    110,
    27,
    9,
  );
  btn("Sortear", 137, 188, 79, 27, randomPet);
  label(traits[pet.skill], 120, 232, 14, teal, "center", 0, 186);
  btn("Voltar", 225, 232, 75, 21, back);
  const saveTitle =
    cost > save.treats
      ? "Faltam " + (cost - save.treats) + " biscoitos"
      : cost
        ? "Salvar por " + cost + " biscoitos"
        : playAfter
          ? "Salvar e jogar"
          : "Salvar e usar";
  btn(saveTitle, 304, 232, 151, 21, savePet, true);
}

function dog(x, y, p, scale = 1, dir = 1, pet = activeDog(), time = T) {
  let sh = sheetFor(pet);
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
  ["Papel-toalha", 65, 4, 1, "#fff9dc"],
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
  ["Revista", 45, 3, 1, "#ef4042"],
  ["Gamepad", 480, 8, 3, "#6473a7"],
  ["Retrato", 190, 4, 3, "#cc732d"],
  ["Caixa de som", 750, 9, 4, "#454564"],
  ["Panela", 270, 7, 5, "#e64a30"],
  ["Pratos", 350, 4, 6, "#71a6cf"],
  ["Caneca", 95, 3, 4, "#ed6251"],
  ["Despertador", 210, 5, 5, "#ef4432"],
  ["Mochila", 320, 7, 2, "#446fc2"],
  ["Pantufas", 85, 3, 1, "#ff82ad"],
  ["Travesseiro", 135, 5, 1, "#ffd8f8"],
  ["Galocha", 95, 4, 2, "#ffbd2e"],
  ["Pá", 110, 5, 3, "#e84c25"],
  ["Frisbee", 65, 3, 1, "#e64f31"],
  ["Mangueira", 320, 8, 3, "#43b761"],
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
function setScene(m) {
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
    clockStart: 0,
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
  setScene("play");
}

const stages = [
  {
    name: "Sala",
    pic: room,
    spot: [313, 160],
    items: [3, 22, 4, 0, 6, 2, 21],
    extras: [23, 24],
    hint: "Pare ou sente quando o robô passar",
  },
  {
    name: "Cozinha",
    spot: [353, 136],
    items: [25, 9, 8, 14, 26, 13, 11],
    extras: [5, 27],
    hint: "Evite morder na faixa de vapor",
  },
  {
    name: "Quarto",
    spot: [271, 141],
    items: [15, 18, 19, 31, 7, 28, 29],
    extras: [30, 1],
    hint: "Faça pausas antes de encher a barra de barulho",
  },
  {
    name: "Quintal",
    spot: [350, 170],
    items: [20, 10, 16, 17, 35, 33, 12],
    extras: [32, 34],
    hint: "Saia da faixa antes que o irrigador ligue",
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
// Progress belongs to the run, even when the four rooms repeat.
function difficulty(round) {
  const level = Math.min(11, round - 1);
  return {
    goal: [2, 4, 5][level] ?? 6,
    warning: [2.4, 1.85, 1.5, 1.25, 1.1, 1, 0.92][level] ?? 0.85,
    free: [9, 7, 6, 5.25, 4.75, 4.4, 4.1][level] ?? 3.8,
    noise: 1 + 0.065 * level,
    penalty: Math.min(54, 36 + 3 * level),
    hazardBonus: 2 * level,
    lead: Math.max(0.9, 1.65 - 0.12 * level),
    delay: Math.max(1.35, 2.65 - 0.2 * level),
    robotSpeed: 54 + 6 * level,
    heat: Math.min(27, 16 + level),
  };
}
// The environment only advances during free play. Human warnings take priority.
function resetObstacle() {
  g.hazard = {
    t: 0,
    wait: g.rules.delay,
    active: 0,
    center: 0,
    heat: 0,
    lastBite: 0,
    wet: 0,
    robot: 453,
    dir: -1,
    blocked: false,
    flash: 0,
  };
  g.goal = g.rules.goal;
}
function cleared() {
  return g.objects.filter((o) => o.dead).length;
}
function alertHazard(amount, message) {
  const h = g.hazard;
  amount += g.rules.hazardBonus;
  g.susp = Math.min(100, g.susp + amount);
  g.combo = g.chain = 0;
  h.flash = 0.65;
  float(message + " +" + amount + "%", clamp(g.x, 70, 410), 153, pink);
  sound("oops", 0.5);
  if (g.susp >= 100) finish();
}
function obstacleStep(dt, dir) {
  let h = g.hazard;
  h.flash = Math.max(0, h.flash - dt);
  h.wet = Math.max(0, h.wet - dt);
  h.lastBite += dt;
  if (h.lastBite > 0.32) h.heat = Math.max(0, h.heat - 46 * dt);
  if (g.step || g.phase !== "away") return;
  h.t += dt;

  if (g.zone === 0) {
    h.robot += dt * g.rules.robotSpeed * h.dir;
    if (h.robot < 20 || h.robot > 460) {
      h.dir *= -1;
      h.robot = clamp(h.robot, 20, 460);
    }
    let distance = Math.abs(h.robot - g.x);
    if (distance > 43) h.blocked = false;
    if (
      distance < 23 &&
      !h.blocked &&
      !g.sitting &&
      (dir || down("bite") || g.bark)
    ) {
      h.blocked = true;
      alertHazard(8, "Robô!");
    }
  } else if (g.zone === 1 || g.zone === 3) {
    const steam = g.zone === 1;
    if (h.active > 0) {
      h.active = Math.max(0, h.active - dt);
      if (!steam && Math.abs(g.x - h.center) < 56 && !h.blocked) {
        h.blocked = true;
        h.wet = 2.5;
        alertHazard(15, "Encharcado!");
      }
      if (!h.active) {
        h.wait = g.rules.delay + (steam ? 0.8 : 0.5);
        h.center = 0;
      }
    } else {
      h.wait -= dt;
      if (!h.center && h.wait <= g.rules.lead) {
        h.blocked = false;
        if (steam) {
          let choices = g.objects.filter((o) => !o.dead);
          let target = choices.sort(
            (a, b) => Math.abs(a.x - g.x) - Math.abs(b.x - g.x),
          )[0];
          if (!target) return;
          h.center = target.x;
        } else h.center = g.x;
      }
      if (h.wait <= 0) {
        h.active = steam ? 2.2 : 1.75;
      }
    }
  }
}
function obstacleBite(o, noise) {
  let h = g.hazard;
  if (g.step || g.phase !== "away") return;
  if (
    g.zone === 1 &&
    h.active > 0 &&
    Math.abs(o.x - h.center) < 74 &&
    !h.blocked
  ) {
    h.blocked = true;
    alertHazard(12, "Vapor!");
  }
  if (g.zone === 2) {
    h.heat = Math.min(100, h.heat + (g.rules.heat + noise * 4) * 0.8 ** g.p[1]);
    h.lastBite = 0;
    if (h.heat >= 100) {
      h.heat = 0;
      alertHazard(14, "Barulho!");
      g.next = 0;
    }
  }
}
function environmentArt() {
  if (g.step || g.phase !== "away") return;
  const h = g.hazard;
  if (g.zone === 0) {
    let x = Math.round(h.robot),
      d = h.dir;
    const active = Math.abs(x - g.x) < 60 && !g.sitting;
    c.save();
    c.translate(x, 183);
    c.scale(d, 1);
    for (let i = 0; i < 4; i++)
      rect(
        12 + 3 * i,
        -6 - i,
        3,
        4 + 2 * i,
        active ? "#ff656685" : "#ffe77275",
      );
    oval(0, 1, 16, 3, "#32142a77");
    panel(-16, -10, 32, 12, ink);
    panel(-15, -10, 30, 7, "#776278");
    panel(-14, -12, 28, 7, "#efdebb");
    panel(-7, -14, 13, 5, ink, 2);
    rect(-5, -14, 9, 2, "#c9bec0");
    rect(7, -5, 6, 2, active ? pink : teal);
    for (let i = 0; i < 3; i++) rect(-11 + i * 3, -5, 1, 3, ink);
    c.restore();
    if (active) label("!", x, 161, 16, gold, "center", 1.5);
  } else if (h.center) {
    let steam = g.zone === 1,
      r = steam ? 74 : 56,
      left = Math.max(0, h.center - r),
      right = Math.min(480, h.center + r);
    let col = h.active ? (steam ? "#ff8a39" : "#54deff") : gold;
    rect(left, 201, right - left, 15, col + "57");
    rect(left, 215, right - left, 2, col);
    for (let x = left; x < right - 5; x += 10) rect(x, 212, 5, 2, ink);
    if (!h.active) {
      let cx = clamp(h.center, 36, 444);
      panel(cx - 31, 89, 62, 23, ink);
      label(steam ? "VAPOR!" : "ÁGUA!", cx, 97, 12, gold);
      bar(cx - 26, 103, 52, h.wait / g.rules.lead, gold);
      label("▼", h.center, 177 + Math.sin(T * 8) * 2, 13, gold, "center", 1);
    } else {
      for (let j = 0; j < 28; j++) {
        let a = (h.t * 1.3 + j * 0.135) % 1;
        let x = steam
          ? left + ((j * 37) % (right - left)) + Math.sin(j + 6 * a) * 3
          : h.center + (j % 2 ? 1 : -1) * a * (30 + (j % 27));
        let y = steam ? 206 - a * 51 : 210 - 51 * Math.sin(a * Math.PI);
        rect(
          Math.round(x),
          Math.round(y),
          steam ? 4 : 2,
          steam ? 5 : 3,
          steam ? "#fff5d79c" : "#99eaff",
        );
      }
      if (!steam) {
        panel(h.center - 6, 205, 12, 9, ink, 2);
        rect(h.center - 4, 205, 8, 3, teal);
      }
    }
  }
}
function objectiveHUD() {
  if (g.step) return;
  const h = g.hazard,
    n = cleared();
  panel(9, 45, 104, 20, ink);
  label(
    "Alvos " + n + "/" + g.goal,
    15,
    55,
    12,
    n >= g.goal ? teal : cream,
    "left",
  );
  for (let i = 0; i < 3; i++)
    panel(73 + i * 11, 51, 8, 8, g.roomSeen > i ? teal : "#886674", 2);
  panel(9, 68, 104, 13, ink);
  for (let j = 0; j < 4; j++)
    panel(
      14 + j * 18,
      72,
      15,
      5,
      j < g.zone ? teal : j === g.zone ? gold : "#694856",
      1,
    );
  star(99, 74, 4, bosses[chapter()].color);
  if (g.phase !== "away") return;
  if (g.zone === 2) {
    panel(362, 45, 109, 22, ink);
    label(
      h.heat >= 70 ? "Pare de morder!" : "Barulho",
      416,
      52,
      12,
      h.heat >= 70 ? pink : cream,
    );
    bar(369, 57, 94, h.heat / 100, h.heat >= 70 ? pink : gold);
  }
  let tip = "";
  if (g.zone === 0 && Math.abs(h.robot - g.x) < 84)
    tip = g.sitting ? "Robô • Você está seguro" : "Robô • Pare ou sente";
  if (g.zone === 1 && h.center) tip = "Não morda na faixa de vapor";
  if (g.zone === 3 && h.center)
    tip = h.wet ? "Molhado • Velocidade reduzida" : "Saia da faixa de água!";
  if (n === 7) tip = "Passe na inspeção final!";
  if (g.roomSeen >= 3 && n < g.goal && !tip)
    tip =
      g.goal - n === 1
        ? "Falta 1 alvo"
        : "Ainda faltam " + (g.goal - n) + " alvos";
  if (tip) {
    panel(149, 69, 182, 18, ink);
    label(tip, 240, 78, 12, gold);
  }
}

function refill() {
  g.zone = (g.round - 1) % 4;
  g.stage = stages[g.zone];
  g.roomSeen = 0;
  g.rules = difficulty(g.round);
  resetObstacle();
  g.floats = [];
  g.hit = g.chew = g.v = g.bark = g.cat = g.idle = 0;
  g.x = g.zone === 0 ? 170 : 192;
  g.dir = 1;
  g.pose = "idle";
  g.sitting = false;
  let items = [...g.stage.items];
  if (g.round > 4) {
    let slots = items.map((_, i) => i).filter((i) => g.zone !== 0 || i !== 4);
    for (let n = slots.length - 1; n > 0; n--) {
      let i = slots[n],
        j = slots[Math.floor(Math.random() * (n + 1))];
      [items[i], items[j]] = [items[j], items[i]];
    }
    // Keep the sofa fixed and rotate the room-specific props.
    const pool = [...slots];
    for (let item of g.stage.extras) {
      const [slot] = pool.splice(Math.floor(Math.random() * pool.length), 1);
      items[slot] = item;
    }
  }
  g.objects = [30, 94, 152, 220, 294, 363, 434].map((x, j) => ({
    x,
    i: items[j],
    h: 0,
  }));
  g.arrival = g.step ? 0 : 2.1;
  g.next = g.rules.free;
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
  obstacleBite(o, noise);
  if (mode !== "play") return;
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
      g.next -
        (g.zone == 2 ? 0.105 : 0.21) * noise * g.rules.noise * 0.7 ** p[1],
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
      [3, 16, 20, 23, 25, 26, 27, 28, 33].includes(o.i)
        ? "crash"
        : [2, 5, 6, 7, 15, 18, 21, 29, 30, 31].includes(o.i)
          ? "rip"
          : "pop",
    );
    if (g.step === 2) {
      g.step = 3;
      g.next = 1;
    }
    if (
      g.phase === "away" &&
      (cleared() === 7 || (g.roomSeen >= 3 && cleared() >= g.goal))
    )
      g.next = Math.min(g.next, 0.3);
  }
}
function warn() {
  // An inspection interrupts the spray. Always telegraph a new one afterwards.
  g.hazard.center = g.hazard.active = 0;
  g.hazard.wait = g.rules.delay;
  g.phase = "warn";
  g.next = g.step ? 4 : g.rules.warning + 0.5 * g.p[5];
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
    g.escaped = true;
    sound("meow", 0.82);
    g.cat = 3;
    say("Foi o gato!", 2);
    return;
  }
  let penalty = g.p[10] ? 12 : g.rules.penalty;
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
  g.escaped = false;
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
  // Standing up early also fails the check. A cat charge saves it.
  const passed = !g.fail || g.escaped;
  if (passed && !g.step) g.roomSeen++;
  if (!g.fail) {
    g.safe++;
    g.susp = Math.max(0, g.susp - 4 - g.p[2] * 5 - (save.dog == 1 ? 5 : 0));
    say("Evidências insuficientes!");
  }
  if (g.zone === 0 && Math.abs(g.hazard.robot - g.x) < 44)
    g.hazard.blocked = true;
  g.phase = "away";
  g.next =
    g.round >= 3 && Math.random() < Math.min(0.32, 0.1 + 0.035 * (g.round - 3))
      ? 1.4
      : g.rules.free * rnd(0.8, 1.13);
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
  if (!passed) {
    if (cleared() === 7 || (g.roomSeen >= 3 && cleared() >= g.goal))
      g.next = 1.5;
    say("Flagrante! A inspeção não contou.", 1.45);
    return;
  }
  if ((g.roomSeen >= 3 && cleared() >= g.goal) || cleared() === 7) {
    g.options = Array.from({ length: perks.length }, (_, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    setScene("perks");
  }
}
function doneTut() {
  save.tutorial = false;
  persist();
  g.step = 0;
  g.next = 8;
  g.arrival = 2.1;
  say("Agora é com você!");
}
function finish() {
  if (mode != "play") return;
  g.reward = (g.won ? 30 : 0) + 1 + Math.floor(g.score / 700) + g.perfect;
  save.treats += g.reward;
  save.best = Math.max(save.best, g.score);
  save.loss += g.score;
  save.total += g.broken;
  save.games++;
  persist();
  g.rank = g.won
    ? "Lenda da casa"
    : g.score < 400
      ? "Anjinho de quatro patas"
      : g.score < 2000
        ? "Destruidor de chinelos"
        : g.score < 6000
          ? "Demônio de 8 kg"
          : g.score < 12000
            ? "Terror do condomínio"
            : "Falência da família";
  music.volume = 0.29;
  setScene("result");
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
  if (!g.boss && g.elapsed - g.clockStart >= 180) return finish();
  let dir = +down("right") - down("left");
  g.sitting = down("sit");
  if (!g.boss) obstacleStep(dt, dir);
  if (mode !== "play") return;
  g.sat = g.sitting ? g.sat + dt : 0;
  if (g.sitting) {
    g.v = 0;
    g.hit = 0;
    g.bark = 0;
    if (!sounds.bite.paused) sounds.bite.pause();
  } else {
    if (dir) g.dir = dir;
    let speed =
      (g.hazard.wet ? 0.55 : 1) *
      (g.zone === 3 ? 1.2 : 1) *
      (g.zoom ? 166 : 96) *
      (1 + 0.18 * g.p[6]);
    g.v += (dir * speed - g.v) * Math.min(1, dt * 20);
    g.x = clamp(g.x + g.v * dt, 23, 456);
  }
  if (g.boss) return bossStep(dt, dir);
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
    if (mode !== "play") return;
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
  scenery(bg.naturalWidth ? bg : room);
  for (let i = 0; i < 32; i++) {
    let x = (i * 39 + T * 3) % 480,
      y = 32 + ((i * 67 + T * 4) % 164);
    rect(x, y, 1, 1, "#fffcd28c");
  }
  if (bg === room)
    rect(
      sceneX(127),
      121,
      sceneX(150) - sceneX(127),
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
  if (cover.naturalWidth) scenery(cover, true);
  let shade = c.createLinearGradient(0, 0, 274, 0);
  shade.addColorStop(0, "#160f23a8");
  shade.addColorStop(1, "#25102900");
  rect(-extraX, -extraY, 278 + extraX, 270 + 2 * extraY, shade);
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
      () => setScene("menu"),
      true,
    );
  } else {
    logo(119, 38, 0.64);
    if (save.pets) {
      panel(271, 215, 149, 31, ink);
      dog(292, 242, "idle", 0.75);
      label(petName(), 363, 231, 17, cream, "center", 0, 97);
    }
    [
      "Jogar",
      save.pets ? "Meu cachorro" : "Criar cachorro",
      "Recordes",
      "Como jogar",
      "Configurações",
      "Capítulos e chefes",
    ].forEach((s, i) =>
      btn(
        s,
        41,
        98 + i * 25,
        156,
        24,
        [
          () =>
            save.pets || save.games > 0
              ? start(save.tutorial)
              : openEditor(true),
          () => openEditor(false),
          () => setScene("records"),
          () => setScene("help"),
          () => setScene("settings"),
          () => setScene("routes"),
        ][i],
      ),
    );
  }
  label("TWIN TAILS", 13, 257, 12, cream, "left", 1.5);
  label("v1.4.0", 466, 257, 10, cream, "right", 1.5);
}
function bar(x, y, w, value, col) {
  panel(x, y, w, 7, "#130f21", 1);
  if (value > 0) rect(x + 1, y + 1, (w - 2) * Math.min(1, value), 5, col);
}
function action(a, x, y, w, h, str, active = false) {
  if (y >= 220) x += x < 240 ? -reach : reach;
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
  if (g.boss) return drawBoss();
  let look = g.phase == "look",
    warned = g.phase == "warn",
    o = near();
  if (warned || look) {
    c.save();
    c.translate(sceneX(44) - 44, 0);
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
          g.fail ? (g.cat ? "Gato?!" : petName() + "…") : "Hmm…",
          47,
          59,
          14,
          cream,
          "center",
          2,
          80,
        );
    } else {
      rect(20, 65, 52, 122, "#28152956");
      label("!", 46, 110 + Math.sin(T * 16) * 3, 42, gold, "center", 3);
      bar(24, 139, 45, g.next / g.warning, gold);
    }
    c.restore();
  }
  environmentArt();
  cat(sceneX(g.stage.spot[0]), g.stage.spot[1], g.cat || warned || look);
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
    const catX = sceneX(g.stage.spot[0]);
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
  panel(119, 7, 99, 32, g.hazard.flash > 0 ? "#872942" : ink);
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
  label(clock(180 + g.clockStart - g.elapsed), 428, 23, 17, gold, "right");
  objectiveHUD();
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
    let w = Math.min(g.step ? 290 : 236, text.length * 6.1 + 22);
    panel(240 - w / 2, 46, w, 20, ink);
    label(text, 240, 56, 14, warned ? gold : cream, "center", 0, w - 8);
  }
  if (g.step > 0 && g.step < 3)
    label("▼", 220, 180 + 3 * Math.sin(6 * T), 16, gold, "center", 1.5);
  if (!look && risk() > 1) label("x" + risk(), 54, 94, 20, gold, "center", 2);
  playControls(warned, look);
}
function playControls(warned, look) {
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
  setScene("menu");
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
      routes: "Capítulos e chefes",
      brief: "CHEFE  " + (g?.boss?.i + 1),
      chapterWin: "Chefe derrotado!",
      result: g?.won
        ? "Casa conquistada!"
        : g?.susp >= 100
          ? "Pego no flagra!"
          : "Tempo esgotado!",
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
  if (mode === "routes") return routeScreen();
  if (mode === "brief" || mode === "chapterWin") return bossBrief();
  if (mode == "pause") {
    row("Continuar", 0, () => setScene("play"));
    row(g.boss ? "Repetir chefe" : "Reiniciar partida", 1, () =>
      g.boss ? resumeRoute(chapter() * 2 + 1) : start(),
    );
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
      "4 fases por capítulo. Derrote os 3 chefes!",
      "A/D ou direcional para andar • Espaço / A para morder",
      "Segure Shift / B durante toda a inspeção.",
      "E / X para latir • Q / Y para disparar os Zoomies",
      "Meta + 3 inspeções ou 7 alvos + inspeção final.",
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
  if (mode == "perks") {
    line(
      g.stage.name +
        "   ›   " +
        (g.round % 4
          ? stages[g.round % 4].name
          : "CHEFE • " + bosses[chapter()].name) +
        "    •    " +
        cash(g.score),
      0,
      teal,
    );
    g.options.forEach((n, j) => {
      let y = 92 + j * 48;
      btn(perks[n][0], 85, y, 310, 26, () => {
        g.p[n]++;
        if (g.round % 4 === 0) return enterBoss();
        g.round++;
        refill();
        setScene("play");
        say(perks[n][0]);
      });
      label(perks[n][1], 240, y + 36, 13, cream);
    });
  }
  if (mode == "result") {
    dog(128, 142, "sit", 1.95);
    label(
      petName() + " • " + clock(g.elapsed),
      128,
      157,
      15,
      gold,
      "center",
      0,
      119,
    );
    label("+" + g.reward + " biscoitos", 128, 174, 14, teal);
    label(g.rank, 296, 71, 19, teal, "center", 0, 213);
    [
      "Destruídos  " + g.broken + "    •    Lanches  " + g.eaten,
      "Flagrantes evitados   " + g.safe,
      "Culpa do gato   " + g.blame,
      "Inocências perfeitas   " + g.perfect,
    ].forEach((v, i) => label(v, 296, 94 + i * 16, 14));
    label(cash(g.score), 296, 171, 25, gold);
    label(
      g.won
        ? "3 chefes derrotados"
        : g.boss
          ? "Chefe • " + bosses[chapter()].name
          : "Capítulo " + (chapter() + 1) + "  •  Fase " + g.round,
      240,
      191,
      13,
      cream,
    );
    btn(
      g.boss && !g.won ? "Repetir chefe" : "Outra vez",
      75,
      204,
      110,
      29,
      () => (g.boss && !g.won ? resumeRoute(chapter() * 2 + 1) : start()),
    );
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
  b.drawImage(sheetFor(activeDog()), 0, 80, 64, 40, 108, 62, 144, 90);
  print(petName() + " • " + g.rank, 178, 24, teal);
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
    setScene("menu");
    sound("pop");
    return;
  }
  if (mode === "naming") return nameNav(a);
  if (mode === "dogs") {
    if (a === "bark") return randomPet();
    if (a === "zoom") return editOption(9, 1);
    if ((a === "left" || a === "right") && focus <= 9 && focus !== 1)
      return editOption(focus, a === "left" ? -1 : 1);
  }
  if (mode == "play") {
    if (a == "pause") setScene("pause");
    else if (g.arrival > 0) return;
    else if (a == "skip" && g.step) {
      save.tutorial = false;
      persist();
      start();
    } else if (a == "bark" && !g.bark && !down("sit")) {
      sound("woof");
      if (g.boss?.state === "pulse") g.boss.interrupted = true;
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
    if (mode == "pause") setScene("play");
    else if (mode != "perks" && mode !== "chapterWin")
      setScene(mode == "menu" ? "title" : "menu");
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
  if (mode === "naming") {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (e.key === "Enter") return endName(true);
    if (e.key === "Escape") return endName(false);
    if (e.key === "Backspace") return character("Apagar");
    if (/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 '-]$/.test(e.key)) return character(e.key);
    if (e.key.startsWith("Arrow")) return nameNav(keys[e.code]);
    return;
  }
  let a = keys[e.code];
  if (!a && mode != "title" && mode != "intro") return;
  e.preventDefault();
  if (e.repeat) return;
  device = "keys";
  held.add(a);
  press(a);
};
window.onkeyup = (e) => held.delete(keys[e.code]);
function gamePoint(e) {
  const r = canvas.getBoundingClientRect();
  const u = (e.clientX - r.left) / r.width,
    v = (e.clientY - r.top) / r.height;
  const rotated = mobileView && portraitView.matches;
  return {
    x: ((rotated ? v : u) * canvas.width) / 3 - extraX,
    y: ((rotated ? 1 - u : v) * canvas.height) / 3 - extraY,
  };
}
function locate(e) {
  const { x, y } = gamePoint(e);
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
      if (mode === "naming") keyIndex = n;
      if (mode === "dogs" && n <= 9 && n !== 1) {
        const b = buttons[n];
        editOption(n, gamePoint(e).x < b.x + b.w * 0.25 ? -1 : 1);
        sound("pop", 0.28);
        return;
      }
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
    if (n >= 0 && e.pointerType == "mouse") {
      focus = n;
      if (mode === "naming") keyIndex = n;
    }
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
  if (mode == "play") setScene("pause");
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
  c.setTransform(3, 0, 0, 3, extraX * 3, extraY * 3);
  c.imageSmoothingEnabled = false;
  if (g?.shake && mode == "play")
    c.translate(Math.round(rnd(-2, 2)), Math.round(rnd(-1, 1)));
  base();
  if (mode == "title" || mode == "menu") home();
  else if (mode === "dogs") editor();
  else if (mode === "naming") nameScreen();
  else if (mode == "play") {
    world();
    if (g.arrival > 0) {
      c.save();
      c.globalAlpha = Math.min(1, g.arrival * 3, (2.1 - g.arrival) * 6);
      rect(0, 0, 480, 270, "#1b102470");
      panel(79, 82, 322, 112, ink, 6);
      label(
        "CAP. " +
          (chapter() + 1) +
          "   •   FASE " +
          g.round +
          "   •   " +
          (g.zone + 1) +
          "/4   ›   " +
          bosses[chapter()].name,
        240,
        99,
        14,
        gold,
      );
      label(g.stage.name, 240, 124, 32, cream);
      label(g.stage.hint, 240, 151, 15, teal, "center", 0, 305);
      label(g.goal + " alvos e 3 inspeções sem flagra", 240, 169, 13, cream);
      label(
        "Aviso de " +
          (g.rules.warning + 0.5 * g.p[5]).toFixed(2).replace(".", ",") +
          " s  •  Flagrante +" +
          g.rules.penalty +
          "%",
        240,
        184,
        12,
        gold,
      );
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
  setScene("title");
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
