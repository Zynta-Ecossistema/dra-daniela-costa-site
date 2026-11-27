import Script from "next/script";

const GTM_ID = "GTM-WFKJMWK5";

export function GoogleTag() {
  return (
    <>
      {/* o evento gtm.js é o que dispara os acionadores de "Todas as páginas" no contêiner */}
      <Script id="gtm-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <Script id="gtm-src" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
    </>
  );
}
