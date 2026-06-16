const SHIPPING_FEE = 0;

function formatMoney(amount) {
  return `EGP ${amount.toFixed(2)}`;
}

function updateOrderSummary(subtotal, shippingFee) {
  const total = subtotal + shippingFee;
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shipping-fee");
  const totalEl = document.getElementById("final-total");

  if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
  if (shippingEl) {
    shippingEl.textContent = shippingFee === 0 ? "Free" : formatMoney(shippingFee);
  }
  if (totalEl) {
    totalEl.textContent = formatMoney(total);
    totalEl.dataset.amount = total.toFixed(2);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const claim = JSON.parse(localStorage.getItem("pending_claim") || "null");

  if (claim && claim.type === "auction_win") {
    const itemsList = document.getElementById("payment-items-list");
    const amount = parseFloat(claim.amount) || 0;

    if (itemsList) {
      itemsList.innerHTML = `
        <div style="display:flex; justify-content:space-between; padding: 12px 0; border-bottom: 1px solid #eee;">
          <div>
            <div style="font-weight:700; color:#1e293b;">🏆 ${claim.itemName}</div>
            <div style="font-size:0.85rem; color:#64748b;">Auction Win — Spare Part</div>
          </div>
          <strong style="color:#4f46e5;">${formatMoney(amount)}</strong>
        </div>`;
    }

    updateOrderSummary(amount, SHIPPING_FEE);

    const title = document.querySelector(".page-title");
    if (title) title.textContent = "🏆 Claim Your Auction Prize";

    const btn = document.querySelector(".place-order-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        localStorage.removeItem("pending_claim");
      });
    }
  } else {
    const itemsList = document.getElementById("payment-items-list");

    fetch("get-cart.php")
      .then((res) => res.json())
      .then((cartItems) => {
        if (!itemsList) return;

        if (!cartItems || cartItems.length === 0) {
          itemsList.innerHTML =
            "<p style='text-align:center; color:#64748b; padding: 12px 0;'>Your cart is empty.</p>";
          updateOrderSummary(0, 0);
          return;
        }

        let subtotal = 0;
        itemsList.innerHTML = cartItems
          .map((item) => {
            const price = parseFloat(item.price) || 0;
            subtotal += price;
            return `
              <div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #eee;">
                <span style="font-weight:600;">${item.name}</span>
                <strong>${formatMoney(price)}</strong>
              </div>`;
          })
          .join("");

        updateOrderSummary(subtotal, SHIPPING_FEE);
      })
      .catch((error) => {
        console.error("Error loading cart:", error);
        if (itemsList) {
          itemsList.innerHTML =
            "<p style='text-align:center; color:red; padding: 12px 0;'>Could not load cart items.</p>";
        }
        updateOrderSummary(0, 0);
      });
  }

  const paymentValidator = new FormValidator("payment-form");
  const paymentMethods = document.querySelectorAll('input[name="payment-method"]');
  const cardDetails = document.getElementById("card-details");

  paymentMethods.forEach((method) => {
    method.addEventListener("change", (e) => {
      cardDetails.style.display = e.target.value === "card" ? "block" : "none";
    });
  });

  const form = document.getElementById("payment-form");
  const submitBtn = form.querySelector(".place-order-btn");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (paymentValidator.validate()) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.7";
      submitBtn.style.cursor = "not-allowed";
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

      const totalAmount =
        parseFloat(document.getElementById("final-total")?.dataset.amount) || 0;
      const paymentMethod =
        document.querySelector('input[name="payment-method"]:checked')?.value || "card";

      const data = {
        fullName: form.querySelector('[name="full-name"]').value,
        email: form.querySelector('[name="email"]').value,
        address: form.querySelector('[name="address"]').value,
        city: form.querySelector('[name="city"]').value,
        phone: form.querySelector('[name="phone"]').value,
        paymentMethod,
        totalAmount,
      };

      fetch("submit-order.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
        .then((res) => res.json())
        .then((result) => {
          if (result.success) {
            localStorage.removeItem("pending_claim");
            showToast("Order placed successfully! Redirecting...", "success");
            setTimeout(() => {
              window.location.href = "index.php";
            }, 2000);
          } else {
            submitBtn.disabled = false;
            submitBtn.style.opacity = "1";
            submitBtn.style.cursor = "pointer";
            submitBtn.innerHTML = "Complete Purchase";
            showToast(result.message || "Something went wrong.", "error");
          }
        })
        .catch((error) => {
          console.error("Error:", error);
          submitBtn.disabled = false;
          submitBtn.style.opacity = "1";
          submitBtn.style.cursor = "pointer";
          submitBtn.innerHTML = "Complete Purchase";
          showToast("Could not connect to server.", "error");
        });
    } else {
      showToast("Please check the highlighted errors", "error");
    }
  });
});
