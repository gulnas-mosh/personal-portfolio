// The projects index, in order. Finished projects come from their own content file;
// unfinished ones share one "Coming soon" card (no link, placeholder cover).
import { ohani, type Screen } from "./ohani";

export type ProjectCard = {
  slug: string;
  title: string;
  logo?: { src: string; width: number; height: number }; // shown in place of the title
  season: string;
  summary: string;
  href: string | null;       // null: not built yet, the card is not a link
  screens: Screen[];         // cover screenshots; none gets the placeholder cover
};

export const projects: ProjectCard[] = [
  {
    slug: ohani.slug,
    title: ohani.title,
    logo: ohani.logo,
    season: ohani.meta.season,
    summary: ohani.tagline,
    href: `/projects/${ohani.slug}`,
    screens: ohani.cover.screens,
  },
  {
    // Stands in for the projects still being finished (Gulnas, 2027-01-01).
    slug: "coming-soon",
    title: "Coming soon",
    season: "",
    summary: "",
    href: null,
    screens: [],
  },
];
