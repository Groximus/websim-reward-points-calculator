let products = [];
let productIdCounter = 0;

function sanitizeNumberInput(value) {
  // Remove all commas and ensure period is used as decimal separator
  return value.replace(/,/g, '');
}

function addProduct() {
  const id = productIdCounter++;
  products.push({ id, name: '', price: 0 });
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
    product[field] = value;
    calculate();
  }
}

function renderProducts() {
  const container = document.getElementById('productsList');

  if (products.length === 0) {
    container.innerHTML = '<div class=\"empty-state\">No products added yet</div>';
    return;
  }

  container.innerHTML = products.map(product => `
    <div class=\"product-item\">
      <div class=\"product-input\">
        <label>Product Name</label>
        <input 
          type=\"text\" 
          placeholder=\"Product name\" 
          value=\"${product.name}\"
          data-id=\"${product.id}\"
          data-field=\"name\"
        >
      </div>
      <div class=\"product-input\">
        <label>Price</label>
        <input 
          type=\"number\" 
          min=\"0\" 
          step=\"0.01\" 
          placeholder=\"0.00\"
          value=\"${product.price || ''}\"
          data-id=\"${product.id}\"
          data-field=\"price\"
        >
      </div>
      <button class=\"btn-remove\" data-id=\"${product.id}\">×</button>
    </div>
  `).join('');

  // Add event listeners
  container.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', (e) => {
      const id = parseInt(e.target.dataset.id);
      const field = e.target.dataset.field;
      let value;
      if (field === 'price') {
        const sanitized = sanitizeNumberInput(e.target.value);
        value = parseFloat(sanitized) || 0;
        e.target.value = sanitized; // Update display to remove commas
      } else {
        value = e.target.value;
      }
      updateProduct(id, field, value);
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
  const totalPurchase = parseFloat(sanitizeNumberInput(document.getElementById('totalPurchase').value)) || 0;
  const totalRewards = parseFloat(sanitizeNumberInput(document.getElementById('totalRewards').value)) || 0;
  const resultsContainer = document.getElementById('results');

  if (products.length === 0 || totalPurchase === 0) {
    resultsContainer.innerHTML = '<div class=\"empty-state\">Add products and enter purchase details to see rewards distribution</div>';
    return;
  }

  const results = products.map(product => {
    const proportion = product.price / totalPurchase;
    const rewardsUsed = totalRewards * proportion;
    return {
      ...product,
      proportion,
      rewardsUsed
    };
  });

  resultsContainer.innerHTML = results.map(result => `
    <div class=\"result-item\">
      <div class=\"result-name\">${result.name || 'Unnamed Product'}</div>
      <div class=\"result-detail\">
        <span>Product Price:</span>
        <span>$${result.price.toFixed(2)}</span>
      </div>
      <div class=\"result-detail\">
        <span>Proportion:</span>
        <span>${(result.proportion * 100).toFixed(2)}%</span>
      </div>
      <div class=\"result-rewards\">
        Rewards Used: $${result.rewardsUsed.toFixed(2)}
      </div>
    </div>
  `).join('');
}

// Initialize
document.getElementById('addProduct').addEventListener('click', addProduct);

const totalPurchaseInput = document.getElementById('totalPurchase');
const totalRewardsInput = document.getElementById('totalRewards');

totalPurchaseInput.addEventListener('input', (e) => {
  e.target.value = sanitizeNumberInput(e.target.value);
  calculate();
});

totalRewardsInput.addEventListener('input', (e) => {
  e.target.value = sanitizeNumberInput(e.target.value);
  calculate();
});

// Add initial products
addProduct();
calculate();