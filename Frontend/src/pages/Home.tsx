import {
  Hero,
  About,
  Service,
  Process,
  Work,
  Testimonials,
  Pricing,
  Contact,
} from "../components/sections/index.ts";
import { KineticMarquee } from "../components/ui/KineticMarquee.tsx";

const Home = () => {
  return (
    <div className="w-full relative">
      <Hero />
      <KineticMarquee />
      <About />
      <div className="max-w-6xl mx-auto px-6">
        <div className="section-beam" />
      </div>
      <Service />
      <div className="max-w-6xl mx-auto px-6">
        <div className="section-beam" />
      </div>
      <Process />
      <div className="max-w-6xl mx-auto px-6">
        <div className="section-beam" />
      </div>
      <Work />
      <div className="max-w-6xl mx-auto px-6">
        <div className="section-beam" />
      </div>
      <Testimonials />
      <div className="max-w-6xl mx-auto px-6">
        <div className="section-beam" />
      </div>
      <Pricing />
      <div className="max-w-6xl mx-auto px-6">
        <div className="section-beam" />
      </div>
      <Contact />
    </div>
  );
};

export default Home;
