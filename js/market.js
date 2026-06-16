function disableCartButton(btn) {
  btn.disabled = true;
  btn.textContent = "In Cart";
}

function syncCartButtons() {
  fetch("get-cart.php")
    .then((res) => res.json())
    .then((cart) => {
      const ids = new Set(cart.map((item) => String(item.id)));
      document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
        const id = btn.dataset.id || btn.closest(".product-card")?.getAttribute("data-id");
        if (ids.has(String(id))) disableCartButton(btn);
      });
    })
    .catch(() => {});
}

function loadProductsFromDB() {
  fetch('get_products.php')
    .then(response => response.json())
    .then(data => {
      const grid = document.querySelector('.products-grid');
      if (!grid) return;
      grid.innerHTML = '';
      if (!data.success || data.products.length === 0) {
        grid.innerHTML = '<p>No products found.</p>';
        return;
      }
      data.products.forEach(product => {
        const card = `
          <div class="product-card" data-id="${product.id}" data-category="${product.category}">
            <a href="product-details.html?id=${product.id}" class="product-link">
              <div class="product-image">
                <img src="${product.image_path ? product.image_path : 'imgs/hompage/repair.gif'}" alt="${product.name}" />
              </div>
              <div class="product-info">
                <span class="condition">${product.condition_type}</span>
                <h3>${product.name}</h3>
                <div class="price">EGP ${parseFloat(product.price).toFixed(2)}</div>
              </div>
            </a>
            <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
          </div>
        `;
        grid.innerHTML += card;
      });
      function tryAddWishlistButtons() {
        if (window.wishlistManager) {
          window.wishlistManager.addWishlistButtons();
          window.wishlistManager.updateWishlistButtons();
        } else {
          setTimeout(tryAddWishlistButtons, 100);
        }
      }
      tryAddWishlistButtons();
      syncCartButtons();
    })
    .catch(error => console.error('Error loading products:', error));
}

document.addEventListener("DOMContentLoaded", () => {
  loadProductsFromDB();

  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("add-to-cart-btn")) {
      if (e.target.disabled) return;
      const card = e.target.closest(".product-card");
      if (!card) return;
      const productId = card.getAttribute("data-id");
      const btn = e.target;
      fetch('add-to-cart.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.success) {
            disableCartButton(btn);
            showToast("Product added to cart successfully!", "success");
          } else if (data.message === 'Not logged in') {
            showToast("Please log in to add items to your cart.", "warning");
            setTimeout(() => { window.location.href = 'log.html'; }, 1500);
          } else if (data.message === 'Already in cart') {
            disableCartButton(btn);
            showToast("This product is already in your cart!", "warning");
          } else {
            showToast(data.message || "Failed to add product to cart.", "error");
          }
        })
        .catch((error) => {
          console.error("Error connecting to server:", error);
          showToast("An error occurred while adding the product.", "error");
        });
    }
  });

  const searchInput = document.getElementById("searchProduct");
  const filterCondition = document.getElementById("filter-condition");
  const filterCategory = document.getElementById("filter-category");
  const priceMin = document.getElementById("price-min");
  const priceMax = document.getElementById("price-max");
  const sortPrice = document.getElementById("sort-price");
  const btnApply = document.getElementById("btn-apply-filters");
  const btnReset = document.getElementById("btn-reset-filters");

  if (searchInput) {
    searchInput.addEventListener("input", debounce(() => {
      applyFiltersAndSearch();
    }, 300));
  }
  if (filterCondition) filterCondition.addEventListener("change", applyFiltersAndSearch);
  if (filterCategory) filterCategory.addEventListener("change", applyFiltersAndSearch);
  if (sortPrice) sortPrice.addEventListener("change", applyFiltersAndSearch);
  if (priceMin) priceMin.addEventListener("input", applyFiltersAndSearch);
  if (priceMax) priceMax.addEventListener("input", applyFiltersAndSearch);
  if (btnApply) btnApply.addEventListener("click", applyFiltersAndSearch);
  if (btnReset) btnReset.addEventListener("click", resetFilters);
});

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function applyFiltersAndSearch() {
  const searchTerm = document.getElementById("searchProduct")?.value.toLowerCase() || "";
  const condition = document.getElementById("filter-condition")?.value || "all";
  const category = document.getElementById("filter-category")?.value || "all";
  const minPrice = parseFloat(document.getElementById("price-min")?.value) || 0;
  const maxPrice = parseFloat(document.getElementById("price-max")?.value) || Infinity;
  const sortBy = document.getElementById("sort-price")?.value || "newest";

  const products = document.querySelectorAll(".product-card");
  let visibleCount = 0;

  products.forEach((product) => {
    const title = product.querySelector("h3")?.textContent.toLowerCase() || "";
    const conditionText = product.querySelector(".condition")?.textContent.toLowerCase() || "";
    const priceText = product.querySelector(".price")?.textContent || "0";
    const price = parseFloat(priceText.replace(/[^0-9.]/g, ""));
    const productCategory = product.getAttribute("data-category")?.toLowerCase() || "";

    const matchesSearch = title.includes(searchTerm);
    const matchesCondition = condition === "all" || conditionText.includes(condition);
    const matchesCategory = category === "all" || productCategory === category;
    const matchesPrice = price >= minPrice && price <= maxPrice;

    if (matchesSearch && matchesCondition && matchesCategory && matchesPrice) {
      product.classList.remove("hide-card");
      visibleCount++;
    } else {
      product.classList.add("hide-card");
    }
  });

  sortProducts(sortBy);

  if (visibleCount === 0) {
    showNoResults();
  } else {
    removeNoResults();
  }
}

function sortProducts(sortBy) {
  const container = document.querySelector(".products-grid");
  if (!container) return;
  let products = Array.from(document.querySelectorAll(".product-card"));
  products.sort((a, b) => {
    const priceA = parseFloat(a.querySelector(".price")?.textContent.replace(/[^0-9.]/g, "") || 0);
    const priceB = parseFloat(b.querySelector(".price")?.textContent.replace(/[^0-9.]/g, "") || 0);
    if (sortBy === "lowest") return priceA - priceB;
    if (sortBy === "highest") return priceB - priceA;
    const idA = parseInt(a.getAttribute("data-id") || 0);
    const idB = parseInt(b.getAttribute("data-id") || 0);
    return idB - idA;
  });
  products.forEach((product) => container.appendChild(product));
}

function resetFilters() {
      if (document.getElementById("searchProduct")) {
        document.getElementById("searchProduct").value = "";
      }
      if (document.getElementById("filter-condition")) {
        document.getElementById("filter-condition").value = "all";
      }
      if (document.getElementById("filter-category")) {
        document.getElementById("filter-category").value = "all";
      }
      if (document.getElementById("price-min")) {
        document.getElementById("price-min").value = "";
      }
      if (document.getElementById("price-max")) {
        document.getElementById("price-max").value = "";
      }
      if (document.getElementById("sort-price")) {
        document.getElementById("sort-price").value = "newest";
      }
    }