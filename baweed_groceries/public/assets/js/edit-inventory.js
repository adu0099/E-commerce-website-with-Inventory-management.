// Edit Inventory JavaScript
document.addEventListener('DOMContentLoaded', function () {
    console.log('Edit inventory page loaded');

    // Check if admin is logged in
    if (!localStorage.getItem('admin')) {
        window.location.href = '../admin-login.html';
        return;
    }

    // Get product ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        alert('No product ID provided');
        window.location.href = 'dashboard.html';
        return;
    }

    // Load product data
    loadProductData(productId);

    // Handle form submission
    const form = document.getElementById('editInventoryForm');
    form.addEventListener('submit', handleFormSubmit);

    // Handle image preview
    const imageInput = document.getElementById('productImage');
    imageInput.addEventListener('input', updateImagePreview);
});

async function loadProductData(productId) {
    try {
        const response = await fetch(`../../backend/api/admin/inventory.php`);
        const inventory = await response.json();
        
        const product = inventory.find(item => item.product_id == productId);
        
        if (!product) {
            alert('Product not found');
            window.location.href = 'dashboard.html';
            return;
        }

        // Populate form fields
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productImage').value = product.image;
        document.getElementById('productQuantity').value = product.quantity;

        // Show image preview
        updateImagePreview();

    } catch (error) {
        console.error('Error loading product data:', error);
        alert('Error loading product data');
    }
}

function updateImagePreview() {
    const imageUrl = document.getElementById('productImage').value;
    const imagePreview = document.getElementById('imagePreview');
    
    if (imageUrl) {
        imagePreview.src = imageUrl;
        imagePreview.style.display = 'block';
    } else {
        imagePreview.style.display = 'none';
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../../backend/api/admin/update_product.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                product_id: parseInt(productId),
                name: data.name,
                description: data.description,
                price: parseFloat(data.price),
                image: data.image,
                quantity: parseInt(data.quantity)
            })
        });

        const result = await response.json();
        
        if (result.ok) {
            alert('Inventory updated successfully!');
            window.location.href = 'dashboard.html';
        } else {
            alert(result.error || 'Failed to update inventory');
        }
    } catch (error) {
        console.error('Error updating inventory:', error);
        alert('Error updating inventory');
    }
}

function logout() {
    localStorage.removeItem('admin');
    window.location.href = '../admin-login.html';
}
