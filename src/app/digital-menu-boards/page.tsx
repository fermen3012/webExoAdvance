import { ServiceLanding, buildServiceMetadata } from "@/components/sections/service-landing";
import { SERVICE_PAGES } from "@/lib/seo/service-pages";

const content = SERVICE_PAGES["digital-menu-boards"];

export const metadata = buildServiceMetadata(content);

export default function DigitalMenuBoardsPage() {
  return <ServiceLanding content={content} />;
}