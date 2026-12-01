// Top cell: solid circles that keep each other apart.
// Each one has a home slot, so the pack always spreads to fill the cell.
class CircleParticle {
  constructor(x, y, r, nx, ny) {
    this.pos = createVector(x, y);
    this.vel = createVector(random(-1, 1), random(-1, 1));
    this.r = r;

    this.nx = nx;
    this.ny = ny;

    this.seed = random(1000);
  }

  update(cell, time) {
    // pull toward the home slot for the current cell size
    const hx = cell.x + this.nx * cell.w;
    const hy = cell.y + this.ny * cell.h;

    this.vel.x += (hx - this.pos.x) * 0.01;
    this.vel.y += (hy - this.pos.y) * 0.01;

    // a faint drift keeps the packing alive
    this.vel.x += (noise(this.seed, time * 0.35) - 0.5) * 0.04;
    this.vel.y += (noise(this.seed + 40, time * 0.35) - 0.5) * 0.04;

    this.pos.add(this.vel);
    this.vel.mult(0.88);

    this.keepInside(cell);
  }

  keepInside(b) {
    const left = b.x + this.r;
    const right = b.x + b.w - this.r;
    const top = b.y + this.r;
    const bottom = b.y + b.h - this.r;

    if (this.pos.x < left) {
      this.pos.x = left;
      this.vel.x = abs(this.vel.x) * 0.7;
    }
    if (this.pos.x > right) {
      this.pos.x = right;
      this.vel.x = -abs(this.vel.x) * 0.7;
    }
    if (this.pos.y < top) {
      this.pos.y = top;
      this.vel.y = abs(this.vel.y) * 0.7;
    }
    if (this.pos.y > bottom) {
      this.pos.y = bottom;
      this.vel.y = -abs(this.vel.y) * 0.7;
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

  update(cell, time, pressure) {
    // a whisper of noise so the cloud never freezes
    const a = noise(this.seed, time * 0.2) * TWO_PI;
    this.vel.x += cos(a) * 0.02 * pressure;
    this.vel.y += sin(a) * 0.02 * pressure;

    this.pos.add(this.vel);
    this.vel.mult(0.94);

    // a dot that leaves the cell re-enters somewhere inside it,
    // so the cloud keeps the whole surface evenly filled
    const pad = this.r + 4;
    const outside =
      this.pos.x < cell.x + pad ||
      this.pos.x > cell.x + cell.w - pad ||
      this.pos.y < cell.y + pad ||
      this.pos.y > cell.y + cell.h - pad;

    if (outside) {
      this.pos.set(
        random(cell.x + pad, cell.x + cell.w - pad),
        random(cell.y + pad, cell.y + cell.h - pad)
      );
      this.vel.mult(0.3);
    }
  }

  show() {
    fill(this.gray);
    circle(this.pos.x, this.pos.y, this.r * 2);
  }
}
