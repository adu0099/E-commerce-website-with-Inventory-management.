// Edit Order JavaScript
document.addEventListener('DOMContentLoaded', function () {
    console.log('Edit order page loaded');

    // Check if admin is logged in
    if (!localStorage.getItem('admin')) {
        window.location.href = '../admin-login.html';
        return;
    }

    // Get order ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id');

    if (!orderId) {
        alert('No order ID provided');
        window.location.href = 'dashboard.html';
        return;
    }

    // Load order data
    loadOrderData(orderId);

    // Handle form submission
    const form = document.getElementById('editOrderForm');
    form.addEventListener('submit', handleFormSubmit);
});

async function loadOrderData(orderId) {
    try {
        const response = await fetch(`../../backend/api/admin/order_details.php?id=${orderId}`);
        const order = await response.json();
        
        if (!order) {
            alert('Order not found');
            window.location.href = 'dashboard.html';
            return;
        }

        // Populate form fields
        document.getElementById('customerName').value = order.full_name;
        document.getElementById('customerEmail').value = order.email;
        document.getElementById('addressLine1').value = order.address_line1;
        document.getElementById('addressLine2').value = order.address_line2 || '';
        document.getElementById('city').value = order.city;
        document.getElementById('postcode').value = order.postcode;
        document.getElementById('country').value = order.country;

        // Display order items
        displayOrderItems(order.items);

    } catch (error) {
        console.error('Error loading order data:', error);
        alert('Error loading order data');
    }
}

function displayOrderItems(items) {
    const container = document.getElementById('orderItemsList');
    const totalElement = document.getElementById('orderTotal');
    
    let total = 0;
    let itemsHtml = '';

    items.forEach(item => {
        const itemTotal = item.quantity * item.price_each;
        total += itemTotal;
        
        itemsHtml += `
            <div class="order-item">
                <div>
                    <strong>${item.name}</strong><br>
                    <small>Quantity: ${item.quantity} x £${item.price_each}</small>
                </div>
                <div>
                    <strong>£${itemTotal.toFixed(2)}</strong>
                </div>
            </div>
        `;
    });

    container.innerHTML = itemsHtml;
    totalElement.textContent = total.toFixed(2);
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id');

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../../backend/api/admin/update_order.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order_id: parseInt(orderId),
                full_name: data.full_name,
                email: data.email,
                address_line1: data.address_line1,
                address_line2: data.address_line2,
                city: data.city,
                postcode: data.postcode,
                country: data.country
            })
        });

        const result = await response.json();
        
        if (result.ok) {
            alert('Order updated successfully!');
            window.location.href = 'dashboard.html';
        } else {
            alert(result.error || 'Failed to update order');
        }
    } catch (error) {
        console.error('Error updating order:', error);
        alert('Error updating order');
    }
}

function logout() {
    localStorage.removeItem('admin');
    window.location.href = '../admin-login.html';
}
