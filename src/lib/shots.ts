import { COURSE_COUNT, FINISH, PLAN, PLATE_Z, TABLE_Y, TANDOOR, plateX } from "./layout";

/**
 * Camera keyframes. The scroll writes a float index into this list
 * (`rig.shotTarget`), the camera eases between neighbouring shots.
 *
 * shift: horizontal frame offset on wide screens (fraction of width,
 *        + pushes the subject to the right so copy can sit on the left).
 * fire:  global flame intensity multiplier for this shot.
 * room:  pendant / room light level.
 */
export interface Shot {
  name: string;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  shift: number;
  fire: number;
  room: number;
}

const s = (
  name: string,
  pos: Shot["pos"],
  target: Shot["target"],
  opts: Partial<Omit<Shot, "name" | "pos" | "target">> = {},
): Shot => ({ name, pos, target, fov: 36, shift: 0.16, fire: 1, room: 0.5, ...opts });

const courseShots = Array.from({ length: COURSE_COUNT }, (_, i) =>
  s(`T${i}`, [plateX(i) - 0.45, 1.52, 1.78], [plateX(i), TABLE_Y + 0.06, PLATE_Z], {
    fov: 34,
    shift: 0.2,
    room: 0.75,
  }),
);

export const SHOTS: Shot[] = [
  /* 0 */ s("H0", [0.0, 1.45, 7.2], [0, 1.0, 0], { shift: 0, room: 0.05, fov: 34 }),
  /* 1 */ s("H1", [0.25, 1.25, 3.1], [0, 1.0, 0], { shift: 0, room: 0.1, fov: 36 }),
  /* 2 */ s("S", [-2.1, 1.55, 2.5], [-0.5, 0.95, -0.2], { shift: 0.14, room: 0.15 }),
  /* 3 */ s("F1", [0.6, 1.58, 1.45], [0, 0.82, 0], { shift: 0.1, fov: 32, room: 0.1 }),
  /* 4 */ s("F2", [-0.55, 1.9, 1.25], [TANDOOR[0], 1.1, TANDOOR[2]], { shift: 0.1, room: 0.1 }),
  /* 5 */ s("F3", [1.25, 1.3, 1.5], [0, 1.0, 0], { shift: 0.1, fov: 32, room: 0.12 }),
  /* 6–13 */ ...courseShots,
  /* 14 */ s("D", [FINISH[0] + 0.95, 1.32, FINISH[2] + 1.35], [FINISH[0], 1.05, FINISH[2]], {
    shift: 0.2,
    fov: 32,
    room: 0.5,
  }),
  /* 15 */ s("D2", [FINISH[0] + 0.7, 1.25, FINISH[2] + 1.15], [FINISH[0], 1.05, FINISH[2]], {
    shift: 0.2,
    fov: 32,
    room: 0.5,
  }),
  /* 16 */ s("TM1", [22.5, 3.6, 4.6], [13, 0.6, 0], { shift: -0.14, room: 0.85 }),
  /* 17 */ s("TM2", [19.5, 4.1, 5.6], [9, 0.6, 0], { shift: -0.14, room: 0.85 }),
  /* 18 */ s("P", [PLAN[0], 12.6, PLAN[2] + 6.4], [PLAN[0], 0, PLAN[2] + 0.5], {
    shift: 0.22,
    fov: 38,
    room: 0.6,
  }),
  /* 19 */ s("P2", [PLAN[0] + 0.3, 12.2, PLAN[2] + 6.0], [PLAN[0], 0, PLAN[2] + 0.5], {
    shift: 0.22,
    fov: 38,
    room: 0.6,
  }),
  /* 20 */ s("R0", [19, 1.65, 3.7], [13, 1.7, -4], { shift: 0, room: 1 }),
  /* 21 */ s("R1", [5.2, 1.5, 3.9], [1.2, 1.8, -4], { shift: 0, room: 1 }),
  /* 22 */ s("V", [6.5, 2.7, 7.8], [8.5, 1.0, -2], { shift: 0.12, room: 0.7, fire: 0.85 }),
  /* 23 */ s("FIN0", [FINISH[0] + 1.6, 1.3, 1.1], [9, 0.9, 0], { shift: 0, room: 0.45, fire: 0.6 }),
  /* 24 */ s("FIN1", [26, 2.8, 5.2], [8, 0.6, 0], { shift: 0, room: 0.2, fire: 0.18 }),
];

export const shotIndex = (name: string) => {
  const i = SHOTS.findIndex((x) => x.name === name);
  if (i < 0) throw new Error(`Unknown shot ${name}`);
  return i;
};

/** Section id → [fromShot, toShot]. Contiguous so the camera never jumps. */
export const SECTION_SHOTS: Record<string, [number, number]> = {
  hero: [shotIndex("H0"), shotIndex("H1")],
  statement: [shotIndex("H1"), shotIndex("S")],
  "the-fire": [shotIndex("S"), shotIndex("T0")],
  "the-table": [shotIndex("T0"), shotIndex(`T${COURSE_COUNT - 1}`)],
  doneness: [shotIndex(`T${COURSE_COUNT - 1}`), shotIndex("D2")],
  tasting: [shotIndex("D2"), shotIndex("TM2")],
  reserve: [shotIndex("TM2"), shotIndex("P2")],
  "the-room": [shotIndex("P2"), shotIndex("R1")],
  visit: [shotIndex("R1"), shotIndex("V")],
  finale: [shotIndex("V"), shotIndex("FIN1")],
};

export const TABLE_SHOT_START = shotIndex("T0");
