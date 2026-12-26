import { Navigation } from "@/features/navigation/Navigation";
import { ScrollTrack } from "@/features/navigation/ScrollTrack";
import { Beats } from "@/features/sections/Beats";
import { Hero } from "@/features/sections/Hero";
import { Landing } from "@/features/sections/Landing";
import { Name } from "@/features/sections/Name";
import { Process } from "@/features/sections/Process";
import { Services } from "@/features/sections/Services";
import { Work } from "@/features/sections/Work";
import { Pointer } from "@/features/ui/Pointer";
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
      <ScrollTrack />
      <Pointer />
    </>
  );
}
