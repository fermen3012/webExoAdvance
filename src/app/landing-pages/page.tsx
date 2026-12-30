import { ServiceLanding, buildServiceMetadata } from "@/components/sections/service-landing";
import { SERVICE_PAGES } from "@/lib/seo/service-pages";

const content = SERVICE_PAGES["landing-pages"];

export const metadata = buildServiceMetadata(content);

export default function LandingPagesPage() {
  return <ServiceLanding content={content} />;
}