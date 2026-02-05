// Checkout page JavaScript

const API_BASE_URL = '/api';
let stripe;

// Initialize Stripe
async function initStripe() {
    try {
        const response = await fetch(`${API_BASE_URL}/payment/config`);
        const { publishableKey } = await response.json();
        stripe = Stripe(publishableKey);
        console.log('✅ Stripe initialized');
    } catch (error) {
        console.error('❌ Failed to initialize Stripe:', error);
    }
}

// Check for success/cancel in URL
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('success')) {
    document.getElementById('successMessage').style.display = 'block';
    const sessionId = urlParams.get('session_id');
    if (sessionId) {
        console.log('Checkout Session ID:', sessionId);
    }
}
if (urlParams.get('canceled')) {
    document.getElementById('cancelMessage').style.display = 'block';
}

// Stripe Checkout Handler
document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
    const email = document.getElementById('checkoutEmail').value;
    const priceId = document.getElementById('checkoutPriceId').value;
    const quantity = parseInt(document.getElementById('checkoutQuantity').value);

    if (!priceId) {
        displayResult('checkoutResult', 'Please enter a valid Price ID', true);
        return;
    }

    try {
        const items = [{ priceId, quantity }];
        const response = await fetch(`${API_BASE_URL}/payment/checkout-session`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items, customerEmail: email || undefined })
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        console.log('Checkout Session Created:', data);
        
        // Redirect to Stripe Checkout
        if (stripe && data.url) {
            window.location.href = data.url;
        } else {
            displayResult('checkoutResult', data);
        }
    } catch (error) {
        displayResult('checkoutResult', error.message, true);
    }
});

// Payment Intent Form Handler
document.getElementById('paymentIntentForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const amount = parseFloat(document.getElementById('paymentAmount').value);
    const currency = document.getElementById('paymentCurrency').value;

    try {
        const response = await fetch(`${API_BASE_URL}/payment/payment-intent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, currency })
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('paymentIntentResult', data);
    } catch (error) {
        displayResult('paymentIntentResult', error.message, true);
    }
});

// Create Customer Form Handler
document.getElementById('customerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('customerEmail').value;
    const name = document.getElementById('customerName').value;

    try {
        const response = await fetch(`${API_BASE_URL}/payment/customers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, name: name || undefined })
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('customerResult', data);
        e.target.reset();
        
        // Auto-load customers after creation
        loadCustomers();
    } catch (error) {
        displayResult('customerResult', error.message, true);
    }
});

// Load Customers
async function loadCustomers() {
    try {
        const response = await fetch(`${API_BASE_URL}/payment/customers`);
        const customers = await response.json();
        
        const container = document.getElementById('customersList');
        
        if (customers.length === 0) {
            container.innerHTML = '<p>No customers found.</p>';
            return;
        }

        container.innerHTML = customers.map(customer => `
            <div class="list-item">
                <h4>${customer.name || 'No name'}</h4>
                <p><strong>Email:</strong> ${customer.email || 'No email'}</p>
                <p><strong>Customer ID:</strong> <code>${customer.id}</code></p>
                <p><strong>Created:</strong> ${new Date(customer.created * 1000).toLocaleString()}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading customers:', error);
        document.getElementById('customersList').innerHTML = 
            `<p class="alert alert-error">Error: ${error.message}</p>`;
    }
}

document.getElementById('loadCustomersBtn')?.addEventListener('click', loadCustomers);

// Load Charges
async function loadCharges() {
    try {
        const response = await fetch(`${API_BASE_URL}/payment/charges`);
        const charges = await response.json();
        
        const container = document.getElementById('chargesList');
        
        if (charges.length === 0) {
            container.innerHTML = '<p>No charges found.</p>';
            return;
        }

        container.innerHTML = charges.map(charge => `
            <div class="list-item">
                <h4>Charge: ${(charge.amount / 100).toFixed(2)} ${charge.currency.toUpperCase()}</h4>
                <p><strong>Status:</strong> ${charge.status}</p>
                <p><strong>Payment Intent:</strong> <code>${charge.payment_intent || 'N/A'}</code></p>
                <p><strong>Customer:</strong> ${charge.customer || 'Guest'}</p>
                <p><strong>Created:</strong> ${new Date(charge.created * 1000).toLocaleString()}</p>
                ${charge.refunded ? '<p><strong>⚠️ Refunded</strong></p>' : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading charges:', error);
        document.getElementById('chargesList').innerHTML = 
            `<p class="alert alert-error">Error: ${error.message}</p>`;
    }
}

document.getElementById('loadChargesBtn')?.addEventListener('click', loadCharges);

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

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initStripe();
});
