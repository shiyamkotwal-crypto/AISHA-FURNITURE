/**
 * Aisha Furniture & Electronics - Master Showroom Data Architecture
 * Real Business Details:
 *   Location: Railway Station Road, Near Mahaveer Circle, Indi, Vijayapura – 586209, Karnataka, India
 *   WhatsApp / Phone: +91 9902403250
 */

const SHOWROOM_CONFIG = {
  businessName: "Aisha Furniture & Electronics",
  tagline: "Curated Luxury Furniture & Modern Home Electronics",
  whatsappNumber: "919902403250",
  displayPhone: "+91 9902403250",
  emailAddress: "enquiry@aishafurniture.com",
  showroomAddress: "Railway Station Road, Near Mahaveer Circle, Indi, Vijayapura – 586209, Karnataka, India",
  street: "Railway Station Road, Near Mahaveer Circle",
  city: "Indi, Vijayapura",
  state: "Karnataka",
  pincode: "586209",
  country: "India",
  showroomTimings: "Monday to Sunday: 10:00 AM – 9:00 PM",
  landmark: "Near Mahaveer Circle & Railway Station Road",
  officialLogo: "assets/images/aisha-logo-real.webp"
};

/* ==========================================================================
   FURNITURE CATEGORIES & SUBCATEGORIES (Cleared for real uploads)
   ========================================================================== */

const SHOWROOM_CATEGORIES = {
  furniture: [],
  electronics: []
};

const FURNITURE_TAXONOMY = [];

/* ==========================================================================
   ELECTRONICS DIVISIONS & SUBCATEGORIES (Cleared for real uploads)
   ========================================================================== */
const ELECTRONICS_TAXONOMY = [];

/* ==========================================================================
   MASTER SHOWROOM PRODUCT CATALOGUE
   Carefully curated products covering key furniture & electronics categories
   ========================================================================== */
const MASTER_PRODUCTS = [];

// Helper lookup functions
function getProductById(id) {
  return MASTER_PRODUCTS.find(p => p.id === id);
}

function getProductsByCategory(categorySlug) {
  return MASTER_PRODUCTS.filter(p => 
    p.categorySlug === categorySlug || 
    (p.sharedCategories && p.sharedCategories.includes(categorySlug))
  );
}

function getFeaturedProducts() {
  return MASTER_PRODUCTS.filter(p => p.isFeatured);
}

function getNewArrivals() {
  return MASTER_PRODUCTS.filter(p => p.isNewArrival);
}

function getLuxuryProducts() {
  return MASTER_PRODUCTS.filter(p => p.isLuxury);
}

function getSpecialOffers() {
  return MASTER_PRODUCTS.filter(p => p.isSpecialOffer);
}

// Make accessible on window
window.SHOWROOM_CONFIG = SHOWROOM_CONFIG;
window.FURNITURE_TAXONOMY = FURNITURE_TAXONOMY;
window.ELECTRONICS_TAXONOMY = ELECTRONICS_TAXONOMY;
window.MASTER_PRODUCTS = MASTER_PRODUCTS;
window.SHOWROOM_PRODUCTS = MASTER_PRODUCTS; // Backwards-compatible alias
window.getProductById = getProductById;
window.getProductsByCategory = getProductsByCategory;
window.getFeaturedProducts = getFeaturedProducts;
window.getNewArrivals = getNewArrivals;
window.getLuxuryProducts = getLuxuryProducts;
window.getSpecialOffers = getSpecialOffers;

window.SHOWROOM_CATEGORIES = SHOWROOM_CATEGORIES;
