import { ServiceLanding, buildServiceMetadata } from "@/components/sections/service-landing";
import { SERVICE_PAGES } from "@/lib/seo/service-pages";

const content = SERVICE_PAGES["florida-llc"];

export const metadata = buildServiceMetadata(content);

export default function FloridaLlcPage() {
  return <ServiceLanding content={content} />;
}