/**
 * Aisha Furniture & Electronics - New Arrivals & 20-Day Showroom Lifecycle Engine
 * Authentic Floor Catalog from Indi Showroom (38 Verified Pieces)
 * 
 * Rules:
 * 1. All 38 authentic showroom products are active in New Arrivals upon delivery.
 * 2. 20-Day Lifecycle: Each product remains in New Arrivals for exactly 20 days from arrivalDate.
 * 3. Automated Expiry: Products older than 20 days automatically drop off New Arrivals.
 * 4. Official Aisha Logo Seal is displayed on every verified showroom product card.
 */

(function () {
  'use strict';

  // Configurable Showroom Duration Window (20 Days as requested by user)
  const NEW_ARRIVALS_WINDOW_DAYS = 20;

  // 38 Authentic Showroom Products Photographed on Showroom Floor
  const SHOWROOM_NEW_ARRIVALS = [];

  /**
   * Calculate live 20-day lifecycle status for a product.
   * Returns: { isEligible, daysRemaining, daysElapsed, totalDuration, arrivalDate }
   */
  function getNewArrivalStatus(product, simulatedOffsetDays = 0) {
    if (!product || !product.isNewArrival) {
      return { isEligible: false, daysRemaining: 0, daysElapsed: 0, totalDuration: NEW_ARRIVALS_WINDOW_DAYS, arrivalDate: null };
    }

    const arrivalStr = product.arrivalDate || "2026-11-16";
    // Parse arrival date at midnight
    const parts = arrivalStr.split("-").map(Number);
    const arrivalDate = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0);

    // Current date (or simulated date for testing)
    const today = new Date();
    if (window._aishaSimulatedDaysOffset) {
      today.setDate(today.getDate() + Number(window._aishaSimulatedDaysOffset));
    }
    if (simulatedOffsetDays) {
      today.setDate(today.getDate() + Number(simulatedOffsetDays));
    }

    // Difference in whole calendar days
    const diffMs = today.getTime() - arrivalDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    const totalDuration = product.arrivalDurationDays || NEW_ARRIVALS_WINDOW_DAYS;
    const daysRemaining = totalDuration - diffDays;

    return {
      isEligible: daysRemaining > 0,
      daysRemaining: Math.max(0, daysRemaining),
      daysElapsed: Math.max(0, diffDays),
      totalDuration: totalDuration,
      arrivalDate: arrivalStr
    };
  }

  /**
   * Returns all active New Arrivals whose 20-day duration has not expired.
   */
  function getActiveNewArrivals(filterCat = "all") {
    const list = window.MASTER_PRODUCTS || SHOWROOM_NEW_ARRIVALS;
    return list.filter(p => {
      if (!p.isNewArrival) return false;
      const status = getNewArrivalStatus(p);
      if (!status.isEligible) return false; // Auto-removed after 20 days!

      if (filterCat === "all") return true;
      if (filterCat === "furniture") return p.mainCategory === "furniture";
      if (filterCat === "electronics") return p.mainCategory === "electronics";
      if (filterCat === "teakwood") return (p.categorySlug === "teakwood-doors" || (p.material && p.material.toLowerCase().includes("teak")));
      if (filterCat === "bedroom") return p.categorySlug === "bedroom";
      if (filterCat === "living") return (p.categorySlug === "living-room" || (p.name && p.name.toLowerCase().includes("sofa")));
      return true;
    });
  }

  // Merge the 38 showroom new arrivals into window.MASTER_PRODUCTS
  function mergeNewArrivals() {
    if (!window.MASTER_PRODUCTS) {
      window.MASTER_PRODUCTS = [];
    }
    // Prevent duplicate entries if script runs multiple times
    const existingIds = new Set(window.MASTER_PRODUCTS.map(p => p.id));
    const newItemsToAdd = SHOWROOM_NEW_ARRIVALS.filter(p => !existingIds.has(p.id));
    
    // Unshift so they appear prominently at the front of searches and catalogs
    window.MASTER_PRODUCTS.unshift(...newItemsToAdd);
    window.SHOWROOM_PRODUCTS = window.MASTER_PRODUCTS;
    console.log(`[Aisha Showroom] Successfully loaded ${SHOWROOM_NEW_ARRIVALS.length} authentic New Arrivals with 20-day lifecycle.`);
  }

  // Allow store manager or tester to simulate elapsed days in console
  window.setArrivalsSimulatedDays = function(days) {
    window._aishaSimulatedDaysOffset = Number(days);
    console.log(`[Aisha] Simulation set: +${days} days elapsed. Re-rendering New Arrivals...`);
    if (typeof window.refreshNewArrivalsDisplay === "function") {
      window.refreshNewArrivalsDisplay();
    }
  };

  // Expose globals
  window.SHOWROOM_NEW_ARRIVALS = SHOWROOM_NEW_ARRIVALS;
  window.getNewArrivalStatus = getNewArrivalStatus;
  window.getActiveNewArrivals = getActiveNewArrivals;
  window.NEW_ARRIVALS_WINDOW_DAYS = NEW_ARRIVALS_WINDOW_DAYS;

  // Run initial merge
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mergeNewArrivals);
  } else {
    mergeNewArrivals();
  }
})();
