import type { Metadata } from "next";
import { projects } from "@/content/projects";
import { LabelRow } from "@/components/LabelRow";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/projects/ProjectCard";

export const metadata: Metadata = { title: "Projects · Gulnas Moshkovich" };

const count = String(projects.length).padStart(2, "0");

// Projects index: a vertical stack of large grain-cover cards, one per project.
export default function Projects() {
  return (
    <div className="min-h-svh bg-page">
      <main className="px-pad pt-nav-clear">
        <div className="pt-section-top">
          <h1 className="sr-only">Projects</h1>
          <LabelRow left="projects" right={count} />
          <ul>
            {projects.map((card, i) => (
              <li key={card.slug} className="mb-card-gap">
                <ProjectCard card={card} mirror={i % 2 === 1} />
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer left="gulnas moshkovich, 2026" right={`${count} projects`} />
    </div>
  );
}
