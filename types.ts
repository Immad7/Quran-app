
export interface Verse {
  reference: string;
  context: string;
  urdu: string;
  image: string;
  category: string;
  theme?: string;
  subject?: string; // For Oaths
}

export interface Section {
  id: string;
  title: string;
  subtitle: string;
  focus: string;
  verses: Verse[];
  color: string;
}
