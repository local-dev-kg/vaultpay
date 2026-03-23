export default function AdminPage() {
  const systemStatus = [
    { service: 'Payment Gateway', status: 'Operational', uptime: '99.98%' },
    { service: 'Auth Service', status: 'Operational', uptime: '99.95%' },
    { service: 'Notification Engine', status: 'Degraded', uptime: '97.20%' },
    { service: 'KYC Verification', status: 'Operational', uptime: '99.87%' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm font-medium text-gray-500">Total Users</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">12,847</p>
          <p className="mt-1 text-sm text-green-600">+3.2% from last month</p>
        </div>
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm font-medium text-gray-500">Active Today</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">1,294</p>
          <p className="mt-1 text-sm text-green-600">+12% from yesterday</p>
        </div>
        <div className="rounded-lg border bg-white p-6">
          <p className="text-sm font-medium text-gray-500">Revenue (MTD)</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">$847,291</p>
          <p className="mt-1 text-sm text-green-600">+8.1% from last month</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-gray-900">System Status</h2>
        <div className="mt-4 overflow-hidden rounded-lg border">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-sm font-medium text-gray-600">Service</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-600">Uptime</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {systemStatus.map((svc) => (
                <tr key={svc.service}>
                  <td className="px-4 py-3 text-sm text-gray-900">{svc.service}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                      svc.status === 'Operational'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {svc.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{svc.uptime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
