import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

const SITE = "https://www.victorweb.org";
const TITLE = "victor, full-stack developer for apps, websites and AI agents";
const DESCRIPTION =
  "Full-stack developer. Web apps, mobile apps, websites and AI agents built from scratch, and AI-built apps fixed and launched: App Store submissions, Stripe billing and migrations.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "victor",
  authors: [{ name: "Victor Nweze", url: SITE }],
  creator: "Victor Nweze",
  keywords: [
    "full-stack developer",
    "web app developer",
    "mobile app developer",
    "AI agent developer",
    "Lovable developer",
    "Base44 developer",
    "Replit developer",
    "App Store publishing",
    "Supabase",
    "Next.js",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description:
      "I build and ship web apps, mobile apps, websites and AI agents. App Store, Stripe billing, migrations and automation.",
    type: "website",
    url: SITE,
    siteName: "victor",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "I build and ship web apps, mobile apps, websites and AI agents. See the live projects.",
    creator: "@Vedrix14",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: "victor",
      alternateName: ["Victor Nweze", "victorweb.org"],
      description: DESCRIPTION,
    },
    {
      "@type": "Person",
      "@id": `${SITE}/#person`,
      name: "Victor Nweze",
      alternateName: "victor",
      url: SITE,
      jobTitle: "Full-stack developer",
      description: DESCRIPTION,
      knowsAbout: [
        "Web app development",
        "Mobile app development",
        "AI agents",
        "Next.js",
        "React",
        "Supabase",
        "App Store and Google Play publishing",
      ],
      sameAs: ["https://x.com/Vedrix14", "https://www.fiverr.com/vedrixappz"],
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f2f4ef",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* First visit in a tab plays the intro; later page loads skip it. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(!sessionStorage.getItem('v-intro')){sessionStorage.setItem('v-intro','1');document.documentElement.classList.add('first')}}catch(e){}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
