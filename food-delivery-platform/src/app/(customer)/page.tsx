import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, ShieldCheck, Star, Zap } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  CategoriesSection,
  CategoriesSkeleton,
  OffersSection,
  OffersSkeleton,
  RestaurantsSection,
} from "@/components/home/HomeSections";
import { CardSkeletonGrid } from "@/components/ui/Loading";
import { APP_NAME } from "@/constants";

const highlights = [
  { icon: Zap, label: "Avg. 27 min delivery", tone: "text-primary" },
  { icon: ShieldCheck, label: "Hygiene-checked kitchens", tone: "text-success" },
  { icon: Star, label: "4.6★ average rating", tone: "text-warning" },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-brand opacity-[0.06]" />
        <Container size="lg" className="pb-14 pt-12 sm:pb-20 sm:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="animate-fade-in">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
                <MapPin className="h-3.5 w-3.5" /> Delivering across your city
              </span>
              <h1 className="mt-4 text-balance font-display text-4xl font-bold leading-[1.1] text-dark sm:text-5xl">
                Craving something? <span className="text-primary">We&apos;re already on the way.</span>
              </h1>
              <p className="mt-4 max-w-md text-balance text-base text-muted sm:text-lg">
                {APP_NAME} connects you to the best local kitchens — order in a tap, track every
                step, and enjoy it hot.
              </p>

              <form action="/search" className="mt-6 flex flex-col gap-3 sm:flex-row">
                <div className="flex flex-1 items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-3 shadow-soft">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Search restaurants or dishes"
                    className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-muted"
                  />
                </div>
                <Button type="submit" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Find food
                </Button>
              </form>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                {highlights.map(({ icon: Icon, label, tone }) => (
                  <div key={label} className="flex items-center gap-2 text-sm text-dark">
                    <Icon className={`h-4 w-4 ${tone}`} />
                    {label}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative hidden animate-scale-in lg:block">
              <div className="aspect-square w-full rounded-[2.5rem] bg-gradient-brand shadow-raised flex flex-col items-center justify-center gap-4 p-10 text-center">
                <h2 className="font-display text-3xl font-bold leading-tight text-white text-balance">
                  Delicious Food,
                  <br />
                  Delivered Fast
                </h2>
                <p className="max-w-[220px] text-sm text-white/85">
                  Order your favourite meals from the best restaurants around you.
                </p>
                <Link href="/search">
                  <Button
                    variant="secondary"
                    size="md"
                    className="bg-white text-primary hover:bg-white/90"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Order Now
                  </Button>
                </Link>
              </div>
              <Card className="absolute -bottom-6 -left-6 w-56 animate-fade-in" hoverable>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-dark">Order on the way</p>
                    <p className="text-xs text-muted">Arriving in 12 min</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section>
        <Container size="lg" className="py-8">
          <h2 className="mb-5 font-display text-xl font-bold text-dark sm:text-2xl">What are you craving?</h2>
          <Suspense fallback={<CategoriesSkeleton />}>
            <CategoriesSection />
          </Suspense>
        </Container>
      </section>

      {/* Offers */}
      <section>
        <Container size="lg" className="py-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-dark sm:text-2xl">Offers for you</h2>
            <Link href="/offers" className="text-sm font-semibold text-primary">
              See all
            </Link>
          </div>
          <Suspense fallback={<OffersSkeleton />}>
            <OffersSection />
          </Suspense>
        </Container>
      </section>

      {/* Restaurants */}
      <section>
        <Container size="lg" className="pb-16 pt-2">
          <h2 className="mb-5 font-display text-xl font-bold text-dark sm:text-2xl">Restaurants near you</h2>
          <Suspense fallback={<CardSkeletonGrid count={8} />}>
            <RestaurantsSection />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
