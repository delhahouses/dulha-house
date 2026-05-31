import React, { useEffect } from 'react';
import { useStore } from '../context/StoreContext';

export const SEOHelper: React.FC = () => {
  const { currentPath, products, categories, layout } = useStore();

  useEffect(() => {
    // 1. Establish URLs dynamically to support all dev, pre-production and shared domain environments
    const baseOrigin = window.location.origin;
    const currentUrl = `${baseOrigin}${currentPath}`;

    // 2. Default Values
    let title = 'DULHA HOUSE | Handcrafted Designer Sherwanis & Prince Coats Lahore';
    let description = 'Enter Naqi Arcade\'s legendary South Asian designer boutique. Premium custom sherwanis, bespoke prince coats, waistcoats, and wedding footwear crafted in raw Banarasi silks.';
    let keywords = 'Sherwani Lahore, Prince Coat Pakistan, Dulha House, Designer Sherwani, Bespoke Groom Wear Naqi Arcade, Pakistani Groom Fashion';
    let ogImage = 'https://res.cloudinary.com/djethfgry/image/upload/v1779305260/DH_Cosmetics_Complete_Commercial_Storyboard_6_hgxglb.jpg';
    let ogType = 'website';
    let robots = 'index, follow';
    let jsonLdSchema: any = null;

    // 3. Main Brand Information for Schema Markup matching Naqi Arcade boutique
    const brandOrgSchema = {
      '@context': 'https://schema.org',
      '@type': 'ClothingStore',
      '@id': `${baseOrigin}/#store`,
      'name': 'DULHA HOUSE',
      'alternateName': 'Dulha House Atelier Mall Road',
      'url': baseOrigin,
      'logo': 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=200',
      'image': 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200',
      'description': 'Pioneering bespoke South Asian wedding designer groom wear since 1992. Intricately tailoring raw Banarasi silks, luxurious micro-velvets, and premium hand embroidery.',
      'telephone': '+923177500221',
      'email': 'dulhahouseo2@gmail.com',
      'priceRange': '$$$$',
      'address': {
        '@type': 'PostalAddress',
        'streetAddress': 'DULHA HOUSE, 30-G Naqi Arcade, 71 The Mall Road',
        'addressLocality': 'Lahore',
        'addressRegion': 'Punjab',
        'postalCode': '54000',
        'addressCountry': 'PK'
      },
      'geo': {
        '@type': 'GeoCoordinates',
        'latitude': '31.5657',
        'longitude': '74.3142'
      },
      'openingHoursSpecification': [
        {
          '@type': 'OpeningHoursSpecification',
          'dayOfWeek': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          'opens': '11:30',
          'closes': '21:30'
        }
      ],
      'sameAs': [
        'https://www.instagram.com/dulhahouse',
        'https://www.pinterest.com/dulhahouse',
        'https://www.facebook.com/dulhahouse'
      ]
    };

    // 4. Match URL Path dynamically to set professional metadata
    if (currentPath === '/') {
      // Home Page
      title = 'DULHA HOUSE | Handcrafted Designer Sherwanis & Prince Coats Lahore';
      description = layout?.homeIntro?.title 
        ? `${layout.homeIntro.title} - ${layout.homeIntro.subtitle}` 
        : 'Enter Naqi Arcade\'s legendary South Asian designer boutique. Premium custom sherwanis, bespoke prince coats, waistcoats, and wedding footwear designed by Mr. Faizan & Dawood Bhai.';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          brandOrgSchema,
          {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            '@id': `${baseOrigin}/#website`,
            'url': baseOrigin,
            'name': 'DULHA HOUSE',
            'description': 'Handcrafted Luxury Sherwanis and Groom Suits in Lahore',
            'publisher': { '@id': `${baseOrigin}/#store` },
            'potentialAction': {
              '@type': 'SearchAction',
              'target': {
                '@type': 'EntryPoint',
                'urlTemplate': `${baseOrigin}/?search={search_term_string}`
              },
              'query-input': 'required name=search_term_string'
            }
          }
        ]
      };
    } else if (currentPath === '/bespoke') {
      // Bespoke Sizing Page
      title = 'Bespoke Groom Sizing & Tailoring Calibration | DULHA HOUSE';
      description = layout?.bespokePage?.description || 'Coordinate your wedding patterns with Dawood Bhai. Discover our guided WhatsApp/Zoom video measurement system, premium fabric selections, and global express DHL delivery.';
      keywords = 'Bespoke Sherwani tailoring, online size calibration Pakistan, custom groom suit, video tailoring call, Naqi Arcade drapers';
      ogImage = 'https://images.unsplash.com/photo-1593030103066-0093718efeb9?auto=format&fit=crop&q=80&w=1200';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': baseOrigin },
              { '@type': 'ListItem', 'position': 2, 'name': 'Bespoke Fittings', 'item': currentUrl }
            ]
          },
          {
            '@type': 'Service',
            'provider': { '@id': `${baseOrigin}/#store` },
            'name': 'Guided Bespoke Groom Sizing Call',
            'description': description,
            'areaServed': 'Worldwide',
            'serviceType': 'Custom Atelier tailoring and fitting calibration'
          }
        ]
      };
    } else if (currentPath === '/client-diary') {
      // Client Diaries Page
      title = 'The Dulha House Diaries | Real Weddings & Groom Reviews';
      description = layout?.clientDiaryPage?.description || 'Explore verified wedding histories of grooms around the world wearing DULHA HOUSE ensembles. Detailed reviews of fitting precision, textiles, and expert tailoring.';
      keywords = 'Dulha House Reviews, wedding client feedback, authentic groom testimonials, Lahore sherwani customer ratings';
      ogImage = 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=1200';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': baseOrigin },
              { '@type': 'ListItem', 'position': 2, 'name': 'Client Diaries', 'item': currentUrl }
            ]
          },
          {
            '@type': 'CollectionPage',
            'name': 'The Dulha House Wedding Diaries',
            'description': description,
            'publisher': { '@id': `${baseOrigin}/#store` }
          }
        ]
      };
    } else if (currentPath === '/contact') {
      // Contact Page
      title = 'Visit Our Mall Road Atelier | DULHA HOUSE Lahore';
      description = layout?.contactPage?.description || 'Get in touch with Mr. Faizan & Dawood Bhai inside Naqi Arcade, Mall Road Lahore. Handcrafting customized silhouettes with free global shipping and fit guarantees.';
      keywords = 'Dulha House Contact, Mall Road Lahore Store, Sherwani Shop Map Lahore, Address Naqi Arcade, WhatsApp Tailor Pakistan';
      ogImage = 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=1200';
      
      // FAQ schema for typical contact inquiry queries
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': baseOrigin },
              { '@type': 'ListItem', 'position': 2, 'name': 'Contact Atelier', 'item': currentUrl }
            ]
          },
          {
            '@type': 'ContactPage',
            'name': 'Contact & Fitting Reservoirs',
            'description': description,
            'mainEntity': brandOrgSchema
          },
          {
            '@type': 'FAQPage',
            'mainEntity': [
              {
                '@type': 'Question',
                'name': 'How long does a bespoke handcrafted sherwani take to construct?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Bespoke designs with complex zardozi or tilla hand embroideries require between 25 and 35 calendar days to manufacture cleanly. Fast track emergency options can be requested within 15 to 20 days with priority artisan allocations.'
                }
              },
              {
                '@type': 'Question',
                'name': 'How does remote video size calibration coordinate?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'You book a private video call (via Zoom or WhatsApp) coordinated directly with Dawood Bhai. We examine as you wrap standard measurement tapes over lightweight attire, tracking chest, shoulders, waist, and sleeves to record an immaculate physical draft.'
                }
              },
              {
                '@type': 'Question',
                'name': 'Do you deliver wedding orders globally?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Yes! We ship worldwide completely free of shipping fees to USA, Canada, United Kingdom, Europe, UAE, and Australia, delivering secure door-to-door priorities using DHL Express and FedEx.'
                }
              }
            ]
          }
        ]
      };
    } else if (currentPath === '/about') {
      // About Page
      title = 'Our Heritage Story Since 2004 | DULHA HOUSE';
      description = layout?.aboutPage?.description || 'A family legacy of master drapers, cutters, and handcraft weavers since 2004 inside Mall Road Lahore. Discover how we construct royal weight fabrics and premium fits.';
      keywords = 'Atelier Legacy Lahore, traditional tailors Pakistan, Dulha House family craft, Naqi Arcade weaving history';
      ogImage = 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&q=80&w=1200';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': baseOrigin },
              { '@type': 'ListItem', 'position': 2, 'name': 'Our Story', 'item': currentUrl }
            ]
          },
          {
            '@type': 'AboutPage',
            'name': 'Legacy of Masterfits & Needle-work drapers',
            'description': description,
            'mainEntity': {
              '@type': 'Organization',
              'name': 'DULHA HOUSE',
              'foundingDate': '2004',
              'founder': {
                '@type': 'Person',
                'name': 'Mr. Faizan'
              }
            }
          }
        ]
      };
    } else if (currentPath === '/brand-sense') {
      // Brand Sense
      title = 'Our Brand Sense & Scented Crafts | DULHA HOUSE';
      description = layout?.brandSensePage?.description || 'Experience the five senses of luxury South Asian grooming at Dulha House. Premium metallic kora dabka wire weights, natural Banarasi silk drapes, and flawless structural posture drapers.';
      keywords = 'Tactile tailoring weight, raw silk finishes, luxury Pakistani drapers, imperial chest stance padding, Dawood Bhai cutters';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': baseOrigin },
              { '@type': 'ListItem', 'position': 2, 'name': 'Brand Sense', 'item': currentUrl }
            ]
          },
          {
            '@type': 'WebPage',
            'name': 'Philosophy of Premium Tailoring Senses',
            'description': description
          }
        ]
      };
    } else if (currentPath === '/events') {
      // Festive Campaigns
      title = 'Holiday Campaigns & Festive Groom Collections | DULHA HOUSE';
      description = 'Seize our celebratory sales events, seasonal discount codes, and special campaigns commemorating Pakistani national holidays and global wedding seasons.';
      keywords = 'Holiday discount sherwani, Pakistan day promotion, Groom discounts Lahore, Eid sale prince coat';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': baseOrigin },
              { '@type': 'ListItem', 'position': 2, 'name': 'Campaigns', 'item': currentUrl }
            ]
          },
          {
            '@type': 'CollectionPage',
            'name': 'Celebration Sales & Holiday Campaigns',
            'description': description
          }
        ]
      };
    } else if (currentPath === '/lucky-draw') {
      // Lucky Draw Game
      title = '🎉 Naqi Arcade Luxury Giveaways & Lucky Draw | DULHA HOUSE';
      description = 'Participate in the legendary Dulha House Lucky Draw for a chance to win hand-stitched groom outfits, luxury silk waistcoats, accessories, or discount coupons.';
      keywords = 'Dulha House lucky draw, Easypaisa wedding giveaway, Naqi Arcade raffle';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        'name': 'Grooms Luxury Lucky Draw Giveaways',
        'description': description,
        'url': currentUrl
      };
    } else if (currentPath === '/privacy-policy') {
      title = 'Data Confidentiality & Privacy Policy | DULHA HOUSE';
      description = 'Your body sizing parameters, contact details, and custom designs are secured under private groom catalogues. Read our privacy commitment.';
    } else if (currentPath === '/shipping-returns') {
      title = 'Worldwide Free Shipping & Alteration Protection | DULHA HOUSE';
      description = 'DULHA HOUSE delivers globally with premium DHL/FedEx Express shipping. Every order includes specialized video fit alignment checks and alteration insurance.';
      
      jsonLdSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': [
          {
            '@type': 'Question',
            'name': 'What happens if the custom-made Sherwani does not fit perfectly upon courier delivery?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'We secure your order with fitting insurance: we provide dynamic remote video support to diagnose coordinates, reimburse local tailor reconstruction alterations up to an agreed amount, or organize complimentary return shipping back to Naqi Arcade for master artisan calibrations.'
            }
          },
          {
            '@type': 'Question',
            'name': 'How long does shipment courier transit take to USA or UK?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Transit takes just 3 to 5 business days using prioritized DHL Express or FedEx priorities once your handcrafted wedding outfit resolves final QC checks.'
            }
          }
        ]
      };
    } else if (currentPath === '/terms-of-service') {
      title = 'Atelier Terms of Service | DULHA HOUSE';
      description = 'Review the merchant terms, manual embroidery variation protocols, custom pattern responsibilities, and shipping guidelines for DULHA HOUSE.';
    } else if (currentPath === '/track-order') {
      title = 'Bespoke Sizing Queue & Order Tracking | DULHA HOUSE';
      description = 'Monitor the exact real-time drafting, cutting, hand embroidery and courier steps of your custom sherwanis inside our Lahore boutique workshops.';
      robots = 'noindex, nofollow'; // Protect private sizing queue links
    } else if (currentPath === '/admin' || currentPath === '/account') {
      title = currentPath === '/admin' ? 'Atelier Portal Administration | DULHA HOUSE' : 'Groom Sizing Ledger & Account | DULHA HOUSE';
      description = 'Secure administrator dashboard or personalized member registry for body measurements, referral code balances, and custom order history.';
      robots = 'noindex, nofollow'; // Guarantee search engines do not crawl private administrative login pages
    } else if (currentPath === '/new-in') {
      title = 'New Arrivals Groom Collection | DULHA HOUSE';
      description = 'Browse the newest high-end Sherwanis, Emperor Prince Jackets, and premium Waistcoats freshly drafted by our Mall Road master artisans.';
    } else if (currentPath.startsWith('/product/')) {
      // 5. Rich Dynamic Product Detail Matcher
      const slugSuffix = currentPath.substring(9);
      const product = products.find(p => p.slug === slugSuffix || p.id === slugSuffix);

      if (product) {
        title = `${product.title} - Handcrafted ${product.category} | DULHA HOUSE`;
        description = product.description.length > 155 
          ? `${product.description.substring(0, 153)}...` 
          : product.description;
        description = `${description} Styled in immaculate ${product.color} hue with ${product.fabric} fabric context.`;
        keywords = `${product.title}, handcrafted ${product.category}, ${product.fabric} ${product.category}, ${product.color} sherwani Lahore, Pakistan wedding groom silhouette`;
        
        if (product.images && product.images.length > 0) {
          ogImage = product.images[0];
        }
        ogType = 'product';

        const rawPrice = product.discount_price_pkr || product.base_price_pkr;

        // Structured Schema for Product (Google Rich Snippets friendly)
        jsonLdSchema = {
          '@context': 'https://schema.org',
          '@type': 'Product',
          'name': product.title,
          'image': product.images,
          'description': product.description,
          'category': product.category,
          'color': product.color,
          'material': product.fabric,
          'sku': product.id,
          'brand': {
            '@type': 'Brand',
            'name': 'DULHA HOUSE'
          },
          'offers': {
            '@type': 'Offer',
            'url': currentUrl,
            'priceCurrency': 'PKR',
            'price': rawPrice,
            'priceValidUntil': '2027-12-31',
            'itemCondition': 'https://schema.org/NewCondition',
            'availability': 'https://schema.org/InStock',
            'shippingDetails': {
              '@type': 'OfferShippingDetails',
              'shippingRate': {
                '@type': 'MonetaryAmount',
                'value': '0',
                'currency': 'PKR'
              },
              'shippingDestination': [
                { '@type': 'DefinedRegion', 'addressCountry': 'US' },
                { '@type': 'DefinedRegion', 'addressCountry': 'CA' },
                { '@type': 'DefinedRegion', 'addressCountry': 'GB' },
                { '@type': 'DefinedRegion', 'addressCountry': 'PK' },
                { '@type': 'DefinedRegion', 'addressCountry': 'AE' }
              ]
            }
          }
        };
      }
    } else {
      // 6. Dynamic Groom Catalog Category Matcher
      const maybeCatSlug = currentPath.startsWith('/') ? currentPath.substring(1) : currentPath;
      const category = categories.find(c => c.id === maybeCatSlug || `/${c.id}` === currentPath || c.path === currentPath);
      
      if (category) {
        title = `Handcrafted ${category.name} Collection | DULHA HOUSE`;
        description = category.desc 
          ? `Explore our ${category.name} heritage collection at DULHA HOUSE: ${category.desc}. Tailored with royal posture-fitting standards inside Naqi Arcade.`
          : `Hand-assembled premium garments for the South Asian groom collection. Complete your custom fittings inside our Lahore Mall Road atelier.`;
        keywords = `Handcrafted ${category.name}, Dulha House ${category.name}, ${category.name} Naqi Arcade, Pakistan wedding ${category.name}`;
        
        if (category.img) {
          ogImage = category.img;
        }

        // Collection Page Schema
        const categoryProducts = products.filter(p => p.category.toLowerCase().trim() === category.name.toLowerCase().trim());
        const itemListElement = categoryProducts.slice(0, 10).map((p, idx) => ({
          '@type': 'ListItem',
          'position': idx + 1,
          'url': `${baseOrigin}/product/${p.slug}`,
          'name': p.title
        }));

        jsonLdSchema = {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'BreadcrumbList',
              'itemListElement': [
                { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': baseOrigin },
                { '@type': 'ListItem', 'position': 2, 'name': category.name, 'item': currentUrl }
              ]
            },
            {
              '@type': 'CollectionPage',
              'name': `The Handcrafted ${category.name} Collection`,
              'description': description,
              'publisher': { '@id': `${baseOrigin}/#store` },
              'mainEntity': {
                '@type': 'ItemList',
                'numberOfItems': categoryProducts.length,
                'itemListElement': itemListElement
              }
            }
          ]
        };
      }
    }

    // 7. PERFORM NATIVE META TAGS INJECTION DIRECTLY INTO THE DOM HEAD
    document.title = title;

    // A. Helper to create or update meta elements by name or property
    const setMetaTag = (attr: 'name' | 'property', value: string, content: string) => {
      let meta = document.querySelector(`meta[${attr}="${value}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, value);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // B. Base Search engine parameters
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'keywords', keywords);
    setMetaTag('name', 'robots', robots);

    // C. Open Graph Meta Parameters for Facebook & Fast Social Preview
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:url', currentUrl);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:site_name', 'DULHA HOUSE');

    // D. Twitter Cards
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);
    setMetaTag('name', 'twitter:site', '@dulhahouse');

    // E. Dynamic Canonical URL Anchor Sizing
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', currentUrl);

    // F. Append Dynamic JSON-LD structured schema script block
    let scriptTag = document.getElementById('seo-jsonld') as HTMLScriptElement;
    if (scriptTag) {
      scriptTag.textContent = JSON.stringify(jsonLdSchema || brandOrgSchema, null, 2);
    } else {
      scriptTag = document.createElement('script');
      scriptTag.id = 'seo-jsonld';
      scriptTag.type = 'application/ld+json';
      scriptTag.textContent = JSON.stringify(jsonLdSchema || brandOrgSchema, null, 2);
      document.head.appendChild(scriptTag);
    }

    return () => {
      // Clean up dynamic schema strictly during unmounting phases
      // scriptTag.remove(); (optional, usually page is changed so we keep or overwrite it)
    };
  }, [currentPath, products, categories, layout]);

  return null; // SEO helper has no visual DOM overhead
};
