export type ShootCategory =
  | "Narrative"
  | "Commercial"
  | "Music Video"
  | "Documentary"
  | "Spec Reel";

export type ShootRole =
  | "Director of Photography"
  | "Camera Operator"
  | "1st AC / Focus Puller"
  | "DOP & Colorist"
  | "B-Cam Operator";

export type GearCategory =
  | "Cameras"
  | "Lenses & Optics"
  | "Support & Movement"
  | "Lighting & Grip"
  | "Monitoring & Workflow";

export interface DopCredit {
  role: string;
  name: string;
}

export interface DopWork {
  id: string;
  title: string;
  clientOrProduction: string;
  category: ShootCategory;
  year: string;
  runtime: string;
  role: ShootRole | string;
  director: string;
  camera: string;
  lenses: string;
  aspectRatio: string;
  fpsAndShutter: string;
  colorPipeline: string;
  logline: string;
  lightingNotes: string;
  stillUrl: string;
  videoUrl: string;
  galleryUrls: string[];
  credits: DopCredit[];
  featured: boolean;
  order: number;
}

export interface GearItem {
  id: string;
  category: GearCategory;
  name: string;
  specs: string;
  owned: boolean;
  order: number;
}

export interface DopSocials {
  instagram: string;
  vimeo: string;
  youtube: string;
  imdb: string;
  behance: string;
  linkedin: string;
}

export interface ServiceItem {
  num: string;
  title: string;
  tag: string;
  desc: string;
  deliverables: string[];
}

export interface ProcessStep {
  step: string;
  title: string;
  desc: string;
}

export interface DopProfile {
  name: string;
  monogram: string;
  title: string;
  roles: string[];
  heroHeadline: string;
  heroSubheadline: string;
  telemetryLine: string;
  availability: string;
  baseLocation: string;
  travelReady: string;
  email: string;
  phone: string;
  portraitUrl: string;
  reelUrl: string;
  reelYear: string;
  reelRuntime: string;
  visualPhilosophy: string;
  bio: string;
  specialties: string[];
  craftTicker: string[];
  services: ServiceItem[];
  processSteps: ProcessStep[];
  socials: DopSocials;
  updatedAt?: string;
}

export interface DopInquiry {
  id: string;
  name: string;
  email: string;
  productionHouse: string;
  shootType: string;
  shootDates: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface DopSnapshot {
  profile: DopProfile;
  works: DopWork[];
  gear: GearItem[];
  source: "firestore" | "seed";
}
