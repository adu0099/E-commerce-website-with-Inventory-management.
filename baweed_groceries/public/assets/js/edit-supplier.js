// Edit Supplier JavaScript
document.addEventListener('DOMContentLoaded', function () {
    console.log('Edit supplier page loaded');

    // Check if admin is logged in
    if (!localStorage.getItem('admin')) {
        window.location.href = '../admin-login.html';
        return;
    }

    // Get supplier ID from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const supplierId = urlParams.get('id');

    if (!supplierId) {
        alert('No supplier ID provided');
        window.location.href = 'dashboard.html';
        return;
    }

    // Load supplier data
    loadSupplierData(supplierId);

    // Handle form submission
    const form = document.getElementById('editSupplierForm');
    form.addEventListener('submit', handleFormSubmit);
});

async function loadSupplierData(supplierId) {
    try {
        const response = await fetch(`../../backend/api/admin/suppliers.php`);
        const suppliers = await response.json();
        
        const supplier = suppliers.find(item => item.id == supplierId);
        
        if (!supplier) {
            alert('Supplier not found');
            window.location.href = 'dashboard.html';
            return;
        }

        // Populate form fields
        document.getElementById('supplierName').value = supplier.name;
        document.getElementById('supplierEmail').value = supplier.contact_email;
        document.getElementById('supplierPhone').value = supplier.phone;

    } catch (error) {
        console.error('Error loading supplier data:', error);
        alert('Error loading supplier data');
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const urlParams = new URLSearchParams(window.location.search);
    const supplierId = urlParams.get('id');

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetch('../../backend/api/admin/update_supplier.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                supplier_id: parseInt(supplierId),
                name: data.name,
                email: data.email,
                phone: data.phone
            })
        });

        const result = await response.json();
        
        if (result.ok) {
            alert('Supplier updated successfully!');
            window.location.href = 'dashboard.html';
        } else {
            alert(result.error || 'Failed to update supplier');
        }
    } catch (error) {
        console.error('Error updating supplier:', error);
        alert('Error updating supplier');
    }
}

function logout() {
    localStorage.removeItem('admin');
    window.location.href = '../admin-login.html';
}
