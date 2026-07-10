import './globals.css';
import { Poppins } from 'next/font/google';
import Providers from './providers';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

export const metadata = {
  title: 'Madariz International School - Admission Portal',
  description: 'Admission Management System for Madariz International School, Al Khobar, Saudi Arabia. Clean ERP workflow for student registrations, fee payments, entrance exam slot bookings, and course assignments.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.className} bg-gray-50 min-h-screen text-gray-900`} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
