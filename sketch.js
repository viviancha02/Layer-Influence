let circles = [];
let dots = [];

let frame;
let dividerY = 0;
let dividerVel = 0;

const MARGIN = 0.08;
const CIRCLE_COUNT = 100;
const DOT_COUNT = 520;

const MIN_SHARE = 0.42; // smallest share of the height the top cell may take
const MAX_SHARE = 0.67; // largest share
const CYCLE_SECONDS = 28;

const GRAY = 150;

function setup() {
  const size = min(windowWidth, windowHeight, 760);
  createCanvas(size, size);
  pixelDensity(min(2, displayDensity()));

  buildComposition();
}

function buildComposition() {
  const m = width * MARGIN;

  frame = {
    x: m,
    y: m,
    w: width - m * 2,
    h: height - m * 2,
  };

  dividerY = frame.y + frame.h * 0.5;
  dividerVel = 0;

  buildCircles();
  buildDots();
}

function topCell() {
  return { x: frame.x, y: frame.y, w: frame.w, h: dividerY - frame.y };
}

function bottomCell() {
  return {
    x: frame.x,
    y: dividerY,
    w: frame.w,
    h: frame.y + frame.h - dividerY,
  };
}

function buildCircles() {
  circles = [];

  const cell = topCell();
  const r = width * 0.021;

  const count = CIRCLE_COUNT;
  const rows = max(1, round(sqrt(count * (cell.h / cell.w))));
  const cols = max(1, ceil(count / rows));

  for (let i = 0; i < count; i++) {
    const row = floor(i / cols);
    const col = i % cols;
    const inRow = min(cols, count - row * cols);

    const nx = constrain((col + 0.5) / inRow + random(-0.028, 0.028), 0.02, 0.98);
    const ny = constrain((row + 0.5) / rows + random(-0.06, 0.06), 0.02, 0.98);

    const x = cell.x + nx * cell.w;
    const y = cell.y + ny * cell.h;
    const radius = r * random(0.85, 1.12);

    circles.push(new CircleParticle(x, y, radius, nx, ny));
  }
}

function buildDots() {
  dots = [];

  const cell = bottomCell();
  const count = max(120, round(DOT_COUNT * (width / 760)));

  for (let i = 0; i < count; i++) {
    const nx = random(0.02, 0.98);
    const ny = random(0.04, 0.96);

    const x = cell.x + nx * cell.w;
    const y = cell.y + ny * cell.h;
    const r = random(1.5, 2.8);
    const gray = random(100, 190);

    dots.push(new Dot(x, y, r, gray));
  }
}

function draw() {
  background(0);

  const t = millis() / 1000;

  updateDivider(t);

  const top = topCell();
  const bottom = bottomCell();

  const squeeze = constrain(
    (dividerY - (frame.y + frame.h * MIN_SHARE)) /
      (frame.h * (MAX_SHARE - MIN_SHARE)),
    0,
    1
  );

  // the upper pack pushes harder, and the lower pack always stays weaker
  const topPressure = lerp(0.7, 1.9, squeeze);
  const bottomPressure = topPressure * lerp(0.28, 0.6, squeeze);

  drawFrame();

  // top cell: non-overlapping, repelling circles
  noFill();
  stroke(165);
  strokeWeight(1.3);

  for (let i = 0; i < circles.length; i++) {
    circles[i].update(top, t);
  }
  for (let k = 0; k < 3; k++) separateCircles(topPressure);
  for (let i = 0; i < circles.length; i++) {
    circles[i].clampInside(top);
    circles[i].show();
  }

  // bottom cell: small repelling dots
  noStroke();
  rule(dots, bottomPressure * 2.5);
  for (let i = 0; i < dots.length; i++) {
    dots[i].update(bottom, t, bottomPressure);
    dots[i].show();
  }

  drawDivider();
}

function updateDivider(t) {
  // one slow breath filling and emptying the top cell
  const cycle = 0.5 - 0.5 * cos((t * TWO_PI) / CYCLE_SECONDS);
  const eased = cycle * cycle * (3 - 2 * cycle);

  // circles leaning on the divider add a little extra pressure
  let pressing = 0;
  for (let i = 0; i < circles.length; i++) {
    if (circles[i].pos.y + circles[i].r > dividerY - 8) pressing++;
  }
  const press = circles.length ? pressing / circles.length : 0;

  const target =
    frame.y +
    frame.h * lerp(MIN_SHARE, MAX_SHARE, eased) +
    press * frame.h * 0.015;

  // a spring, so the line glides instead of snapping
  dividerVel += (target - dividerY) * 0.004;
  dividerVel *= 0.9;
  dividerY += dividerVel;

  dividerY = constrain(
    dividerY,
    frame.y + frame.h * (MIN_SHARE - 0.02),
    frame.y + frame.h * (MAX_SHARE + 0.02)
  );
}

// keeps the circles apart and gives them their repulsive kick
function separateCircles(strength) {
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const a = circles[i];
      const b = circles[j];

      const d = p5.Vector.dist(a.pos, b.pos);
      const minD = a.r + b.r + 1.5;

      if (d < minD && d > 0.0001) {
        const n = p5.Vector.sub(a.pos, b.pos).div(d);
        const overlap = (minD - d) * 0.5;

        // hard correction: they can never sit on top of each other
        a.pos.add(p5.Vector.mult(n, overlap));
        b.pos.sub(p5.Vector.mult(n, overlap));

        // the impulse that keeps them pushing around
        const force = p5.Vector.mult(n, (minD - d) * 0.01 * strength);
        a.vel.add(force);
        b.vel.sub(force);
      }
    }
  }
}

// classic p5 repel rule, used by the small dots
function rule(ps, g) {
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const d = p5.Vector.dist(ps[i].pos, ps[j].pos);
      if (d > 0.5 && d < 110) {
        const force = p5.Vector.sub(ps[i].pos, ps[j].pos)
          .mult(g)
          .div(d * d);
        ps[i].vel.add(force);
        ps[j].vel.sub(force);
      }
    }
  }
}

function drawFrame() {
  noFill();
  stroke(GRAY);
  strokeWeight(1.4);
  rect(frame.x, frame.y, frame.w, frame.h);
}

function drawDivider() {
  stroke(170);
  strokeWeight(1.5);
  line(frame.x, dividerY, frame.x + frame.w, dividerY);
}

function windowResized() {
  const size = min(windowWidth, windowHeight, 760);
  resizeCanvas(size, size);
  buildComposition();
}
