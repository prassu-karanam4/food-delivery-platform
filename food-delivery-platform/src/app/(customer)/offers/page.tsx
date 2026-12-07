import { Container } from "@/components/ui/Container";
import { OfferCard } from "@/features/restaurants/components/OfferCard";
import { fetchOffers } from "@/services/restaurant.service";

export default async function OffersPage() {
  const offers = await fetchOffers();

  return (
    <Container size="md" className="py-10">
      <h1 className="font-display text-2xl font-bold text-dark">Offers &amp; coupons</h1>
      <p className="mt-1 text-sm text-muted">Apply these at checkout — the best one is picked automatically.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </Container>
  );
}
