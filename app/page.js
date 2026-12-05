import Link from "next/link";
import destinations from "../data/destinations";

export default function HomePage() {
  const popularDestinations = [...destinations].sort((a, b) => b.visits - a.visits).slice(0, 6);
  return (
    <main>

      <section className="hero-backdrop relative flex min-h-[calc(100svh-80px)] items-center text-white">
        <div className="mx-auto w-full max-w-[1440px] px-6 py-20 sm:px-10 lg:px-16">
          <div className="max-w-3xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm tracking-wide text-white/90 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-leaf" />
              A journey through India&apos;s heartland
            </p>
            <h1 className="font-display text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Many worlds,
              <br />
              <span className="text-leaf">one Maharashtra.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-white/85 sm:text-xl">
              Start your unforgettable journey through diverse landscapes, rich
              culture, and vibrant traditions. Find the places that stay with
              you long after the journey ends.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/destinations"
                className="rounded-full bg-leaf px-7 py-3.5 text-base font-semibold text-forest shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
              >
                Explore destinations
                <span aria-hidden="true" className="ml-2">
                  &rarr;
                </span>
              </Link>
              <span className="text-sm text-white/75">
                Coastlines, forts, forests &amp; more
              </span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 right-8 hidden rounded-2xl border border-white/25 bg-black/20 px-5 py-4 text-right text-white backdrop-blur-sm lg:block">
          <p className="text-xs uppercase tracking-[0.2em] text-white/70">
            Discover
          </p>
          <p className="mt-1 text-xl">Maharashtra, your way</p>
        </div>
      </section>

      <section className="bg-cream px-5 py-20 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="ml-1 text-sm font-semibold uppercase tracking-[0.2em] text-forest">
                Explore Maharashtra
              </p>
              <h2 className="text-3xl mt-3 font-display font-semibold text-forest sm:text-5xl">
                Most Visited Destinations
              </h2>
              <p className="mt-4 text-forest/65 max-w-xl">
                Discover the places travellers love the most, from beautiful hill stations to historic forts and peaceful beaches.
              </p>
            </div>
            <Link
              href="/destinations"
              className="rounded-full border border-forest/20 px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
            >
              View All Destinations →
            </Link>
          </div>

          <Link href="/destinations" className="">
          <div className=" grid grid-cols-1 gap-6 sm-grid-cols-2 lg:grid-cols-3">
            {popularDestinations.map((destination, index) => (
              <article key={destination.slug}
                className="group overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl" >
                <div className="relative h-64 overflow-hidden">
                  <img src={`/images/${encodeURIComponent(destination.image)}`} alt={destination.name}
                    className="h-full w-ful object-cover transition duration-500 group-hover:scale-105"
                    loading="lazy" />
                  <span className="absolute top-4 left-4 rounded-full bg-forest/85 px-3 py-1 text-xs font-semibold text-white backdrop:blur">
                    #{index + 1} popular
                  </span>
                  <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-forest">
                    {destination.category}
                  </span>
                </div>
                <div className="p-5">

                  <h3 className="font-display text-2xl font-semibold text-forest">
                    {destination.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-forest/70">
                    {destination.description}
                  </p>

                </div>
              </article>
            ))}
          </div>
          </Link>
        </div>
      </section>

      <section className="bg-cream px-5 py-15 sm:px-8 lg:px-16">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-12">
            <p className="text-sm flex justify-center font-semibold uppercase tracking-[0.2em] text-pretty"> Find Your Experience</p>

            <h2 className="mt-3 flex justify-center font-display text-3xl font-semibold text-forest sm:text-5xl">Explore Maharashtra</h2>

          </div>
          <div className="hide-scrollbar flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory">


            <Link
              href="/destinations?q=Heritage"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start sm:w-[320px] overflow-hidden rounded-2xl"
            >
              <img
                src="/images/Raigad Fort.png"
                alt="Maharashtra Heritage"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent">
                <div className="absolute bottom-0 p-5 text-white">
                  <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                    History & Culture
                  </p>
                  <h3 className="mt-2 font-display text-3xl font-semibold">Heritage</h3>
                  <p className="mt-2 text-sm leading-6 text-white/80">Explore ancient forts, historic caves and magnificent architecture.</p>
                  <span className="mt-5 inline-block text-sm font-semibold">Explore Places →</span>
                </div>
              </div>
            </Link>


            <Link
              href="/destinations?q=Hill%20station"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[320px]"
            >
              <img
                src="/images/Mahabaleshwar.png"
                alt="Maharashtra Hill Stations"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Mountains & Greenery
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Hill Stations
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Experience misty mountains, green valleys and peaceful escapes.
                </p>
                <span className="mt-5 inline-block text-sm font-semibold">
                  Explore Places →
                </span>
              </div>
            </Link>



            <Link
              href="/destinations?q=Coast"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[320px]"
            >
              <img
                src="/images/Tarkarli Beach.png"
                alt="Maharashtra Beaches"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Sun, Sand & Sea
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Beaches
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Discover peaceful coastlines, golden sands and beautiful blue waters.
                </p>
                <span className="mt-5 inline-block text-sm font-semibold">
                  Explore Places →
                </span>
              </div>
            </Link>


            <Link
              href="/destinations?q=Nature"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[320px]"
            >
              <img
                src="/images/Bhandardara.png"
                alt="Maharashtra Nature"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Nature & Adventure
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Nature
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Discover waterfalls, lakes, forests and breathtaking landscapes.
                </p>
                <span className="mt-5 inline-block text-sm font-semibold">
                  Explore Places →
                </span>
              </div>
            </Link>



            {/* Waterfalls */}
            <Link
              href="/destinations?q=Waterfall"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[320px]"
            >
              <img
                src="/images/Devkund Waterfall.png"
                alt="Waterfalls"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Refreshing Escapes
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Waterfalls
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Discover magnificent waterfalls surrounded by green forests.
                </p>
                <span className="mt-5 inline-block text-sm font-semibold">
                  Explore Places →
                </span>
              </div>
            </Link>


            <Link
              href="/destinations?q=Spiritual"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[320px]"
            >
              <img
                src="/images/Shirdi.png"
                alt="Spiritual Places"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Peace & Faith
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Spiritual
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Explore peaceful temples and spiritual destinations.
                </p>
                <span className="mt-5 inline-block text-sm font-semibold">
                  Explore Places →
                </span>
              </div>
            </Link>

            <Link
              href="/destinations?q=Nature"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[320px]"
            >
              <img
                src="/images/Lonar Lake.png"
                alt="Beautiful Lakes"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Calm & Beautiful
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Lakes
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Discover unique lakes and peaceful natural landscapes.
                </p>
                <span className="mt-5 inline-block text-sm font-semibold">
                  Explore Places →
                </span>
              </div>
            </Link>

            <Link
              href="/destinations?q=Coast"
              className="group relative h-[360px] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[320px]"
            >
              <img
                src="/images/Ganpatipule Beach.png"
                alt="Coastal Maharashtra"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-leaf">
                  Coastal Beauty
                </p>
                <h3 className="mt-2 font-display text-3xl font-semibold">
                  Coastal Towns
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Experience charming coastal towns and beautiful sea views.
                </p>
                <span className="mt-5 inline-block text-sm font-semibold">
                  Explore Places →
                </span>
              </div>
            </Link>

          </div>
        </div>
      </section>

    </main>
  );
}
