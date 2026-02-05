// Refund page JavaScript

const API_BASE_URL = '/api';

// Create Refund Form Handler
document.getElementById('createRefundForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const paymentIntentId = document.getElementById('refundPaymentIntentId').value;
    const amount = document.getElementById('refundAmount').value;

    const body = { paymentIntentId };
    
    if (amount && parseFloat(amount) > 0) {
        body.amount = parseFloat(amount);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/refunds`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('createRefundResult', data);
        e.target.reset();
        
        // Auto-load refunds after creation
        loadRefunds();
    } catch (error) {
        displayResult('createRefundResult', error.message, true);
    }
});

// Load Refunds
async function loadRefunds() {
    try {
        const response = await fetch(`${API_BASE_URL}/payment/refunds?limit=20`);
        const refunds = await response.json();
        
        const container = document.getElementById('refundsList');
        
        if (refunds.length === 0) {
            container.innerHTML = '<p>No refunds found.</p>';
            return;
        }

        container.innerHTML = refunds.map(refund => `
            <div class="list-item">
                <h4>Refund: ${(refund.amount / 100).toFixed(2)} ${refund.currency.toUpperCase()}</h4>
                <p><strong>Status:</strong> ${refund.status}</p>
                <p><strong>Refund ID:</strong> <code>${refund.id}</code></p>
                <p><strong>Payment Intent:</strong> <code>${refund.payment_intent || 'N/A'}</code></p>
                <p><strong>Reason:</strong> ${refund.reason || 'Not specified'}</p>
                <p><strong>Created:</strong> ${new Date(refund.created * 1000).toLocaleString()}</p>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading refunds:', error);
        document.getElementById('refundsList').innerHTML = 
            `<p class="alert alert-error">Error: ${error.message}</p>`;
    }
}

document.getElementById('loadRefundsBtn')?.addEventListener('click', loadRefunds);

// View Refund Details
document.getElementById('viewRefundBtn')?.addEventListener('click', async () => {
    const refundId = document.getElementById('refundId').value;
    
    if (!refundId) {
        alert('Please enter a refund ID');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/payment/refunds/${refundId}`);
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error);

        displayResult('refundDetails', data);
    } catch (error) {
        displayResult('refundDetails', error.message, true);
    }
});

// View Balance
document.getElementById('viewBalanceBtn')?.addEventListener('click', async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/payment/balance`);
        const balance = await response.json();
        
        if (!response.ok) throw new Error(balance.error);

        // Format balance information
        const available = balance.available || [];
        const pending = balance.pending || [];
        
        const balanceHTML = `
            <div class="alert alert-success">
                <h3>Account Balance</h3>
                ${available.length > 0 ? `
                    <div style="margin-top: 1rem;">
                        <h4>Available:</h4>
                        ${available.map(bal => `
                            <p>• ${(bal.amount / 100).toFixed(2)} ${bal.currency.toUpperCase()}</p>
                        `).join('')}
                    </div>
                ` : '<p>No available balance</p>'}
                
                ${pending.length > 0 ? `
                    <div style="margin-top: 1rem;">
                        <h4>Pending:</h4>
                        ${pending.map(bal => `
                            <p>• ${(bal.amount / 100).toFixed(2)} ${bal.currency.toUpperCase()}</p>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            <pre>${JSON.stringify(balance, null, 2)}</pre>
        `;
        
        document.getElementById('balanceInfo').innerHTML = balanceHTML;
    } catch (error) {
        displayResult('balanceInfo', error.message, true);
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
