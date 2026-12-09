import { JsonLd } from "@/components/seo/json-ld";
import { graph, PERSON_ID, SITE_ID, workList } from "@/lib/seo/schema";
import { SITE_URL } from "@/content/registry";
import { Experience } from "@/components/portfolio/experience";
import { OpeningWork } from "@/components/portfolio/opening-work";

export default function Home() {
  return (
    <Experience>
      <JsonLd
        data={graph({
          "@type": "ProfilePage",
          name: "Connor Love — Designer & developer",
          url: SITE_URL,
          isPartOf: { "@id": SITE_ID },
          mainEntity: { "@id": PERSON_ID },
          hasPart: workList,
        })}
      />
      <OpeningWork />
    </Experience>
  );
}
