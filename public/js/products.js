// Products page JavaScript

const API_BASE_URL = '/api';

// Create Product Form Handler
document.getElementById('createProductForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('productName').value;
    const description = document.getElementById('productDescription').value;
    const price = parseFloat(document.getElementById('productPrice').value);

    try {
        const result = await fetch(`${API_BASE_URL}/product/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description, price })
        });

        const data = await result.json();

        if (!result.ok) throw new Error(data.error || 'Failed to create product');

        displayResult('createProductResult', data);
        e.target.reset();
        
        // Auto-load products after creation
        loadProducts();
    } catch (error) {
        displayResult('createProductResult', error.message, true);
    }
});

// Load Products
async function loadProducts() {
    try {
        const products = await fetch(`${API_BASE_URL}/product/products`).then(r => r.json());
        
        const container = document.getElementById('productsList');
        
        if (products.length === 0) {
            container.innerHTML = '<p>No products found. Create one above!</p>';
            return;
        }

        container.innerHTML = products.map(product => {
            const price = product.default_price;
            const priceAmount = price && price.unit_amount ? (price.unit_amount / 100).toFixed(2) : 'N/A';
            const currency = price && price.currency ? price.currency.toUpperCase() : '';
            
            return `
                <div class="product-item">
                    <h3>${product.name}</h3>
                    <p>${product.description || 'No description'}</p>
                    <div class="product-price">${priceAmount} ${currency}</div>
                    <p><strong>Product ID:</strong> <code>${product.id}</code></p>
                    ${price && price.id ? `<p><strong>Price ID:</strong> <code>${price.id}</code></p>` : ''}
                    <p><strong>Status:</strong> ${product.active ? '✓ Active' : '✗ Inactive'}</p>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsList').innerHTML = 
            `<p class="alert alert-error">Error loading products: ${error.message}</p>`;
    }
}

document.getElementById('loadProductsBtn')?.addEventListener('click', loadProducts);

// Create Price Form Handler
document.getElementById('createPriceForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const productId = document.getElementById('priceProductId').value;
    const amount = parseFloat(document.getElementById('priceAmount').value);
    const currency = document.getElementById('priceCurrency').value;
    const isRecurring = document.getElementById('priceRecurring').checked;
    const interval = document.getElementById('priceInterval').value;

    const body = { productId, amount, currency };
    
    if (isRecurring) {
        body.recurring = { interval };
    }

    try {
        const result = await fetch(`${API_BASE_URL}/product/prices`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await result.json();

        if (!result.ok) throw new Error(data.error || 'Failed to create price');

        displayResult('createPriceResult', data);
        e.target.reset();
    } catch (error) {
        displayResult('createPriceResult', error.message, true);
    }
});

// Toggle recurring options
document.getElementById('priceRecurring')?.addEventListener('change', (e) => {
    document.getElementById('recurringOptions').style.display = 
        e.target.checked ? 'block' : 'none';
});

// Utility function to display results
function displayResult(elementId, data, isError = false) {
    const element = document.getElementById(elementId);
    if (!element) return;

    if (isError) {
        element.innerHTML = `<div class="alert alert-error">
            <strong>Error:</strong> ${data}
        </div>`;
    } else {
        element.innerHTML = `
            <div class="alert alert-success">
                <strong>Success!</strong> Operation completed successfully.
            </div>
            <pre>${JSON.stringify(data, null, 2)}</pre>
        `;
    }
}

// Auto-load products on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});
