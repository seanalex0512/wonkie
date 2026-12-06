import Script from "next/script";

// Google Analytics 4 — property "Wonkie". The measurement ID is public by design.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-96ZGXPYS35";

export default function Analytics() {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  );
}
