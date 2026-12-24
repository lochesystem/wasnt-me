// 64 x 40 cels. The character anchor is between the paws, at (32,38).
const coats = [
  ["#181425", "#292334", "#40374a", "#665465", "#a74927", "#e67b30", "#ffb951"],
  ["#52232b", "#ac4920", "#df722d", "#ffab42", "#bb5b22", "#ffb849", "#ffe19d"],
  ["#321a26", "#542b2a", "#794335", "#ae6840", "#b35727", "#e98b41", "#ffd183"],
  ["#563738", "#c59a6b", "#ecc28b", "#ffe9b3", "#a36943", "#fff0c8", "#fff7df"],
  ["#493744", "#e5d9c4", "#fff2da", "#ffffff", "#9f735d", "#c08a64", "#f6bc85"],
  ["#222231", "#566074", "#818aa1", "#acbed2", "#b6b0ac", "#f0ece3", "#fff7ed"],
  ["#281822", "#80422b", "#b76137", "#e89351", "#673221", "#ffecd1", "#fff7df"],
  ["#10101b", "#201f29", "#363441", "#544f60", "#312a36", "#504552", "#665c69"],
];
const collars = [
  "#f64442",
  "#19d7b9",
  "#db78ff",
  "#ffae26",
  "#5586ff",
  "#ff74a8",
  "#72d250",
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
function spriteSheet(
  id,
  band,
  { body = 0, ears = 0, marks = 0, tail = 0 } = {},
) {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = poses.length * 40;
  const c = sheet.getContext("2d"),
    [k, b, d, h, m, t, l] = coats[id],
    black = "#100e19",
    red = collars[band];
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
      c.beginPath();
      c.rect(0, 0, 64, 40);
      c.clip();
      let sit = s == "sit" || s == "caught",
        lie = s == "lie",
        bite = ["chew", "shake", "sniff"].includes(s),
        run = s == "run" || s == "walk",
        sniff = s == "sniff",
        wag = Math.sin((f * Math.PI) / 4),
        lift = [0, -1, -2, -1, 0, -1, -2, -1][f],
        bob = run ? lift : lie ? 6 : sit ? 2 : f < 4 ? 0 : 1;
      let shorten = body === 1 ? 8 : body === 2 ? 5 : body === 3 ? 4 : 0;
      let y = 18 + bob - (body === 2 && !sit && !lie ? 4 : 0),
        front = sit ? 35 : 42,
        rear = sit ? 25 : 18 + shorten;
      // tapered waving tail
      let tx = rear - 9,
        ty = y + (sit ? 11 : 3),
        tip = ty + (sit ? -4 : -9) + Math.round(wag * 5);
      if (tail === 1) {
        line(k, rear - 4, ty, tx, ty - 6, 4);
        oval(k, tx, ty - 13, 10, 10);
        oval(d, tx, ty - 12, 8, 7);
        oval(k, tx + 1, ty - 10, 4, 4);
        box(l, tx - 3, ty - 11, 4, 2);
      } else if (tail === 2) {
        line(k, rear - 4, ty, tx - 5, tip - 1, 5);
        line(d, rear - 4, ty, tx - 5, tip, 3);
        oval(l, tx - 5, tip - 1, 5, 5);
      } else if (tail === 3) {
        oval(k, rear - 6, ty - 4, 7, 6);
        oval(d, rear - 7, ty - 3, 5, 3);
      } else {
        line(k, rear - 4, ty + 1, tx - 4, ty - 1, 3);
        line(k, tx - 4, ty - 1, tx - 8, tip, 2);
        line(d, tx - 3, ty - 1, tx - 8, tip);
        box(t, tx - 8, tip, 2);
      }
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
      let mid = sit ? 30 : 30 + shorten / 2,
        width = sit ? 24 : 37 - shorten;
      oval(k, mid, y, width, 15);
      oval(b, mid, y + 1, width - 2, 12);
      oval(d, mid - 1, y + 1, width - 8, 5);
      box(h, mid - 6, y + 1, 10);
      if (body === 3) {
        for (let j = 0; j < 4; j++) {
          oval(b, mid - 9 + j * 6, y - 2, 9, 9);
          oval(d, mid - 9 + j * 6, y - 2, 7, 5);
          oval(b, mid - 7 + j * 5, y + 8, 8, 8);
        }
      }
      const light = id === 4 || id === 3 ? "#7f4028" : "#fff2cf",
        patch = id === 0 || id === 7 || id === 2 ? "#bc6633" : "#3a2430";
      if (marks === 1) {
        oval(light, mid - 3, y + 1, 9, 10);
        oval(light, mid + 3, y + 7, 7, 6);
      }
      if (marks === 2) {
        for (let j of [-6, 0, 6]) {
          line(patch, mid + j, y + 1, mid + j - 2, y + 7, 2);
          box(patch, mid + j - 2, y + 8);
        }
      }
      if (marks === 3) {
        for (let [a, v] of [
          [-7, 3],
          [-3, 8],
          [1, 1],
          [5, 7],
        ]) {
          oval(patch, mid + a, y + v, 4, 4);
          box(light, mid + a + 2, y + v, 2, 2);
        }
      }
      if (marks === 4) {
        oval(light, mid - 3, y + 3, 6, 5);
        oval(light, mid + 2, y + 3, 6, 5);
        for (let j = 0; j < 6; j++)
          box(light, mid - 5 + j, y + 7 + j, 11 - 2 * j);
      }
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
      if (s == "shake") x += Math.round(2 * wag);
      x = Math.min(x, 45);
      if (s == "caught") z += 4;
      if (bite || lie) {
        oval(b, front + 2, 20, 14, 12);
        line(red, front - 4, 20, front - 4, 29, 2);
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
      if (marks === 1 || marks === 3) {
        box(light, x, z + 1, 3, 7);
        box(light, x + 1, z + 7, 2, 3);
      }
      if (marks === 2) {
        box(patch, x - 2, z + 1, 2, 5);
        box(patch, x + 1, z + 1, 1, 3);
      }
      if (ears === 1) {
        for (let i = 0; i < 12; i++) {
          let size = 2 + Math.floor(i * 0.8),
            top = Math.max(0, z - 5);
          box(k, x - 10, top + i, size);
          if (i > 1) box(d, x - 9, top + i, size - 2);
          if (i > 4) box("#d78879", x - 8, top + i, size - 5);
        }
        oval(b, x - 7, z + 7, 8, 6);
      } else if (ears === 2) {
        oval(k, x - 7, z + 2, 12, 11);
        oval(d, x - 7, z + 3, 10, 8);
        oval(b, x - 8, z + 5, 8, 7);
        box(h, x - 10, z + 4, 5);
      } else if (ears === 3) {
        let a = x - 7 - (run ? 3 : 0);
        for (let j = 0; j < 3; j++) {
          oval(k, a - 3 + j * 3, z + 3, 8, 17 - j);
          oval(d, a - 3 + j * 3, z + 4, 6, 14 - j);
          box(b, a - 4 + j * 3, z + 9, 2, 8 - j);
        }
      } else {
        // floppy ear, with separate follow-through on the run
        let ex = x - 7 - (run ? 4 - lift : bite ? 1 : 0),
          ey = z + (run ? 3 + lift : 4);
        line(k, x - 8, z + 4, ex - 4, ey + 5, 7);
        oval(k, ex, ey, 11, 16);
        oval(b, ex - 1, ey + 1, 9, 13);
        oval(d, ex - 2, ey + 1, 6, 10);
        box(h, ex - 4, ey + 3, 2, 4);
      }
      if (!bite && !lie) {
        const neck = z + 17;
        box(k, front - 5, neck - 1, 13, 4);
        box(red, front - 5, neck, 13, 2);
        box("#fff6d6", front - 4, neck, 3, 1);
        box("#844126", front + 4, neck + 2, 4, 4);
        box("#ffcb41", front + 4, neck + 2, 3, 3);
        box("#fff3a0", front + 4, neck + 2);
      }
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
    case 21: // magazine
      panel(-11, -15, 22, 16, k, 1);
      b(-10, -14, 20, 13, white);
      b(-9, -13, 18, 3);
      b(-8, -9, 8, 7, teal);
      b(-6, -7, 4, 4, s);
      for (let j = 0; j < 3; j++) b(2, -9 + 3 * j, 6, 1, k);
      break;
    case 22: // gamepad
      for (let x of [-8, 8]) {
        disk(x, -13, 12, 14, k);
        disk(x, -12, 10, 11, col);
      }
      b(-9, -14, 18, 10, k);
      b(-9, -13, 18, 8);
      b(-10, -10, 6, 2, k);
      b(-8, -12, 2, 6, k);
      b(5, -10, 3, 3, pink);
      b(9, -12, 3, 3, teal);
      b(-2, -12, 4, 1, white);
      break;
    case 23: // photo
      b(-10, -20, 20, 21, k);
      b(-9, -19, 18, 19);
      b(-7, -17, 14, 15, white);
      b(-6, -16, 12, 13, "#7cd8e4");
      disk(0, -13, 9, 9, s);
      b(-5, -12, 2, 5, k);
      b(3, -12, 2, 5, k);
      b(-2, -9, 4, 2, white);
      b(-1, -10, 2, 2, k);
      break;
    case 24: // speaker
      panel(-8, -23, 16, 24, k, 2);
      b(-7, -22, 14, 21);
      for (let [y, w] of [
        [-20, 6],
        [-13, 11],
      ]) {
        disk(0, y, w, w, k);
        disk(0, y + 2, w - 4, w - 4, "#9182ab");
      }
      b(4, -21, 2, 1, teal);
      break;
    case 25: // saucepan
      panel(-11, -11, 19, 12, k);
      b(-10, -10, 17, 8);
      b(-9, -9, 3, 6, white);
      b(7, -10, 9, 4, k);
      b(-12, -13, 21, 3, k);
      b(-11, -12, 19, 2, "#b6d1da");
      b(-4, -16, 5, 3, k);
      break;
    case 26: // dinner plates
      for (let y of [-5, -9, -13]) {
        disk(0, y, 24, 6, k);
        disk(0, y, 22, 5, col);
        disk(0, y, 20, 3, white);
        b(-7, y + 1, 14, 1, "#6a9dc8");
      }
      break;
    case 27: // mug
      disk(7, -15, 13, 13, k);
      disk(7, -14, 11, 11, col);
      disk(8, -12, 6, 7, k);
      panel(-11, -17, 18, 18, k);
      panel(-10, -16, 16, 16, col);
      b(-9, -16, 14, 2, white);
      b(-8, -13, 2, 8, white);
      star(0, -8, 3, gold);
      break;
    case 28: // clock
      for (let j of [-6, 6]) {
        disk(j, -23, 10, 7, k);
        disk(j, -22, 8, 5, col);
        b(j - 1, -5, 3, 6, k);
      }
      disk(0, -20, 21, 21, k);
      disk(0, -19, 19, 19, col);
      disk(0, -17, 15, 15, white);
      b(-1, -16, 2, 7, k);
      b(0, -10, 5, 2, k);
      break;
    case 29: // backpack
      panel(-5, -24, 10, 7, k);
      b(-3, -22, 6, 4, white);
      panel(-11, -20, 22, 21, k, 5);
      panel(-10, -19, 20, 19, col, 5);
      b(-8, -14, 16, 2, white);
      b(5, -14, 2, 4, gold);
      panel(-8, -9, 16, 8, k, 2);
      b(-6, -8, 12, 5, "#e55d65");
      b(-3, -7, 6, 2, white);
      break;
    case 30: // slippers
      for (let j of [-6, 6]) {
        disk(j, -19, 12, 20, k);
        disk(j, -18, 10, 18, col);
        disk(j, -17, 8, 9, white);
        disk(j, -15, 6, 7, "#944363");
        b(j - 4, -9, 9, 3, white);
        b(j - 1, -6, 3, 3, gold);
      }
      break;
    case 31: // cushion for sleeping
      panel(-14, -14, 28, 15, k, 2);
      panel(-13, -13, 26, 13, col, 2);
      b(-11, -12, 22, 3, white);
      b(-11, -4, 22, 3, "#b598d4");
      b(7, -12, 2, 11, "#deaadb");
      star(-3, -8, 3, white);
      break;
    case 32: // rubber boot
      b(-8, -22, 13, 22, k);
      b(-7, -21, 11, 20);
      panel(-8, -10, 21, 11, k);
      panel(-7, -9, 19, 8, col);
      b(-9, -22, 15, 4, k);
      b(-8, -21, 13, 2, white);
      b(-6, -17, 2, 11, white);
      b(-7, -3, 19, 2, s);
      break;
    case 33: // trowel
      for (let j = 0; j < 18; j++) {
        b(j - 9, -6 - j, 4, 5, k);
        b(j - 8, -5 - j, 2, 3, j < 10 ? "#cac1cb" : col);
      }
      disk(-6, -12, 12, 13, k);
      disk(-6, -11, 10, 11, "#a3b5c6");
      b(-8, -9, 2, 7, white);
      disk(10, -25, 9, 8, k);
      disk(10, -24, 7, 6, col);
      b(8, -23, 4, 3, k);
      break;
    case 34: // frisbee
      disk(0, -9, 29, 10, k);
      disk(0, -8, 27, 8, col);
      disk(0, -8, 21, 5, white);
      disk(0, -7, 16, 3, col);
      b(-10, -3, 10, 1, gold);
      break;
    case 35: // hose
      for (let j = 0; j < 3; j++) {
        disk(-2, -20 + 3 * j, 20 - 6 * j, 21 - 6 * j, k);
        disk(-2, -19 + 3 * j, 18 - 6 * j, 19 - 6 * j, col);
      }
      b(3, -4, 11, 5, k);
      b(4, -3, 10, 3);
      b(11, -5, 4, 6, gold);
      b(-9, -15, 2, 5, white);
      break;
  }
}
