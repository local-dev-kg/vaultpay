export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>

      <section className="mt-6 rounded-lg border bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
            AJ
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Alex Johnson</h2>
            <p className="text-gray-500">alex.johnson@example.com</p>
            <p className="text-sm text-gray-400">Member since January 2022</p>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Account Settings</h2>
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <p className="font-medium text-gray-700">Email Notifications</p>
              <p className="text-sm text-gray-500">Receive transaction alerts via email</p>
            </div>
            <button className="rounded-full bg-blue-600 px-4 py-1 text-sm text-white">Enabled</button>
          </div>
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <p className="font-medium text-gray-700">Two-Factor Authentication</p>
              <p className="text-sm text-gray-500">Add an extra layer of security</p>
            </div>
            <a href="/profile/security" className="text-sm font-medium text-blue-600 hover:text-blue-800">Configure</a>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-700">Login History</p>
              <p className="text-sm text-gray-500">View recent sign-in activity</p>
            </div>
            <a href="/profile/sessions" className="text-sm font-medium text-blue-600 hover:text-blue-800">View</a>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-lg border bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Connected Accounts</h2>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">&#127974;</span>
              <p className="font-medium text-gray-700">Chase Checking ****4829</p>
            </div>
            <span className="text-sm text-green-600">Verified</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">&#128179;</span>
              <p className="font-medium text-gray-700">Visa Credit ****7712</p>
            </div>
            <span className="text-sm text-green-600">Verified</span>
          </div>
        </div>
      </section>
    </div>
  );
}
