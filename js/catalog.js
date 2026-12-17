function productCard(p) {
  const card = make("article", null, "product-card");
  if (p.badge) card.append(make("span", p.badge, "product-card__badge"));
  const link = make("a", null, "product-card__image");
  link.href = p.id === 1 ? "product.html" : "product-" + p.id + ".html";
  const img = make("img");
  img.src = "images/" + p.image;
  img.alt = p.title;
  img.width = 640;
  img.height = 480;
  img.loading = "lazy";
  img.srcset =
    "images/product-" + p.id + "-small.webp 320w, images/" + p.image + " 640w";
  img.sizes = "(max-width: 650px) 90vw, 300px";
  link.append(img);
  const body = make("div", null, "product-card__body");
  body.append(
    make(
      "p",
      categories[p.category] + " · ★ " + p.rating,
      "product-card__category",
    ),
    make("h3", p.title, "product-card__title"),
    make("p", p.description, "product-card__description"),
    make(
      "p",
      p.isAvailable ? "В наличии" : "Под заказ",
      "product-card__stock" +
        (p.isAvailable ? "" : " product-card__stock--out"),
    ),
  );
  const bottom = make("div", null, "product-card__bottom");
  const details = make("a", "Подробнее", "button button--outline");
  details.href = link.href;
  const add = make(
    "button",
    p.isAvailable ? "В корзину" : "Нет в наличии",
    "button",
  );
  add.type = "button";
  add.dataset.add = p.id;
  add.disabled = !p.isAvailable;
  bottom.append(
    make("strong", rub(p.price), "product-card__price"),
    details,
    add,
  );
  const msg = make("p", null, "cart-notice");
  msg.setAttribute("role", "status");
  body.append(bottom, msg);
  card.append(link, body);
  return card;
}
function initCatalog() {
  const target = document.querySelector("#product-list");
  if (!target) return;
  const search = document.querySelector("#search"),
    cat = document.querySelector("#category"),
    sort = document.querySelector("#sort"),
    available = document.querySelector("#available");
  const fromUrl = new URLSearchParams(location.search).get("category");
  if (fromUrl && Object.hasOwn(categories, fromUrl)) cat.value = fromUrl;
  function render() {
    let result = products.filter(
      (p) =>
        p.title.toLowerCase().includes(search.value.trim().toLowerCase()) &&
        (!cat.value || p.category === cat.value) &&
        (!available.checked || p.isAvailable),
    );
    if (sort.value === "asc")
      result = [...result].sort((a, b) => a.price - b.price);
    if (sort.value === "desc")
      result = [...result].sort((a, b) => b.price - a.price);
    if (sort.value === "title")
      result = [...result].sort((a, b) => a.title.localeCompare(b.title));
    target.replaceChildren(...result.map(productCard));
    document.querySelector("#result-count").textContent =
      "Найдено: " + result.length + " из " + products.length;
    document.querySelector("#empty-state").hidden = result.length !== 0;
  }
  function reset() {
    search.value = "";
    cat.value = "";
    sort.value = "default";
    available.checked = false;
    render();
    search.focus();
  }
  search.addEventListener("input", render);
  [cat, sort, available].forEach((el) => el.addEventListener("change", render));
  document.querySelector("#clear-filters").addEventListener("click", reset);
  document.querySelector("#empty-reset").addEventListener("click", reset);
  render();
}
