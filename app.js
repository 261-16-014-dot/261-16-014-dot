/* =========================================================
   Sundarban Trails - Single External Script (app.js)
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const navToggle = document.querySelector(".nav-toggle");
  const navList = document.querySelector(".nav-list");
  if (navToggle && navList) {
    navToggle.addEventListener("click", () => {
      const open = navList.classList.toggle("show");
      navToggle.setAttribute("aria-expanded", String(open));
    });
  }

  // 2. Hero Destination Slider
  const slides = document.querySelectorAll(".hero-slider .slide");
  const prevBtn = document.querySelector(".slider-btn.prev");
  const nextBtn = document.querySelector(".slider-btn.next");
  let currentSlide = 0;

  function showSlide(idx) {
    if (!slides.length) return;
    currentSlide = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
  }

  if (slides.length) {
    if (prevBtn) prevBtn.addEventListener("click", () => showSlide(currentSlide - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showSlide(currentSlide + 1));
    setInterval(() => showSlide(currentSlide + 1), 5000);
  }

  // 3. Scroll-to-Top Button
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      scrollTopBtn.style.display = window.scrollY > 250 ? "block" : "none";
    });
    scrollTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  // 4. Region & Price-Range Destination Filter
  const regionFilter = document.getElementById("regionFilter");
  const priceRange = document.getElementById("priceRange");
  const priceRangeVal = document.getElementById("priceRangeVal");
  const destCards = document.querySelectorAll(".dest-card");
  const filterCount = document.getElementById("filterCount");

  function filterDestinations() {
    if (!regionFilter || !priceRange) return;
    const region = regionFilter.value;
    const maxPrice = Number(priceRange.value);
    priceRangeVal.textContent = `BDT ${maxPrice.toLocaleString()}`;
    let visible = 0;
    destCards.forEach((card) => {
      const match =
        (region === "all" || card.dataset.region === region) &&
        Number(card.dataset.price) <= maxPrice;
      card.style.display = match ? "block" : "none";
      if (match) visible++;
    });
    if (filterCount) {
      filterCount.textContent = `Showing ${visible} of ${destCards.length} destinations`;
    }
  }

  if (regionFilter && priceRange) {
    regionFilter.addEventListener("change", filterDestinations);
    priceRange.addEventListener("input", filterDestinations);
  }

  // 5. Booking Live Cost Estimator & Validation
  const bookingForm = document.getElementById("bookingForm");
  const destSelect = document.getElementById("destination");
  const travelersInput = document.getElementById("travelers");
  const addonBoxes = document.querySelectorAll(".addon-cb");

  function updateCostSummary() {
    if (!destSelect || !travelersInput) return;
    const rate = Number(destSelect.value) || 0;
    const count = Math.max(1, Number(travelersInput.value) || 1);
    let addonsPerPerson = 0;
    addonBoxes.forEach((cb) => {
      if (cb.checked) addonsPerPerson += Number(cb.value);
    });
    const subtotal = (rate + addonsPerPerson) * count;
    const discount = count >= 5 ? Math.round(subtotal * 0.1) : 0;
    const finalTotal = subtotal - discount;

    document.getElementById("estRate").textContent = `BDT ${rate.toLocaleString()}`;
    document.getElementById("estAddons").textContent = `BDT ${(addonsPerPerson * count).toLocaleString()}`;
    document.getElementById("estCount").textContent = String(count);
    document.getElementById("estSubtotal").textContent = `BDT ${subtotal.toLocaleString()}`;
    document.getElementById("estDiscount").textContent = `- BDT ${discount.toLocaleString()}`;
    document.getElementById("estFinal").textContent = `BDT ${finalTotal.toLocaleString()}`;
  }

  if (bookingForm) {
    destSelect.addEventListener("change", updateCostSummary);
    travelersInput.addEventListener("input", updateCostSummary);
    addonBoxes.forEach((cb) => cb.addEventListener("change", updateCostSummary));
    document.getElementById("resetBookingBtn").addEventListener("click", () => {
      setTimeout(updateCostSummary, 10);
      document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
      document.getElementById("bookingFeedback").innerHTML = "";
    });

    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const fullName = document.getElementById("fullName").value.trim();
      const email = document.getElementById("email").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const dateStr = document.getElementById("travelDate").value;
      const count = Number(travelersInput.value);

      document.getElementById("errFullName").textContent = fullName ? "" : "Full name is required.";
      if (!fullName) valid = false;

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      document.getElementById("errEmail").textContent = emailValid ? "" : "Enter a valid email address.";
      if (!emailValid) valid = false;

      document.getElementById("errPhone").textContent = phone.length >= 7 ? "" : "Enter a valid phone number.";
      if (phone.length < 7) valid = false;

      let dateError = "";
      if (!dateStr) {
        dateError = "Please select a travel date.";
      } else {
        const chosen = new Date(dateStr + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (chosen < today) dateError = "Travel date cannot be in the past.";
      }
      document.getElementById("errTravelDate").textContent = dateError;
      if (dateError) valid = false;

      document.getElementById("errTravelers").textContent = count >= 1 ? "" : "At least 1 traveler required.";
      if (count < 1) valid = false;

      if (valid) {
        const finalAmt = document.getElementById("estFinal").textContent;
        document.getElementById("bookingFeedback").innerHTML =
          `<p class="success-msg">Booking request received for ${fullName} (${count} traveler(s)). Estimated Total: ${finalAmt}. Our Dhaka desk will contact you shortly.</p>`;
      }
    });
    updateCostSummary();
  }

  // 6. Contact Page FAQ Accordion & Inquiry Form Validation
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const answer = btn.nextElementSibling;
      const isOpen = answer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const subject = document.getElementById("contactSubject").value.trim();
      const message = document.getElementById("contactMessage").value.trim();

      document.getElementById("errContactName").textContent = name ? "" : "Please enter your name.";
      if (!name) valid = false;

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      document.getElementById("errContactEmail").textContent = emailValid ? "" : "Please enter a valid email.";
      if (!emailValid) valid = false;

      document.getElementById("errContactSubject").textContent = subject ? "" : "Please enter a subject.";
      if (!subject) valid = false;

      document.getElementById("errContactMessage").textContent = message.length >= 10 ? "" : "Message must be at least 10 characters.";
      if (message.length < 10) valid = false;

      if (valid) {
        document.getElementById("contactFeedback").innerHTML =
          `<p class="success-msg">Thank you, ${name}! Your message regarding "${subject}" has been sent to Sundarban Trails.</p>`;
        contactForm.reset();
      }
    });
  }
});
