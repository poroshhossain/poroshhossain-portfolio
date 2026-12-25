import { Contact } from "@/features/messages/ContactSection";
import { About } from "@/features/portfolio/About";
import { Experience } from "@/features/portfolio/Experience";
import { Hero } from "@/features/portfolio/Hero";
import { Skills } from "@/features/portfolio/Skills";
import { Projects } from "@/features/projects/Projects";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Contact />
    </>
  );
}
