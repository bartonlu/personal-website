/**
 * When things happen in the loop (seconds).
 *
 *  0.5 – 6.5   pick up three blocks and stack them (2s each)
 *  6.5 – 7.4   proud little victory hops
 *  7.4 – 8.2   tower wobbles...
 *  8.2 – 8.9   ...and topples. Startled jump, hard hat pops up, "!"
 *  8.9 – 10.0  head scratch, "?"
 *  10.0 – 10.9 shrug at the camera
 *  10.9 – 12   blocks poof back to the pile, walk back, loop
 */
export const LOOP = 12;

export const PHASE = {
  stackStart: 0.5,
  perBlock: 2,
  cheer: 6.5,
  wobble: 7.4,
  fall: 8.2,
  scratch: 8.9,
  shrug: 10.0,
  reset: 10.9,
} as const;

/** Position within the current loop, from the R3F clock's elapsed time. */
export const loopTime = (elapsed: number) => elapsed % LOOP;
