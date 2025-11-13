document.addEventListener('DOMContentLoaded', function () {
  // 1. Handle "Add to Invoice" Buttons Only
  const addButtons = document.querySelectorAll('.add-invoice');

  addButtons.forEach(button => {
    button.addEventListener('click', () => {
      const itemName = button.parentElement.querySelector('.item-title').innerText;

      let invoiceItems = JSON.parse(localStorage.getItem('invoiceItems')) || [];
      invoiceItems.push(itemName);
      localStorage.setItem('invoiceItems', JSON.stringify(invoiceItems));
      showConfirmation();
      updateCartCount();
    });
  });

  // 2. Handle Invoice Page Display with Remove Buttons
  const invoiceContainer = document.getElementById('invoice-items');

  if (invoiceContainer) {
    displayInvoiceItems();
  }

  function displayInvoiceItems() {
    const invoiceItems = JSON.parse(localStorage.getItem('invoiceItems')) || [];

    if (invoiceItems.length === 0) {
      invoiceContainer.innerHTML = "<p>No items added yet.</p>";
    } else {
      invoiceContainer.innerHTML = "";
      invoiceItems.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.innerHTML = `${item} <button class="remove-item" data-index="${index}">Remove</button>`;
        invoiceContainer.appendChild(itemDiv);
      });

      const removeButtons = document.querySelectorAll('.remove-item');
      removeButtons.forEach(button => {
        button.addEventListener('click', () => {
          const index = button.getAttribute('data-index');
          invoiceItems.splice(index, 1);
          localStorage.setItem('invoiceItems', JSON.stringify(invoiceItems));
          updateCartCount();
          displayInvoiceItems();
        });
      });
    }
  }

  // 3. Handle Invoice Form Submission
  const invoiceForm = document.getElementById('invoiceForm');
  if (invoiceForm) {
    invoiceForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = document.getElementById('customerEmail').value;
      if (email.trim() === "") {
        alert("Please enter your email.");
        return;
      }
      alert(`Invoice request sent to: ${email}`);
      localStorage.removeItem('invoiceItems');
      window.location.href = "thankyou.html";
    });
  }

  // 4. Show confirmation message when item added
  function showConfirmation() {
    const message = document.getElementById('confirmation-message');
    if (message) {
      message.style.display = 'block';
      setTimeout(() => {
        message.style.display = 'none';
      }, 2000);
    }
  }

  // 5. Cart count handling
  function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
      const invoiceItems = JSON.parse(localStorage.getItem('invoiceItems')) || [];
      cartCount.textContent = invoiceItems.length;
    }
  }

  updateCartCount();
});
const invoiceForm = document.getElementById('invoiceForm');
if (invoiceForm) {
  invoiceForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const email = document.getElementById('customerEmail').value;
    const items = JSON.parse(localStorage.getItem('invoiceItems')) || [];

    if (!email.trim()) {
      alert("Please enter your email.");
      return;
    }

    fetch("http://127.0.0.1:5000/send-invoice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, items })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          alert("Invoice sent to your email!");
          localStorage.removeItem("invoiceItems");
          window.location.href = "thankyou.html";
        } else {
          alert("Failed to send invoice: " + data.message);
        }
      })
      .catch(err => {
        console.error("Error sending invoice:", err);
        alert("Something went wrong. Please try again.");
      });
  });
}
