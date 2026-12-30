import { ServiceLanding, buildServiceMetadata } from "@/components/sections/service-landing";
import { SERVICE_PAGES } from "@/lib/seo/service-pages";

const content = SERVICE_PAGES["exokronos"];

export const metadata = buildServiceMetadata(content);

export default function ExoKronosPage() {
  return <ServiceLanding content={content} />;
}