const menuButton = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");

function closeMobileMenu() {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
  mobileNav.hidden = true;
}

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  mobileNav.hidden = isOpen;
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMobileMenu();
});

const publicationTabs = [...document.querySelectorAll(".tab-button")];
const publicationPanels = [...document.querySelectorAll(".publication-panel")];

publicationTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activatePublicationTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextTab = publicationTabs[(index + direction + publicationTabs.length) % publicationTabs.length];
    activatePublicationTab(nextTab);
    nextTab.focus();
  });
});

function activatePublicationTab(activeTab) {
  publicationTabs.forEach((tab) => {
    const selected = tab === activeTab;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  publicationPanels.forEach((panel) => {
    panel.hidden = panel.id !== activeTab.getAttribute("aria-controls");
  });
}

const emailJsConfig = {
  // Use browser-safe values; the EmailJS template needs matching form field variables.
  publicKey: "YOUR_PUBLIC_KEY",
  serviceId: "YOUR_SERVICE_ID",
  templateId: "YOUR_TEMPLATE_ID",
};
// Template variables: from_name, from_email, profession, institution, area_of_interest, message.
const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");
const contactSubmitButton = contactForm?.querySelector('button[type="submit"]');
const contactSubmitLabel = contactSubmitButton?.querySelector(".submit-label");
const emailJsIsConfigured = Object.values(emailJsConfig).every(
  (value) => value && !value.startsWith("YOUR_"),
);

if (emailJsIsConfigured && window.emailjs) {
  window.emailjs.init({
    publicKey: emailJsConfig.publicKey,
    limitRate: { id: "portfolio-contact", throttle: 10000 },
  });
}

function setContactStatus(message, state) {
  if (!contactStatus) return;
  contactStatus.textContent = message;
  contactStatus.dataset.state = state;
}

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!emailJsIsConfigured) {
    setContactStatus(
      "The online form is not connected yet. Please email sunnyjsmj@gmail.com directly.",
      "error",
    );
    return;
  }

  if (!window.emailjs) {
    setContactStatus(
      "The email service could not load. Please email sunnyjsmj@gmail.com directly.",
      "error",
    );
    return;
  }

  if (contactSubmitButton) contactSubmitButton.disabled = true;
  if (contactSubmitLabel) contactSubmitLabel.textContent = "Sending inquiry…";
  setContactStatus("Sending your inquiry…", "pending");

  try {
    await window.emailjs.sendForm(
      emailJsConfig.serviceId,
      emailJsConfig.templateId,
      contactForm,
    );
    contactForm.reset();
    setContactStatus("Thank you — your inquiry has been sent.", "success");
  } catch (error) {
    console.error("EmailJS contact form submission failed:", error);
    setContactStatus(
      "Your inquiry could not be sent. Please email sunnyjsmj@gmail.com directly.",
      "error",
    );
  } finally {
    if (contactSubmitButton) contactSubmitButton.disabled = false;
    if (contactSubmitLabel) contactSubmitLabel.textContent = "Send academic inquiry";
  }
});