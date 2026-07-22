import {
  PHYSICS_FOLLOW,
  PHYSICS_FRICTION,
  PHYSICS_REST,
} from "@/lib/spatial/constants";
import type { CardPhysicsState } from "@/types/spatial";

export type PhysicsBounds = {
  maxX: number;
  maxY: number;
};

export function createPhysicsState(px: number, py: number): CardPhysicsState {
  return {
    px,
    py,
    tx: px,
    ty: py,
    vx: 0,
    vy: 0,
    prevTx: px,
    prevTy: py,
  };
}

export function stepPhysics(
  state: CardPhysicsState,
  dragging: boolean,
  bounds: PhysicsBounds,
): boolean {
  if (dragging) {
    state.px += (state.tx - state.px) * PHYSICS_FOLLOW;
    state.py += (state.ty - state.py) * PHYSICS_FOLLOW;
    state.vx = state.tx - state.prevTx;
    state.vy = state.ty - state.prevTy;
    state.prevTx = state.tx;
    state.prevTy = state.ty;
    return true;
  }

  state.vx *= PHYSICS_FRICTION;
  state.vy *= PHYSICS_FRICTION;
  state.px += state.vx;
  state.py += state.vy;

  const { maxX, maxY } = bounds;

  if (state.px < 0) {
    state.px *= 0.8;
    state.vx *= -0.3;
  }
  if (state.px > maxX) {
    state.px = maxX + (state.px - maxX) * 0.8;
    state.vx *= -0.3;
  }
  if (state.py < 0) {
    state.py *= 0.8;
    state.vy *= -0.3;
  }
  if (state.py > maxY) {
    state.py = maxY + (state.py - maxY) * 0.8;
    state.vy *= -0.3;
  }

  state.px = Math.max(0, Math.min(state.px, maxX));
  state.py = Math.max(0, Math.min(state.py, maxY));

  const speed = Math.hypot(state.vx, state.vy);
  return speed > PHYSICS_REST;
}
