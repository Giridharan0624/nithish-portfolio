export type WorkCategory =
  | "Short Film"
  | "Feature"
  | "Documentary"
  | "Commercial / Spec"
  | "Music Video";

export type WorkStatus =
  | "Released"
  | "Festival Circuit"
  | "Post-Production"
  | "In Development";

export interface WorkCredit {
  role: string;
  name: string;
}

export interface WorkItem {
  id: string;
  title: string;
  category: WorkCategory;
  year: string;
  runtime: string;
  role: string;
  language: string;
  status: WorkStatus;
  logline: string;
  synopsis: string;
  directorNote: string;
  posterUrl: string;
  videoUrl: string;
  aspectRatio: string;
  format: string;
  laurels: string[];
  credits: WorkCredit[];
  featured: boolean;
  order: number;
}

export type ScriptFormat =
  | "Feature Screenplay"
  | "Short Screenplay"
  | "Pilot / Series"
  | "Stage / Anthology";

export type ScriptStatus =
  | "Completed"
  | "Shooting Script"
  | "Second Draft"
  | "First Draft"
  | "In Development";

export interface ScreenplayItem {
  id: string;
  title: string;
  format: ScriptFormat;
  genre: string;
  pages: number;
  year: string;
  status: ScriptStatus;
  logline: string;
  synopsis: string;
  excerpt: string;
  coWriters?: string;
  order: number;
}

export interface AwardItem {
  id: string;
  year: string;
  festival: string;
  honor: string;
  projectTitle: string;
  category: string;
  order: number;
}

export interface SocialLinks {
  instagram: string;
  imdb: string;
  letterboxd: string;
  vimeo: string;
  youtube: string;
  linkedin: string;
  twitter: string;
}

export interface ProfileData {
  name: string;
  shortName: string;
  tagline: string;
  roles: string[];
  heroHeadline: string;
  heroSubheadline: string;
  availability: string;
  location: string;
  email: string;
  phone: string;
  representation: string;
  portraitUrl: string;
  showreelUrl: string;
  shortBio: string;
  fullBio: string;
  directorStatement: string;
  influences: string[];
  disciplines: string[];
  socials: SocialLinks;
  updatedAt?: string;
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  projectType: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface PortfolioSnapshot {
  profile: ProfileData;
  works: WorkItem[];
  screenplays: ScreenplayItem[];
  awards: AwardItem[];
  source: "firestore" | "seed";
}
