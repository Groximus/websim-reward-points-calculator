let products = [];
let productIdCounter = 0;

function sanitizeAmount(raw) {
  if (!raw) return '';
  // Remove all commas
  let s = raw.replace(/,/g, '');
  // If there's a dot, keep only the part before it (ignore cents)
  const dotIndex = s.indexOf('.');
  if (dotIndex !== -1) {
    s = s.slice(0, dotIndex);
  }
  // Keep only digits
  s = s.replace(/\D/g, '');
  return s;
}

function amountToNumber(raw) {
  const sanitized = sanitizeAmount(raw);
  return sanitized ? parseInt(sanitized, 10) : 0;
}

function addProduct() {
  const id = productIdCounter++;
  products.push({ id, name: '', price: 0, rawPrice: '' });
  renderProducts();
  calculate();
}

function removeProduct(id) {
  products = products.filter(p => p.id !== id);
  renderProducts();
  calculate();
}

function updateProduct(id, field, value) {
  const product = products.find(p => p.id === id);
  if (product) {
    if (field === 'price') {
      const sanitized = sanitizeAmount(value);
      product.rawPrice = sanitized;
      product.price = sanitized ? parseInt(sanitized, 10) : 0;
    } else {
      product[field] = value;
    }
    calculate();
  }
}

function renderProducts() {
  const container = document.getElementById('productsList');

  if (products.length === 0) {
    container.innerHTML = '<div class="empty-state">No products added yet</div>';
    return;
  }

  container.innerHTML = products.map(product => `
    <div class="product-item">
      <div class="product-input">
        <label>Product Name</label>
        <input 
          type="text" 
          placeholder="Product name" 
          value="${product.name}"
          data-id="${product.id}"
          data-field="name"
        >
      </div>
      <div class="product-input">
        <label>Price</label>
        <input 
          type="text" 
          placeholder="0"
          value="${product.rawPrice || ''}"
          data-id="${product.id}"
          data-field="price"
        >
      </div>
      <button class="btn-remove" data-id="${product.id}">×</button>
    </div>
  `).join('');

  // Add event listeners
  container.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', (e) => {
      const id = parseInt(e.target.dataset.id);
      const field = e.target.dataset.field;
      const value = e.target.value;
      updateProduct(id, field, value);

      if (field === 'price') {
        const sanitized = sanitizeAmount(value);
        e.target.value = sanitized;
      }
    });
  });

  container.querySelectorAll('.btn-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(e.target.dataset.id);
      removeProduct(id);
    });
  });
}

function calculate() {
  const totalPurchaseInput = document.getElementById('totalPurchase');
  const totalRewardsInput = document.getElementById('totalRewards');
  const additionalDiscountsInput = document.getElementById('additionalDiscounts');

  // Sanitize and update display for main inputs
  const sanitizedPurchase = sanitizeAmount(totalPurchaseInput.value);
  totalPurchaseInput.value = sanitizedPurchase;
  const sanitizedRewards = sanitizeAmount(totalRewardsInput.value);
  totalRewardsInput.value = sanitizedRewards;
  const sanitizedDiscounts = sanitizeAmount(additionalDiscountsInput ? additionalDiscountsInput.value : '');
  if (additionalDiscountsInput) {
    additionalDiscountsInput.value = sanitizedDiscounts;
  }

  const totalPurchase = amountToNumber(totalPurchaseInput.value);
  const totalRewards = amountToNumber(totalRewardsInput.value);
  const additionalDiscounts = amountToNumber(additionalDiscountsInput ? additionalDiscountsInput.value : '0');

  const effectiveTotalPurchase = Math.max(totalPurchase - additionalDiscounts, 0);

  const resultsContainer = document.getElementById('results');

  if (products.length === 0 || effectiveTotalPurchase === 0) {
    resultsContainer.innerHTML = '<div class="empty-state">Add products and enter purchase details to see rewards distribution</div>';
    return;
  }

  const results = products.map(product => {
    const proportion = effectiveTotalPurchase > 0 ? (product.price / effectiveTotalPurchase) : 0;
    const rawRewardsUsed = totalRewards * proportion;
    const rewardsUsed = Math.ceil(rawRewardsUsed);
    return {
      ...product,
      proportion,
      rewardsUsed
    };
  });

  resultsContainer.innerHTML = results.map(result => `
    <div class="result-item">
      <div class="result-name">${result.name || 'Unnamed Product'}</div>
      <div class="result-detail">
        <span>Product Price:</span>
        <span>${result.price.toFixed(2)}</span>
      </div>
      <div class="result-detail">
        <span>Proportion:</span>
        <span>${(result.proportion * 100).toFixed(2)}%</span>
      </div>
      <div class="result-rewards">
        Rewards Used: ${result.rewardsUsed}
      </div>
    </div>
  `).join('');
}

// Initialize
document.getElementById('addProduct').addEventListener('click', addProduct);

document.getElementById('totalPurchase').addEventListener('input', (e) => {
  const sanitized = sanitizeAmount(e.target.value);
  e.target.value = sanitized;
  calculate();
});

document.getElementById('totalRewards').addEventListener('input', (e) => {
  const sanitized = sanitizeAmount(e.target.value);
  e.target.value = sanitized;
  calculate();
});

document.getElementById('additionalDiscounts').addEventListener('input', (e) => {
  const sanitized = sanitizeAmount(e.target.value);
  e.target.value = sanitized;
  calculate();
});

// Add initial products
addProduct();
calculate();