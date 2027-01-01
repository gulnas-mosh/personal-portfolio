// The projects index, in order. Finished projects come from their own content file;
// unfinished ones are placeholders until Gulnas adds them (no link, placeholder cover).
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
    slug: "project-two",
    title: "Project two",
    season: "[placeholder: season]",
    summary: "[placeholder: one line about what it is]",
    href: null,
    screens: [],
  },
  {
    slug: "project-three",
    title: "Project three",
    season: "[placeholder: season]",
    summary: "[placeholder: one line about what it is]",
    href: null,
    screens: [],
  },
];
