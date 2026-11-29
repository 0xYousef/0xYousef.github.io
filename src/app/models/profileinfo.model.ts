export interface UserInfo {
  title: string;
  email: string;
  name: string;
  phone: string;
  image: string;
  cv:string;
  address: string;
  /** Short intro under the title on the home page. */
  tagline?: string;
  /** Bio on the About page, shown after "Hello! I’m <name>, ". */
  about?: string;
  /** Chips on the home page, e.g. "Backend Development". */
  specialties?: string[];
  /** Highlight numbers on the home page, e.g. { value: '6+', label: 'Projects' }. */
  stats?: { value: string; label: string }[];
}

export interface Social {
  name:string,
  link: string;
  icon: string
}

export interface Service {
  name: string
  description: string
  image: string
  order?: number
}

