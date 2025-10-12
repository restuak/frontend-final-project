import Hero from "@/components/hero";
import WhyRestify from "@/components/home/whyRestify";
import PartnerPayment from "@/components/home/partnerPayment";
import PartnerTenant from "@/components/home/partnerTenant";
import CityCarousel from "@/components/home/propertyByCity";
import PropertiesCarousel from "@/components/home/propertyPageWithLocation";

export default function HomeView() {
  return (
    <main>
      <Hero />

      <PropertiesCarousel />
      <CityCarousel />

      <WhyRestify />
      <PartnerTenant />
      <PartnerPayment />
    </main>
  );
}
