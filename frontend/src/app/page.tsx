export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <section className="text-center">
        <h1 className="text-5xl font-bold tracking-tight text-gray-900">
          Welcome to VaultPay
        </h1>
        <p className="mt-4 text-xl text-gray-600">
          The modern digital wallet for seamless payments and transfers
        </p>
        <a
          href="/dashboard"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-8 py-3 text-lg font-semibold text-white hover:bg-blue-700"
        >
          Get Started
        </a>
      </section>

      <section className="mt-20 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="rounded-xl border p-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <span className="text-2xl">&#9889;</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Instant Transfers</h3>
          <p className="mt-2 text-gray-600">Send money globally in seconds with zero fees on domestic transfers.</p>
        </div>
        <div className="rounded-xl border p-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <span className="text-2xl">&#128200;</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Smart Analytics</h3>
          <p className="mt-2 text-gray-600">Track your spending patterns with AI-powered insights and reports.</p>
        </div>
        <div className="rounded-xl border p-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
            <span className="text-2xl">&#128274;</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Bank-Grade Security</h3>
          <p className="mt-2 text-gray-600">256-bit encryption and multi-factor authentication protect every transaction.</p>
        </div>
      </section>
    </div>
  );
}
