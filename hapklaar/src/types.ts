export type Meal = 'o' | 'l' | 'd' | 't';
export type Unit = 'g' | 'ml';
export interface Macros { kcal: number; p: number; c: number; f: number }

/** Waarden zijn altijd per 100 g of ml. */
export interface Entry extends Macros {
  id: string; date: string; meal: Meal; name: string; brand: string; unit: Unit;
  amount: number; pid: string; src: string; t: number;
}
export interface Product extends Macros {
  id: string; name: string; brand: string; code: string; unit: Unit;
  portion: number; pn: string; src: string; url: string; last: number;
}
export interface Burn { date: string; kcal: number; t: number }
export interface Goals extends Macros { addBurn: boolean }

/** Iets wat je kunt toevoegen: een eigen product, een basisproduct of een eerdere invoer. */
export interface Food extends Macros {
  name: string; brand: string; unit: Unit; portion: number; pn: string;
  pid: string; src: string; code: string; url: string;
  /** Hoeveelheid van de vorige keer, als die er is. */
  lastAmount?: number;
}

export type Sex = 'm' | 'v';
export type Job = 'geen' | 'kantoor' | 'licht' | 'gemiddeld' | 'zwaar';
export type Free = 'weinig' | 'redelijk' | 'heel';
export interface Profile {
  sex: Sex; age: number; height: number; sleep: number;
  job: Job; workDays: number; workHours: number; free: Free;
  /** Uren sport per week. */
  sport: number;
}
/** Percentages van de energie, samen 100. */
export interface Split { c: number; p: number; f: number }
export interface Plan {
  id: 'plan'; profile: Profile; start: number; startDate: string; target: number;
  weeks: number; diet: string; split: Split; kcal: number; endDate: string;
}
export interface Weight { date: string; kg: number }
