import { Navigation } from "@/features/navigation/Navigation";
import { Beats } from "@/features/sections/Beats";
import { Hero } from "@/features/sections/Hero";
import { Landing } from "@/features/sections/Landing";
import { Name } from "@/features/sections/Name";
import { Process } from "@/features/sections/Process";
import { Services } from "@/features/sections/Services";
import { Work } from "@/features/sections/Work";
import { VoyageCanvas } from "@/features/voyage/VoyageCanvas";

export default function Home() {
  return (
    <>
      <VoyageCanvas />
      <Navigation />
      <main>
        <Hero />
        <Name />
        <Services />
        <Work />
        <Process />
        <Landing />
      </main>
      <Beats />
    </>
  );
}
