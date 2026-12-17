function initModal() {
  document.querySelectorAll("[data-open-dialog]").forEach((button) => {
    button.addEventListener("click", () =>
      document.querySelector("#delivery-dialog")?.showModal(),
    );
  });
}
