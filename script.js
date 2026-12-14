// HEYTOR IMPORTS — carrinho, filtros, carrossel e checkout demonstrativo
const WHATSAPP_NUMBER = "5532999688106";
const products = {
  "flamengo-home": { name:"Camisa Flamengo I 26/27 Torcedor", price:219.90 },
  "vasco-home": { name:"Camisa Vasco I 26/27 Torcedor", price:209.90 },
  "palmeiras-home": { name:"Camisa Palmeiras I 26/27 Torcedor", price:219.90 },
  "corinthians-home": { name:"Camisa Corinthians I 26/27 Torcedor", price:214.90 },
  "real-home": { name:"Camisa Real Madrid I 26/27 Torcedor", price:249.90 },
  "barcelona-home": { name:"Camisa Barcelona I 26/27 Torcedor", price:249.90 },
  "city-home": { name:"Camisa Manchester City I 26/27", price:239.90 },
  "psg-home": { name:"Camisa PSG I 26/27 Torcedor", price:239.90 }
};
let cart = [];
let activeSlide = 0;
let slideTimer;
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const money = (value) => value.toLocaleString("pt-BR", { style:"currency", currency:"BRL" });

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// Filtros do catálogo
function setFilter(category) {
  $$(".filter-btn").forEach(btn => btn.classList.toggle("active", btn.dataset.filter === category));
  $$(".product-card").forEach(card => card.hidden = category !== "todos" && card.dataset.category !== category);
}
$$(".filter-btn").forEach(btn => btn.addEventListener("click", () => setFilter(btn.dataset.filter)));
$$("[data-filter-link]").forEach(link => link.addEventListener("click", () => {
  setFilter(link.dataset.filterLink);
  $("#mainNav").classList.remove("open");
  $("#menuToggle").setAttribute("aria-expanded", "false");
}));

// Carrossel
const slides = $$(".hero-slide");
function renderSlide(index) {
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle("active", i === activeSlide));
  $$("#heroDots button").forEach((dot, i) => {
    dot.classList.toggle("active", i === activeSlide);
    dot.setAttribute("aria-current", i === activeSlide ? "true" : "false");
  });
}
slides.forEach((_, i) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Ir para o slide ${i + 1}`);
  dot.addEventListener("click", () => { renderSlide(i); restartSlider(); });
  $("#heroDots").appendChild(dot);
});
function restartSlider() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => renderSlide(activeSlide + 1), 5000);
}
$("#prevSlide").addEventListener("click", () => { renderSlide(activeSlide - 1); restartSlider(); });
$("#nextSlide").addEventListener("click", () => { renderSlide(activeSlide + 1); restartSlider(); });
renderSlide(0); restartSlider();

// Carrinho: itens iguais (produto + tamanho) são agrupados.
function addToCart(id, size) {
  const existing = cart.find(item => item.id === id && item.size === size);
  if (existing) existing.quantity += 1;
  else cart.push({ id, size, quantity:1 });
  renderCart();
  showToast("Produto adicionado ao carrinho!");
}
$$(".add-btn").forEach(button => button.addEventListener("click", () => {
  const card = button.closest(".product-card");
  addToCart(button.dataset.add, card.querySelector(".size-select").value);
}));
function cartSubtotal() {
  return cart.reduce((sum, item) => sum + products[item.id].price * item.quantity, 0);
}
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(cartSubtotal());
  $("#checkoutBtn").disabled = cart.length === 0;
  if (!cart.length) {
    $("#cartItems").innerHTML = '<p class="empty-cart">Seu carrinho está vazio.</p>';
    return;
  }
  $("#cartItems").innerHTML = cart.map((item, index) => `
    <div class="cart-row">
      <div><h4>${products[item.id].name}</h4><p>Tamanho: ${item.size} • ${money(products[item.id].price)} cada</p>
        <strong>${money(products[item.id].price * item.quantity)}</strong></div>
      <div class="cart-actions"><button class="qty-btn" data-cart-action="minus" data-index="${index}" aria-label="Diminuir quantidade">−</button><b>${item.quantity}</b><button class="qty-btn" data-cart-action="plus" data-index="${index}" aria-label="Aumentar quantidade">+</button><button class="remove-btn" data-cart-action="remove" data-index="${index}">Remover</button></div>
    </div>`).join("");
}
$("#cartItems").addEventListener("click", event => {
  const button = event.target.closest("[data-cart-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  const action = button.dataset.cartAction;
  if (action === "plus") cart[index].quantity += 1;
  if (action === "minus") cart[index].quantity -= 1;
  if (action === "remove" || cart[index]?.quantity <= 0) cart.splice(index, 1);
  renderCart();
});

// Gaveta lateral
function openCart() {
  $("#cartDrawer").classList.add("open");
  $("#drawerBackdrop").classList.add("show");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
}
function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#drawerBackdrop").classList.remove("show");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
}
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#continueShopping").addEventListener("click", closeCart);
$("#drawerBackdrop").addEventListener("click", closeCart);

// Checkout e resumo Pix ilustrativo. Para cobrar de verdade, integre um PSP/gateway no backend.
function orderText(customer = {}) {
  const lines = cart.map(item => `• ${products[item.id].name} | Tam. ${item.size} | Qtd. ${item.quantity} | ${money(products[item.id].price * item.quantity)}`);
  return `Olá! Gostaria de dar sequência ao pedido na HEYTOR IMPORTS.\n\n${lines.join("\n")}\n\nTotal demonstrativo: ${money(cartSubtotal())}\nNome: ${customer.name || ""}\nEndereço: ${customer.address || ""}\nWhatsApp: ${customer.phone || ""}\n\nEstou enviando o resumo do pedido.`;
}
function openCheckout() {
  if (!cart.length) return;
  closeCart();
  $("#checkoutSummary").innerHTML = cart.map(item =>
    `<div class="summary-line"><span>${products[item.id].name} (${item.size}) × ${item.quantity}</span><b>${money(products[item.id].price * item.quantity)}</b></div>`
  ).join("");
  $("#checkoutTotal").textContent = money(cartSubtotal());
  const demoPayload = `DEMO-NAO-PAGAVEL-HEYTOR-IMPORTS-${Date.now()}`;
  $("#pixCode").value = demoPayload;
  $("#pixQr").src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(demoPayload)}`;
  $("#checkoutBackdrop").classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeCheckout() {
  $("#checkoutBackdrop").classList.remove("show");
  document.body.style.overflow = "";
}
$("#checkoutBtn").addEventListener("click", openCheckout);
$("#closeCheckout").addEventListener("click", closeCheckout);
$("#checkoutBackdrop").addEventListener("click", event => {
  if (event.target === $("#checkoutBackdrop")) closeCheckout();
});
$("#checkoutForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const customer = { name:data.get("customer"), phone:data.get("phone"), address:data.get("address") };
  $("#pixFeedback").textContent = "Resumo preparado. Atenção: QR Code e Pix são apenas demonstrativos; não realize pagamento.";
  $("#sendReceipt").dataset.customer = JSON.stringify(customer);
});
$("#copyPix").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("#pixCode").value);
    $("#pixFeedback").textContent = "Código demonstrativo copiado!";
    showToast("Código de demonstração copiado.");
  } catch {
    $("#pixCode").select();
    document.execCommand("copy");
    $("#pixFeedback").textContent = "Selecione e copie o código demonstrativo.";
  }
});
$("#sendReceipt").addEventListener("click", () => {
  let customer = {};
  try { customer = JSON.parse($("#sendReceipt").dataset.customer || "{}"); } catch {}
  const message = orderText(customer);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

// Formulário de suporte: encaminha a mensagem para o WhatsApp da loja.
$("#supportForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = `Olá! Preciso de atendimento na HEYTOR IMPORTS.\nNome: ${data.get("name")}\nE-mail: ${data.get("email")}\nPedido: ${data.get("order") || "Não informado"}\nMensagem: ${data.get("message")}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

// Menu mobile e tecla Esc
$("#menuToggle").addEventListener("click", () => {
  const open = $("#mainNav").classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(open));
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeCart(); closeCheckout(); }
});
renderCart();
