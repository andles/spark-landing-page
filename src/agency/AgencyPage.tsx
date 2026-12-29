import AgencyHeader from "./AgencyHeader";
import AgencyHero from "./AgencyHero";
import AgencyTrustBar from "./AgencyTrustBar";
import AgencyStats from "./AgencyStats";
import AgentOnboardingSection from "./AgentOnboardingSection";
import AssistantConnectorSection from "./AssistantConnectorSection";
import GmailOrderCaptureSection from "./GmailOrderCaptureSection";
import AgencyCoreCapabilities from "./AgencyCoreCapabilities";
import AgencyWhySpark from "./AgencyWhySpark";
import DataPrivacySection from "./DataPrivacySection";
import AgencyDeveloperSection from "./AgencyDeveloperSection";
import AgencyIntegrationsSection from "./AgencyIntegrationsSection";
import AgencyComparisonSection from "./AgencyComparisonSection";
import AgencyPricingSection from "./AgencyPricingSection";
import AgencyFAQ from "./AgencyFAQ";
import AgencyCTASection from "./AgencyCTASection";
import AgencyFooter from "./AgencyFooter";
import MarketingVideo from "./MarketingVideo";
import { foundationsVideo } from "./foundationsVideo";
import { BlogGuidesSection } from "../components/BlogGuidesSection";
import { ARTICLE_GUIDES } from "../blog/soro";
import { useScrollToHashOnMount } from "../hooks/useScrollToHash";
import { homepageShowcase } from "./showcaseMedia";
import MobileHeroShowcase from "./MobileHeroShowcase";
import HeroVideoShowcase from "./HeroVideoShowcase";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const exploreLinks: ReadonlyArray<readonly [string, string]> = [
  ["/features/mobile/", "Mobile warehouse and barcode app"],
  ["/3pl/", "Spark for 3PLs"],
  ["/in-store-pickup/", "In-store pickup"],
  ["/features/", "All features"],
];

export default function AgencyPage() {
  // Header + footer link to #solutions / #core-capabilities / #integrations /
  // #pricing / #book-demo; make those land correctly on a fresh load too.
  useScrollToHashOnMount();

  return (
    <div className="min-h-screen bg-[#06080d]">
      <AgencyHeader />
      <main>
        <AgencyHero />
        <section aria-label="Spark product experience" className="bg-[#06080d] px-6 pb-14 lg:pb-20">
          <div className="mx-auto max-w-[1100px]">
            <MobileHeroShowcase media={homepageShowcase} />
            <HeroVideoShowcase media={homepageShowcase} />
            <div className="mt-6 flex flex-col items-start justify-between gap-5 rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">3 minute product walkthrough</p>
                <h2 className="mt-2 text-xl font-semibold text-white">See a reorder decision from demand signal to reviewed draft PO</h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#8b95a8]">Real product screens, clearly labeled example data, and the full planning context behind the action.</p>
              </div>
              <Link to="/inventory-reorder-walkthrough/" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-cyan-200">Watch the walkthrough <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
            <nav aria-label="Explore Spark by need" className="mt-4 flex flex-wrap gap-3">
              {exploreLinks.map(([href, label]) => (
                <Link key={href} to={href} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/[0.08] px-4 text-sm font-semibold text-white/80 transition hover:border-cyan-300/30 hover:text-white">
                  {label} <ArrowRight className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </div>
        </section>
        <AssistantConnectorSection />
        <AgencyTrustBar />
        <AgencyStats />
        <AgentOnboardingSection />
        <section id="foundations" aria-label={foundationsVideo.name} className="relative scroll-mt-20 bg-[#06080d] px-6 py-12 md:px-8 lg:py-16">
          <MarketingVideo
            className="mx-auto max-w-[900px]"
            mp4Src={foundationsVideo.mp4Src}
            posterSrc={foundationsVideo.posterSrc}
            captionsSrc={foundationsVideo.captionsSrc}
            videoLabel={foundationsVideo.name}
            title={foundationsVideo.name}
          />
        </section>
        <GmailOrderCaptureSection />
        <AgencyCoreCapabilities />
        <AgencyWhySpark />
        <DataPrivacySection />
        <AgencyDeveloperSection />
        <AgencyIntegrationsSection />
        <AgencyComparisonSection />
        <AgencyPricingSection />
        <AgencyFAQ />
        <BlogGuidesSection guides={ARTICLE_GUIDES} title="Inventory planning guides" />
        <AgencyCTASection />
      </main>
      <AgencyFooter />
    </div>
  );
}
