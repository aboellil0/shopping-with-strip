// Subscription page JavaScript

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
}
if (urlParams.get('canceled')) {
    document.getElementById('cancelMessage').style.display = 'block';
}

// Subscription Checkout Handler
document.getElementById('subscriptionCheckoutBtn')?.addEventListener('click', async () => {
    const email = document.getElementById('subEmail').value;
    const priceId = document.getElementById('subPriceId').value;

    if (!priceId || !email) {
        displayResult('subscriptionCheckoutResult', 'Please enter email and price ID', true);
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/subscription-checkout`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ priceId, customerEmail: email })
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        console.log('Subscription Checkout Session Created:', data);
        
        // Redirect to Stripe Checkout
        if (data.url) {
            window.location.href = data.url;
        } else {
            displayResult('subscriptionCheckoutResult', data);
        }
    } catch (error) {
        displayResult('subscriptionCheckoutResult', error.message, true);
    }
});

// Create Direct Subscription Form Handler
document.getElementById('createSubscriptionForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const customerId = document.getElementById('createSubCustomerId').value;
    const priceId = document.getElementById('createSubPriceId').value;

    try {
        const response = await fetch(`${API_BASE_URL}/payment/subscriptions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customerId, priceId })
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('createSubscriptionResult', data);
    } catch (error) {
        displayResult('createSubscriptionResult', error.message, true);
    }
});

// View Customer Subscriptions
document.getElementById('viewSubscriptionsBtn')?.addEventListener('click', async () => {
    const customerId = document.getElementById('viewSubCustomerId').value;
    
    if (!customerId) {
        alert('Please enter a customer ID');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/customers/${customerId}/subscriptions`);
        const subscriptions = await response.json();
        
        const container = document.getElementById('subscriptionsList');
        
        if (subscriptions.length === 0) {
            container.innerHTML = '<p>No subscriptions found for this customer.</p>';
            return;
        }

        container.innerHTML = subscriptions.map(sub => {
            const amount = sub.items.data[0]?.price.unit_amount / 100;
            const currency = sub.items.data[0]?.price.currency.toUpperCase();
            const interval = sub.items.data[0]?.price.recurring?.interval;
            
            return `
                <div class="list-item">
                    <h4>Subscription: ${amount} ${currency} / ${interval}</h4>
                    <p><strong>Status:</strong> ${sub.status}</p>
                    <p><strong>Subscription ID:</strong> <code>${sub.id}</code></p>
                    <p><strong>Current Period End:</strong> ${new Date(sub.current_period_end * 1000).toLocaleString()}</p>
                    <p><strong>Cancel at Period End:</strong> ${sub.cancel_at_period_end ? '✓ Yes' : '✗ No'}</p>
                    <p><strong>Created:</strong> ${new Date(sub.created * 1000).toLocaleString()}</p>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading subscriptions:', error);
        document.getElementById('subscriptionsList').innerHTML = 
            `<p class="alert alert-error">Error: ${error.message}</p>`;
    }
});

// Cancel Subscription (at period end)
document.getElementById('cancelSubBtn')?.addEventListener('click', async () => {
    const subscriptionId = document.getElementById('manageSubId').value;
    
    if (!subscriptionId) {
        alert('Please enter a subscription ID');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/subscriptions/${subscriptionId}/cancel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cancelImmediately: false })
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('manageSubscriptionResult', data);
    } catch (error) {
        displayResult('manageSubscriptionResult', error.message, true);
    }
});

// Cancel Subscription Immediately
document.getElementById('cancelSubImmediatelyBtn')?.addEventListener('click', async () => {
    const subscriptionId = document.getElementById('manageSubId').value;
    
    if (!subscriptionId) {
        alert('Please enter a subscription ID');
        return;
    }

    if (!confirm('Are you sure you want to cancel this subscription immediately?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/subscriptions/${subscriptionId}/cancel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cancelImmediately: true })
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('manageSubscriptionResult', data);
    } catch (error) {
        displayResult('manageSubscriptionResult', error.message, true);
    }
});

// Resume Subscription
document.getElementById('resumeSubBtn')?.addEventListener('click', async () => {
    const subscriptionId = document.getElementById('manageSubId').value;
    
    if (!subscriptionId) {
        alert('Please enter a subscription ID');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/subscriptions/${subscriptionId}/resume`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('manageSubscriptionResult', data);
    } catch (error) {
        displayResult('manageSubscriptionResult', error.message, true);
    }
});

// View Subscription Details
document.getElementById('viewSubDetailsBtn')?.addEventListener('click', async () => {
    const subscriptionId = document.getElementById('detailSubId').value;
    
    if (!subscriptionId) {
        alert('Please enter a subscription ID');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/subscriptions/${subscriptionId}`);
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('subscriptionDetails', data);
    } catch (error) {
        displayResult('subscriptionDetails', error.message, true);
    }
});

// View Customer Invoices
document.getElementById('viewInvoicesBtn')?.addEventListener('click', async () => {
    const customerId = document.getElementById('invoiceCustomerId').value;
    
    if (!customerId) {
        alert('Please enter a customer ID');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/customers/${customerId}/invoices`);
        const invoices = await response.json();
        
        const container = document.getElementById('invoicesList');
        
        if (invoices.length === 0) {
            container.innerHTML = '<p>No invoices found for this customer.</p>';
            return;
        }

        container.innerHTML = invoices.map(invoice => `
            <div class="list-item">
                <h4>Invoice: ${(invoice.amount_due / 100).toFixed(2)} ${invoice.currency.toUpperCase()}</h4>
                <p><strong>Status:</strong> ${invoice.status}</p>
                <p><strong>Invoice ID:</strong> <code>${invoice.id}</code></p>
                <p><strong>Number:</strong> ${invoice.number || 'N/A'}</p>
                <p><strong>Created:</strong> ${new Date(invoice.created * 1000).toLocaleString()}</p>
                ${invoice.hosted_invoice_url ? `<p><a href="${invoice.hosted_invoice_url}" target="_blank" class="btn btn-secondary">View Invoice</a></p>` : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading invoices:', error);
        document.getElementById('invoicesList').innerHTML = 
            `<p class="alert alert-error">Error: ${error.message}</p>`;
    }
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

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initStripe();
});
