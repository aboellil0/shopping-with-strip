// Main JavaScript file for common functionality

const API_BASE_URL = '/api';

// Utility function to display results
function displayResult(elementId, data, isError = false) {
    const element = document.getElementById(elementId);
    if (!element) return;

    if (isError) {
        element.innerHTML = `<div class="alert alert-error">
            <strong>Error:</strong> ${data}
        </div>`;
    } else {
        element.innerHTML = `<pre>${JSON.stringify(data, null, 2)}</pre>`;
    }
}

// Utility function to make API calls
async function apiCall(endpoint, method = 'GET', body = null) {
    try {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Check API health on page load
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const health = await apiCall('/health');
        console.log('✅ API Status:', health.message);
    } catch (error) {
        console.error('❌ API is not available:', error);
    }
});
