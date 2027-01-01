import Image from "next/image";
import GrainCraneTrail from "@/components/background/GrainCraneTrail";
import { CraneCount } from "@/components/background/CraneCount";
import crane from "@/public/crane.png";

const corner = "absolute z-50 font-body text-label lowercase text-muted";

// Landing: flat --bg, the crane beside her name anchored lower left, small labels in the corners.
export default function Home() {
  return (
    <main className="relative min-h-svh bg-bg">
      <GrainCraneTrail />

      <section className="relative flex min-h-svh items-end pr-pad pb-hero-bottom pl-hero-x">
        <div className="flex flex-col items-start sm:flex-row sm:items-end">
          <Image
            src={crane}
            alt="An origami paper crane"
            priority
            sizes="(min-width: 1440px) 470px, (min-width: 640px) 33vw, 62vw"
            className="block h-auto w-hero-crane shrink-0"
          />
          <h1 className="shrink-0 font-serif text-hero font-normal text-paper sm:-ml-hero-pull sm:mb-hero-lift">
            <em className="block">Gulnas</em>
            <span className="block">Moshkovich</span>
          </h1>
        </div>
      </section>

      <p className={`${corner} top-corner-top left-pad`}>portfolio / 2027</p>
      <CraneCount className={`${corner} top-corner-top right-pad`} />
      <p className={`${corner} bottom-corner-bottom left-pad`}>cs at northeastern</p>
      <p className={`${corner} bottom-corner-bottom right-pad`}>new york / boston</p>
    </main>
  );
}
