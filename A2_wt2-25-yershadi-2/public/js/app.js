// Confirmation before deleting: <form data-confirm="Question?">
document.querySelectorAll("form[data-confirm]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    if (!window.confirm(form.dataset.confirm)) event.preventDefault();
  });
});

// Station form: availableBikes can not be greater than capacity (same rule as on the server).
const capacityInput = document.getElementById("capacity");
const bikesInput = document.getElementById("availableBikes");
if (capacityInput && bikesInput) {
  const sync = () => {
    const cap = Number(capacityInput.value);
    if (Number.isFinite(cap) && capacityInput.value !== "") bikesInput.max = String(cap);
  };
  capacityInput.addEventListener("input", sync);
  sync();
}
