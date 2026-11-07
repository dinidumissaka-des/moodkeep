import { Nav } from "@/components/sections/nav";
import { Hero } from "@/components/sections/hero";
import { Problem } from "@/components/sections/problem";
import { FeatureRow } from "@/components/sections/feature-row";
import { SearchStory } from "@/components/sections/search-story";
import { Testimonials } from "@/components/sections/testimonials";
import { Pricing } from "@/components/sections/pricing";
import { Videos } from "@/components/sections/videos";
import { Faq } from "@/components/sections/faq";
import { Cta } from "@/components/sections/cta";
import { Footer } from "@/components/sections/footer";
import { featuresBottom, featuresTop } from "@/config/site";

export default function Home() {
  return (
    <div className="main-content">
      <Nav />
      <Hero />
      <Problem />
      <div>
        {featuresTop.map((f) => (
          <FeatureRow key={f.id} feature={f} />
        ))}
        <SearchStory />
        {featuresBottom.map((f) => (
          <FeatureRow key={f.id} feature={f} />
        ))}
      </div>
      <Testimonials />
      <Pricing />
      <Videos />
      <Faq />
      <Cta />
      <Footer />
    </div>
  );
}
