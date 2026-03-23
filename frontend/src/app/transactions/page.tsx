export default function TransactionsPage() {
  const transactions = [
    { id: 'TXN-20240322-001', date: 'Mar 22, 2024', description: 'Payment to Netflix Inc.', amount: '-$15.99', status: 'Completed', type: 'Payment' },
    { id: 'TXN-20240321-003', date: 'Mar 21, 2024', description: 'Received from Sarah Mitchell', amount: '+$250.00', status: 'Completed', type: 'Transfer' },
    { id: 'TXN-20240320-007', date: 'Mar 20, 2024', description: 'Transfer to Savings Account', amount: '-$500.00', status: 'Completed', type: 'Transfer' },
    { id: 'TXN-20240319-002', date: 'Mar 19, 2024', description: 'Refund from Amazon.com', amount: '+$42.50', status: 'Pending', type: 'Refund' },
    { id: 'TXN-20240318-005', date: 'Mar 18, 2024', description: 'Subscription - Spotify Premium', amount: '-$9.99', status: 'Completed', type: 'Payment' },
    { id: 'TXN-20240317-011', date: 'Mar 17, 2024', description: 'Direct Deposit - Acme Corp', amount: '+$3,450.00', status: 'Completed', type: 'Deposit' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Transaction History</h1>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <select className="rounded-lg border px-3 py-2 text-sm text-gray-700">
          <option>All Types</option>
          <option>Payments</option>
          <option>Transfers</option>
          <option>Deposits</option>
          <option>Refunds</option>
        </select>
        <select className="rounded-lg border px-3 py-2 text-sm text-gray-700">
          <option>All Statuses</option>
          <option>Completed</option>
          <option>Pending</option>
          <option>Failed</option>
        </select>
        <input
          type="date"
          className="rounded-lg border px-3 py-2 text-sm text-gray-700"
          defaultValue="2024-03-01"
        />
        <span className="text-sm text-gray-500">to</span>
        <input
          type="date"
          className="rounded-lg border px-3 py-2 text-sm text-gray-700"
          defaultValue="2024-03-22"
        />
      </div>

      <div className="mt-6 overflow-hidden rounded-lg border">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-sm font-medium text-gray-600">Date</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-600">Description</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-600">Type</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-600">Amount</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {transactions.map((txn) => (
              <tr key={txn.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-600">{txn.date}</td>
                <td className="px-4 py-3 text-sm text-gray-900">{txn.description}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">{txn.type}</span>
                </td>
                <td className={`px-4 py-3 text-sm font-medium ${txn.amount.startsWith('+') ? 'text-green-600' : 'text-gray-900'}`}>
                  {txn.amount}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                    txn.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {txn.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
