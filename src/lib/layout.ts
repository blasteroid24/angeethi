import { site } from "@/data/site";

/** World layout (metres). One continuous set the camera travels through. */
export const BRAZIER = [0, 0, 0] as const;
export const COALS_Y = 0.8;
export const TANDOOR = [-2.1, 0, -1.4] as const;
export const TABLE_Y = 0.76;
export const PLATE_START = 3.4;
export const PLATE_SPACING = 2.1;
export const PLATE_Z = 0.12;
export const COURSE_COUNT = site.courses.length;
export const plateX = (i: number) => PLATE_START + i * PLATE_SPACING;
export const TABLE_X0 = PLATE_START - 1.3;
export const TABLE_X1 = plateX(COURSE_COUNT - 1) + 1.3;
/** Finishing angeethi at the end of the long table (doneness scene). */
export const FINISH = [TABLE_X1 + 1.4, 0, 0.35] as const;
/** The miniature floor-plan diorama for "Pick your table". */
export const PLAN = [60, 0, 0] as const;
export const PENDANTS_X = [4.4, 8.6, 12.8, 17.0];
