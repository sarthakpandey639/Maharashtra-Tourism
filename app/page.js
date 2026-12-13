import Link from "next/link";
import destinations from "../data/destinations";
import MaharashtraMapLoader from "../components/MaharashtraMapLoader";
import Footer from "../components/Footer";

export default function HomePage() {
  const popularDestinations = [...destinations].filter(
    (destination) => destination?.name && destination?.slug && destination?.image
  )
    .sort((a, b) => (b.visits ?? 0) - (a.visits ?? 0))
    .slice(0, 6);
  return (
    <>
      <main>
        {/* Continuous Background for Hero + Discover Maharashtra */}
        {/* Continuous Video Background for Hero + Discover Maharashtra */}
        <div className="hero-backdrop relative -mt-20 text-white">

          {/* Background Video */}
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 z-0 h-full w-full object-cover"
          >
            <source
              src="/images/MAHAR.mp4"
              type="video/mp4"
            />
          </video>

          {/* Dark Gradient Overlay */}
          <div className="hero-video-overlay pointer-events-none absolute inset-0 z-0" />
          {/* Hero Section */}
          <section className="relative z-10 flex min-h-[85vh] items-center pt-20">

            <div className="mx-auto w-full max-w-[1440px] px-6 pb-10 pt-10 sm:px-10 lg:px-16">
              <div className="max-w-3xl">

                <p className="absolute border border-white/40 right-1 top-[28%] z-20 -translate-y-1/2 rounded-l-xl bg-black/30 py-2 pl-5 pr-0 text-right text-xl font-semibold tracking-wider text-white drop-shadow-lg backdrop-blur-xl lg:text-3xl">
                  Maharashtra
                </p>

                <p className="mt-36 mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm tracking-wide text-white/90 backdrop-blur">
                  <span className="h-2 w-2 rounded-full bg-leaf" />
                  A journey through India's heartland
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

            {/* Discover Badge */}
            <div className="absolute bottom-5 right-8 hidden rounded-2xl border border-white/25 bg-black/20 px-5 py-4 text-right text-white backdrop-blur-sm lg:block">
              <p className="text-xs uppercase tracking-[0.2em] text-white/70">
                Discover
              </p>
              <p className="mt-1 text-xl">Maharashtra, your way</p>
            </div>

          </section>

          {/* Discover Maharashtra Section */}
          <section className="relative z-10 overflow-hidden px-6 pb-20 pt-8 sm:px-10 lg:px-20">

            {/* Dark overlay for readability */}

            <div className="relative z-10 mx-auto max-w-7xl">

              <div className="mb-10 text-center">
                <p className="mt-10 mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-white">
                  Discover Maharashtra
                </p>

                <p className="mx-auto mt-3 max-w-2xl text-white">
                  A land of historic forts, beautiful coastlines, rich heritage
                  and diverse landscapes.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

                {/* Districts */}
                <Link
                  href="/?mapHighlight=districts#maharashtra-map"
                  className="group rounded-2xl border border-white/10 bg-black/5 p-8 text-center backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-leaf/50 hover:bg-white/10"
                >
                  <div className="mb-4 text-4xl">🗺️</div>
                  <h3 className="font-display text-4xl font-bold text-leaf">36</h3>
                  <p className="mt-3 text-lg font-semibold text-white">Districts</p>
                  <p className="mt-2 text-sm leading-6 text-white/70">
                    Explore the diversity of Maharashtra across its districts.
                  </p>
                </Link>

                {/* Historic Forts */}
                <Link
                  href="/destinations?type=forts"
                  className="group rounded-2xl border border-white/10 bg-black/5 p-8 text-center backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-leaf/50 hover:bg-white/10"
                >
                  <div className="mb-4 text-4xl">🏰</div>
                  <h3 className="font-display text-4xl font-bold text-leaf">350+</h3>
                  <p className="mt-3 text-lg font-semibold text-white">Historic Forts</p>
                  <p className="mt-2 text-sm leading-6 text-white/70">
                    Discover the legacy of Maratha history and architecture.
                  </p>
                </Link>

                {/* UNESCO */}
                <Link
                  href="/destinations?type=unesco"
                  className="group rounded-2xl border border-white/10 bg-black/5 p-8 text-center backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-leaf/50 hover:bg-white/10"
                >
                  <div className="mb-4 text-4xl">🏛️</div>
                  <h3 className="font-display text-4xl font-bold text-leaf">5</h3>
                  <p className="mt-3 text-[17.5px] font-semibold text-white">
                    UNESCO World Heritage Sites
                  </p>
                  <p className="mt-2 text-sm leading-6 text-white/70">
                    Experience globally recognized cultural and natural heritage.
                  </p>
                </Link>

                {/* Coastline */}
                <Link
                  href="/?mapHighlight=coast#maharashtra-map"
                  className="group rounded-2xl border border-white/10 bg-black/5 p-8 text-center backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-leaf/50 hover:bg-white/10"
                >
                  <div className="mb-4 text-4xl">🌊</div>
                  <h3 className="font-display text-4xl font-bold text-leaf">
                    720+ km
                  </h3>
                  <p className="mt-3 text-lg font-semibold text-white">Coastline</p>
                  <p className="mt-2 text-sm leading-6 text-white/70">
                    Enjoy scenic beaches and beautiful Konkan coastal landscapes.
                  </p>
                </Link>

              </div>
            </div>
          </section>

        </div>

        <section className="bg-cream/70 px-6 py-16 sm:px-10 lg:px-15">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10">
              <p className="mb-2 ml-1 font-semibold uppercase tracking-widest text-forest">Explore the State</p>
              <h2 className=" font-display text-3xl font-bold text-forest sm:text-4xl">Maharashtra a Glance</h2>
              <p className="mt-3 text-lg text-forest/70"></p>
            </div>
            <div className=" hide-scrollbar flex sanp-x snap-mandatory gap-5 overflow-x-auto pb-6">

              <Link href="/destinations?category=Forts" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Pratapgad Fort.png" alt="Forts" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">350+</span>
                  <h3 className="font-display text-2xl font-bold text-white">Forts</h3>
                </div>
              </Link>

              {/* Caves */}
              <Link href="/destinations?category=Caves" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/caves.png" alt="Caves" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Ajanta & Ellora</span>
                  <h3 className="font-display text-2xl font-bold text-white">Caves</h3>
                </div>
              </Link>

              {/* Heritage */}
              <Link href="	/destinations?category=Heritage" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Heritage.png" alt="Heritage" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Historic Places</span>
                  <h3 className="font-display text-2xl font-bold text-white">Heritage</h3>
                </div>
              </Link>

              {/* Wildlife */}
              <Link href="/destinations?category=Wildlife" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Wildlife.png" alt="Wildlife" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">National Parks</span>
                  <h3 className="font-display text-2xl font-bold text-white">Wildlife</h3>
                </div>
              </Link>

              {/* Hill Stations */}
              <Link href="/destinations?category=Hill%20Stations" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Hill Stations.png" alt="Hill Stations" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Scenic Getaways</span>
                  <h3 className="font-display text-2xl font-bold text-white">Hill Stations</h3>
                </div>
              </Link>

              {/* Festivals */}
              <Link href="/destinations?category=Festivals" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Festivals.png" alt="Festivals" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Colorful Celebrations</span>
                  <h3 className="font-display text-2xl font-bold text-white">Festivals</h3>
                </div>
              </Link>

              {/* Culture */}
              <Link href="destinations?category=Culture" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Culture.png" alt="Culture" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Art & Traditions</span>
                  <h3 className="font-display text-2xl font-bold text-white">Culture</h3>
                </div>
              </Link>

              {/* Food */}
              <Link href="/destinations?category=Food" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Food.png" alt="Food" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Local Flavours</span>
                  <h3 className="font-display text-2xl font-bold text-white">Food</h3>
                </div>
              </Link>

              {/* Spiritual */}
              <Link href="/destinations?category=Spiritual" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Shirdi.png" alt="Spiritual" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Sacred Places</span>
                  <h3 className="font-display text-2xl font-bold text-white">Spiritual</h3>
                </div>
              </Link>

              {/* Big Cities */}
              <Link href="/destinations?category=Big%20Cities" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Big Cities.png" alt="Big Cities" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Mumbai • Pune • Nagpur • Nashik</span>
                  <h3 className="font-display text-2xl font-bold text-white">Big Cities</h3>
                </div>
              </Link>

              <Link href="/destinations?category=Lakes" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Lonar Lake.png" alt="Lonar Lake" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Lonar Lake</span>
                  <h3 className="font-display text-2xl font-bold text-white">Lakes</h3>
                </div>
              </Link>

              <Link href="/destinations?category=Beaches" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Tarkarli Beach.png" alt="Tarkarli Beach" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Tarkarli Beach</span>
                  <h3 className="font-display text-2xl font-bold text-white">Beaches</h3>
                </div>
              </Link>

              <Link href="/destinations?category=Nature" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Bhandardara.png" alt="Bhandardara" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Bhandardara</span>
                  <h3 className="font-display text-2xl font-bold text-white">Nature</h3>
                </div>
              </Link>

              <Link href="/destinations?category=Coastal%20Town" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/Coastal.png" alt="Coastal" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Marine Lines</span>
                  <h3 className="font-display text-2xl font-bold text-white">Coastal Town</h3>
                </div>
              </Link>


              <Link href="/destinations?category=Museums" className="group relative h-[350px] w-[240px] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[280px]">
                <img src="/images/museums.png" alt="museums" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5">
                  <span className="mb-2 block text-sm font-semibold text-leaf">Marine Lines</span>
                  <h3 className="font-display text-2xl font-bold text-white">Museums</h3>
                </div>
              </Link>


            </div>
          </div>

        </section>

        <section className="bg-cream px-5 py-5 sm:px-8 lg:px-16">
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


            <div className=" grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {popularDestinations.map((destination, index) => (
                <Link
                  key={destination.slug}
                  href={`/destinations/${encodeURIComponent(destination.slug)}`}
                  className="group block overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <article>
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={`/images/${encodeURIComponent(destination.image)}`}
                        alt={destination.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                      />

                      <span className="absolute top-4 left-4 rounded-full bg-forest/85 px-3 py-1 text-xs font-semibold text-white">
                        #{index + 1} popular
                      </span>

                      <span className="absolute bottom-4 left-4 rounded-full bg-forest/90 px-3 py-1 text-xs font-semibold text-white">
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
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-cream px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto max-w-7xl">

            <div className="mb-8">
              <p className="ml-1 mb-2 font-semibold uppercase tracking-widest text-forest">
                Explore Maharashtra
              </p>

              <h2 className="font-display text-3xl font-bold text-forest sm:text-4xl">
                Explore Maharashtra on Map
              </h2>

              <p className="mt-3 max-w-2xl text-gray-600">
                Discover Maharashtra's destinations, cities, natural
                attractions and cultural heritage.
              </p>
            </div>

            <div id="maharashtra-map">
              <MaharashtraMapLoader />
            </div>

          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
