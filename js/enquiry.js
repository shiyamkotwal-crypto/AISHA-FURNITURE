/**
 * Aisha Furniture & Electronics - Showroom Enquiry & Modal Controller
 * Manages WhatsApp link generation, product quick views, and clipboard copies.
 */

// Showroom Enquiry Module
const ShowroomEnquiry = (function () {
  let activeProduct = null;

  function init() {
    setupModalEvents();
    setupEnquiryForm();
  }

  /**
   * Generates a pre-filled WhatsApp click-to-chat URL or opens notice if placeholder is present.
   */
  function buildWhatsAppUrl(message) {
    const rawNumber = SHOWROOM_CONFIG.whatsappNumber.trim();
    const encodedMessage = encodeURIComponent(message);

    // If still using placeholder, return special flag
    if (rawNumber === "[ENTER_WHATSAPP_NUMBER]" || rawNumber.includes("[")) {
      return { isPlaceholder: true, text: message };
    }

    // Clean any spaces or hyphens from phone number
    const sanitizedNumber = rawNumber.replace(/[^0-9]/g, "");
    return {
      isPlaceholder: false,
      url: `https://wa.me/${sanitizedNumber}?text=${encodedMessage}`,
      text: message
    };
  }

  /**
   * Opens the WhatsApp enquiry modal for a specific product
   */
  function openProductEnquiry(productId) {
    const list = window.MASTER_PRODUCTS || SHOWROOM_PRODUCTS || [];
    const product = list.find(p => String(p.id) === String(productId));
    if (!product) return;

    activeProduct = product;

    const modal = document.getElementById("enquiryModal");
    if (!modal) return;

    // Populate modal elements
    const imgEl = modal.querySelector(".modal-product-img");
    const titleEl = modal.querySelector(".modal-product-title");
    const skuEl = modal.querySelector(".modal-product-sku");
    const catEl = modal.querySelector(".modal-product-cat");
    const messagePreviewEl = modal.querySelector(".modal-message-preview");
    const statusEl = modal.querySelector(".modal-product-status");

    if (imgEl) {
      imgEl.src = product.image;
      imgEl.onerror = function() {
        this.onerror = null;
        this.src = 'assets/images/showroom/aisha-showroom-exterior.webp';
      };

      let wm = modal.querySelector(".qv-watermark");
      const alreadyBranded = product.image && (product.image.includes('assets/images/furniture/') || product.image.includes('assets/images/electronics/'));
      if (!alreadyBranded) {
        if (!wm && imgEl.parentElement) {
          wm = document.createElement("div");
          wm.className = "qv-watermark";
          wm.innerHTML = '<img src="assets/images/aisha-logo-transparent.png" alt="Aisha Official Logo">';
          imgEl.parentElement.appendChild(wm);
        }
        if (wm) wm.style.display = "flex";
      } else if (wm) {
        wm.style.display = "none";
      }
    }
    if (titleEl) titleEl.textContent = product.name;
    if (skuEl) skuEl.textContent = `Model / SKU: ${product.sku}`;
    if (catEl) catEl.textContent = product.categoryName || product.subCategoryLabel || product.subCategory;
    let floorStatus = product.availability || product.statusBadge || "Available on Showroom Floor";
    if (product.isNewArrival && typeof window.getNewArrivalStatus === "function") {
      const st = window.getNewArrivalStatus(product);
      if (st.isEligible) {
        floorStatus = `Active New Arrival (${st.daysRemaining} Days Left in 20-Day Spotlight) • Staged at Indi Showroom`;
      }
    }
    if (statusEl) statusEl.textContent = floorStatus;

    const priceLine = product.price && product.price !== "Price on Request" ? ` Listed price: ${product.price}.` : "";
    const defaultMessage = `Hello Aisha Furniture & Electronics, I am interested in inquiring about "${product.name}" (SKU: ${product.sku}) displayed in your Indi showroom catalogue.${priceLine} Please share current showroom privilege pricing and floor availability.`;

    if (messagePreviewEl) {
      messagePreviewEl.value = defaultMessage;
    }

    modal.classList.add("is-active");
    document.body.style.overflow = "hidden";
  }

  /**
   * Opens the Quick View Modal with full specifications
   */
  function openQuickView(productId) {
    const list = window.MASTER_PRODUCTS || SHOWROOM_PRODUCTS || [];
    const product = list.find(p => String(p.id) === String(productId));
    if (!product) return;

    const modal = document.getElementById("quickViewModal");
    if (!modal) return;

    const imgEl = modal.querySelector("#qvImg");
    const catEl = modal.querySelector("#qvCategory");
    const titleEl = modal.querySelector("#qvTitle");
    const skuEl = modal.querySelector("#qvSku");
    const descEl = modal.querySelector("#qvDescription");
    const dimEl = modal.querySelector("#qvDimensions");
    const matEl = modal.querySelector("#qvMaterial");
    const finishEl = modal.querySelector("#qvFinish");
    const warrantyEl = modal.querySelector("#qvWarranty");
    const statusEl = modal.querySelector("#qvStatus");
    const offerEl = modal.querySelector("#qvOffer");
    const enquireBtn = modal.querySelector("#qvEnquireBtn");

    if (imgEl) {
      imgEl.src = product.image;
      imgEl.onerror = function() {
        this.onerror = null;
        this.src = 'assets/images/showroom/aisha-showroom-exterior.webp';
      };

      let wm = modal.querySelector(".qv-watermark");
      const alreadyBranded = product.image && (product.image.includes('assets/images/furniture/') || product.image.includes('assets/images/electronics/'));
      if (!alreadyBranded) {
        if (!wm && imgEl.parentElement) {
          wm = document.createElement("div");
          wm.className = "qv-watermark";
          wm.innerHTML = '<img src="assets/images/aisha-logo-transparent.png" alt="Aisha Official Logo">';
          imgEl.parentElement.appendChild(wm);
        }
        if (wm) wm.style.display = "flex";
      } else if (wm) {
        wm.style.display = "none";
      }
    }
    if (catEl) catEl.textContent = product.categoryName || product.subCategoryLabel || product.subCategory;
    if (titleEl) titleEl.textContent = product.name;
    if (skuEl) skuEl.textContent = `SKU: ${product.sku}`;
    if (descEl) descEl.textContent = product.fullDescription || product.description || product.shortDescription;
    if (dimEl) dimEl.textContent = product.dimensions || "Consult Showroom for Dimensions";
    if (matEl) matEl.textContent = product.material || "Premium Quality Grade";
    if (finishEl) finishEl.textContent = (product.colors && product.colors.join(", ")) || product.finish || "Showroom Finish";
    if (warrantyEl) warrantyEl.textContent = (product.specifications && product.specifications["Warranty"]) || product.warranty || "Official Manufacturer Warranty";
    let floorStatus = product.availability || product.statusBadge || "Available on Showroom Floor";
    if (product.isNewArrival && typeof window.getNewArrivalStatus === "function") {
      const st = window.getNewArrivalStatus(product);
      if (st.isEligible) {
        floorStatus = `Active New Arrival (${st.daysRemaining} Days Left in 20-Day Spotlight) • Staged at Indi Showroom`;
      }
    }
    if (statusEl) statusEl.textContent = floorStatus;
    if (offerEl) offerEl.textContent = product.price || product.offerHighlight || "Price on Request";

    if (enquireBtn) {
      enquireBtn.onclick = () => {
        closeModal(modal);
        setTimeout(() => openProductEnquiry(product.id), 200);
      };
    }

    modal.classList.add("is-active");
    document.body.style.overflow = "hidden";
  }

  /**
   * Action when visitor clicks "Send on WhatsApp" inside modal
   */
  function handleWhatsAppSubmit() {
    const modal = document.getElementById("enquiryModal");
    const messageInput = modal.querySelector(".modal-message-preview");
    const message = messageInput ? messageInput.value : "";

    const wa = buildWhatsAppUrl(message);

    if (wa.isPlaceholder) {
      // Show notice modal or instructions to configure real business phone
      showToast("Showroom WhatsApp placeholder configured. Ready to connect once real business number is inserted in js/products-data.js!");
      // Also copy text to clipboard for user convenience
      copyToClipboard(wa.text);
    } else {
      window.open(wa.url, "_blank", "noopener,noreferrer");
    }
  }

  /**
   * Copy message text to clipboard
   */
  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast("Enquiry message copied to clipboard!");
      }).catch(() => {
        fallbackCopyText(text);
      });
    } else {
      fallbackCopyText(text);
    }
  }

  function fallbackCopyText(text) {
    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    showToast("Enquiry message copied to clipboard!");
  }

  /**
   * Toast notification display
   */
  function showToast(message) {
    let toast = document.getElementById("showroomToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "showroomToast";
      toast.className = "toast-notice";
      document.body.appendChild(toast);
    }

    toast.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold-light)" stroke-width="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span>${message}</span>
    `;

    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 4500);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-active");
    document.body.style.overflow = "";
  }

  function setupModalEvents() {
    // Global close buttons
    document.querySelectorAll(".modal-close-btn, .modal-backdrop-close").forEach(btn => {
      btn.addEventListener("click", function () {
        const modal = this.closest(".modal-overlay");
        closeModal(modal);
      });
    });

    // Close on escape key
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay.is-active").forEach(modal => {
          closeModal(modal);
        });
      }
    });

    // Close on backdrop click
    document.querySelectorAll(".modal-overlay").forEach(overlay => {
      overlay.addEventListener("click", function (e) {
        if (e.target === this) {
          closeModal(this);
        }
      });
    });

    // WhatsApp action in enquiry modal
    const sendWaBtn = document.getElementById("modalSendWaBtn");
    if (sendWaBtn) {
      sendWaBtn.addEventListener("click", handleWhatsAppSubmit);
    }

    // Copy action in enquiry modal
    const copyBtn = document.getElementById("modalCopyMsgBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const modal = document.getElementById("enquiryModal");
        const msg = modal.querySelector(".modal-message-preview").value;
        copyToClipboard(msg);
      });
    }
  }

  function setupEnquiryForm() {
    const form = document.getElementById("showroomEnquiryForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      const name = form.querySelector("#visitorName").value.trim();
      const phone = form.querySelector("#visitorPhone").value.trim();
      const department = form.querySelector("#interestDept").value;
      const visitDate = form.querySelector("#visitDate").value;
      const notes = form.querySelector("#visitorNotes").value.trim();

      const formattedMessage = `Hello ${SHOWROOM_CONFIG.businessName}, I would like to schedule a showroom visit / consultation.\n` +
        `• Name: ${name}\n` +
        `• Contact: ${phone}\n` +
        `• Department of Interest: ${department}\n` +
        (visitDate ? `• Preferred Visit Date: ${visitDate}\n` : "") +
        (notes ? `• Special Notes: ${notes}\n` : "") +
        `Please confirm available consultation slots.`;

      const wa = buildWhatsAppUrl(formattedMessage);

      if (wa.isPlaceholder) {
        showToast("Showroom consultation request prepared! Business WhatsApp placeholder [ENTER_WHATSAPP_NUMBER] can be replaced with your showroom phone.");
        copyToClipboard(formattedMessage);
      } else {
        window.open(wa.url, "_blank", "noopener,noreferrer");
      }
    });
  }

  return {
    init,
    openProductEnquiry,
    openQuickView,
    showToast,
    copyToClipboard
  };
})();

// Export globally for inline onclick handlers
window.ShowroomEnquiry = ShowroomEnquiry;

