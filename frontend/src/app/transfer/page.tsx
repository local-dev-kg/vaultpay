export default function TransferPage() {
  const recentRecipients = [
    { name: 'Sarah Mitchell', account: '****4821', avatar: 'SM' },
    { name: 'David Chen', account: '****7753', avatar: 'DC' },
    { name: 'Emma Rodriguez', account: '****3190', avatar: 'ER' },
  ];

  return (
    <div className="mx-auto max-w-2xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Transfer Money</h1>

      <form className="mt-6 space-y-6 rounded-lg border bg-white p-6">
        <div>
          <label htmlFor="recipient" className="block text-sm font-medium text-gray-700">
            Recipient
          </label>
          <input
            id="recipient"
            type="text"
            placeholder="Enter name, email, or account number"
            className="mt-1 w-full rounded-lg border px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
              Amount
            </label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-2 text-gray-500">$</span>
              <input
                id="amount"
                type="number"
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full rounded-lg border py-2 pl-8 pr-4 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label htmlFor="currency" className="block text-sm font-medium text-gray-700">
              Currency
            </label>
            <select
              id="currency"
              className="mt-1 w-full rounded-lg border px-4 py-2 text-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="USD">USD - US Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="GBP">GBP - British Pound</option>
              <option value="CAD">CAD - Canadian Dollar</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="note" className="block text-sm font-medium text-gray-700">
            Note (optional)
          </label>
          <textarea
            id="note"
            rows={2}
            placeholder="Add a message to the recipient"
            className="mt-1 w-full rounded-lg border px-4 py-2 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Send Transfer
        </button>
      </form>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900">Recent Recipients</h2>
        <div className="mt-4 flex gap-4">
          {recentRecipients.map((person) => (
            <button
              key={person.account}
              className="flex flex-col items-center rounded-lg border p-4 hover:border-blue-300 hover:bg-blue-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-bold text-gray-600">
                {person.avatar}
              </div>
              <p className="mt-2 text-sm font-medium text-gray-700">{person.name}</p>
              <p className="text-xs text-gray-400">{person.account}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
