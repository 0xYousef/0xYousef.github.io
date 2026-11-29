export interface Certification {
  title: string;
  company: string;
  description: string;
  image: string;
  issued: string;
  link: string;
  /** Shown on the card, e.g. "Credential ID 260824034". */
  credentialId?: string;
}
export interface Education {
  university: string;
  degree: string;
  faculty: string;
  description: string;
  image: string;
  skills: string[];
  duration: {
    start: string;
    end: string;
  };
}
export interface Company{
  name: string;
  link: string;
}
export interface Experience {
  title: string;
  company: Company;
  description: string;
  field:string;
  image: string;
  duration: {
    start: string;
    end: string;
  },
  location: string;
  locationType: string;
  employmentType :string
}

export interface Skill {
  title: string;
  /** Cloudinary link; empty shows the skill's initials instead. */
  icon: string;
  /** Group heading, e.g. "Testing & QA". The group with the lowest `order` comes first. */
  category?: string;
  order?: number;
}
export interface Volunteer {
  title: string;
  company: string;
  description: string;
  image: string;
  duration:{
    start: string;
    end: string;
  }
  skills: string[];
}
