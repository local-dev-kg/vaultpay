import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'VaultPay - Digital Wallet',
  description: 'Secure digital wallet and payment platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="border-b bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <a href="/" className="text-xl font-bold text-blue-600">VaultPay</a>
            <div className="flex gap-4">
              <a href="/dashboard" className="text-gray-600 hover:text-blue-600">Dashboard</a>
              <a href="/transactions" className="text-gray-600 hover:text-blue-600">Transactions</a>
              <a href="/transfer" className="text-gray-600 hover:text-blue-600">Transfer</a>
              <a href="/profile" className="text-gray-600 hover:text-blue-600">Profile</a>
            </div>
          </div>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
