/**
 * Aisha Furniture & Electronics - Supabase Client & Shared Helpers
 * Loads live showroom products from Supabase PostgreSQL & Storage (JS v2 CDN).
 *
 * Table: products
 *   Columns: id, title, section ('furniture' | 'electronics'), category,
 *            dimensions, material, warranty, price, image_url, created_at
 * Storage Bucket: product images (public read, authenticated write)
 */

(function () {
  const SUPABASE_URL = "https://pyqzjbaaymbtkqlyasdb.supabase.co";
  const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5cXpqYmFheW1idGtxbHlhc2RiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwODg0NjQsImV4cCI6MjExMzY2NDQ2NH0.I9KpHTgjGlZyl6uPcvYfidb2ohUZ0Xs3oteLTKDq3kA";
  const PRODUCTS_TABLE = "products";
  const STORAGE_BUCKET = "product images";
  const FALLBACK_IMAGE = "assets/images/showroom/aisha-showroom-exterior.webp";

  const SUPABASE_CONFIG = {
    url: SUPABASE_URL,
    anonKey: SUPABASE_ANON_KEY,
    table: PRODUCTS_TABLE,
    bucket: STORAGE_BUCKET,
    fallbackImage: FALLBACK_IMAGE
  };

  let supabaseClient = null;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    console.warn("[Aisha Supabase] Supabase JS v2 CDN client not loaded.");
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeImageUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return FALLBACK_IMAGE;
    if (/^https?:\/\//i.test(raw) || raw.startsWith("assets/")) return raw;
    return FALLBACK_IMAGE;
  }

  function slugifyCategory(name) {
    return String(name || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "general";
  }

  function mapSupabaseProduct(row) {
    const id = String(row.id);
    const title = String(row.title || "Showroom Model").trim();
    const section = String(row.section || "furniture").trim().toLowerCase() === "electronics"
      ? "electronics"
      : "furniture";
    const categoryName = String(row.category || "General").trim() || "General";
    const categorySlug = slugifyCategory(categoryName);
    const price = String(row.price || "").trim() || "Price on Request";
    const dimensions = String(row.dimensions || "").trim();
    const material = String(row.material || "").trim();
    const warranty = String(row.warranty || "").trim();
    const image = safeImageUrl(row.image_url);
    const shortId = id.length > 8 ? id.slice(0, 8).toUpperCase() : id.toUpperCase();

    return {
      id,
      name: title,
      title,
      sku: `AF-${shortId}`,
      mainCategory: section,
      section,
      category: section,
      categorySlug,
      categoryName,
      subCategory: categoryName,
      image,
      image_url: image,
      dimensions,
      material,
      warranty,
      price,
      priceStatus: price,
      availability: "Available on Showroom Floor",
      shortDescription: [material, dimensions].filter(Boolean).join(" • ") || `${categoryName} display at Aisha Showroom, Indi.`,
      fullDescription: [
        material ? `Material / Build: ${material}.` : "",
        dimensions ? `Dimensions: ${dimensions}.` : "",
        warranty ? `Warranty: ${warranty}.` : ""
      ].filter(Boolean).join(" ") || `Available at Aisha Furniture & Electronics, Railway Station Road, Indi.`,
      specifications: warranty ? { Warranty: warranty } : {},
      sharedCategories: [],
      isNewArrival: false,
      isLuxury: false,
      isFeatured: false,
      created_at: row.created_at || null
    };
  }

  function mergeIntoGlobalCatalog(mappedItems, section) {
    const existing = Array.isArray(window.MASTER_PRODUCTS) ? window.MASTER_PRODUCTS : [];
    const kept = section
      ? existing.filter(p => String(p.mainCategory || p.section || "").toLowerCase() !== section)
      : [];
    const merged = [...mappedItems, ...kept];
    window.MASTER_PRODUCTS = merged;
    window.SHOWROOM_PRODUCTS = merged;
    return mappedItems;
  }

  async function fetchShowroomProducts(section) {
    if (!supabaseClient) {
      throw new Error("Supabase client is not initialized.");
    }

    let query = supabaseClient
      .from(PRODUCTS_TABLE)
      .select("id, title, section, category, dimensions, material, warranty, price, image_url, created_at")
      .order("created_at", { ascending: false });

    if (section === "furniture" || section === "electronics") {
      query = query.eq("section", section);
    }

    const { data, error } = await query;
    if (error) throw error;

    const mapped = (Array.isArray(data) ? data : []).map(mapSupabaseProduct);
    return mergeIntoGlobalCatalog(mapped, section);
  }

  function extractStoragePathFromPublicUrl(publicUrl) {
    if (!publicUrl) return null;
    try {
      const marker = `/storage/v1/object/public/${encodeURIComponent(STORAGE_BUCKET)}/`;
      const altMarker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
      const idx = publicUrl.indexOf(marker);
      if (idx !== -1) return decodeURIComponent(publicUrl.slice(idx + marker.length).split("?")[0]);
      const altIdx = publicUrl.indexOf(altMarker);
      if (altIdx !== -1) return decodeURIComponent(publicUrl.slice(altIdx + altMarker.length).split("?")[0]);
      return null;
    } catch (_) {
      return null;
    }
  }

  window.SUPABASE_CONFIG = SUPABASE_CONFIG;
  window.supabaseClient = supabaseClient;
  window.escapeHtml = escapeHtml;
  window.safeImageUrl = safeImageUrl;
  window.slugifyCategory = slugifyCategory;
  window.mapSupabaseProduct = mapSupabaseProduct;
  window.fetchShowroomProducts = fetchShowroomProducts;
  window.extractStoragePathFromPublicUrl = extractStoragePathFromPublicUrl;
})();
