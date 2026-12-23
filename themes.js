// ธีมชีท ลวดลายพื้นหลัง และลายลูกเต๋า — อยากเพิ่มธีมใหม่ เพิ่มในไฟล์นี้ไฟล์เดียว

// ชื่อ: [พื้นหลัง, การ์ด, ตัวอักษร, สีเน้น, สี ADV, สี DIS, ปุ่มเลื่อน, ลาย]
export const UI = {
  "หอสมุด":     ["#1f2233","#2b2f45","#f3ead7","#d9b25f","#a8802c","#8e3b46","#f3ead7","lattice"],
  "กระดาษหนัง": ["#e9dcc0","#f6edd8","#3b2a1a","#8a3b22","#56702f","#8a2f1f","#fdf8ea","paper"],
  "ป่าลึก":     ["#152219","#213527","#e6f0dc","#8fbf6a","#4f8f37","#a4562f","#e6f0dc","leaves"],
  "โลหิต":      ["#1d0f12","#32181d","#f6e3e0","#e0525e","#c22f42","#5d4a55","#f6e3e0","gothic"],
  "ทะเล":       ["#0e2230","#163447","#e0f2f7","#4fc3d9","#178a88","#b8544f","#e0f2f7","waves"],
  "ซากุระ":     ["#fbeaf0","#fff6f9","#4a2434","#c2507a","#c2507a","#6e5a8c","#ffffff","petals"],
  "ลายรดน้ำ":   ["#140c08","#26170f","#f8e7b8","#e3b23c","#9a7412","#8c2323","#f8e7b8","thai"],
  "ราตรีดาว":   ["#0b1026","#182047","#e6ebff","#9fb4ff","#4a63c9","#8a3d78","#ffffff","stars"],
  "ดันเจี้ยน":  ["#1e2023","#2d3035","#ebe6da","#eb9a44","#62823a","#94402f","#f2eee2","bricks"],
  "เกล็ดมังกร": ["#06231f","#0d3b33","#e3fbef","#e9c46a","#2b8a6b","#a24e38","#f4fff8","scales"],
  "เวทอาคม":    ["#180f2e","#2a1c4b","#efe7ff","#c79bff","#6f45c4","#a63a6b","#ffffff","runes"],
  "เหมันต์":    ["#dfecf4","#fbfdff","#15314a","#1d6a99","#1b7686","#86567f","#ffffff","snow"],
  "ลาวา":       ["#140e0d","#281a17","#ffe8dc","#ff7a45","#b9501a","#6f4a5a","#fff1e8","cracks"],
  "นีออน":      ["#0d0221","#1c0d40","#eafcff","#ff4fae","#0d828b","#b1287a","#eafcff","grid"],
};
export const theme = name => UI[name] || UI["หอสมุด"];

// สุ่มแบบกำหนดเมล็ด: ลายเดิมจะออกมาเหมือนเดิมทุกครั้ง
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------- ลายพื้นหลัง (SVG ภาพนิ่ง เบาเครื่อง) ----------
const line = (d, c, w = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const fill = (d, c, t = "") => `<path d="${d}" fill="${c}" ${t ? `transform="${t}"` : ""}/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const PAT = {
  lattice: [48, 48, .11, c => line("M24 0L48 24 24 48 0 24z", c) + line("M24 14L34 24 24 34 14 24z", c) + dot(24,24,2.5,c) + dot(0,0,2,c) + dot(48,0,2,c) + dot(0,48,2,c) + dot(48,48,2,c)],
  paper: [160, 160, .2, c => { const r = rng(7); let s = "";
    for (let i = 0; i < 70; i++) s += dot((r()*156+2)|0, (r()*156+2)|0, (r()*1.1+.3).toFixed(1), c);
    for (let i = 0; i < 14; i++) s += line(`M${(r()*140)|0} ${(r()*150)|0}q${(r()*10)|0} ${(r()*8-4)|0} ${(r()*18+4)|0} ${(r()*4-2)|0}`, c, .7);
    return s; }],
  leaves: [110, 110, .11, c => [[14,20,30],[70,14,150],[46,62,-40],[92,74,80],[18,92,200],[76,100,-10]].map(([x,y,a]) =>
    fill("M0 0C7-11 22-10 30 0C22 10 7 11 0 0z", c, `translate(${x} ${y}) rotate(${a}) scale(.8)`)).join("")],
  gothic: [56, 72, .13, c => line("M6 72V34C6 18 18 8 28 2C38 8 50 18 50 34V72", c, 1.2) + line("M16 72V38C16 28 22 22 28 18C34 22 40 28 40 38V72", c) + fill("M28 38l5 8-5 8-5-8z", c)],
  waves: [60, 36, .14, c => line("M0 12Q15-2 30 12T60 12", c, 1.4) + line("M0 20Q15 6 30 20T60 20", c, .8) + line("M-30 30Q-15 16 0 30T30 30T60 30T90 30", c, .6)],
  petals: [120, 120, .2, c => {
    const flower = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${[0,72,144,216,288].map(a => fill("M0 0C-9-6-10-18-3-20L0-16 3-20C10-18 9-6 0 0z", c, `rotate(${a})`)).join("")}</g>`;
    return flower(30,32,1) + flower(90,86,.7) + [[78,24,40],[20,88,-70],[60,58,120],[108,54,10]].map(([x,y,a]) => fill("M0 0C-5-4-5-11 0-13C5-11 5-4 0 0z", c, `translate(${x} ${y}) rotate(${a})`)).join(""); }],
  thai: [72, 72, .15, c => [0,90,180,270].map(a =>
      `<g transform="rotate(${a} 36 36)">${line("M36 36C27 29 28 17 36 6C44 17 45 29 36 36z", c, 1.2)}${fill("M36 30C32 25 33 19 36 14C39 19 40 25 36 30z", c)}${line("M36 36L0 0", c, .6)}</g>`).join("")
    + dot(36,36,4,c) + [[0,0],[72,0],[0,72],[72,72]].map(([x,y]) => fill(`M${x} ${y-11}Q${x+2} ${y-2} ${x+11} ${y}Q${x+2} ${y+2} ${x} ${y+11}Q${x-2} ${y+2} ${x-11} ${y}Q${x-2} ${y-2} ${x} ${y-11}z`, c)).join("")],
  stars: [180, 180, .38, c => { const r = rng(21); let s = "";
    for (let i = 0; i < 46; i++) s += dot((r()*176+2)|0, (r()*176+2)|0, (r()*.9+.3).toFixed(1), c);
    s += [[34,40,1],[138,116,.7],[100,26,.5]].map(([x,y,k]) => fill("M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9z", c, `translate(${x} ${y}) scale(${k})`)).join("");
    return s + `<g opacity=".5">${line("M46 132L70 150 96 138 112 160", c, .7)}</g>` + dot(46,132,2,c) + dot(70,150,2,c) + dot(96,138,2,c) + dot(112,160,2,c); }],
  bricks: [80, 48, .09, c => line("M0 1H80M0 25H80M2 1V25M42 25V49M22 9h8M54 36h10", c, 2)],
  scales: [40, 40, .13, c => line("M0 0A20 20 0 0 0 40 0M-20 20A20 20 0 0 0 20 20M20 20A20 20 0 0 0 60 20M0 40A20 20 0 0 0 40 40", c, 1.4) + line("M7 0A13 13 0 0 0 33 0M-13 20A13 13 0 0 0 13 20M27 20A13 13 0 0 0 53 20", c, .6)],
  runes: [150, 150, .13, c => `<g fill="none" stroke="${c}"><circle cx="75" cy="75" r="46"/><circle cx="75" cy="75" r="38"/><circle cx="75" cy="75" r="14"/></g>`
    + line("M75 37L108 94H42zM75 113L42 56H108z", c, .8) + line("M75 29v8M75 113v8M29 75h8M113 75h8", c, 2)
    + line("M8 8v18l9-9-9-5M132 12l12 16M144 12l-12 16M12 128l8-10 8 10M20 118v24M136 122v22l-9-8M136 132l9-8", c, 1.4)],
  snow: [110, 110, .15, c => { const flake = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">${[0,60,120,180,240,300].map(a => `<g transform="rotate(${a})">${line("M0 0V-20M0-11l-5-5M0-11l5-5", c, 1.5)}</g>`).join("")}</g>`;
    return flake(28,30,1) + flake(82,80,.65) + dot(80,22,2,c) + dot(30,84,2,c) + dot(56,56,1.5,c); }],
  cracks: [130, 130, .15, c => line("M0 40L22 46 34 34 58 52 66 72 92 68 104 44 130 40", c, 1.3) + line("M58 52L62 30 50 18 56 0M66 72L52 90 62 108 56 130M92 68L100 92 122 98M34 34L26 16", c, .8)],
  grid: [40, 40, .16, c => line("M0 0H40M0 0V40", c) + line("M16 20h8M20 16v8", c, .8)],
};
export function pattern(kind, color) {
  const [w, h, o, draw] = PAT[kind] || PAT.lattice;
  return `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g opacity="${o}">${draw(color)}</g></svg>`)}')`;
}
export function applyTheme(name, el = document.documentElement) {
  const t = theme(name);
  ["bg","card","tx","ac","adv","dis","knob"].forEach((k, i) => el.style.setProperty("--" + k, t[i]));
  el.style.setProperty("--pat", pattern(t[7], t[3]));
}
export const lum = hex => { const n = parseInt(String(hex).slice(1), 16) || 0; return (.299*(n>>16) + .587*(n>>8&255) + .114*(n&255)) / 255; };

// ---------- ลายลูกเต๋า ----------
// die = สีลูก, num = สีเลข, pat = ลาย, edge = สีขอบ
export const DICE = {
  "หินดาว":     { die:"#6b7080", num:"#ffffff", pat:"grain",  edge:"#c9cede" },
  "งาช้าง":     { die:"#efe6cf", num:"#2b2118", pat:"grain",  edge:"#a8966a" },
  "ออบซิเดียน": { die:"#17151c", num:"#e7bb55", pat:"gem",    edge:"#e7bb55" },
  "ทับทิม":     { die:"#a3172f", num:"#ffe9c7", pat:"gem",    edge:"#ff9aa8" },
  "มรกต":       { die:"#11735a", num:"#eafff5", pat:"marble", edge:"#8ff0c8" },
  "ไพลิน":      { die:"#1f4fb8", num:"#ffffff", pat:"gem",    edge:"#9cc0ff" },
  "หินอ่อน":    { die:"#e9e6e1", num:"#2b2b33", pat:"marble", edge:"#8d8a94" },
  "ทองคำ":      { die:"#d2a532", num:"#2a1a00", pat:"brushed",edge:"#fff0b0" },
  "เหล็กกล้า":  { die:"#8b95a3", num:"#10141a", pat:"brushed",edge:"#e8eef5" },
  "ดาราจักร":   { die:"#1d1648", num:"#ffffff", pat:"galaxy", edge:"#b9a4ff" },
  "ลาวา":       { die:"#1c1210", num:"#ffe3a3", pat:"lava",   edge:"#ff7a2f" },
  "น้ำแข็ง":    { die:"#bfe6f7", num:"#0f3a5c", pat:"frost",  edge:"#ffffff" },
  "ไม้โอ๊ค":    { die:"#8a5a2b", num:"#fff1d6", pat:"wood",   edge:"#d9a86a" },
  "เกล็ดมังกร": { die:"#1f6b4a", num:"#ffe9a8", pat:"scales", edge:"#e9c46a" },
  "ลายไทย":     { die:"#6e1418", num:"#ffe08a", pat:"thai",   edge:"#f4c95d" },
  "ซากุระ":     { die:"#f3b8cc", num:"#4a1830", pat:"petals", edge:"#ffffff" },
  "สนธยา":      { die:"#f0704f", num:"#ffffff", pat:"sunset", edge:"#ffd0a8" },
  "ไซเบอร์":    { die:"#11102e", num:"#ffffff", pat:"circuit",edge:"#3ff3ff" },
  "พยัคฆ์":     { die:"#e8891c", num:"#ffffff", pat:"tiger",  edge:"#3a1f05" },
};
export const PATTERN_NAMES = { solid:"เรียบ", grain:"หินกรวด", gem:"อัญมณี", marble:"หินอ่อน", brushed:"โลหะ", galaxy:"กาแล็กซี", lava:"ลาวา",
  frost:"น้ำแข็ง", wood:"ลายไม้", scales:"เกล็ด", thai:"ลายไทย", petals:"กลีบดอก", sunset:"ไล่สี", circuit:"แผงวงจร", tiger:"ลายเสือ" };
export const edgeColor = (die, pat) => Object.values(DICE).find(d => d.die == die && d.pat == pat)?.edge || (lum(die) > .5 ? "#555560" : "#d8d8e4");

// วาดลายลงช่องสี่เหลี่ยมขนาด size ที่ตำแหน่ง (x,y) — ใช้ทั้งลูกเต๋า 3D และรูปตัวอย่าง
export function paint(g, pat, base, x, y, size, seed = 1) {
  const r = rng(seed * 97 + 13), TAU = Math.PI * 2;
  g.save(); g.translate(x, y); g.scale(size / 256, size / 256);
  g.beginPath(); g.rect(0, 0, 256, 256); g.clip();
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const stroke = (color, width, fn) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); fn(); g.stroke(); };
  const circle = (cx, cy, rad, color) => { g.fillStyle = color; g.beginPath(); g.arc(cx, cy, rad, 0, TAU); g.fill(); };
  const grad = (x0, y0, x1, y1, ...stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
  const glow = (cx, cy, rad, color) => { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad); gr.addColorStop(0, color); gr.addColorStop(1, "transparent"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
  const wiggle = (color, width) => stroke(color, width, () => { let px = r()*256, py = -10; g.moveTo(px, py);
    while (py < 260) { const nx = px + r()*120 - 60, ny = py + 40 + r()*60; g.quadraticCurveTo(px + r()*80 - 40, (py+ny)/2, nx, ny); px = nx; py = ny; } });

  if (pat == "grain") {
    for (let i = 0; i < 260; i++) circle(r()*256, r()*256, r()*2.6 + .6, i % 2 ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.14)");
  } else if (pat == "gem") {
    grad(0, 0, 256, 256, [0, "rgba(255,255,255,.34)"], [.45, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.45)"]);
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(255,255,255,${.04 + r()*.1})`; g.beginPath(); g.moveTo(r()*256, r()*256); g.lineTo(r()*256, r()*256); g.lineTo(r()*256, r()*256); g.fill(); }
  } else if (pat == "marble") {
    glow(r()*256, r()*256, 170, "rgba(255,255,255,.2)");
    for (let i = 0; i < 4; i++) { wiggle("rgba(255,255,255,.42)", 2 + r()*5); wiggle("rgba(20,20,30,.24)", 1 + r()*3); }
  } else if (pat == "brushed") {
    grad(0, 0, 256, 256, [0, "rgba(0,0,0,.25)"], [.35, "rgba(255,255,255,.45)"], [.55, "rgba(255,255,255,0)"], [1, "rgba(0,0,0,.3)"]);
    for (let i = 0; i < 110; i++) stroke(i % 2 ? "rgba(255,255,255,.2)" : "rgba(0,0,0,.14)", 1.2, () => { const a = r()*256, b = r()*256; g.moveTo(a - 50, b); g.lineTo(a + 50, b); });
  } else if (pat == "galaxy") {
    glow(60 + r()*60, 60 + r()*60, 150, "rgba(190,70,220,.7)"); glow(150 + r()*60, 150 + r()*60, 140, "rgba(30,150,230,.65)");
    for (let i = 0; i < 90; i++) circle(r()*256, r()*256, r()*r()*3.4 + .5, "rgba(255,255,255,.85)");
  } else if (pat == "lava") {
    for (let i = 0; i < 4; i++) { const s = seed * 31 + i + 5, a = rng(s), b = rng(s);
      for (const [q, c, w] of [[a, "rgba(255,70,0,.38)", 18], [b, "#ff9a2e", 4]]) stroke(c, w, () => { let px = q()*256, py = q()*256; g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += q()*110 - 55; py += q()*110 - 55; g.lineTo(px, py); } }); }
  } else if (pat == "frost") {
    grad(0, 0, 0, 256, [0, "rgba(255,255,255,.65)"], [1, "rgba(60,130,190,.35)"]);
    for (let i = 0; i < 9; i++) { const cx = r()*256, cy = r()*256, len = 16 + r()*30;
      for (let a = 0; a < 6; a++) stroke("rgba(255,255,255,.8)", 2.2, () => { g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a*TAU/6)*len, cy + Math.sin(a*TAU/6)*len); }); }
  } else if (pat == "wood") {
    for (let i = -4; i < 22; i++) stroke(i % 3 ? "rgba(40,18,0,.28)" : "rgba(255,220,170,.2)", 2 + r()*5, () => { const b = i*16; g.moveTo(-10, b); g.bezierCurveTo(60, b - 20 + r()*30, 170, b + r()*40, 266, b - 6); });
  } else if (pat == "scales") {
    for (let row = 0; row < 10; row++) for (let col = -1; col < 8; col++) { const cx = col*40 + (row % 2)*20, cy = row*28;
      stroke("rgba(0,0,0,.34)", 4, () => g.arc(cx, cy, 20, 0, Math.PI)); stroke("rgba(255,255,255,.18)", 2, () => g.arc(cx, cy - 4, 17, .3, Math.PI - .3)); }
  } else if (pat == "thai") {
    g.fillStyle = "rgba(244,201,93,.45)";
    for (let row = 0; row < 5; row++) for (let col = 0; col < 5; col++) { const cx = col*64 + (row % 2)*32, cy = row*64;
      for (let a = 0; a < 4; a++) { g.save(); g.translate(cx, cy); g.rotate(a*TAU/4); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(10, -14, 0, -28); g.quadraticCurveTo(-10, -14, 0, -4); g.fill(); g.restore(); }
      circle(cx + 32, cy + 32, 3.5, "rgba(244,201,93,.5)"); }
  } else if (pat == "petals") {
    for (let i = 0; i < 9; i++) { const cx = r()*256, cy = r()*256, k = .7 + r()*.8, turn = r()*TAU;
      for (let a = 0; a < 5; a++) { g.save(); g.translate(cx, cy); g.rotate(turn + a*TAU/5); g.scale(k, k); g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.ellipse(0, -13, 8, 13, 0, 0, TAU); g.fill(); g.restore(); }
      circle(cx, cy, 5*k, "#d9557f"); }
  } else if (pat == "sunset") {
    grad(30, 0, 220, 256, [0, "rgba(255,210,80,.75)"], [.45, "rgba(255,80,120,.2)"], [1, "#4b2a9c"]);
  } else if (pat == "circuit") {
    for (let i = 0; i < 16; i++) { const c = i % 3 ? "rgba(63,243,255,.6)" : "rgba(255,62,165,.65)", px = Math.round(r()*8)*32, py = Math.round(r()*8)*32, len = 32 + Math.round(r()*3)*32;
      stroke(c, 3, () => { g.moveTo(px, py); g.lineTo(px + len, py); g.lineTo(px + len + 24, py + 24); }); circle(px, py, 6, c); }
  } else if (pat == "tiger") {
    g.fillStyle = "rgba(25,12,0,.88)";
    for (let i = 0; i < 12; i++) { const left = i % 2, px = left ? -10 : 266, py = (i >> 1)*48 + r()*30, tip = left ? 60 + r()*70 : 196 - r()*70;
      g.beginPath(); g.moveTo(px, py - 14); g.quadraticCurveTo((px + tip)/2, py - 6, tip, py + 14); g.quadraticCurveTo((px + tip)/2, py + 14, px, py + 16); g.fill(); }
  }
  g.restore();
}

// รูปตัวอย่างลูกเต๋าสำหรับหน้าเลือกธีม (วาดครั้งเดียวแล้วเก็บไว้)
const icons = new Map;
export function dieIcon(die, num, pat) {
  const key = die + num + pat; if (icons.has(key)) return icons.get(key);
  const cv = document.createElement("canvas"); cv.width = cv.height = 96; const g = cv.getContext("2d");
  const hex = [[48,3],[87,25.5],[87,70.5],[48,93],[9,70.5],[9,25.5]], tri = [[48,21],[75,67],[21,67]];
  const path = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  g.save(); path(hex); g.clip(); paint(g, pat, die, 0, 0, 96, 3);
  g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 0, 96, 96); g.fillStyle = "rgba(255,255,255,.16)"; path(tri); g.fill(); g.restore();
  g.strokeStyle = edgeColor(die, pat); g.lineWidth = 1.5; g.lineJoin = "round";
  path(hex); g.stroke(); path(tri); g.stroke();
  g.beginPath(); [[0,0],[1,0],[5,0],[2,1],[1,1],[3,2],[4,2],[5,2]].forEach(([h, t]) => { g.moveTo(...hex[h]); g.lineTo(...tri[t]); }); g.stroke();
  g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.strokeStyle = lum(num) > .5 ? "rgba(0,0,0,.6)" : "rgba(255,255,255,.7)"; g.lineWidth = 4; g.strokeText("20", 48, 53);
  g.fillStyle = num; g.fillText("20", 48, 53);
  const url = cv.toDataURL(); icons.set(key, url); return url;
}

// โหมดประหยัด: เป็นค่าของเครื่องที่กำลังดู ไม่ใช่ของคนทอย
export function isLite(gfx) {
  return gfx == "lite" || (gfx != "high" && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4));
}
