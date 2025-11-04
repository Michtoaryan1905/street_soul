// Firebase Configuration - REPLACE WITH YOUR ACTUAL CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyDWSwYW_N5hk8D6oDjNuTkRJM5rSQL5rNs",
  authDomain: "streetsoul-f6049.firebaseapp.com",
  projectId: "streetsoul-f6049",
  storageBucket: "streetsoul-f6049.firebasestorage.app",
  messagingSenderId: "308793010735",
  appId: "1:308793010735:web:ce02629ca43c50903c34da",
  measurementId: "G-188XHV2BEJ"
};

// Initialize Firebase
try {
    firebase.initializeApp(firebaseConfig);
    console.log("Firebase initialized successfully");
} catch (error) {
    console.error("Firebase initialization error:", error);
}

const auth = firebase.auth();
const db = firebase.firestore();

// Currency configuration for Indian Rupees
const CURRENCY = {
    symbol: '₹',
    code: 'INR',
    locale: 'en-IN'
};

// Format price in Indian Rupees
function formatPrice(amount, showSymbol = true) {
    const formatted = new Intl.NumberFormat(CURRENCY.locale, {
        style: 'currency',
        currency: CURRENCY.code,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
    
    return showSymbol ? formatted : formatted.replace('₹', '').trim();
}

// Product data with Indian Rupee prices
const products = [
    {
        id: 1,
        name: "Urban Red Tee",
        price: 2499,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        description: "Premium cotton T-shirt with urban style print. Perfect for everyday wear with maximum comfort.",
        category: "unisex"
    },
    {
        id: 2,
        name: "Black Soul Tee",
        price: 2749,
        image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        description: "Classic black T-shirt with Street Soul branding. Made from 100% organic cotton.",
        category: "unisex"
    },
    {
        id: 3,
        name: "Graffiti Art Tee",
        price: 2915,
        image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        description: "Limited edition graffiti art design T-shirt. Express your urban style with this unique piece.",
        category: "men"
    },
    {
        id: 4,
        name: "Street Classic White",
        price: 2332,
        image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        description: "Clean white T-shirt with minimalist street design. Versatile and comfortable for any occasion.",
        category: "unisex"
    },
    {
        id: 5,
        name: "Rebel Red Tee",
        price: 2665,
        image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        description: "Bold red T-shirt with rebellious street graphics. Stand out from the crowd with this vibrant design.",
        category: "men"
    },
    {
        id: 6,
        name: "Urban Camo Tee",
        price: 2999,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        description: "Urban camouflage pattern T-shirt for street style enthusiasts. Durable and stylish.",
        category: "men"
    }
];

// Cart functionality
let cart = JSON.parse(localStorage.getItem('streetSoulCart')) || [];

// Update cart count in header
function updateCartCount() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
}

// Add to cart function
function addToCart(productId, size = 'M') {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId && item.size === size);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: size,
            quantity: 1
        });
    }
    
    localStorage.setItem('streetSoulCart', JSON.stringify(cart));
    updateCartCount();
    
    showNotification(`${product.name} added to cart!`);
}

// Remove from cart
function removeFromCart(productId, size) {
    cart = cart.filter(item => !(item.id === productId && item.size === size));
    localStorage.setItem('streetSoulCart', JSON.stringify(cart));
    updateCartCount();
    renderCartItems();
}

// Update quantity in cart
function updateQuantity(productId, size, change) {
    const item = cart.find(item => item.id === productId && item.size === size);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId, size);
        } else {
            localStorage.setItem('streetSoulCart', JSON.stringify(cart));
            updateCartCount();
            renderCartItems();
        }
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary-red);
        color: white;
        padding: 1rem 2rem;
        border-radius: 4px;
        z-index: 1001;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Render products
function renderProducts(productsToRender, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = '';
    
    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-price">${formatPrice(product.price)}</p>
                <button class="add-to-cart" data-id="${product.id}">
                    <i class="fas fa-shopping-cart"></i> Add to Cart
                </button>
            </div>
        `;
        container.appendChild(productCard);
    });
    
    // Add event listeners to Add to Cart buttons
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            addToCart(productId);
        });
    });
    
    // Add event listeners to product images for modal
    document.querySelectorAll('.product-img').forEach(img => {
        img.addEventListener('click', function() {
            const productId = parseInt(this.closest('.product-card').querySelector('.add-to-cart').getAttribute('data-id'));
            openProductModal(productId);
        });
    });
}

// Render cart items
function renderCartItems() {
    const container = document.getElementById('cart-items');
    const totalPriceElement = document.getElementById('cart-total-price');
    
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 2rem;">Your cart is empty</p>';
        if (totalPriceElement) totalPriceElement.textContent = formatPrice(0);
        return;
    }
    
    container.innerHTML = '';
    let totalPrice = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-details">
                <h3 class="cart-item-title">${item.name}</h3>
                <p class="cart-item-price">${formatPrice(item.price)}</p>
                <p class="cart-item-size">Size: ${item.size}</p>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" data-id="${item.id}" data-size="${item.size}" data-change="-1">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" data-id="${item.id}" data-size="${item.size}" data-change="1">+</button>
                </div>
                <button class="cart-item-remove" data-id="${item.id}" data-size="${item.size}">Remove</button>
            </div>
        `;
        container.appendChild(cartItem);
    });
    
    if (totalPriceElement) {
        totalPriceElement.textContent = formatPrice(totalPrice);
    }
    
    // Add event listeners to quantity buttons
    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            const change = parseInt(this.getAttribute('data-change'));
            updateQuantity(productId, size, change);
        });
    });
    
    // Add event listeners to remove buttons
    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', function() {
            const productId = parseInt(this.getAttribute('data-id'));
            const size = this.getAttribute('data-size');
            removeFromCart(productId, size);
        });
    });
}

// Open product modal
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    document.getElementById('modal-product-img').src = product.image;
    document.getElementById('modal-product-title').textContent = product.name;
    document.getElementById('modal-product-price').textContent = formatPrice(product.price);
    document.getElementById('modal-product-description').textContent = product.description;
    
    // Set up add to cart button in modal
    document.getElementById('modal-add-to-cart').onclick = function() {
        const selectedSize = document.querySelector('.size-option.selected').textContent;
        addToCart(productId, selectedSize);
        closeModal();
    };
    
    // Show modal
    document.getElementById('product-modal').style.display = 'flex';
}

// Close modal
function closeModal() {
    document.getElementById('product-modal').style.display = 'none';
}

// ==================== FIREBASE AUTHENTICATION ====================

// User registration with Firebase
async function registerUser(userData) {
    try {
        showNotification('Creating your account...');
        
        const userCredential = await auth.createUserWithEmailAndPassword(
            userData.email, 
            userData.password
        );
        
        // Save additional user data to Firestore
        await db.collection('users').doc(userCredential.user.uid).set({
            name: userData.name,
            email: userData.email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            phone: userData.phone || ''
        });
        
        showNotification('Account created successfully!');
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error('Registration error:', error);
        let errorMessage = 'Registration failed. ';
        
        switch (error.code) {
            case 'auth/email-already-in-use':
                errorMessage += 'Email already exists.';
                break;
            case 'auth/invalid-email':
                errorMessage += 'Invalid email address.';
                break;
            case 'auth/weak-password':
                errorMessage += 'Password is too weak.';
                break;
            default:
                errorMessage += error.message;
        }
        
        showNotification(errorMessage);
        return { success: false, error: errorMessage };
    }
}

// User login with Firebase
async function loginUser(loginData) {
    try {
        showNotification('Signing you in...');
        
        const userCredential = await auth.signInWithEmailAndPassword(
            loginData.email, 
            loginData.password
        );
        
        showNotification('Login successful!');
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error('Login error:', error);
        let errorMessage = 'Login failed. ';
        
        switch (error.code) {
            case 'auth/user-not-found':
                errorMessage += 'No account found with this email.';
                break;
            case 'auth/wrong-password':
                errorMessage += 'Incorrect password.';
                break;
            case 'auth/invalid-email':
                errorMessage += 'Invalid email address.';
                break;
            default:
                errorMessage += error.message;
        }
        
        showNotification(errorMessage);
        return { success: false, error: errorMessage };
    }
}

// Save order to Firebase
async function saveOrderToFirebase(orderData) {
    try {
        const user = auth.currentUser;
        if (!user) throw new Error('User not logged in');
        
        const orderRef = await db.collection('orders').add({
            userId: user.uid,
            orderNumber: 'ORD_' + Date.now(),
            totalAmount: orderData.total_amount,
            items: orderData.items,
            status: 'confirmed',
            paymentId: orderData.payment_id,
            customerEmail: orderData.customer_email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        console.log('Order saved to Firebase:', orderRef.id);
        return { success: true, orderId: orderRef.id, orderNumber: orderData.order_number };
    } catch (error) {
        console.error('Firebase save error:', error);
        return { success: false, error: error.message };
    }
}

// Auth state listener
auth.onAuthStateChanged((user) => {
    if (user) {
        // User is signed in
        console.log('User signed in:', user.email);
        updateUserInterface(user);
    } else {
        // User is signed out
        console.log('User signed out');
        updateUserInterface(null);
    }
});

// Update user interface based on auth state
function updateUserInterface(user) {
    const loginLink = document.querySelector('a[href="login.html"]');
    
    if (user && loginLink) {
        // User is logged in - show user menu
        loginLink.innerHTML = `<i class="fas fa-user"></i> Account`;
        loginLink.href = '#';
        loginLink.onclick = (e) => {
            e.preventDefault();
            showUserMenu(user);
        };
    } else if (loginLink) {
        // User is logged out - show login link
        loginLink.innerHTML = `Login`;
        loginLink.href = 'login.html';
        loginLink.onclick = null;
    }
}

// Show user menu
function showUserMenu(user) {
    // Remove existing menu if any
    const existingMenu = document.querySelector('.user-menu');
    if (existingMenu) existingMenu.remove();

    const menu = document.createElement('div');
    menu.className = 'user-menu';
    menu.style.cssText = `
        position: absolute;
        top: 100%;
        right: 0;
        background: white;
        border: 1px solid #ddd;
        border-radius: 4px;
        padding: 1rem;
        box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        z-index: 1000;
        min-width: 200px;
    `;
    
    menu.innerHTML = `
        <div style="padding: 0.5rem; border-bottom: 1px solid #eee;">
            <strong>Welcome!</strong>
        </div>
        <div style="padding: 0.5rem; border-bottom: 1px solid #eee; font-size: 0.9rem;">
            ${user.email}
        </div>
        <button onclick="logout()" style="width: 100%; padding: 0.5rem; background: var(--primary-red); color: white; border: none; border-radius: 4px; margin-top: 0.5rem; cursor: pointer;">
            <i class="fas fa-sign-out-alt"></i> Logout
        </button>
    `;
    
    const loginLink = document.querySelector('a[href="login.html"]');
    loginLink.parentNode.style.position = 'relative';
    loginLink.parentNode.appendChild(menu);
    
    // Close menu when clicking outside
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!loginLink.contains(e.target) && !menu.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 100);
}

// Logout function
function logout() {
    auth.signOut().then(() => {
        showNotification('Logged out successfully');
        // Clear any user data from localStorage if needed
        localStorage.removeItem('user');
    }).catch((error) => {
        console.error('Logout error:', error);
        showNotification('Logout failed');
    });
}

// Form validation
function validateLoginForm() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showNotification('Please fill in all fields');
        return false;
    }
    
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address');
        return false;
    }
    
    return true;
}

function validateSignupForm() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    
    if (!name || !email || !password || !confirmPassword) {
        showNotification('Please fill in all fields');
        return false;
    }
    
    if (!validateEmail(email)) {
        showNotification('Please enter a valid email address');
        return false;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long');
        return false;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match');
        return false;
    }
    
    return true;
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// ==================== PAYMENT & ORDER HANDLING ====================

function calculateTotalAmount() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

async function handleSuccessfulPayment(paymentId) {
    const user = auth.currentUser;
    const userEmail = user ? user.email : document.getElementById('email')?.value;
    
    if (!user) {
        showNotification('Please login to complete your order');
        return;
    }
    
    // Prepare order data
    const orderData = {
        total_amount: calculateTotalAmount(),
        payment_id: paymentId,
        items: cart,
        customer_email: userEmail,
        order_number: 'ORD_' + Date.now()
    };
    
    // Save order to Firebase
    const result = await saveOrderToFirebase(orderData);
    
    if (result.success) {
        showNotification('Payment successful! Order confirmed.');
        
        // Send confirmation email (you can integrate EmailJS here)
        if (userEmail) {
            await sendOrderConfirmationEmail(userEmail, paymentId);
        }
        
        // Clear cart
        cart = [];
        localStorage.setItem('streetSoulCart', JSON.stringify(cart));
        updateCartCount();
        renderCartItems();
        closeCheckoutModal();
    } else {
        showNotification('Order completed but save failed: ' + result.error);
    }
}

// EmailJS integration (keep your existing EmailJS code)
function initEmailJS() {
    // Your EmailJS initialization code here
}

async function sendOrderConfirmationEmail(userEmail, paymentId) {
    // Your EmailJS email sending code here
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart
    updateCartCount();
    
    // Render products on homepage
    if (document.getElementById('featured-products')) {
        const featuredProducts = products.slice(0, 6);
        renderProducts(featuredProducts, 'featured-products');
    }
    
    // Render all products on shop page
    if (document.getElementById('shop-products')) {
        renderProducts(products, 'shop-products');
    }
    
    // Render cart items on cart page
    if (document.getElementById('cart-items')) {
        renderCartItems();
    }
    
    // Setup auth forms
    setupAuthForms();
    
    // Hamburger menu and other existing code...
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('nav ul');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    
    // Close modal when clicking X or outside
    const closeModalBtn = document.querySelector('.close-modal');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    
    window.addEventListener('click', function(e) {
        if (e.target === document.getElementById('product-modal')) {
            closeModal();
        }
    });
    
    // Size selector functionality
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('size-option')) {
            e.target.parentElement.querySelectorAll('.size-option').forEach(option => {
                option.classList.remove('selected');
            });
            e.target.classList.add('selected');
        }
    });
});

// Setup auth form handlers
function setupAuthForms() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (validateLoginForm()) {
                const loginData = {
                    email: document.getElementById('login-email').value,
                    password: document.getElementById('login-password').value
                };
                
                await loginUser(loginData);
            }
        });
    }
    
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (validateSignupForm()) {
                const userData = {
                    name: document.getElementById('signup-name').value,
                    email: document.getElementById('signup-email').value,
                    password: document.getElementById('signup-password').value
                };
                
                const result = await registerUser(userData);
                if (result.success) {
                    // Switch to login tab after successful registration
                    setTimeout(() => {
                        if (document.querySelector('[data-tab="login"]')) {
                            document.querySelector('[data-tab="login"]').click();
                        }
                    }, 2000);
                }
            }
        });
    }
}