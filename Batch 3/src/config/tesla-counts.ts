/**
 * Registered light vehicles by ZIP, from the California DMV's open data.
 * Source: https://data.ca.gov/dataset/vehicle-fuel-type-count-by-zip-code (updated every spring)
 * To update: move t to was, then fill in the new year. The words on the local pages pick the numbers up from here.
 * The DMV hides very small groups, so real counts can be slightly higher.
 */
export const counts = { asOf: "December 31, 2025", before: "December 31, 2024", source: "https://data.ca.gov/dataset/vehicle-fuel-type-count-by-zip-code" };
/** t: Teslas. was: Teslas a year earlier. early: 2017-2020. mid: 2021-2023. late: 2024 and newer. all: every light vehicle. */
type Row = { t: number; was: number; early: number; mid: number; late: number; all: number };
const r = (t: number, was: number, early: number, mid: number, late: number, all: number): Row => ({ t, was, early, mid, late, all });
export const zips = {
  "91701": r(1140, 981, 147, 555, 424, 31546), "91708": r(1570, 1286, 132, 833, 589, 13284), "91710": r(2527, 2212, 329, 1291, 890, 64895),
  "91730": r(1734, 1458, 239, 802, 679, 51976), "91737": r(977, 829, 147, 480, 350, 19634), "91739": r(2310, 2050, 358, 1171, 757, 33765),
  "91761": r(2182, 1774, 221, 1102, 839, 56643), "91762": r(1680, 1362, 184, 860, 636, 50076), "91763": r(577, 484, 84, 276, 217, 28798),
  "91764": r(702, 548, 93, 315, 294, 40125), "91784": r(1310, 1119, 199, 660, 439, 24301), "91786": r(942, 766, 126, 459, 343, 39426),
  "92223": r(1632, 1301, 215, 790, 611, 50055), "92324": r(506, 390, 78, 258, 170, 42375), "92335": r(603, 466, 96, 290, 217, 71704),
  "92336": r(3784, 3190, 440, 1853, 1435, 86684), "92337": r(569, 454, 82, 287, 200, 28363), "92373": r(936, 821, 168, 457, 285, 25784),
  "92374": r(875, 688, 109, 446, 309, 31672), "92376": r(623, 459, 83, 335, 205, 62378), "92377": r(431, 322, 63, 200, 168, 19043),
  "92399": r(871, 715, 129, 443, 287, 43475), "92401": r(0, 0, 0, 0, 0, 1055), "92404": r(324, 251, 47, 158, 119, 39180),
  "92405": r(126, 73, 11, 67, 48, 19741), "92407": r(885, 757, 129, 435, 309, 46708), "92408": r(127, 85, 0, 70, 57, 11113),
  "92410": r(190, 162, 29, 88, 73, 32533), "92411": r(78, 38, 0, 36, 42, 18259), "92860": r(376, 321, 57, 189, 130, 20246),
  "92880": r(3660, 3091, 430, 1926, 1238, 44051),
} as const;
export type Zip = keyof typeof zips;
export function tally(list: readonly Zip[]) {
  const s = list.reduce((a, z) => ({ t: a.t + zips[z].t, was: a.was + zips[z].was, early: a.early + zips[z].early, mid: a.mid + zips[z].mid, late: a.late + zips[z].late, all: a.all + zips[z].all }), r(0, 0, 0, 0, 0, 0));
  return { ...s, up: Math.round((s.t / s.was - 1) * 100), oneIn: Math.round(s.all / s.t) };
}
export const num = (n: number) => n.toLocaleString("en-US");
export const totalTeslas = tally(Object.keys(zips) as Zip[]).t;
