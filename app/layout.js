import { Oswald, Inter, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const oswald = Oswald({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-oswald' });
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex-mono' });

export const metadata = {
  title: 'Find Your Students — Last-minute hospitality shifts, filled fast',
  description: 'Lyon hotels and restaurants post open shifts. Hospitality-school students claim them. Paid, rated, simple.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${oswald.variable} ${inter.variable} ${plexMono.variable} font-body`}>
        {children}
      </body>
    </html>
  );
}
