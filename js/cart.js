// Состояние корзины хранит только id и количество. Цены берутся из каталога.
const readStorage = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* приватный режим */
  }
};
let cart = readStorage("port-cart-v4", []);
cart = Array.isArray(cart)
  ? cart.filter(
      (row) =>
        products.some((p) => p.id === row?.id && p.isAvailable) &&
        Number.isInteger(row.qty) &&
        row.qty > 0 &&
        row.qty <= 99,
    )
  : [];
let promoActive = readStorage("port-promo-v4", false) === true;
function make(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined && content !== null) node.textContent = content;
  if (className) node.classList.add(...className.split(" "));
  return node;
}
function updateCart() {
  saveStorage("port-cart-v4", cart);
  document
    .querySelectorAll("[data-cart-count]")
    .forEach(
      (node) =>
        (node.textContent = cart.reduce((sum, row) => sum + row.qty, 0)),
    );
  renderCart();
}
function addToCart(id) {
  const p = products.find((p) => p.id === id && p.isAvailable);
  if (!p) return;
  const row = cart.find((row) => row.id === id);
  if (row) row.qty = Math.min(row.qty + 1, 99);
  else cart.push({ id, qty: 1 });
  updateCart();
}
function renderCart() {
  const items = document.querySelector("#cart-items");
  if (!items) return;
  items.replaceChildren();
  cart.forEach((row) => {
    const p = products.find((p) => p.id === row.id);
    const item = make("article", null, "cart-row");
    const pic = make("img");
    pic.src = "images/" + p.image;
    pic.alt = p.title;
    pic.width = 100;
    pic.height = 75;
    const info = make("div", null, "cart-row__info");
    info.append(make("h3", p.title), make("p", rub(p.price) + " × " + row.qty));
    const controls = make("div", null, "cart-row__controls");
    for (const [label, action] of [
      ["−", "minus"],
      ["+", "plus"],
      ["Удалить", "remove"],
    ]) {
      const btn = make("button", label, "button button--outline");
      btn.type = "button";
      btn.dataset.action = action;
      btn.dataset.id = row.id;
      btn.setAttribute(
        "aria-label",
        (action === "minus"
          ? "Уменьшить количество "
          : action === "plus"
            ? "Увеличить количество "
            : "Удалить ") + p.title,
      );
      controls.append(btn);
    }
    item.append(pic, info, controls, make("strong", rub(p.price * row.qty)));
    items.append(item);
  });
  const sum = cart.reduce(
    (total, row) =>
      total + products.find((p) => p.id === row.id).price * row.qty,
    0,
  );
  const discount = promoActive ? Math.round(sum * 0.1) : 0;
  document.querySelector("#cart-total").textContent = rub(sum);
  document.querySelector("#cart-discount").textContent = rub(discount);
  document.querySelector("#cart-final").textContent = rub(sum - discount);
  document.querySelector("#empty-cart").hidden = cart.length > 0;
  document.querySelector("#clear-cart").hidden = !cart.length;
  document.querySelector("#checkout").hidden = !cart.length;
}
function initCart() {
  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    if (add) {
      addToCart(Number(add.dataset.add));
      const notice = add
        .closest(".product-card,.product-detail__info")
        ?.querySelector(".cart-notice");
      if (notice) notice.textContent = "Товар добавлен в корзину.";
    }
    const action = event.target.closest("[data-action][data-id]");
    if (!action) return;
    const id = Number(action.dataset.id);
    const row = cart.find((row) => row.id === id);
    if (!row) return;
    if (
      action.dataset.action === "remove" ||
      (action.dataset.action === "minus" && row.qty === 1)
    )
      cart = cart.filter((row) => row.id !== id);
    else if (action.dataset.action === "plus")
      row.qty = Math.min(99, row.qty + 1);
    else if (action.dataset.action === "minus") row.qty--;
    updateCart();
  });
  document.querySelector("#clear-cart")?.addEventListener("click", () => {
    cart = [];
    promoActive = false;
    saveStorage("port-promo-v4", false);
    updateCart();
    document.querySelector("#promo-message").textContent = "Корзина очищена.";
  });
  document.querySelector("#apply-promo")?.addEventListener("click", () => {
    promoActive =
      ["DONKED10", "PORT10"].includes(
        document.querySelector("#promo").value.trim().toUpperCase(),
      );
    saveStorage("port-promo-v4", promoActive);
    document.querySelector("#promo-message").textContent = promoActive
      ? "Скидка 10% применена."
      : "Промокод не найден.";
    updateCart();
  });
  if (promoActive && document.querySelector("#promo")) {
    document.querySelector("#promo").value = "DONKED10";
    document.querySelector("#promo-message").textContent =
      "Скидка 10% применена.";
  }
  updateCart();
}
