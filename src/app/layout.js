import { DM_Sans, JetBrains_Mono, Inria_Serif } from "next/font/google";
import "./globals.css";
import WinterMode from "../components/WinterMode";
import BatteryMascot from "../components/BatteryMascot";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-jetbrains-mono",
});

const inriaSerif = Inria_Serif({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-inria-serif",
});

export const metadata = {
  title: "Fuzail Mansuri",
  description: "Fuzail's portfolio website",
};

const winterInitScript = `
  try {
    var saved = localStorage.getItem('winter-mode');
    var isWinter = saved !== 'off';
    document.documentElement.classList.toggle('dark', isWinter);
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', isWinter ? 'dark' : 'light');
  } catch (e) {}
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark light" />
        <script dangerouslySetInnerHTML={{ __html: winterInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${dmSans.variable} ${jetbrainsMono.variable} ${inriaSerif.variable} font-sans`}
        suppressHydrationWarning
      >
        <WinterMode />
        <BatteryMascot />
        {children}
      </body>
    </html>
  );
}
