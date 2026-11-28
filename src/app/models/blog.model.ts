export interface Blog{
  meta: BlogMeta;
  content: Content;
}
export interface BlogMeta {
  /** MongoDB meta-posts _id. */
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  published: string;
  postType: string;
  field: string;
  image: string;
  last_modified: string;
  /** Optional external link (e.g. a live project or case study). */
  link?: string;
}
export interface Content {
  content: Section[];
}

export type Section =
  | ParagraphSection
  | ListSection
  | CodeSection
  | ImageSection
  | HeadingSection
  | CalloutSection
  | QuoteSection;

export interface ParagraphSection {
  /** Some posts use 'paragraph' instead of 'p'; both render the same. */
  type: 'p' | 'paragraph';
  text: string;
}

export interface ListSection {
  type: 'list';
  items: string[];
}

export interface CodeSection {
  type: 'code';
  language: string;
  /** Optional file name shown in the code block header. */
  caption?: string;
  snippet: string;
}

/** Highlighted aside: a note or a tip. */
export interface CalloutSection {
  type: 'note' | 'tip';
  text: string;
}

export interface QuoteSection {
  type: 'quote';
  text: string;
  author?: string;
}

export interface ImageSection {
  type: 'image';
  url: string;
  caption?: string;
}

export interface HeadingSection {
  type: 'h1' | 'h2';
  text: string;
}
