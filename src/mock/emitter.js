/**
 * MockEmitter — replays a fixture event sequence with realistic timing.
 * Uses the `timestamp` field (ms offset from run start) to schedule events.
 * Speed multiplier lets you fast-forward for testing.
 */
export class MockEmitter {
  constructor({ fixture, onEvent, onDone, speedMultiplier = 1 }) {
    this.fixture = fixture;
    this.onEvent = onEvent;
    this.onDone = onDone;
    this.speed = speedMultiplier;
    this.timers = [];
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;

    const startReal = Date.now();

    this.fixture.forEach((event, idx) => {
      const delay = event.timestamp / this.speed;
      const t = setTimeout(() => {
        if (!this.running) return;
        this.onEvent({ ...event, _seq: idx });
        if (idx === this.fixture.length - 1 && this.onDone) {
          this.onDone();
        }
      }, delay);
      this.timers.push(t);
    });
  }

  stop() {
    this.running = false;
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
}
