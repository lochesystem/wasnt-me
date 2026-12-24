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
