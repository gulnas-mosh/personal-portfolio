import Image from "next/image";
import GrainCraneTrail from "@/components/background/GrainCraneTrail";
import crane from "@/public/crane.png";

// Landing: flat --bg, the crane beside her name, centered both ways. Nothing else.
export default function Home() {
  return (
    <main className="relative bg-bg">
      <GrainCraneTrail />
      <section className="relative flex min-h-svh items-center justify-center px-pad pt-nav-top">
        <div className="flex flex-col items-start sm:flex-row sm:items-end">
          <Image
            src={crane}
            alt="An origami paper crane"
            priority
            sizes="(min-width: 1440px) 470px, (min-width: 640px) 33vw, 62vw"
            className="block h-auto w-hero-crane shrink-0"
          />
          <h1 className="shrink-0 sm:-ml-hero-pull sm:mb-hero-lift font-serif text-hero font-normal text-paper">
            <em className="block">Gulnas</em>
            <span className="block">Moshkovich</span>
          </h1>
        </div>
      </section>
    </main>
  );
}
