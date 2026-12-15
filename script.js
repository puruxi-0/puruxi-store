
/* =====================================
   PURUXI® | SHOP FUNCTIONALITY
===================================== */

// PRODUCTS
// Mais tarde poderás gerir estes dados através do Pages CMS.

const PRODUCTS = [
  /*
  Exemplo de produto:

  {
    id: "STK-001",
    name: "Nome do produto",
    category: "Stickers",
    description: "Descrição do produto.",
    price: 0.50,
    image: "assets/images/sticker.jpg",
    available: true
  }
  */
];

const INSTAGRAM_URL = "https://www.instagram.com/puruxi_/";

const money = new Intl.NumberFormat("pt-PT", {
  style: "currency",
  currency: "EUR"
});

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// CART STORAGE

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("puruxi-cart") || "[]");

    if (!Array.isArray(saved)) return [];

    return saved.filter(item =>
      PRODUCTS.some(product => product.id === item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  } catch {
    return [];
  }
}

let cart = loadCart();

function saveCart() {
  localStorage.setItem("puruxi-cart", JSON.stringify(cart));
}

// PRODUCT CATALOGUE

function renderProducts() {
  const grid = document.getElementById("product-grid");

  if (!grid) return;

  if (PRODUCTS.length === 0) {
    grid.innerHTML = `
      <p class="coming-soon">
        NEW OBJECTS COMING SOON...
      </p>
    `;
    return;
  }

  grid.innerHTML = PRODUCTS.map(product => {
    const image = product.image
      ? `<img src="${escapeHTML(product.image)}"
          alt="${escapeHTML(product.name)}"
          loading="lazy">`
      : `<span class="product-placeholder">PURUXI OBJECT</span>`;

    return `
      <article class="product-card">
        <div class="product-image">
          ${image}
        </div>

        <div class="product-info">
          <span class="product-category">
            ${escapeHTML(product.category)}
          </span>

          <h3>${escapeHTML(product.name)}</h3>

          <p class="product-description">
            ${escapeHTML(product.description)}
          </p>

          <div class="product-bottom">
            <span class="product-price">
              ${money.format(product.price)}
            </span>

            <button
              class="add-button"
              data-add="${escapeHTML(product.id)}"
              ${product.available === false ? "disabled" : ""}
            >
              ${product.available === false
                ? "SOLD OUT"
                : "ADD TO BAG +"}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

// CART INTERFACE

function createCartInterface() {
  const header = document.querySelector(".site-header");

  if (!header || document.getElementById("cart-panel")) return;

  const button = document.createElement("button");
  button.className = "cart-button";
  button.id = "cart-open";
  button.innerHTML = 'BAG (<span id="cart-count">0</span>)';

  header.appendChild(button);

  document.body.insertAdjacentHTML("beforeend", `
    <div class="cart-overlay" id="cart-overlay"></div>

    <aside
      class="cart-panel"
      id="cart-panel"
      aria-label="O teu carrinho"
      aria-hidden="true"
    >
      <div class="cart-heading">
        <h2>YOUR BAG</h2>
        <button class="cart-close" id="cart-close"
          aria-label="Fechar carrinho">×</button>
      </div>

      <div class="cart-items" id="cart-items"></div>

      <div class="cart-footer">
        <div class="cart-total">
          <span>SUBTOTAL</span>
          <span id="cart-total">0,00 €</span>
        </div>

        <button class="checkout-button" id="checkout-button">
          PREPARE MY ORDER ↗
        </button>

        <p class="cart-note">
          Os portes serão calculados e confirmados
          antes do pagamento.
        </p>

        <p class="cart-feedback" id="cart-feedback"
          aria-live="polite"></p>
      </div>
    </aside>
  `);
}

function openCart() {
  document.getElementById("cart-panel").classList.add("is-open");
  document.getElementById("cart-overlay").classList.add("is-open");
  document.getElementById("cart-panel").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  document.getElementById("cart-panel").classList.remove("is-open");
  document.getElementById("cart-overlay").classList.remove("is-open");
  document.getElementById("cart-panel").setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

// CART OPERATIONS

function addToCart(id) {
  const product = PRODUCTS.find(item => item.id === id);

  if (!product || product.available === false) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart();
  renderCart();

  document.getElementById("cart-feedback").textContent =
    "Added to your bag.";

  openCart();
}

function changeQuantity(id, amount) {
  const item = cart.find(item => item.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(item => item.id !== id);
  }

  saveCart();
  renderCart();
}

function getSubtotal() {
  return cart.reduce((total, item) => {
    const product = PRODUCTS.find(p => p.id === item.id);

    return product
      ? total + product.price * item.quantity
      : total;
  }, 0);
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  document.getElementById("cart-count").textContent = count;
  document.getElementById("cart-total").textContent =
    money.format(getSubtotal());

  if (cart.length === 0) {
    container.innerHTML = `
      <p class="cart-empty">
        Your bag is currently empty.
        <br><br>
        Explore the archive and find something you love.
      </p>
    `;
    return;
  }

  container.innerHTML = cart.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);

    if (!product) return "";

    return `
      <div class="cart-item">
        <div>
          <h3>${escapeHTML(product.name)}</h3>
          <p>${money.format(product.price)} / unit</p>

          <div class="quantity-controls">
            <button data-change="${escapeHTML(product.id)}" data-amount="-1"
              aria-label="Diminuir quantidade">−</button>

            <span>${item.quantity}</span>

            <button data-change="${escapeHTML(product.id)}" data-amount="1"
              aria-label="Aumentar quantidade">+</button>
          </div>
        </div>

        <span class="cart-item-price">
          ${money.format(product.price * item.quantity)}
        </span>
      </div>
    `;
  }).join("");
}

// ORDER MESSAGE

async function prepareOrder() {
  if (cart.length === 0) {
    document.getElementById("cart-feedback").textContent =
      "Your bag is empty.";
    return;
  }

  const lines = cart.map(item => {
    const product = PRODUCTS.find(p => p.id === item.id);

    return `${item.quantity} x ${product.name} (${product.id})`;
  });

  const message = [
    "Hello PURUXI! I would like to place an order:",
    "",
    ...lines,
    "",
    `Subtotal: ${money.format(getSubtotal())}`,
    "Please confirm availability and shipping costs.",
    "Thank you!"
  ].join("\n");

  const feedback = document.getElementById("cart-feedback");

  try {
    await navigator.clipboard.writeText(message);

    feedback.textContent =
      "Order copied! Opening Instagram...";

    window.open(INSTAGRAM_URL, "_blank", "noopener");
  } catch {
    feedback.textContent =
      "Could not copy automatically. Please try another browser.";
  }
}

// EVENTS

document.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");

  if (addButton) {
    addToCart(addButton.dataset.add);
    return;
  }

  const quantityButton = event.target.closest("[data-change]");

  if (quantityButton) {
    changeQuantity(
      quantityButton.dataset.change,
      Number(quantityButton.dataset.amount)
    );
    return;
  }

  if (event.target.closest("#cart-open")) {
    openCart();
  }

  if (
    event.target.closest("#cart-close") ||
    event.target.closest("#cart-overlay")
  ) {
    closeCart();
  }

  if (event.target.closest("#checkout-button")) {
    prepareOrder();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

// START

renderProducts();
createCartInterface();
renderCart();
