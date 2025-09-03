// Admin Dashboard JavaScript
document.addEventListener('DOMContentLoaded', function () {
    console.log('Admin dashboard loaded');

    // Check if admin is logged in
    if (!localStorage.getItem('admin')) {
        window.location.href = '../admin-login.html';
        return;
    }

    // Load dashboard data
    loadDashboardStats();
    loadInventory();
    loadProducts();
    loadSuppliers();
    loadOrders();
});

// Tab functionality
function showTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');

    // Add active class to clicked button
    event.target.classList.add('active');
}

// Load dashboard statistics
async function loadDashboardStats() {
    try {
        const response = await fetch('../../backend/api/admin/stats.php');
        const stats = await response.json();

        document.getElementById('totalProducts').textContent = stats.totalProducts || 0;
        document.getElementById('totalOrders').textContent = stats.totalOrders || 0;
        document.getElementById('totalSuppliers').textContent = stats.totalSuppliers || 0;
        document.getElementById('lowStock').textContent = stats.lowStock || 0;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Inventory Management
async function loadInventory() {
    try {
        const response = await fetch('../../backend/api/admin/inventory.php');
        const inventory = await response.json();

        const container = document.getElementById('inventoryList');
        container.innerHTML = '';

        if (inventory.length === 0) {
            container.innerHTML = '<p>No inventory data available.</p>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Product Details</th>
                    <th>Current Stock</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector('tbody');
        inventory.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name}</td>
                <td class="product-details">
                    <strong>Price:</strong> £${item.price}<br>
                    <strong>Description:</strong> ${item.description}<br>
                    <strong>Image:</strong> <a href="${item.image}" target="_blank">View Image</a>
                </td>
                <td>${item.quantity}</td>
                <td>
                    <button class="btn" onclick="window.location.href='edit-inventory.html?id=${item.product_id}'">Edit</button>
                    <button class="btn" onclick="deleteInventory(${item.product_id})">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        container.appendChild(table);
    } catch (error) {
        console.error('Error loading inventory:', error);
        document.getElementById('inventoryList').innerHTML = '<p>Error loading inventory data.</p>';
    }
}

async function updateStock(productId, currentStock) {
    const newStock = prompt(`Enter new stock quantity for product ID ${productId}:`, currentStock);
    if (newStock === null || newStock === '') return;

    try {
        const response = await fetch('../../backend/api/admin/update_inventory.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                product_id: productId,
                quantity: parseInt(newStock)
            })
        });

        const result = await response.json();
        if (result.ok) {
            alert('Stock updated successfully!');
            loadInventory();
            loadDashboardStats();
        } else {
            alert(result.error || 'Failed to update stock');
        }
    } catch (error) {
        alert('Error updating stock');
    }
}

// Product Management
async function loadProducts() {
    try {
        const response = await fetch('../../backend/api/products.php');
        const products = await response.json();

        const container = document.getElementById('productsList');
        container.innerHTML = '';

        if (products.length === 0) {
            container.innerHTML = '<p>No products available.</p>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector('tbody');
        products.forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.description}</td>
                <td>£${product.price}</td>
                <td>${product.quantity}</td>
                <td>
                    <button class="btn" onclick="window.location.href='edit-product.html?id=${product.id}'">Edit</button>
                    <button class="btn" onclick="deleteProduct(${product.id})">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        container.appendChild(table);
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('productsList').innerHTML = '<p>Error loading products.</p>';
    }
}

function showAddProductForm() {
    document.getElementById('addProductForm').style.display = 'block';
}

function hideAddProductForm() {
    document.getElementById('addProductForm').style.display = 'none';
}

async function addProduct(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../../backend/api/admin/add_product.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.ok) {
            alert('Product added successfully!');
            e.target.reset();
            hideAddProductForm();
            loadProducts();
            loadDashboardStats();
        } else {
            alert(result.error || 'Failed to add product');
        }
    } catch (error) {
        alert('Error adding product');
    }
}

async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch('../../backend/api/admin/delete_product.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ product_id: productId })
        });

        const result = await response.json();
        if (result.ok) {
            alert('Product deleted successfully!');
            loadProducts();
            loadDashboardStats();
        } else {
            alert(result.error || 'Failed to delete product');
        }
    } catch (error) {
        alert('Error deleting product');
    }
}

// Supplier Management
async function loadSuppliers() {
    try {
        const response = await fetch('../../backend/api/admin/suppliers.php');
        const suppliers = await response.json();

        const container = document.getElementById('suppliersList');
        container.innerHTML = '';

        if (suppliers.length === 0) {
            container.innerHTML = '<p>No suppliers available.</p>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector('tbody');
        suppliers.forEach(supplier => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${supplier.name}</td>
                <td>${supplier.contact_email}</td>
                <td>${supplier.phone}</td>
                <td>
                    <button class="btn" onclick="window.location.href='edit-supplier.html?id=${supplier.id}'">Edit</button>
                    <button class="btn" onclick="deleteSupplier(${supplier.id})">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        container.appendChild(table);
    } catch (error) {
        console.error('Error loading suppliers:', error);
        document.getElementById('suppliersList').innerHTML = '<p>Error loading suppliers.</p>';
    }
}

function showAddSupplierForm() {
    document.getElementById('addSupplierForm').style.display = 'block';
}

function hideAddSupplierForm() {
    document.getElementById('addSupplierForm').style.display = 'none';
}

async function addSupplier(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../../backend/api/admin/add_supplier.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.ok) {
            alert('Supplier added successfully!');
            e.target.reset();
            hideAddSupplierForm();
            loadSuppliers();
            loadDashboardStats();
        } else {
            alert(result.error || 'Failed to add supplier');
        }
    } catch (error) {
        alert('Error adding supplier');
    }
}

async function deleteSupplier(supplierId) {
    if (!confirm('Are you sure you want to delete this supplier?')) return;

    try {
        const response = await fetch('../../backend/api/admin/delete_supplier.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ supplier_id: supplierId })
        });

        const result = await response.json();
        if (result.ok) {
            alert('Supplier deleted successfully!');
            loadSuppliers();
            loadDashboardStats();
        } else {
            alert(result.error || 'Failed to delete supplier');
        }
    } catch (error) {
        alert('Error deleting supplier');
    }
}

// Order Management
async function loadOrders() {
    try {
        const response = await fetch('../../backend/api/admin/orders.php');
        const orders = await response.json();

        const container = document.getElementById('ordersList');
        container.innerHTML = '';

        if (orders.length === 0) {
            container.innerHTML = '<p>No orders available.</p>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>Date</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;

        const tbody = table.querySelector('tbody');
        orders.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${order.id}</td>
                <td>${order.full_name}</td>
                <td>${order.email}</td>
                <td>${order.address_line1 || ''}, ${order.city || ''}</td>
                <td>${new Date(order.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn" onclick="window.location.href='edit-order.html?id=${order.id}'">Edit</button>
                    <button class="btn" onclick="deleteOrder(${order.id})">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });

        container.appendChild(table);
    } catch (error) {
        console.error('Error loading orders:', error);
        document.getElementById('ordersList').innerHTML = '<p>Error loading orders.</p>';
    }
}

async function viewOrderDetails(orderId) {
    try {
        const response = await fetch(`../../backend/api/admin/order_details.php?id=${orderId}`);
        const order = await response.json();

        let details = `Order #${order.id}\n\n`;
        details += `Customer: ${order.full_name}\n`;
        details += `Email: ${order.email}\n`;
        details += `Address: ${order.address_line1}\n`;
        if (order.address_line2) details += `         ${order.address_line2}\n`;
        details += `         ${order.city}, ${order.postcode}\n`;
        details += `         ${order.country}\n\n`;
        details += `Items:\n`;

        order.items.forEach(item => {
            details += `- ${item.name}: ${item.quantity} x £${item.price_each} = £${(item.quantity * item.price_each).toFixed(2)}\n`;
        });

        alert(details);
    } catch (error) {
        alert('Error loading order details');
    }
}

// Delete functions for Inventory
async function deleteInventory(productId) {
    if (!confirm('Are you sure you want to delete this inventory item? This will also delete the associated product.')) return;

    try {
        const response = await fetch('../../backend/api/admin/delete_product.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ product_id: productId })
        });

        const result = await response.json();
        if (result.ok) {
            alert('Inventory item deleted successfully!');
            loadInventory();
            loadDashboardStats();
        } else {
            alert(result.error || 'Failed to delete inventory item');
        }
    } catch (error) {
        alert('Error deleting inventory item');
    }
}

async function deleteOrder(orderId) {
    if (!confirm('Are you sure you want to delete this order?')) return;

    try {
        const response = await fetch('../../backend/api/admin/delete_order.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ order_id: orderId })
        });

        const result = await response.json();
        if (result.ok) {
            alert('Order deleted successfully!');
            loadOrders();
            loadDashboardStats();
        } else {
            alert(result.error || 'Failed to delete order');
        }
    } catch (error) {
        alert('Error deleting order');
    }
}

// Logout function
function logout() {
    localStorage.removeItem('admin');
    window.location.href = '../admin-login.html';
}
