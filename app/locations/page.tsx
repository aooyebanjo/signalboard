import { Suspense } from "react"; 

import { PageHeader } from "@/components/ui/page-header";

import { LocationSearch } from "@/features/locations/components/location-search";

export default function LocationsPage() {
  return (
    <section className="p-4 sm:p-6 md:p-8">
      <PageHeader
        title="Locations"
        description="Monitor weather and environmental information by location."
      />

      <div className="mt-6">
        <Suspense fallback={<p>Loading Location Search...</p>}>
          <LocationSearch />
        </Suspense>
      </div>
    </section>
  );
}