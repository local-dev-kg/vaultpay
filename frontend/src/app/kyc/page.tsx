export default function KycPage() {
  const documents = [
    {
      title: 'Government-Issued ID',
      description: 'Passport, drivers license, or national ID card',
      status: 'Not uploaded',
      accepted: 'JPG, PNG, PDF (max 5MB)',
    },
    {
      title: 'Proof of Address',
      description: 'Utility bill, bank statement, or lease agreement dated within 3 months',
      status: 'Not uploaded',
      accepted: 'JPG, PNG, PDF (max 5MB)',
    },
    {
      title: 'Selfie Verification',
      description: 'A clear photo of yourself holding your ID document',
      status: 'Not uploaded',
      accepted: 'JPG, PNG (max 10MB)',
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900">KYC Verification</h1>
      <p className="mt-2 text-gray-600">
        Complete identity verification to unlock full account features including higher transfer limits and international payments.
      </p>

      <div className="mt-4 rounded-lg bg-yellow-50 border border-yellow-200 p-4">
        <p className="text-sm text-yellow-800">
          <span className="font-semibold">Verification pending:</span> Your account is limited to $500 daily transfers until KYC is complete.
        </p>
      </div>

      <div className="mt-8 space-y-6">
        {documents.map((doc) => (
          <div key={doc.title} className="rounded-lg border bg-white p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{doc.title}</h3>
                <p className="mt-1 text-sm text-gray-500">{doc.description}</p>
                <p className="mt-2 text-xs text-gray-400">Accepted formats: {doc.accepted}</p>
              </div>
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                {doc.status}
              </span>
            </div>
            <div className="mt-4">
              <label className="flex cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-6 hover:border-blue-400 hover:bg-blue-50">
                <div className="text-center">
                  <p className="text-sm font-medium text-blue-600">Click to upload</p>
                  <p className="mt-1 text-xs text-gray-400">or drag and drop</p>
                </div>
                <input type="file" className="hidden" />
              </label>
            </div>
          </div>
        ))}
      </div>

      <button className="mt-8 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700">
        Submit for Verification
      </button>
    </div>
  );
}
