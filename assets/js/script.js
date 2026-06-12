/* Lumea Rituals — interações em JavaScript puro */
const products = [
  {
    name: "Sérum Herbário Radiante",
    desc: "Toque herbal, textura leve e acabamento luminoso para o ritual da manhã.",
    image: "assets/img/product-herbal-serum.webp",
    alt: "Frasco de sérum herbal verde Lumea",
    featured: false
  },
  {
    name: "Emulsão Âmbar Calmante",
    desc: "Camada confortável para acalmar, hidratar e preparar a pele.",
    image: "assets/img/product-amber-emulsion.webp",
    alt: "Frasco pump de emulsão âmbar Lumea",
    featured: true
  },
  {
    name: "Gotas Aqua Balance",
    desc: "Sérum aquoso para frescor imediato e sensação de equilíbrio.",
    image: "assets/img/product-aqua-drops.webp",
    alt: "Frasco azul de gotas hidratantes Lumea",
    featured: false
  },
  {
    name: "Óleo Noturno Terracota",
    desc: "Finalização noturna com toque macio e brilho sutil ao acordar.",
    image: "assets/img/product-night-oil.webp",
    alt: "Frasco conta-gotas terracota Lumea",
    featured: false
  },
  {
    name: "Creme Violeta Repair",
    desc: "Creme de conforto para uma aparência mais descansada e uniforme.",
    image: "assets/img/product-violet-cream.avif",
    alt: "Pote violeta de creme reparador Lumea",
    featured: false
  }
];

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const cartState = [];

function initHeader() {
  const header = $("[data-header]");
  const toggle = $("[data-menu-toggle]");
  const nav = $("[data-nav]");
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = document.body.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    $$("a", nav).forEach(link => {
      link.addEventListener("click", () => {
        document.body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
}

function renderBag() {
  const count = $("[data-cart-count]");
  const items = $("[data-bag-items]");
  const summary = $("[data-bag-summary]");

  if (count) count.textContent = String(cartState.length);
  if (summary) summary.textContent = `${cartState.length} ${cartState.length === 1 ? "item selecionado" : "itens selecionados"}`;
  if (!items) return;

  if (!cartState.length) {
    items.innerHTML = `<p class="bag-empty">Adicione produtos para montar um ritual fictício.</p>`;
    return;
  }

  items.innerHTML = cartState.map((product, index) => `
    <article class="bag-item">
      <img src="${product.image}" alt="" loading="lazy" />
      <div>
        <strong>${product.name}</strong>
        <span>Item ${String(index + 1).padStart(2, "0")} · seleção fictícia</span>
      </div>
    </article>
  `).join("");
}

function setBagOpen(isOpen) {
  const panel = $("[data-bag-panel]");
  const button = $("[data-cart-button]");
  const overlay = $("[data-bag-overlay]");

  document.body.classList.toggle("bag-open", isOpen);
  if (panel) panel.setAttribute("aria-hidden", String(!isOpen));
  if (overlay) overlay.setAttribute("aria-hidden", String(!isOpen));
  if (button) button.setAttribute("aria-expanded", String(isOpen));
}

function initBagDrawer() {
  const button = $("[data-cart-button]");
  const close = $("[data-close-bag]");
  const overlay = $("[data-bag-overlay]");
  if (!button) return;

  button.addEventListener("click", () => {
    setBagOpen(!document.body.classList.contains("bag-open"));
  });

  [close, overlay].forEach(element => {
    if (!element) return;
    element.addEventListener("click", () => setBagOpen(false));
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setBagOpen(false);
  });

  renderBag();
}

function initProducts() {
  const target = $("[data-products]");
  if (!target) return;

  target.innerHTML = products.map((product, index) => `
    <article class="product-card reveal ${product.featured ? "is-featured" : ""}">
      <button type="button" aria-label="Adicionar ${product.name} à sacola" data-add-product="${index}">+</button>
      <div class="product-visual" aria-hidden="false">
        <img src="${product.image}" alt="${product.alt}" loading="lazy" />
      </div>
      <h3>${product.name}</h3>
      <p>${product.desc}</p>
    </article>
  `).join("");

  $$("[data-add-product]", target).forEach(button => {
    button.addEventListener("click", () => {
      const product = products[Number(button.dataset.addProduct)];
      if (!product) return;

      cartState.push(product);
      renderBag();
      setBagOpen(true);
      button.closest(".product-card")?.classList.add("was-added");
      setTimeout(() => button.closest(".product-card")?.classList.remove("was-added"), 520);
      showToast(`${product.name} foi adicionado à sacola fictícia.`);
    });
  });
}

function initAccordion() {
  const root = $("[data-accordion]");
  if (!root) return;

  $$(".accordion-item", root).forEach(item => {
    const trigger = $(".accordion-trigger", item);
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      $$(".accordion-item", root).forEach(current => {
        current.classList.remove("is-open");
        const btn = $(".accordion-trigger", current);
        if (btn) btn.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}

function initReveal() {
  const elements = $$(".reveal");
  if (!elements.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

  elements.forEach((el, index) => {
    el.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(el);
  });
}

function initBackToTop() {
  const button = $("[data-top]");
  const progress = $("[data-progress]");
  if (!button && !progress) return;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = `${ratio * 100}%`;
    if (button) button.classList.toggle("is-visible", window.scrollY > 700);
  };

  update();
  window.addEventListener("scroll", update, { passive: true });

  if (button) {
    button.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
}

function initNewsletter() {
  const form = $("[data-newsletter]");
  if (!form) return;

  const email = $("#email", form);
  const message = $("[data-form-message]", form);

  form.addEventListener("submit", event => {
    event.preventDefault();
    const value = email.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    if (!isValid) {
      message.textContent = "Informe um e-mail válido para receber o guia.";
      email.setAttribute("aria-invalid", "true");
      showToast("Revise o e-mail informado.");
      return;
    }

    email.removeAttribute("aria-invalid");
    message.textContent = "Pronto. O guia fictício foi enviado para sua caixa de entrada.";
    form.reset();
    showToast("Cadastro simulado realizado com sucesso.");
  });
}

function initActiveLinks() {
  const links = $$(".main-nav a[href^='#']");
  if (!links.length) return;

  const sections = links
    .map(link => $(link.getAttribute("href")))
    .filter(Boolean);

  const setActive = () => {
    let activeId = "";
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 170 && rect.bottom >= 170) {
        activeId = `#${section.id}`;
      }
    });

    links.forEach(link => {
      link.classList.toggle("is-active", link.getAttribute("href") === activeId);
    });
  };

  setActive();
  window.addEventListener("scroll", setActive, { passive: true });
}

function initSubtleParallax() {
  const targets = $$('[data-depth]');
  if (!targets.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    targets.forEach(target => {
      const depth = Number(target.dataset.depth || 0.06);
      const img = $('img', target);
      if (img) img.style.transform = `scale(1.05) translateY(${y * depth}px)`;
    });
  }, { passive: true });
}

let toastTimer;
function showToast(text) {
  const toast = $("[data-toast]");
  if (!toast) return;

  toast.textContent = text;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initBagDrawer();
  initProducts();
  initAccordion();
  initReveal();
  initBackToTop();
  initNewsletter();
  initActiveLinks();
  initSubtleParallax();
});
