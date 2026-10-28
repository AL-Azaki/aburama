import type { Service, Pricing, ServiceMedia, ServiceFlags, ServiceSEO } from '../types/service';
import { getServicePageBySlug } from '../data/servicePages';

// Legacy Input Types
export interface LegacyServiceImage {
  id?: number;
  image_path?: string;
  url?: string;
  sort_order?: number;
  is_primary?: boolean;
}

export interface LegacyApiServiceData {
  id?: number | string;
  title?: string;
  slug?: string;
  category?: string | number;
  description?: string;
  icon?: string;
  starting_price?: string | number;
  images?: LegacyServiceImage[];
  includedItems?: string[];
  excludedItems?: string[];
  processSteps?: { title: string; description: string; }[];
  benefits?: { title: string; description: string; }[];
  faqs?: { question: string; answer: string; }[];
}

/**
 * Adapter to transform legacy API data and static SSOT data into the strict frozen Service model.
 * 
 * Rules:
 * 1. Transform external/legacy data ONLY.
 * 2. No UI rendering logic (e.g. icons, colors).
 * 3. No mock data for pricing or content.
 * 4. Fallback to SSOT only for missing data that exists there.
 */
export function adaptServiceData(apiData: LegacyApiServiceData | null, slugOrId: string): Service {
  // 1. Fetch SSOT fallback data if available
  const ssotData = getServicePageBySlug(slugOrId);

  // 2. Resolve Basic Fields
  const id = apiData?.id ? String(apiData.id) : (ssotData?.id || slugOrId);
  const slug = apiData?.slug || ssotData?.slug || slugOrId;
  const title = apiData?.title || '';
  const shortDescription = apiData?.description || '';
  
  // Resolve category ID cleanly. 
  // If the legacy API doesn't provide it, use the SSOT ID or a general fallback.
  // Avoids hardcoded "if cctv" checks by passing whatever exists directly.
  const categoryId = apiData?.category ? String(apiData.category) : (ssotData?.id || 'general');

  // 3. Resolve Media
  let media: ServiceMedia | undefined = undefined;
  if (apiData?.images && apiData.images.length > 0) {
    // Sort by sort_order
    const sortedImages = [...apiData.images].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    
    // Find primary image for hero
    const primaryImg = sortedImages.find(img => img.is_primary) || sortedImages[0];
    const heroUrl = primaryImg.url || primaryImg.image_path;

    // Build gallery (excluding hero)
    const gallery = sortedImages
      .filter(img => img !== primaryImg)
      .map(img => img.url || img.image_path)
      .filter(Boolean) as string[];

    if (heroUrl || gallery.length > 0) {
      media = {};
      if (heroUrl) media.heroImage = heroUrl;
      if (gallery.length > 0) media.gallery = gallery;
    }
  }

  // 4. Resolve Pricing
  // If the legacy starting_price contains a numeric value, parse it.
  // Otherwise default to 'unlisted' type. No fake prices.
  let pricing: Pricing = { type: 'unlisted' };
  
  const rawPriceStr = apiData?.starting_price !== undefined 
    ? String(apiData.starting_price) 
    : (ssotData?.startingPriceEn ? String(ssotData.startingPriceEn) : null);

  if (rawPriceStr !== null) {
    // Extract first valid number sequence from string (e.g. "Starts at 150 SAR" -> 150)
    const match = rawPriceStr.match(/\d+(\.\d+)?/);
    if (match) {
      const parsedAmount = parseFloat(match[0]);
      if (!isNaN(parsedAmount)) {
        pricing = {
          type: 'starting',
          amount: parsedAmount
        };
      }
    }
  }

  // 5. Resolve Flags
  // Use strictly verified data. If it doesn't exist in legacy API/SSOT, default to false.
  const flags: ServiceFlags = {
    isEmergency: false,
    isPopular: false,
    hasSpecificWarranty: false
  };

  // 6. Resolve SEO
  let seo: ServiceSEO | undefined = undefined;
  if (title || shortDescription) {
    seo = {
      title: title,
      description: shortDescription,
      keywords: ssotData?.slugAliases || []
    };
  }

  // Final Strict Model Mapping
  return {
    id,
    categoryId,
    slug,
    title,
    shortDescription,
    flags,
    pricing,
    ...(apiData?.includedItems ? { includedItems: apiData.includedItems } : {}),
    ...(apiData?.excludedItems ? { excludedItems: apiData.excludedItems } : {}),
    ...(apiData?.processSteps ? { processSteps: apiData.processSteps } : {}),
    ...(apiData?.benefits ? { benefits: apiData.benefits } : {}),
    ...(apiData?.faqs ? { faqs: apiData.faqs } : {}),
    ...(media ? { media } : {}),
    ...(seo ? { seo } : {})
  };
}
