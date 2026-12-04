(() => {
  const EMAIL_USER = "tolacernyh26";
  const EMAIL_HOST = "gmail.com";
  const OWNER_EMAIL = `${EMAIL_USER}@${EMAIL_HOST}`;

  document.querySelectorAll("[data-email-link]").forEach((link) => {
    link.setAttribute("href", `mailto:${OWNER_EMAIL}`);
    link.textContent = OWNER_EMAIL;
  });

  const printBtn = document.getElementById("printResumeBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      window.print();
    });
  }
})();
