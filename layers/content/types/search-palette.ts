export interface SearchHighlightPart {
  text: string;
  matched: boolean;
}

export interface SearchPaletteSection {
  id: string;
  title: string;
  titles: string[];
  content: string;
}

export type SearchPaletteAction =
  | { path: string; theme?: never }
  | { path?: never; theme: 'light' | 'dark' | 'auto' };

export interface SearchPaletteRow {
  key: string;
  title: SearchHighlightPart[];
  icon: string;
  action: SearchPaletteAction;
  breadcrumb?: SearchHighlightPart[][];
  preview?: SearchHighlightPart[];
}

export interface SearchPaletteGroup {
  key: string;
  label: string;
  rows: SearchPaletteRow[];
}
