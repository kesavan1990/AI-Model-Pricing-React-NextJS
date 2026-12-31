import './tailwind.css';
import '../css/styles.css';
import { ThemeProvider } from '../context/ThemeContext';
import { PricingProvider } from '../context/PricingContext';
import { WorkloadProvider } from '../context/WorkloadContext';
import { ThemeInit } from '../components/ThemeInit';
import { NavigationProgress } from '../components/NavigationProgress';
import { PwaRegister } from '../components/PwaRegister';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const metadata = {
  title: 'AI Model Pricing & FinOps Calculator',
  description: 'Independent AI model pricing calculator, intelligence benchmarks, and enterprise FinOps TCO estimator.',
  manifest: `${basePath}/manifest.json`,
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'AI FinOps',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0891b2',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><text y='.9em' font-size='24'>🤖</text></svg>"
          type="image/svg+xml"
        />
      </head>
      <body>
        <ThemeInit />
        <PwaRegister />
        <NavigationProgress />
        <ThemeProvider>
          <PricingProvider>
            <WorkloadProvider>{children}</WorkloadProvider>
          </PricingProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
