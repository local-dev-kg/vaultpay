export default function DashboardPage() {
  const recentActivity = [
    { id: 'txn-4821', description: 'Payment to Netflix', amount: '-$15.99', date: 'Mar 22, 2024', status: 'Completed' },
    { id: 'txn-4820', description: 'Received from Sarah M.', amount: '+$250.00', date: 'Mar 21, 2024', status: 'Completed' },
    { id: 'txn-4819', description: 'Transfer to Savings', amount: '-$500.00', date: 'Mar 20, 2024', status: 'Completed' },
    { id: 'txn-4818', description: 'Refund from Amazon', amount: '+$42.50', date: 'Mar 19, 2024', status: 'Pending' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      <div className="mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-blue-800 p-8 text-white">
        <p className="text-sm font-medium uppercase tracking-wide opacity-80">Available Balance</p>
        <p className="mt-2 text-4xl font-bold">$24,851.00</p>
        <p className="mt-1 text-sm opacity-70">Account ending in 4829</p>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <a href="/transfer" className="rounded-lg border p-4 text-center hover:border-blue-300 hover:bg-blue-50">
          <span className="text-2xl">&#128176;</span>
          <p className="mt-2 text-sm font-medium text-gray-700">Send Money</p>
        </a>
        <button className="rounded-lg border p-4 text-center hover:border-green-300 hover:bg-green-50">
          <span className="text-2xl">&#128229;</span>
          <p className="mt-2 text-sm font-medium text-gray-700">Request</p>
        </button>
        <button className="rounded-lg border p-4 text-center hover:border-purple-300 hover:bg-purple-50">
          <span className="text-2xl">&#43;</span>
          <p className="mt-2 text-sm font-medium text-gray-700">Top Up</p>
        </button>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
        <div className="mt-4 divide-y rounded-lg border">
          {recentActivity.map((txn) => (
            <div key={txn.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="font-medium text-gray-900">{txn.description}</p>
                <p className="text-sm text-gray-500">{txn.date}</p>
              </div>
              <div className="text-right">
                <p className={`font-semibold ${txn.amount.startsWith('+') ? 'text-green-600' : 'text-gray-900'}`}>
                  {txn.amount}
                </p>
                <p className="text-xs text-gray-400">{txn.status}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
