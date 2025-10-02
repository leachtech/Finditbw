import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'product';
  adData?: {
    title: string;
    price: string;
    location: string;
    description: string;
    image: string;
  };
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'FinditBW - Find Anything in Botswana 🇧🇼',
  description = 'Find anything in Botswana - cars, houses, jobs, electronics, services and more. Free ads forever with cross-platform sharing.',
  image = 'https://finditbw.com/og-image.jpg',
  url = 'https://finditbw.com',
  type = 'website',
  adData,
}) => {
  const fullTitle = adData ? `${adData.title} - ${adData.price} | FinditBW` : title;
  const fullDescription = adData 
    ? `${adData.description} - ${adData.price} in ${adData.location}. Find more deals on FinditBW!`
    : description;
  const fullImage = adData?.image || image;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={fullDescription} />
      <meta name="keywords" content="Botswana, classified ads, cars, houses, jobs, electronics, services, free ads, Gaborone, Francistown, Maun" />
      <meta name="author" content="FinditBW" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={fullDescription} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content="FinditBW" />
      <meta property="og:locale" content="en_BW" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={fullDescription} />
      <meta name="twitter:image" content={fullImage} />
      <meta name="twitter:site" content="@finditbw" />
      <meta name="twitter:creator" content="@finditbw" />

      {/* WhatsApp */}
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:alt" content={adData ? `${adData.title} - ${adData.price}` : 'FinditBW - Find Anything in Botswana'} />

      {/* Additional Meta Tags */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
      <meta name="theme-color" content="#3b82f6" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="FinditBW" />
      <meta name="msapplication-TileColor" content="#3b82f6" />
      <meta name="msapplication-tap-highlight" content="no" />

      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": adData ? "Product" : "WebSite",
          "name": fullTitle,
          "description": fullDescription,
          "url": url,
          "image": fullImage,
          ...(adData ? {
            "offers": {
              "@type": "Offer",
              "price": adData.price,
              "priceCurrency": "BWP",
              "availability": "https://schema.org/InStock"
            },
            "brand": {
              "@type": "Brand",
              "name": "FinditBW"
            }
          } : {
            "potentialAction": {
              "@type": "SearchAction",
              "target": {
                "@type": "EntryPoint",
                "urlTemplate": "https://finditbw.com/search?q={search_term_string}"
              },
              "query-input": "required name=search_term_string"
            }
          })
        })}
      </script>

      {/* Additional SEO Tags */}
      <meta name="geo.region" content="BW" />
      <meta name="geo.country" content="Botswana" />
      <meta name="geo.placename" content="Botswana" />
      <meta name="language" content="en" />
      <meta name="revisit-after" content="1 days" />
      <meta name="distribution" content="global" />
      <meta name="rating" content="general" />
    </Helmet>
  );
};

export default SEOHead;
