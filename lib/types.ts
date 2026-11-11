// Tipi e costanti condivisi tra server e browser: questo file non deve importare il database.

export type View = "fronte" | "schiena" | "profilo";
export const VIEWS: View[] = ["fronte", "schiena", "profilo"];

export type ResultView = { id: number; view: View; pre: string; post: string; sort: number };
export type Result = { id: number; label: string; active: boolean; sort: number; views: ResultView[] };

export type Review = {
  id: number;
  name: string;
  text: string;
  stars: number;
  date: string | null;
  photo: string | null;
  active: boolean;
  sort: number;
};

export type Category = "singolo" | "coppia" | "coaching";
export const CATEGORIES: Category[] = ["singolo", "coppia", "coaching"];

export type Plan = {
  id: number;
  category: Category;
  frequency: number | null;
  name: string;
  price: number;
  unit: string;
  note: string | null;
  savings: number | null;
  featured: boolean;
  features: string[];
  message: string;
  active: boolean;
  sort: number;
};

export type Certification = {
  id: number;
  title: string;
  issuer: string;
  year: string;
  image: string | null;
  active: boolean;
  sort: number;
};
