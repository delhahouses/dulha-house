import { Context } from "@netlify/edge-functions";

// Helper to escape HTML to prevent breaking tag attributes
function escapeHtml(unsafe: string): string {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function optimizeCloudinaryUrlServer(url: string, width?: number): string {
  if (!url) return "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200";
  let secureUrl = url.trim().replace(/^http:\/\//gi, "https://");
  if (secureUrl.includes("cloudinary.com") && secureUrl.includes("/image/upload/")) {
    const parts = secureUrl.split("/image/upload/");
    if (parts.length === 2) {
      const autoParams = ["f_auto", "q_auto"];
      if (width) {
        autoParams.push(`w_${width}`);
        autoParams.push("c_limit");
      }
      const transform = autoParams.join(",");
      if (!parts[1].includes("f_auto") && !parts[1].includes("q_auto")) {
        return `${parts[0]}/image/upload/${transform}/${parts[1]}`;
      }
    }
  }
  return secureUrl;
}

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  
  // Clean up and extract slug
  const pathParts = url.pathname.split("/product/");
  if (pathParts.length < 2) {
    return; // Pass to next handler (standard index.html fallback)
  }
  
  const slug = pathParts[1].split(/[?#]/)[0].replace(/\/+$/, "");
  if (!slug) {
    return;
  }
  
  // Get original HTML response from the static files
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return response;
  }
  
  let html = await response.text();
  
  // Fetch product from Live Firestore REST API
  let productData: any = null;
  try {
    const firestoreUrl = "https://firestore.googleapis.com/v1/projects/dulha-house-e39aa/databases/(default)/documents:runQuery";
    const runQueryPayload = {
      structuredQuery: {
        from: [{ collectionId: "products" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "slug" },
            op: "EQUAL",
            value: { stringValue: slug }
          }
        },
        limit: 1
      }
    };
    
    // Timeout of 1500ms to avoid blocking real humans if Firestore is slow
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 1500);
    
    const dbRes = await fetch(firestoreUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(runQueryPayload),
      signal: controller.signal
    });
    
    clearTimeout(timerId);
    
    if (dbRes.ok) {
      const results = await dbRes.json();
      if (results && results[0] && results[0].document) {
        const fields = results[0].document.fields;
        
        // Map Firestore raw document structure to a friendly JS object
        const getValue = (fieldObj: any): any => {
          if (!fieldObj) return "";
          if ("stringValue" in fieldObj) return fieldObj.stringValue;
          if ("integerValue" in fieldObj) return fieldObj.integerValue;
          if ("doubleValue" in fieldObj) return fieldObj.doubleValue;
          if ("arrayValue" in fieldObj && fieldObj.arrayValue.values) {
            return fieldObj.arrayValue.values.map((v: any) => getValue(v));
          }
          return "";
        };
        
        productData = {
          title: getValue(fields.title),
          description: getValue(fields.description),
          images: getValue(fields.images) || [],
          thumbnail: getValue(fields.thumbnail),
          category: getValue(fields.category),
          color: getValue(fields.color),
          fabric: getValue(fields.fabric),
          slug: getValue(fields.slug)
        };
      }
    }
  } catch (error) {
    console.warn("[Edge-SEO] Firestore dynamic lookup failed or timed out:", error);
  }
  
  // High-fidelity fallback guesser for standard/prominent products if Firestore lookup fails
  if (!productData) {
    const staticLibrary: Record<string, { title: string; desc: string; image: string; category: string }> = {
      "royal-groom-complete-accessory-set": {
        title: "Royal Groom Complete Accessory Set",
        desc: "Complete luxury groom accessory set featuring safa, shawl and royal mala for a majestic wedding look.",
        image: "https://res.cloudinary.com/djethfgry/image/upload/v1780123314/Top_5_Groom_Accessories_That_Will_Make_You_Stand_Out_BLOG1_l0ciqh.jpg",
        category: "Accessories"
      },
      "traditional-wedding-kalgi": {
        title: "Traditional Wedding Kalgi",
        desc: "Premium wedding kalgi designed to enhance groom safa styling with pristine rhinestones and tilla wire motifs.",
        image: "https://res.cloudinary.com/djethfgry/image/upload/v1780123312/images_13_yduaox.jpg",
        category: "Accessories"
      },
      "luxury-groom-mala-set": {
        title: "Luxury Groom Mala Set",
        desc: "Luxury multi-layer groom mala with handwoven beads and pristine pearls crafted for royal wedding looks.",
        image: "https://res.cloudinary.com/djethfgry/image/upload/v1780123312/images_4_vjd9g2.jpg",
        category: "Accessories"
      },
      "royal-groom-safa-set": {
        title: "Royal Groom Safa Set",
        desc: "Elegant pre-tied groom safa featuring luxury golden embellishments and soft inner support.",
        image: "https://res.cloudinary.com/djethfgry/image/upload/v1780123312/images_5_w7n1d0.jpg",
        category: "Accessories"
      }
    };
    
    const matched = staticLibrary[slug];
    if (matched) {
      productData = {
        title: matched.title,
        description: matched.desc,
        images: [matched.image],
        category: matched.category,
        color: "Off White & Gold",
        fabric: "Premium Fabric",
        slug: slug
      };
    } else {
      // Intelligently convert "humayun-sherwani" into "Humayun Sherwani"
      const decodedTitle = slug
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
        
      productData = {
        title: decodedTitle,
        description: `Explore premium handcrafted ${decodedTitle} from DULHA HOUSE since 1992 Lahore. Tailored to perfection under Mr. Faizan & Dawood Bhai inside Naqi Arcade.`,
        images: ["https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200"],
        category: "Groom Wear",
        color: "Bespoke",
        fabric: "Luxury Silk",
        slug: slug
      };
    }
  }
  
  // Format details for meta tag injection
  const title = `${productData.title} | DULHA HOUSE | Bespoke Groom Atelier`;
  const desc = productData.description || `Explore handcrafted ${productData.category} from DULHA HOUSE Lahore, custom-tailored with premium fabrics.`;
  const rawImage = (Array.isArray(productData.images) && productData.images[0]) || productData.thumbnail || "https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200";
  const image = optimizeCloudinaryUrlServer(rawImage, 1200);
  
  const host = request.headers.get("host") || url.host || "dulhahouse.com";
  // Always force https for image tags and page URLs as WhatsApp/Facebook crawlers do not display previews for unsecure protocols
  const protocol = "https";
  const canonicalUrl = `${protocol}://${host}/product/${slug}`;
  const imageType = image.toLowerCase().endsWith(".png") ? "image/png" : image.toLowerCase().endsWith(".webp") ? "image/webp" : "image/jpeg";
  
  // Function to replace or insert title tag neatly
  const replaceTitle = (htmlStr: string, titleText: string): string => {
    const escaped = escapeHtml(titleText);
    const regex = /<title>[^<]*<\/title>/i;
    if (regex.test(htmlStr)) {
      return htmlStr.replace(regex, `<title>${escaped}</title>`);
    }
    return htmlStr.replace(/<head>/i, `<head>\n    <title>${escaped}</title>`);
  };
  
  // Function to replace or insert a meta tag securely
  const replaceMeta = (htmlStr: string, attr: "name" | "property", key: string, val: string): string => {
    const escapedVal = escapeHtml(val);
    const regex = new RegExp(`<meta\\s+[^>]*?${attr}="${key}"[^>]*?\\s*\\/?>`, "i");
    const newTag = `<meta ${attr}="${key}" content="${escapedVal}" />`;
    if (regex.test(htmlStr)) {
      return htmlStr.replace(regex, newTag);
    }
    return htmlStr.replace(/<head>/i, `<head>\n    ${newTag}`);
  };

  const replaceImageSrc = (htmlStr: string, imgSrc: string): string => {
    const escapedImage = escapeHtml(imgSrc);
    const regex = /<link\s+[^>]*?rel="image_src"[^>]*?\s*\/?>/i;
    const newTag = `<link rel="image_src" href="${escapedImage}" />`;
    if (regex.test(htmlStr)) {
      return htmlStr.replace(regex, newTag);
    }
    return htmlStr.replace(/<head>/i, `<head>\n    ${newTag}`);
  };
  
  // Perform injections
  html = replaceTitle(html, title);
  html = replaceMeta(html, "name", "description", desc);
  html = replaceMeta(html, "property", "og:title", title);
  html = replaceMeta(html, "property", "og:description", desc);
  html = replaceMeta(html, "property", "og:image", image);
  html = replaceMeta(html, "property", "og:url", canonicalUrl);
  html = replaceMeta(html, "property", "og:type", "product");
  html = replaceMeta(html, "property", "og:image:width", "1200");
  html = replaceMeta(html, "property", "og:image:height", "630");
  html = replaceMeta(html, "property", "og:image:type", imageType);
  
  html = replaceMeta(html, "name", "twitter:card", "summary_large_image");
  html = replaceMeta(html, "name", "twitter:title", title);
  html = replaceMeta(html, "name", "twitter:description", desc);
  html = replaceMeta(html, "name", "twitter:image", image);
  
  html = replaceImageSrc(html, image);
  
  return new Response(html, {
    headers: response.headers
  });
};
