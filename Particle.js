// 윗칸의 원
class Circle {
  constructor(col, row) {
    this.col = col;
    this.row = row;
    // 격자에 살짝 흔들림을 줘서 규칙적으로 보이지 않게
    this.ox = random(-10, 10);
    this.oy = random(-18, 18);
    this.x = this.homeX();
    this.y = this.homeY();
  }

  // 원이 살고 싶어 하는 자리
  homeX() {
    return lerp(M + R + 6, SIZE - M - R - 6, this.col / (COLS - 1)) + this.ox;
  }

  homeY() {
    return lerp(M + R + 8, dividerY - R - 8, this.row / (ROWS - 1)) + this.oy;
  }

  update() {
    // 제자리로 살짝 돌아오면서 미세하게 떨림
    this.x += (this.homeX() - this.x) * 0.06 + random(-0.3, 0.3);
    this.y += (this.homeY() - this.y) * 0.06 + random(-0.3, 0.3);

    // 칸 밖으로는 나가지 않음
    this.keepInside();
  }

  keepInside() {
    this.x = constrain(this.x, M + R, SIZE - M - R);
    this.y = constrain(this.y, M + R, dividerY - R);
  }

  show() {
    circle(this.x, this.y, R * 2);
  }
}

// 아랫칸의 작은 점
class Dot {
  constructor() {
    this.x = random(M, SIZE - M);
    this.y = random(dividerY, SIZE - M);
    this.r = random(1.5, 2.5);
    this.c = random(110, 190);
    this.vx = 0;
    this.vy = 0;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.95;
    this.vy *= 0.95;

    // 칸을 벗어나면 안쪽 새 자리로
    if (this.x < M || this.x > SIZE - M || this.y < dividerY || this.y > SIZE - M) {
      this.x = random(M, SIZE - M);
      this.y = random(dividerY, SIZE - M);
      this.vx = 0;
      this.vy = 0;
    }
  }

  show() {
    fill(this.c);
    circle(this.x, this.y, this.r * 2);
  }
}
