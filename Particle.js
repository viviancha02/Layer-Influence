// Top cell: solid circles that keep each other apart.
class CircleParticle {
  constructor(x, y, r) {
    this.pos = createVector(x, y);
    this.vel = createVector(random(-1, 1), random(-1, 1));
    this.r = r;
    this.seed = random(1000);
  }

  applyForce(f) {
    this.vel.add(f);
  }

  update(bounds, time, pressure) {
    // a faint drift keeps the packing alive
    const n = noise(this.seed, time * 0.35) - 0.5;
    this.vel.x += n * 0.02;
    this.vel.y += (noise(this.seed + 40, time * 0.35) - 0.5) * 0.02;

    this.pos.add(this.vel);
    this.vel.mult(0.97);

    this.keepInside(bounds);
  }

  keepInside(b) {
    const left = b.x + this.r;
    const right = b.x + b.w - this.r;
    const top = b.y + this.r;
    const bottom = b.y + b.h - this.r;

    if (this.pos.x < left) {
      this.pos.x = left;
      this.vel.x = abs(this.vel.x) * 0.6;
    }
    if (this.pos.x > right) {
      this.pos.x = right;
      this.vel.x = -abs(this.vel.x) * 0.6;
    }
    if (this.pos.y < top) {
      this.pos.y = top;
      this.vel.y = abs(this.vel.y) * 0.6;
    }
    if (this.pos.y > bottom) {
      this.pos.y = bottom;
      this.vel.y = -abs(this.vel.y) * 0.6;
    }
  }

  clampInside(b) {
    this.pos.x = constrain(this.pos.x, b.x + this.r, b.x + b.w - this.r);
    this.pos.y = constrain(this.pos.y, b.y + this.r, b.y + b.h - this.r);
  }

  show() {
    circle(this.pos.x, this.pos.y, this.r * 2);
  }
}

// Bottom cell: the small, restless dots from the original sketch.
class Dot {
  constructor(x, y, r, gray) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.r = r;
    this.gray = gray;
    this.seed = random(1000);
  }

  update(bounds, time, pressure) {
    // a whisper of noise so the cloud never freezes
    const a = noise(this.seed, time * 0.2) * TWO_PI;
    this.vel.x += cos(a) * 0.01 * pressure;
    this.vel.y += sin(a) * 0.01 * pressure;

    this.pos.add(this.vel);
    this.vel.mult(0.95);

    if (this.pos.x < bounds.x + this.r) {
      this.pos.x = bounds.x + this.r;
      this.vel.x *= -0.6;
    }
    if (this.pos.x > bounds.x + bounds.w - this.r) {
      this.pos.x = bounds.x + bounds.w - this.r;
      this.vel.x *= -0.6;
    }
    if (this.pos.y < bounds.y + this.r) {
      this.pos.y = bounds.y + this.r;
      this.vel.y *= -0.6;
    }
    if (this.pos.y > bounds.y + bounds.h - this.r) {
      this.pos.y = bounds.y + bounds.h - this.r;
      this.vel.y *= -0.6;
    }
  }

  show() {
    fill(this.gray);
    circle(this.pos.x, this.pos.y, this.r * 2);
  }
}
