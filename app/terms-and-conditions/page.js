export const metadata = {
  title: "Terms & Conditions | Maharashtra Tourism",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-cream px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="font-display text-4xl font-semibold text-forest">
          Terms & Conditions
        </h1>

        <p className="mt-3 text-forest/60">
          Last updated: December 2026
        </p>

        <div className="mt-8 space-y-6 leading-7 text-forest/80">
          <section>
            <h2 className="text-xl font-semibold text-forest">1. Acceptance of Terms</h2>
            <p>By accessing and using Maharashtra Tourism, you agree to these terms and conditions.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-forest">2. Website Information</h2>
            <p>Destination descriptions, images and other information are provided for general informational purposes. Please verify important travel details before planning your visit.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-forest">3. Acceptable Use</h2>
            <p>Users must not misuse the website, attempt unauthorized access or interfere with its operation.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-forest">4. External Links</h2>
            <p>The website may contain links to external websites. We are not responsible for their content or policies.</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-forest">5. Changes to Terms</h2>
            <p>We may update these terms when necessary. Updated terms will be published on this page.</p>
          </section>
        </div>
      </div>
    </main>
  );
}