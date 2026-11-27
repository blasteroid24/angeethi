import { site } from "@/data/site";
import AppShell from "@/components/ui/AppShell";

/** JSON-LD Restaurant structured data, generated from site.ts. */
function StructuredData() {
  const dayMap = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const json = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: site.fullName,
    description: site.description,
    url: site.url,
    telephone: site.contact.phone,
    email: site.contact.email,
    servesCuisine: site.cuisine,
    priceRange: site.priceRange,
    acceptsReservations: true,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.contact.streetAddress,
      addressLocality: site.contact.locality,
      addressCountry: site.contact.country,
    },
    openingHoursSpecification: site.hours
      .filter((h) => h.open && h.close)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${dayMap[h.day]}`,
        opens: h.open,
        closes: h.close,
      })),
    hasMenu: {
      "@type": "Menu",
      hasMenuSection: {
        "@type": "MenuSection",
        name: "The Table",
        hasMenuItem: site.courses.map((c) => ({
          "@type": "MenuItem",
          name: c.name,
          description: c.description,
          offers: { "@type": "Offer", price: c.price, priceCurrency: "INR" },
          ...(c.veg ? { suitableForDiet: "https://schema.org/VegetarianDiet" } : {}),
        })),
      },
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }}
    />
  );
}

export default function Home() {
  return (
    <>
      <StructuredData />
      <AppShell />
    </>
  );
}
