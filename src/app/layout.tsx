import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: {
    default: "Top Parfum | Perfumes Premium Online",
    template: "%s | Top Parfum",
  },
  description: "Descubra os melhores perfumes premium. Importados, nacionais e exclusivos com entrega para todo o Brasil.",
  keywords: ["perfumes", "fragrâncias", "perfumes importados", "perfumes premium", "top parfum"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://topparfum.com.br",
    siteName: "Top Parfum",
    title: "Top Parfum | Perfumes Premium Online",
    description: "Descubra os melhores perfumes premium com entrega para todo o Brasil.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Top Parfum | Perfumes Premium Online",
    description: "Descubra os melhores perfumes premium com entrega para todo o Brasil.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        {process.env.NEXT_PUBLIC_GA4_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA4_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA4_ID}');
                `,
              }}
            />
          </>
        )}
        {process.env.NEXT_PUBLIC_META_PIXEL_ID && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
                n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
                document,'script','https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${process.env.NEXT_PUBLIC_META_PIXEL_ID}');
                fbq('track', 'PageView');
              `,
            }}
          />
        )}
      </head>
      <body className="antialiased bg-[#0d0d0d] text-gray-100">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1a1a1a",
              color: "#f0f0f0",
              border: "1px solid #2a2a2a",
            },
            success: {
              iconTheme: { primary: "#f0b429", secondary: "#0d0d0d" },
            },
          }}
        />
      </body>
    </html>
  );
}
