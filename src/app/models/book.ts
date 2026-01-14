export interface Book {
  key: string;               // "/works/OL....W"
  title: string;
  edition_count: number;
  cover_id: number;
  first_publish_year: number;
  subtitle?: string;
  description?: string | { value: string };
  favorite?: boolean;
  read?: boolean;
  pulse?: boolean;
}


