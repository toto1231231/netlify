export type Meal = 'o' | 'l' | 'd' | 't';
export type Unit = 'g' | 'ml';
export interface Macros { kcal: number; p: number; c: number; f: number }

/** Waarden zijn altijd per 100 g of ml. */
export interface Entry extends Macros {
  id: string; date: string; meal: Meal; name: string; brand: string; unit: Unit;
  amount: number; pid: string; src: string; t: number;
  /** Hoe je het telde, bijvoorbeeld 2 en 'snee'. Leeg bij gram of ml. */
  n?: number; pn?: string;
}
/** Extra's voor het tellen in stuks. */
export interface Portions {
  /** Soort product, zie units.ts. */
  kind?: string;
  /** Portie en inhoud volgens het pakje. */
  serv?: number; pack?: number;
  /** Het portiegewicht is een schatting. */
  guess?: boolean;
  /** Je hebt het portiegewicht zelf ingevuld. */
  own?: boolean;
}
export interface Product extends Macros, Portions {
  id: string; name: string; brand: string; code: string; unit: Unit;
  portion: number; pn: string; src: string; url: string; last: number;
}
export interface Burn { date: string; kcal: number; t: number }
export interface Goals extends Macros { addBurn: boolean }

/** Iets wat je kunt toevoegen: een eigen product, een basisproduct of een eerdere invoer. */
export interface Food extends Macros, Portions {
  name: string; brand: string; unit: Unit; portion: number; pn: string;
  pid: string; src: string; code: string; url: string;
  /** De vorige keer, als die er is. */
  last?: { amount: number; n?: number; pn?: string };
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
