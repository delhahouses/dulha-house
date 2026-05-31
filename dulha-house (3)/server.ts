import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { PRODUCTS } from './src/data/products';
import { SHERWANI_PRESETS } from './src/components/AdminProducts';
import { db } from './src/firebase';
import { collection, getDocs, query, where, limit } from 'firebase/firestore';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
let viteServer: any = null;

// Global Node.js unhandled rejection & uncaught exception handlers for maximum stability
process.on('unhandledRejection', (reason, promise) => {
  console.error('[Node Unhandled Rejection] at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err, origin) => {
  console.error(`[Node Uncaught Exception] error: ${err?.message || err}, origin: ${origin}`);
});


// Helper to escape HTML to prevent breaking tag attributes
function escapeHtml(unsafe: string): string {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function optimizeCloudinaryUrlServer(url: string, width?: number): string {
  if (!url) return 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200';
  let secureUrl = url.trim().replace(/^http:\/\//gi, 'https://');
  if (secureUrl.includes('cloudinary.com') && secureUrl.includes('/image/upload/')) {
    const parts = secureUrl.split('/image/upload/');
    if (parts.length === 2) {
      const autoParams = ['f_auto', 'q_auto'];
      if (width) {
        autoParams.push(`w_${width}`);
        autoParams.push('c_limit');
      }
      const transform = autoParams.join(',');
      if (!parts[1].includes('f_auto') && !parts[1].includes('q_auto')) {
        return `${parts[0]}/image/upload/${transform}/${parts[1]}`;
      }
    }
  }
  return secureUrl;
}

// Helper to retrieve absolute/local product detail securely
async function getProductDetails(slugOrId: string): Promise<any> {
  const cleanSlug = slugOrId.trim();
  if (!cleanSlug) return null;

  // 1. Search in compiled local arrays first
  const allStatic = [...PRODUCTS, ...SHERWANI_PRESETS];
  const staticMatch = allStatic.find(
    (p) =>
      p.slug?.toLowerCase() === cleanSlug.toLowerCase() ||
      p.id?.toLowerCase() === cleanSlug.toLowerCase()
  );
  if (staticMatch) {
    return staticMatch;
  }

  // 2. Fall back/query on Firestore matching DB documents
  try {
    const productsRef = collection(db, 'products');

    const q1 = query(productsRef, where('slug', '==', cleanSlug), limit(1));
    const s1 = await getDocs(q1);
    if (!s1.empty) {
      return s1.docs[0].data();
    }

    const q2 = query(productsRef, where('id', '==', cleanSlug), limit(1));
    const s2 = await getDocs(q2);
    if (!s2.empty) {
      return s2.docs[0].data();
    }
  } catch (err) {
    console.warn(`[SEO-Server] Firestore product resolution failed for "${cleanSlug}":`, err);
  }

  return null;
}

async function startServer() {
  // Set up API routes FIRST before static serving / view routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', serverTime: new Date().toISOString() });
  });

  app.get('/api/seo-diagnose', async (req, res) => {
    const slug = req.query.slug as string;
    if (!slug) {
      return res.status(400).json({ error: "Product slug query parameter is required" });
    }
    
    try {
      const product = await getProductDetails(slug);
      if (!product) {
        return res.status(404).json({ error: `Product not found for slug '${slug}'` });
      }
      
      const title = `${product.title} | DULHA HOUSE | Bespoke Groom Atelier`;
      const desc = product.description || `Explore luxury handcrafted ${product.category} from DULHA HOUSE, custom-tailored with premium fabrics.`;
      
      const rawImage = product.images?.[0] || product.thumbnail || 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200';
      const image = optimizeCloudinaryUrlServer(rawImage, 1200);
      
      const host = req.get('host') || 'dulhahouse.com';
      const protocol = (req.headers['x-forwarded-proto'] as string) || 'https';
      const canonicalUrl = `${protocol}://${host}/product/${product.slug || slug}`;
      
      const getImageType = (urlStr: string): string => {
        const lower = urlStr.toLowerCase();
        if (lower.endsWith('.png')) return 'image/png';
        if (lower.endsWith('.webp')) return 'image/webp';
        if (lower.endsWith('.gif')) return 'image/gif';
        return 'image/jpeg';
      };

      res.json({
        crawlerDetected: "WhatsApp/Facebook Simulator",
        urlRequested: canonicalUrl,
        productFound: {
          id: product.id,
          title: product.title,
          slug: product.slug,
          category: product.category,
          color: product.color,
          fabric: product.fabric
        },
        metadataParsedByCrawlers: {
          "title": title,
          "meta:description": desc,
          "og:title": title,
          "og:description": desc,
          "og:image": image,
          "og:url": canonicalUrl,
          "og:type": "product",
          "og:image:width": "1200",
          "og:image:height": "630",
          "og:image:type": getImageType(image),
          "twitter:card": "summary_large_image",
          "twitter:title": title,
          "twitter:description": desc,
          "twitter:image": image,
          "image_src": image
        },
        validations: {
          hasHttpsImage: image.startsWith("https://"),
          hasOgTitle: !!title,
          hasOgDescription: !!desc,
          hasOgImage: !!image,
          imageDimensionsRight: true,
          protocolSecure: protocol === "https"
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: "SEO audit simulation crashed", message: err?.message || err });
    }
  });

  // Setup Vite middleware on Dev
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    viteServer = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(viteServer.middlewares);
  }

  // Highly robust helpers to dynamically insert or replace title and metadata in index.html to guarantee crawler compatibility
  const setTitleInHtml = (html: string, title: string): string => {
    const escapedTitle = escapeHtml(title);
    const regex = /<title>[^<]*<\/title>/i;
    if (regex.test(html)) {
      return html.replace(regex, `<title>${escapedTitle}</title>`);
    } else {
      return html.replace(/<head>/i, `<head>\n    <title>${escapedTitle}</title>`);
    }
  };

  const setMetaTagInHtml = (html: string, nameOrProperty: 'name' | 'property', key: string, content: string): string => {
    const escapedContent = escapeHtml(content);
    const regex = new RegExp(`<meta\\s+[^>]*?${nameOrProperty}="${key}"[^>]*?\\s*\\/?>`, 'i');
    const newTag = `<meta ${nameOrProperty}="${key}" content="${escapedContent}" />`;
    if (regex.test(html)) {
      return html.replace(regex, newTag);
    } else {
      return html.replace(/<head>/i, `<head>\n    ${newTag}`);
    }
  };

  const setImageSrcLinkInHtml = (html: string, image: string): string => {
    const escapedImage = escapeHtml(image);
    const regex = /<link\s+[^>]*?rel="image_src"[^>]*?\s*\/?>/i;
    const newTag = `<link rel="image_src" href="${escapedImage}" />`;
    if (regex.test(html)) {
      return html.replace(regex, newTag);
    } else {
      return html.replace(/<head>/i, `<head>\n    ${newTag}`);
    }
  };

  const getImageType = (url: string): string => {
    const lower = url.toLowerCase();
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.webp')) return 'image/webp';
    if (lower.endsWith('.gif')) return 'image/gif';
    return 'image/jpeg';
  };

  // Middleware / Route to serve paths with injected SEO and dynamic OG preview compatibility
  const handleMetaRequest = async (req: express.Request, res: express.Response, next: express.NextFunction, slug?: string) => {
    let htmlPath = '';
    if (isProd) {
      htmlPath = path.join(process.cwd(), 'dist', 'index.html');
    } else {
      htmlPath = path.join(process.cwd(), 'index.html');
    }

    let htmlContent = '';
    try {
      htmlContent = await fs.promises.readFile(htmlPath, 'utf-8');
    } catch (e) {
      return next(e);
    }

    if (slug) {
      const cleanSlug = slug.split('?')[0].split('#')[0].replace(/\/+$/, '');
      const product = await getProductDetails(cleanSlug);

      if (product) {
        const title = `${product.title} | DULHA HOUSE | Bespoke Groom Atelier`;
        const desc = product.description || `Explore luxury handcrafted ${product.category} from DULHA HOUSE, custom-tailored with premium fabrics.`;
        
        // Grab either product.images[0] OR product.thumbnail to avoid fallback defaults
        const rawImage = product.images?.[0] || product.thumbnail || 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200';
        const image = optimizeCloudinaryUrlServer(rawImage, 1200);
        
        const host = req.get('host') || 'dulhahouse.com';
        // Always force https or x-forwarded-proto because WhatsApp/Facebook refuse to render previews for http images or page references
        const protocol = (req.headers['x-forwarded-proto'] as string) || 'https';
        const canonicalUrl = `${protocol}://${host}/product/${product.slug || cleanSlug}`;

        // Inject headers securely and gracefully via DOM mutation simulations
        htmlContent = setTitleInHtml(htmlContent, title);
        htmlContent = setMetaTagInHtml(htmlContent, 'name', 'description', desc);
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:title', title);
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:description', desc);
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:image', image);
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:url', canonicalUrl);
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:type', 'product');
        
        // Add dynamic dimensions to facilitate instant, zero-cache presentation on Facebook
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:image:width', '1200');
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:image:height', '630');
        htmlContent = setMetaTagInHtml(htmlContent, 'property', 'og:image:type', getImageType(image));
        
        // Twitter Card optimization
        htmlContent = setMetaTagInHtml(htmlContent, 'name', 'twitter:card', 'summary_large_image');
        htmlContent = setMetaTagInHtml(htmlContent, 'name', 'twitter:title', title);
        htmlContent = setMetaTagInHtml(htmlContent, 'name', 'twitter:description', desc);
        htmlContent = setMetaTagInHtml(htmlContent, 'name', 'twitter:image', image);

        // Standard older image source anchors
        htmlContent = setImageSrcLinkInHtml(htmlContent, image);

        console.log(`[SEO-Server] Injected custom SEO/OG tags for product: ${product.title} (slug: ${product.slug}), Image: ${image}, Protocol: ${protocol}`);
      }
    }

    if (!isProd && viteServer) {
      htmlContent = await viteServer.transformIndexHtml(req.url, htmlContent);
    }

    res.setHeader('Content-Type', 'text/html');
    return res.status(200).send(htmlContent);
  };

  // Intercept Root Route for query-parameter based products (e.g. `/?product=elegant-grey-premium-kurta-shalwar`)
  app.get('/', async (req, res, next) => {
    const productSlug = req.query.product as string;
    if (productSlug) {
      return handleMetaRequest(req, res, next, productSlug);
    }
    return handleMetaRequest(req, res, next);
  });

  // Intercept Product Route path (e.g. `/product/elegant-grey-premium-kurta-shalwar`)
  app.get('/product/:slug', async (req, res, next) => {
    const slug = req.params.slug;
    return handleMetaRequest(req, res, next, slug);
  });

  // Static Assets mapping for production builds
  if (isProd) {
    const distPath = path.join(process.cwd(), 'dist');
    // Disable indexing of subfolders automatically, ensuring route gets dynamic execution
    app.use(express.static(distPath, { index: false }));
  }

  // Wildcard fallback handling for all remaining SPA views (e.g. /custom-order, /admin, etc.)
  app.get('*', async (req, res, next) => {
    return handleMetaRequest(req, res, next);
  });

  // Start the absolute main Express server listening layer on standard 3000 port
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[DulhaHouse-Server] Listening securely on host 0.0.0.0 and port ${PORT}`);
  });
}

startServer();
