function initValidation() {
  const form = document.querySelector("#order-form");
  if (!form) return;
  const selected = new URLSearchParams(location.search).get("product");
  if (selected && [...form.product.options].some((o) => o.value === selected))
    form.product.value = selected;
  const fields = ["name", "email", "phone", "product", "consent"];
  function errorFor(name) {
    const value = form.elements[name].value.trim();
    switch (name) {
      case "name":
        return value.length < 2 ? "Введите имя (не менее двух символов)." : "";
      case "email":
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? "Введите корректный e-mail."
          : "";
      case "phone":
        return !/^\+?[\d\s()-]+$/.test(value) ||
          value.replace(/\D/g, "").length < 10 ||
          value.replace(/\D/g, "").length > 15
          ? "Введите телефон: 10–15 цифр."
          : "";
      case "product":
        return !value ? "Выберите товар или тему." : "";
      case "consent":
        return !form.elements.consent.checked ? "Подтвердите согласие." : "";
      default:
        return "";
    }
  }
  function showError(name, message) {
    const el = form.elements[name];
    document.querySelector("#" + name + "-error").textContent = message;
    el.setAttribute("aria-invalid", String(Boolean(message)));
  }
  fields.forEach((name) =>
    form.elements[name].addEventListener("input", () => {
      if (form.elements[name].getAttribute("aria-invalid") === "true")
        showError(name, errorFor(name));
    }),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let first = null;
    fields.forEach((name) => {
      const message = errorFor(name);
      showError(name, message);
      if (message && !first) first = form.elements[name];
    });
    const message = document.querySelector("#form-message");
    if (first) {
      message.textContent = "Исправьте ошибки в отмеченных полях.";
      first.focus();
      return;
    }
    message.textContent =
      "Заявка успешно подготовлена. Это учебная демонстрация — данные не отправлены.";
    form.reset();
    fields.forEach((name) => showError(name, ""));
  });
}
