// 화면
const SIZE = 600;
const M = 60; // 테두리 여백

// 윗칸 원
const R = 24; // 반지름
const COLS = 9;
const ROWS = 4;

// 아랫칸 점
const DOTS = 300;

// 가운데 선이 움직이는 범위
const MIN_Y = 276;
const MAX_Y = 372;

let circles = [];
let dots = [];
let dividerY = (MIN_Y + MAX_Y) / 2;

function setup() {
  createCanvas(SIZE, SIZE);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      circles.push(new Circle(col, row));
    }
  }

  for (let i = 0; i < DOTS; i++) {
    dots.push(new Dot());
  }
}

function draw() {
  background(0);

  // 0~1로 천천히 오르내리는 값
  let fill = 0.5 + 0.5 * sin(millis() / 5000);

  // 윗칸이 커지면 아랫칸이 줄어듦
  dividerY = lerp(MIN_Y, MAX_Y, fill);

  // 윗칸의 힘, 아랫칸은 항상 그 40%
  let topForce = 0.7 + fill;
  let bottomForce = topForce * 0.4;

  noFill();
  stroke(150);
  rect(M, M, SIZE - M * 2, SIZE - M * 2);
  line(M, dividerY, SIZE - M, dividerY);

  // 윗칸: 겹치지 않게 서로 밀어내는 원
  stroke(165);
  for (let c of circles) c.update();
  separateCircles();
  for (let c of circles) {
    c.keepInside();
    c.show();
  }

  // 아랫칸: 서로 밀어내는 작은 점
  noStroke();
  repelDots(bottomForce);
  for (let d of dots) {
    d.update();
    d.show();
  }
}

// 원끼리 겹치면 서로 밀어냄
function separateCircles() {
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      let a = circles[i];
      let b = circles[j];
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      let d = sqrt(dx * dx + dy * dy);
      let minD = R * 2 + 2;

      if (d > 0 && d < minD) {
        let push = (minD - d) / 2;
        a.x += (dx / d) * push;
        a.y += (dy / d) * push;
        b.x -= (dx / d) * push;
        b.y -= (dy / d) * push;
      }
    }
  }
}

// 점끼리 서로 밀어냄 (거리가 가까울수록 강함)
function repelDots(force) {
  for (let i = 0; i < dots.length; i++) {
    for (let j = i + 1; j < dots.length; j++) {
      let a = dots[i];
      let b = dots[j];
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      let d2 = dx * dx + dy * dy;

      if (d2 > 0 && d2 < 4000) {
        let f = (force * 10) / d2;
        a.vx += dx * f;
        a.vy += dy * f;
        b.vx -= dx * f;
        b.vy -= dy * f;
      }
    }
  }
}
