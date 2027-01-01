import type { Metadata } from "next";
import { projects } from "@/content/projects";
import { LabelRow } from "@/components/LabelRow";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectStrip } from "@/components/projects/ProjectStrip";

export const metadata: Metadata = { title: "Projects · Gulnas Moshkovich" };

const count = String(projects.length).padStart(2, "0");

// Projects index: exactly one screen tall, projects side by side in a snapping horizontal strip.
// Each card fills the strip's height, so a whole project is always in view.
export default function Projects() {
  return (
    <div className="flex h-svh flex-col bg-page">
      <main className="flex min-h-0 flex-1 flex-col pt-nav-clear">
        <div className="px-pad pt-index-top">
          <h1 className="sr-only">Projects</h1>
          <LabelRow left="projects" right={count} tight />
        </div>
        <ProjectStrip>
          {projects.map((card, i) => (
            <li key={card.slug} className="w-card-w shrink-0 snap-start pb-6">
              <ProjectCard card={card} mirror={i % 2 === 1} />
            </li>
          ))}
        </ProjectStrip>
      </main>
      <Footer left="gulnas moshkovich, 2026" right={`${count} projects`} />
    </div>
  );
}
