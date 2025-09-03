// Baweed Groceries JavaScript
document.addEventListener('DOMContentLoaded', function () {
    // Initialize the application
    console.log('Baweed Groceries app loaded');

    // Initialize cart
    if (!localStorage.getItem('cart')) {
        localStorage.setItem('cart', JSON.stringify([]));
    }

    // Handle user authentication display
    const navUser = document.getElementById('navUser');
    if (navUser) {
        // Check if user is logged in
        const user = localStorage.getItem('user');
        if (user) {
            navUser.textContent = `Welcome, ${user}`;

            // Add logout button next to checkout
            const rightDiv = navUser.parentElement;
            const checkoutBtn = rightDiv.querySelector('a[href="checkout.html"]');

            if (checkoutBtn && !rightDiv.querySelector('.logout-btn')) {
                const logoutBtn = document.createElement('button');
                logoutBtn.className = 'btn logout-btn';
                logoutBtn.textContent = 'Logout';
                logoutBtn.style.marginLeft = '0.5rem';
                logoutBtn.style.background = '#ef4444';
                logoutBtn.style.color = 'white';
                logoutBtn.style.border = 'none';
                logoutBtn.onclick = logoutUser;

                rightDiv.insertBefore(logoutBtn, checkoutBtn.nextSibling);
            }
        }
    }

    // Load products if on products page
    if (document.getElementById('products')) {
        loadProducts();
    }

    // Handle login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Handle signup form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    // Handle admin login form
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }

    // Handle support form
    const supportForm = document.getElementById('supportForm');
    if (supportForm) {
        supportForm.addEventListener('submit', handleSupport);
    }

    // Handle checkout form
    const checkoutForm = document.getElementById('shippingForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }

    // Update cart display
    updateCartDisplay();

    // Load cart items on checkout page
    if (document.getElementById('cartItems')) {
        loadCartItems();
    }
});

// Load products from API
async function loadProducts() {
    try {
        const response = await fetch('../backend/api/products.php');
        const products = await response.json();

        const productsContainer = document.getElementById('products');
        productsContainer.innerHTML = '';

        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'card';

            // Fix image path - remove leading slash if present
            let imagePath = product.image;
            if (imagePath && imagePath.startsWith('/')) {
                imagePath = imagePath.substring(1);
            }

            productCard.innerHTML = `
                <img src="${imagePath}" alt="${product.name}">
                <h3>${product.name}</h3>
                <p class="small">${product.description}</p>
                <p><strong>£${product.price}</strong></p>
                <p class="small">In stock: ${product.quantity}</p>
                <button class="btn primary block" onclick="addToCart(${product.id}, '${product.name}', ${product.price})">
                    Add to Cart
                </button>
            `;
            productsContainer.appendChild(productCard);
        });
    } catch (error) {
        console.error('Error loading products:', error);
        document.getElementById('products').innerHTML = '<p>Error loading products. Please try again.</p>';
    }
}

// Cart functionality
function addToCart(productId, productName, price) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.product_id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            product_id: productId,
            name: productName,
            price: price,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartDisplay();

    // Show feedback
    alert(`${productName} added to cart!`);
}

function updateCartDisplay() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Update checkout button if it exists
    const checkoutBtn = document.querySelector('a[href="/checkout.html"]');
    if (checkoutBtn) {
        checkoutBtn.textContent = `Checkout (${totalItems})`;
    }
}

function loadCartItems() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalElement = document.getElementById('cartTotal');

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        cartTotalElement.textContent = '0.00';
        return;
    }

    let total = 0;
    let itemsHtml = '';

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        itemsHtml += `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; padding: 0.5rem; border-bottom: 1px solid #e5e7eb;">
                <div style="flex: 1;">
                    <strong>${item.name}</strong><br>
                    <small>Qty: ${item.quantity} x £${item.price}</small>
                </div>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <strong>£${itemTotal.toFixed(2)}</strong>
                    <button class="btn" onclick="removeFromCart(${index})" style="background: #ef4444; color: white; border: none; padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                        Remove
                    </button>
                </div>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = itemsHtml;
    cartTotalElement.textContent = total.toFixed(2);
}

// Remove item from cart
function removeFromCart(index) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');

    if (index >= 0 && index < cart.length) {
        const removedItem = cart[index];
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));

        // Update cart display
        updateCartDisplay();

        // Reload cart items on checkout page
        if (document.getElementById('cartItems')) {
            loadCartItems();
        }

        // Show feedback
        alert(`${removedItem.name} removed from cart!`);
    }
}

// Authentication handlers
async function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../backend/auth/login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.ok) {
            localStorage.setItem('user', result.user.name);
            localStorage.setItem('user_id', result.user.id);
            window.location.href = 'index.html';
        } else {
            document.getElementById('loginMsg').textContent = result.error || 'Login failed';
        }
    } catch (error) {
        document.getElementById('loginMsg').textContent = 'Network error. Please try again.';
    }
}

async function handleSignup(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../backend/auth/signup.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.ok) {
            document.getElementById('signupMsg').textContent = 'Account created! You can now login.';
            e.target.reset();
        } else {
            document.getElementById('signupMsg').textContent = result.error || 'Signup failed';
        }
    } catch (error) {
        document.getElementById('signupMsg').textContent = 'Network error. Please try again.';
    }
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../backend/auth/admin-login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.ok) {
            localStorage.setItem('admin', 'true');
            window.location.href = 'admin/dashboard.html';
        } else {
            document.getElementById('adminLoginMsg').textContent = result.error || 'Login failed';
        }
    } catch (error) {
        document.getElementById('adminLoginMsg').textContent = 'Network error. Please try again.';
    }
}

async function handleSupport(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../backend/api/support.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.ok) {
            document.getElementById('supportMsg').textContent = 'Message sent successfully!';
            e.target.reset();
        } else {
            document.getElementById('supportMsg').textContent = result.error || 'Failed to send message';
        }
    } catch (error) {
        document.getElementById('supportMsg').textContent = 'Network error. Please try again.';
    }
}

async function handleCheckout(e) {
    e.preventDefault();

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const formData = new FormData(e.target);
    const shipping = Object.fromEntries(formData);

    try {
        const response = await fetch('../backend/api/orders.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cart: cart,
                shipping: shipping
            })
        });

        const result = await response.json();

        if (result.ok) {
            // Clear cart
            localStorage.removeItem('cart');
            updateCartDisplay();

            alert(`Order placed successfully! Order ID: ${result.order_id}`);
            window.location.href = 'index.html';
        } else {
            alert(result.error || 'Checkout failed');
        }
    } catch (error) {
        alert('Network error. Please try again.');
    }
}

// User logout function
function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear user data from localStorage
        localStorage.removeItem('user');
        localStorage.removeItem('user_id');

        // Clear cart as well (optional - you can remove this if you want to keep cart)
        localStorage.removeItem('cart');

        // Redirect to home page
        window.location.href = 'index.html';
    }
}
