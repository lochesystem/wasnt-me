// 64 x 40 cels. The character anchor is between the paws, at (32,38).
const coats = [
  ["#181425", "#292334", "#40374a", "#665465", "#a74927", "#e67b30", "#ffb951"],
  ["#52232b", "#ac4920", "#df722d", "#ffab42", "#bb5b22", "#ffb849", "#ffe19d"],
  ["#321a26", "#542b2a", "#794335", "#ae6840", "#b35727", "#e98b41", "#ffd183"],
];
const poses = [
  "idle",
  "run",
  "sit",
  "chew",
  "sniff",
  "bark",
  "lie",
  "caught",
  "alert",
  "walk",
  "shake",
];
function spriteSheet(id, band) {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = poses.length * 40;
  const c = sheet.getContext("2d"),
    [k, b, d, h, m, t, l] = coats[id],
    black = "#100e19",
    red = ["#f64442", "#19d7b9", "#db78ff"][band];
  function box(col, x, y, w = 1, a = 1) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), w, a);
  }
  function oval(col, x, y, w, a) {
    for (let j = 0; j < a; j++) {
      let r = Math.max(
        1,
        Math.round(w * Math.sqrt(1 - (((j + 0.5) * 2) / a - 1) ** 2)),
      );
      box(col, x - r / 2, y + j, r);
    }
  }
  function line(col, x, y, X, Y, r = 1) {
    let n = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
    for (let i = 0; i <= n; i++)
      box(col, x + ((X - x) * i) / n, y + ((Y - y) * i) / n, r, r);
  }
  for (const [row, s] of poses.entries())
    for (let f = 0; f < 8; f++) {
      c.save();
      c.translate(f * 64, row * 40);
      let sit = s == "sit" || s == "caught",
        lie = s == "lie",
        bite = ["chew", "shake", "sniff"].includes(s),
        run = s == "run" || s == "walk",
        sniff = s == "sniff",
        wag = Math.sin((f * Math.PI) / 4),
        lift = [0, -1, -2, -1, 0, -1, -2, -1][f],
        bob = run ? lift : lie ? 6 : sit ? 2 : f < 4 ? 0 : 1;
      let y = 18 + bob,
        front = sit ? 35 : 42,
        rear = sit ? 25 : 18;
      // tapered waving tail
      let tx = rear - 9,
        ty = y + (sit ? 11 : 3),
        tip = ty + (sit ? -4 : -9) + Math.round(wag * 5);
      line(k, rear - 4, ty + 1, tx - 4, ty - 1, 3);
      line(k, tx - 4, ty - 1, tx - 8, tip, 2);
      line(d, tx - 3, ty - 1, tx - 8, tip);
      box(t, tx - 8, tip, 2);
      function leg(x, p, far) {
        let a = (p + f) % 8,
          dx = run
            ? [0, 3, 5, 3, 0, -4, -5, -3][a] * (s == "walk" ? 0.6 : 1)
            : 0,
          up = run ? [0, 2, 3, 2, 0, 0, 0, 0][a] : 0;
        if (lie) dx = 5;
        let foot = x + dx,
          fy = 35 - up - (far ? 1 : 0);
        line(k, x - 2, y + 9, foot - 2, fy - 2, 4);
        line(far ? k : b, x - 1, y + 9, foot - 1, fy - 2, 3);
        box(k, foot - 2, fy, 7, 3);
        box(far ? m : t, foot - 1, fy - 2, 3, 4);
        box(far ? m : l, foot, fy, 4, 2);
        box(m, foot + 2, fy + 1);
      }
      leg(rear + 4, 0, true);
      leg(front + 4, 4, true);
      oval(k, 30, y, sit ? 24 : 37, 15);
      oval(b, 30, y + 1, sit ? 22 : 35, 12);
      oval(d, 29, y + 1, sit ? 17 : 29, 5);
      box(h, 22, y + 1, 12);
      box(h, 17, y + 2, 4);
      oval(k, front, y - 4, 14, 19);
      oval(b, front, y - 3, 12, 16);
      oval(m, front + 4, y + 2, 6, 10);
      oval(t, front + 5, y + 2, 4, 8);
      box(l, front + 5, y + 3, 2, 4);
      leg(rear, 4, false);
      leg(front - 1, 0, false);
      oval(k, rear, y + 4, 12, sit ? 13 : 10);
      oval(b, rear, y + 4, 10, sit ? 12 : 9);
      oval(d, rear - 1, y + 4, 6, 4);
      if (sit) {
        box(k, rear - 3, 35, 10, 3);
        box(t, rear - 2, 35, 8, 2);
      }
      let x = front + 2 + (bite ? 2 : 0),
        z = lie
          ? 17
          : bite
            ? sniff
              ? 17 + Math.round(wag)
              : [16, 14, 11, 13, 17, 15, 12, 14][f]
            : sit
              ? 5
              : s == "bark"
                ? 2
                : 5 + bob;
      if (s == "shake") x += Math.round(3 * wag);
      if (s == "caught") z += 4;
      if (bite || lie) {
        oval(b, front + 2, 20, 14, 12);
        line(red, front - 4, 20, front - 4, 29, 2);
      } else {
        box(k, front - 7, y - 2, 15, 5);
        box(red, front - 7, y - 2, 15, 3);
        box("#ffcb73", front + 4, y + 1, 3, 3);
        box("#fff4ad", front + 4, y + 1);
      }
      // head, brow, cheek and snout
      oval(k, x, z, 20, 18);
      oval(b, x, z + 1, 18, 16);
      oval(d, x, z + 1, 15, 6);
      box(h, x - 3, z + 1, 7);
      box(h, x + 4, z + 2, 2);
      oval(t, x + 5, z + 10, 9, 7);
      oval(l, x + 6, z + 11, 6, 4);
      let open =
        s == "bark" ||
        (bite && !sniff && f % 4 < 2) ||
        (sit && s != "caught") ||
        (s == "idle" && f < 6);
      let q = z + 10;
      box(k, x + 6, q, 12, 5);
      box(t, x + 6, q, 11, 4);
      box(l, x + 8, q, 8, 2);
      box(black, x + 14, q - 1, 5, 4);
      box(black, x + 15, q + 3, 3);
      box("#918398", x + 15, q, 2);
      line(black, x + 5, q + 4, x + 7, q + 6);
      box(black, x + 7, q + 5, 9);
      if (open) {
        box(black, x + 7, q + 5, 8, 3);
        box(m, x + 7, q + 8, 7);
        if (!bite && s != "bark") {
          box("#ed5265", x + 8, q + 6, 4, 5);
          box("#ffa1a2", x + 8, q + 6, 3, 4);
          box("#e14b67", x + 9, q + 10, 2);
        } else box("white", x + 12, q + 5, 2, 2);
      } else box(m, x + 7, q + 6, 7);
      box(t, x + 3, z + 4, 4, 2);
      box(l, x + 4, z + 4, 2);
      if (f == 7 && !run && !bite && s != "caught") box(black, x + 3, z + 9, 5);
      else {
        oval(black, x + 5, z + 6, 5, 6);
        box("#fff9de", x + 5, z + 6, 2, 2);
        box("#92583b", x + 4, z + 10);
        if (s == "caught") box("white", x + 3, z + 7, 1, 4);
      }
      // floppy ear, with separate follow-through on the run
      let ex = x - 7 - (run ? 4 - lift : bite ? 1 : 0),
        ey = z + (run ? 3 + lift : 4);
      line(k, x - 8, z + 4, ex - 4, ey + 5, 7);
      oval(k, ex, ey, 11, 16);
      oval(b, ex - 1, ey + 1, 9, 13);
      oval(d, ex - 2, ey + 1, 6, 10);
      box(h, ex - 4, ey + 3, 2, 4);
      c.restore();
    }
  return sheet;
}

// Tabby cat. Tail, eyelids, ears and chest have independent cycles.
function cat(x, y, angry) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  let dark = "#261d30",
    shadow = "#51435b",
    fur = "#847488",
    sun = "#b9a2a0",
    milk = "#ffdfaf",
    nose = "#fa8285";
  let f = Math.floor(T * 9) % 8,
    breath = Math.round(Math.cos(T * 3) * 0.65),
    blink = T % 3.8 > 3.58;
  let r = (a, b, w, h, k) => rect(a, b, w, h, k);
  function mass(a, b, w, h, k) {
    for (let i = 0; i < h; i++) {
      let width = Math.round(w * Math.sqrt(1 - ((2 * i + 1) / h - 1) ** 2));
      r(a - Math.floor(width / 2), b + i, width, 1, k);
    }
  }
  oval(0, 0, 22, 2, "#29132560");
  for (let i = 0; i < 15; i++) {
    let dy = Math.round(
      -4 - i * 0.15 + Math.sin(T * (angry ? 10 : 3) + i * 0.27) * i * 0.29,
    );
    r(8 + i, dy - 2, 4, 5, dark);
    r(8 + i, dy - 1, 3, 3, i > 11 ? milk : i % 6 < 3 ? shadow : fur);
  }
  mass(3, -17 + breath, 31, 18 - breath, dark);
  mass(3, -16 + breath, 29, 15 - breath, shadow);
  mass(4, -16 + breath, 25, 11, fur);
  mass(4, -16 + breath, 18, 4, sun);
  for (let i = 0; i < 3; i++) {
    r(2 + i * 4, -15 + breath, 2, 5, shadow);
    r(3 + i * 4, -11 + breath, 1, 3, shadow);
  }
  mass(11, -10, 11, 8, fur);
  mass(-8, -11, 15, 10, milk);
  for (let i of [-15, -6, 6]) {
    mass(i, -5, 8, 6, dark);
    mass(i, -4, 6, 4, milk);
    r(i + 1, -2, 1, 2, "#cc8a69");
  }
  c.translate(-9, angry ? -2 : breath);
  for (let s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      let dx = 10 - Math.floor(i / 2),
        dy = -29 + i + (s == 1 && T % 4 < 0.2 ? 2 : 0);
      r(s == 1 ? dx * 2 - 11 : -11, dy, 23 - dx * 2, 1, dark);
    }
  }
  mass(0, -23, 25, 18, dark);
  mass(0, -22, 23, 16, fur);
  mass(0, -22, 17, 5, sun);
  for (let s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    for (let i = 0; i < 6; i++) r(9 - i, -26 + i, i + 1, 1, nose);
    r(8, -15, 4, 2, shadow);
    r(9, -12, 2, 1, shadow);
    r(3, -22, 2, 4, shadow);
    if (angry || (!blink && T % 7 < 4)) {
      mass(5, -16, 6, angry ? 4 : 6, dark);
      r(3, -15, 4, angry ? 2 : 4, "#ffb637");
      r(4, -16, 2, angry ? 3 : 5, dark);
      r(5, -15, 1, 1, "#fffbe1");
      if (angry) {
        r(2, -16, 3, 2, dark);
        r(5, -17, 3, 2, dark);
      }
    } else {
      r(3, -13, 5, 1, dark);
      r(7, -14, 2, 1, dark);
    }
    mass(2, -11, 6, 5, milk);
    r(6, -10, 8, 1, milk);
    r(7, -8, 6, 1, milk);
    c.restore();
  }
  r(-1, -22, 2, 6, shadow);
  r(-2, -11, 4, 2, dark);
  r(-1, -11, 2, 1, nose);
  r(0, -9, 1, 2, shadow);
  if (angry)
    label("?!", 0, -37 + Math.round(Math.sin(T * 8)), 14, gold, "center", 1.6);
  c.restore();
}

function extraObject(i, col) {
  const k = "#341d31",
    white = "#fff1c0",
    s = "#a74f32",
    leaf = "#44984b";
  const b = (x, y, w, h, color = col) => rect(x, y, w, h, color);
  function disk(x, y, w, h, color) {
    for (let j = 0; j < h; j++) {
      let a = Math.round(w * Math.sqrt(1 - (((j + 0.5) * 2) / h - 1) ** 2));
      b(x - Math.floor(a / 2), y + j, a, 1, color);
    }
  }
  switch (i) {
    case 8: // drumstick
      b(3, -8, 9, 5, k);
      b(4, -7, 7, 3, white);
      disk(11, -11, 5, 11, k);
      disk(11, -10, 4, 5, white);
      disk(11, -6, 4, 5, white);
      disk(-4, -15, 20, 16, k);
      disk(-4, -14, 18, 14, s);
      disk(-4, -14, 16, 10, col);
      b(-9, -11, 5, 2, white);
      b(-4, -12, 2, 1, white);
      break;
    case 9: // cheese wedge
      panel(-11, -10, 23, 11, k, 2);
      b(-10, -9, 21, 8, "#e98526");
      for (let j = 0; j < 9; j++) b(-10 + j, -9 - j, 21 - j, 1);
      b(-10, -9, 21, 1, white);
      b(9, -16, 2, 7, white);
      for (let [x, y] of [
        [-8, -6],
        [1, -12],
        [6, -5],
      ])
        disk(x, y, 4, 3, "#bd5625");
      break;
    case 10: // carrot
      for (let j = 0; j < 19; j++) {
        let a = Math.floor(j / 3);
        b(j - 13, -4 - 2 * a, 1, 4 + a, k);
        b(j - 13, -3 - 2 * a, 1, 2 + a, j % 5 === 1 ? s : col);
      }
      for (let j = 0; j < 6; j++) {
        b(4 + j, -14 - j, 3, 4, leaf);
        b(6 + j, -13, 3, 3, "#9bc94f");
      }
      break;
    case 11: // apple
      b(0, -20, 2, 7, k);
      disk(4, -21, 7, 4, leaf);
      for (let j of [-4, 4]) {
        disk(j, -16, 13, 17, k);
        disk(j, -15, 11, 15, col);
      }
      b(-5, -13, 11, 11);
      b(-7, -12, 3, 5, white);
      break;
    case 12: // watermelon
      for (let j = 0; j < 14; j++) {
        let a = Math.floor(j * 0.8);
        b(-a, j - 17, a * 2 + 1, 1);
      }
      for (let j of [-5, 1, 6]) b(j, -9 + Math.abs(j) / 2, 1, 2, k);
      b(-11, -4, 23, 2, white);
      b(-11, -2, 23, 3, leaf);
      b(-10, -1, 20, 1, "#8fce54");
      break;
    case 13: // biscuit
      for (let j of [-8, 8])
        for (let y of [-14, -8]) {
          disk(j, y, 9, 9, k);
          disk(j, y + 1, 7, 7, col);
        }
      b(-9, -10, 18, 7, k);
      b(-9, -9, 18, 5);
      b(-9, -9, 18, 1, white);
      for (let j of [-5, 0, 5]) b(j, -7, 1, 2, s);
      break;
    case 14: // burger
      disk(0, -20, 24, 14, k);
      disk(0, -19, 22, 13, col);
      for (let j of [-6, -1, 4]) b(j, -16, 2, 1, white);
      panel(-12, -12, 24, 13, k, 3);
      b(-11, -11, 22, 2, leaf);
      b(-10, -9, 20, 2, "#f54531");
      b(-10, -7, 20, 2, "#743225");
      b(-9, -5, 18, 2, gold);
      b(-9, -3, 18, 3);
      break;
    case 15: // sock
      b(-2, -19, 11, 19, k);
      b(-1, -18, 9, 17);
      panel(-11, -8, 17, 9, k, 3);
      b(-9, -7, 16, 6);
      b(-10, -5, 4, 4, white);
      b(-1, -17, 9, 3, white);
      b(-1, -12, 9, 1, white);
      break;
    case 16: // planter
      for (let j of [-6, 0, 6]) {
        disk(j, -23 + Math.abs(j), 7, 13, leaf);
        b(j, -21 + Math.abs(j), 2, 10, "#a4cd59");
      }
      panel(-9, -12, 18, 13, k);
      b(-7, -11, 14, 11);
      b(-10, -12, 20, 4, s);
      b(-9, -11, 18, 1, white);
      b(-6, -7, 2, 5, "#ffc582");
      break;
    case 17: // ball
      disk(0, -20, 21, 21, k);
      disk(0, -19, 19, 19, col);
      b(-9, -11, 19, 3, white);
      b(-2, -19, 4, 19, white);
      b(-6, -16, 3, 3, white);
      b(4, -6, 3, 3, "#9e2352");
      break;
    case 18: // book
      panel(-12, -11, 24, 12, k, 2);
      b(-11, -10, 22, 10);
      b(-10, -6, 20, 4, white);
      b(-10, -4, 12, 1, "#ca854b");
      b(-7, -10, 2, 9, gold);
      b(5, -6, 3, 8, pink);
      break;
    case 19: // headphones
      disk(0, -22, 23, 21, k);
      disk(0, -21, 21, 19, col);
      disk(0, -17, 16, 17, k);
      for (let j of [-9, 9]) {
        panel(j - 4, -12, 8, 12, k, 2);
        b(j - 3, -11, 6, 9);
        b(j - 2, -10, 2, 5, white);
      }
      break;
    case 20: // watering can
      panel(-9, -15, 17, 16, k);
      b(-8, -14, 15, 13);
      b(-6, -13, 2, 9, teal);
      b(7, -12, 6, 3);
      b(11, -12, 2, 9);
      b(7, -5, 6, 2);
      for (let j = 0; j < 9; j++) b(-9 - j, -7 - j, 2, 4);
      b(-18, -17, 5, 4, cream);
      break;
  }
}
