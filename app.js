// Espera a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {

    // ===== MODELO DE DATOS Y ESTADO GLOBAL =====
    let db = {
        products: [],
        customers: [],
        sales: [],
        loyaltyCards: []
    };

    let cart = [];
    const IVA_RATE = 0.16; // 16% de IVA

    // ===== SELECTORES DEL DOM (ELEMENTOS PRINCIPALES) =====
    const sidebarLinks = document.querySelectorAll('.nav-link');
    const appSections = document.querySelectorAll('.app-section');
    
    // --- Sección POS ---
    const productGrid = document.getElementById('product-grid');
    const categoryButtons = document.querySelectorAll('.cat-btn');
    const searchProductInput = document.getElementById('search-product');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartTaxEl = document.getElementById('cart-tax');
    const cartTotalEl = document.getElementById('cart-total');
    const btnCheckout = document.getElementById('btn-checkout');
    const btnCancelSale = document.getElementById('btn-cancel-sale');

    // --- Modal de Cobro ---
    const checkoutModal = document.getElementById('checkout-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const checkoutForm = document.getElementById('checkout-form');
    const modalTotalAmountEl = document.getElementById('modal-total-amount');
    const customerNameInput = document.getElementById('customer-name');
    const customerPhoneInput = document.getElementById('customer-phone');

    // --- Sección Inventario ---
    const inventoryForm = document.getElementById('form-inventario');
    const inventoryTableBody = document.getElementById('inventory-table-body');
    const searchInventoryInput = document.getElementById('search-inventory');
    const productIdInput = document.getElementById('product-id');
    const productNameInput = document.getElementById('product-name');
    const productCategoryInput = document.getElementById('product-category');
    const productPriceInput = document.getElementById('product-price');
    const productStockInput = document.getElementById('product-stock');
    const btnClearForm = document.getElementById('btn-clear-form');

    // --- Sección Clientes ---
    const clientsTableBody = document.getElementById('clients-table-body');

    // --- Sección Escáner Fidelidad ---
    const fidelityScanInput = document.getElementById('fidelity-scan-input');
    const btnAddStamp = document.getElementById('btn-add-stamp');
    const fidelityScanResult = document.getElementById('fidelity-scan-result');

    // --- Sección Reportes ---
    const exportVentasDiaBtn = document.getElementById('export-ventas-dia');
    const exportVentasTodasBtn = document.getElementById('export-ventas-todas');
    const exportProductosTopBtn = document.getElementById('export-productos-top');
    const exportInventarioBtn = document.getElementById('export-inventario');
    const exportClientesBtn = document.getElementById('export-clientes');
    const exportWhatsAppBtn = document.getElementById('export-whatsapp');
    const exportFidelidadBtn = document.getElementById('export-fidelidad');


    // ==========================================================
    // ===== MÓDULO 1: GESTIÓN DE DATOS (LocalStorage) =====
    // ==========================================================

    /**
     * Carga la base de datos desde localStorage.
     */
    function loadDB() {
        const dbJSON = localStorage.getItem('posArtesanalDB');
        if (dbJSON) {
            db = JSON.parse(dbJSON);
        } else {
            // Si no existe, inicializa con datos de ejemplo
            initExampleData();
            saveDB();
        }
    }

    /**
     * Guarda la base de datos actual en localStorage.
     */
    function saveDB() {
        localStorage.setItem('posArtesanalDB', JSON.stringify(db));
    }

    /**
     * Inicializa la BD con productos de ejemplo si está vacía.
     */
    function initExampleData() {
        db.products = [
            // Bebidas
            { id: 'B001', name: 'Tascalate', category: 'Bebidas', price: 35.00, stock: 50 },
            { id: 'B002', name: 'Chocoavena', category: 'Bebidas', price: 40.00, stock: 40 },
            { id: 'B003', name: 'Café de Chiapas', category: 'Bebidas', price: 120.00, stock: 30 },
            // Quesos
            { id: 'Q001', name: 'Queso Provolone', category: 'Quesos', price: 80.00, stock: 20 },
            { id: 'Q002', name: 'Queso Amarillo', category: 'Quesos', price: 65.00, stock: 25 },
            { id: 'Q003', name: 'Queso Bola', category: 'Quesos', price: 90.00, stock: 15 },
            { id: 'Q004', name: 'Queso Cotija', category: 'Quesos', price: 75.00, stock: 30 },
            // Sazonadores
            { id: 'S001', name: 'Cúrcuma en Polvo', category: 'Sazonadores', price: 50.00, stock: 50 },
            { id: 'S002', name: 'Mermelada Guayaba', category: 'Sazonadores', price: 60.00, stock: 40 },
            { id: 'S003', name: 'Mermelada Xoconostle', category: 'Sazonadores', price: 65.00, stock: 35 },
            { id: 'S004', name: 'Achiote', category: 'Sazonadores', price: 45.00, stock: 60 },
            // Pox
            { id: 'P001', name: 'Pox de Jamaica', category: 'Pox', price: 250.00, stock: 20 },
            { id: 'P002', name: 'Pox de Maracuyá', category: 'Pox', price: 250.00, stock: 18 },
            { id: 'P003', name: 'Pox Natural', category: 'Pox', price: 220.00, stock: 25 },
            { id: 'P004', name: 'Pox Cannabis', category: 'Pox', price: 300.00, stock: 10 },
            // Alimentos (Premios Fidelidad)
            { id: 'A001', name: 'Vaso Tascalate', category: 'Alimentos', price: 25.00, stock: 100 },
            { id: 'A002', name: 'Atole Cacao', category: 'Alimentos', price: 20.00, stock: 100 },
            { id: 'A003', name: 'Tamal Chiapaneco', category: 'Alimentos', price: 30.00, stock: 100 }
        ];
        db.customers = [];
        db.sales = [];
        db.loyaltyCards = [];
    }

    /**
     * Genera un ID único (suficiente para este demo)
     */
    function generateId(prefix = '') {
        return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }

    // ==========================================================
    // ===== MÓDULO 2: NAVEGACIÓN Y VISTAS (UI) =====
    // ==========================================================

    /**
     * Muestra una sección de la aplicación y oculta las demás.
     * @param {string} sectionId - El ID de la sección a mostrar (ej: 'pos', 'inventario')
     */
    function showSection(sectionId) {
        // Ocultar todas las secciones
        appSections.forEach(section => {
            section.classList.remove('active-section');
        });

        // Quitar 'active' de todos los links
        sidebarLinks.forEach(link => {
            link.classList.remove('active');
        });

        // Mostrar la sección correcta
        const activeSection = document.getElementById(sectionId);
        if (activeSection) {
            activeSection.classList.add('active-section');
        }

        // Marcar el link activo
        const activeLink = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Acciones específicas al cambiar de sección
        if (sectionId === 'inventario') {
            renderInventoryTable();
        }
        if (sectionId === 'clientes') {
            renderClientsTable();
        }
        if (sectionId === 'pos') {
            renderProductsToPOS();
        }
    }

    // Event Listeners para la navegación
    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = e.currentTarget.dataset.section;
            showSection(sectionId);
        });
    });

    // ==========================================================
    // ===== MÓDULO 3: PUNTO DE VENTA (POS) =====
    // ==========================================================

    /**
     * Renderiza los productos en la cuadrícula del POS, con filtros.
     * @param {string} category - Categoría a filtrar ('Todos' por defecto).
     * @param {string} searchTerm - Término de búsqueda.
     */
    function renderProductsToPOS(category = 'Todos', searchTerm = '') {
        productGrid.innerHTML = ''; // Limpiar cuadrícula
        searchTerm = searchTerm.toLowerCase();

        const filteredProducts = db.products.filter(product => {
            const matchesCategory = (category === 'Todos' || product.category === category);
            const matchesSearch = product.name.toLowerCase().includes(searchTerm);
            return matchesCategory && matchesSearch;
        });

        if (filteredProducts.length === 0) {
            productGrid.innerHTML = '<p>No se encontraron productos.</p>';
            return;
        }

        filteredProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.dataset.productId = product.id;
            
            if (product.stock <= 0) {
                productCard.classList.add('out-of-stock');
            }

            productCard.innerHTML = `
                <h4>${product.name}</h4>
                <span class="price">$${product.price.toFixed(2)}</span>
                <span class="stock">Stock: ${product.stock}</span>
            `;

            // Añadir al carrito al hacer clic (si hay stock)
            productCard.addEventListener('click', () => {
                if (product.stock > 0) {
                    addToCart(product.id);
                } else {
                    alert('Producto agotado');
                }
            });

            productGrid.appendChild(productCard);
        });
    }

    /**
     * Añade un producto al carrito o incrementa su cantidad.
     * @param {string} productId - ID del producto a añadir.
     */
    function addToCart(productId) {
        const product = db.products.find(p => p.id === productId);
        if (!product) return;

        // Verificar stock
        const cartItem = cart.find(item => item.id === productId);
        const currentStock = product.stock;
        const qtyInCart = cartItem ? cartItem.quantity : 0;

        if (qtyInCart >= currentStock) {
            alert('No hay más stock disponible para este producto.');
            return;
        }

        if (cartItem) {
            // Incrementar cantidad
            cartItem.quantity++;
        } else {
            // Añadir nuevo item al carrito
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1
            });
        }
        renderCart();
    }

    /**
     * Renderiza los items del carrito y calcula los totales.
     */
    function renderCart() {
        cartItemsContainer.innerHTML = ''; // Limpiar lista
        let subtotal = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align: center; color: #888;">Carrito vacío</p>';
        }

        cart.forEach(item => {
            subtotal += item.price * item.quantity;

            const cartItemEl = document.createElement('div');
            cartItemEl.className = 'cart-item';
            cartItemEl.innerHTML = `
                <div class="cart-item-details">
                    <h5>${item.name}</h5>
                    <span class="price">$${item.price.toFixed(2)} x ${item.quantity} = <strong>$${(item.price * item.quantity).toFixed(2)}</strong></span>
                </div>
                <div class="cart-item-qty">
                    <button class="qty-change" data-id="${item.id}" data-change="-1">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-change" data-id="${item.id}" data-change="1">+</button>
                </div>
                <button class="remove-item" data-id="${item.id}"><i class="fa-solid fa-trash-alt"></i></button>
            `;
            cartItemsContainer.appendChild(cartItemEl);
        });

        // Añadir event listeners a los nuevos botones del carrito
        document.querySelectorAll('.qty-change').forEach(btn => {
            btn.addEventListener('click', handleChangeQuantity);
        });
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', handleRemoveItem);
        });

        // Calcular totales
        const tax = subtotal * IVA_RATE;
        const total = subtotal + tax;

        cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        cartTaxEl.textContent = `$${tax.toFixed(2)}`;
        cartTotalEl.textContent = `$${total.toFixed(2)}`;

        // Habilitar/Deshabilitar botones de cobro
        btnCheckout.disabled = (cart.length === 0);
        btnCancelSale.disabled = (cart.length === 0);
    }

    /**
     * Maneja el cambio de cantidad de un item en el carrito.
     */
    function handleChangeQuantity(e) {
        const productId = e.currentTarget.dataset.id;
        const change = parseInt(e.currentTarget.dataset.change);
        const cartItem = cart.find(item => item.id === productId);

        if (!cartItem) return;

        if (change > 0) {
            // Aumentar (verificar stock)
            const product = db.products.find(p => p.id === productId);
            if (cartItem.quantity < product.stock) {
                cartItem.quantity++;
            } else {
                alert('No hay más stock disponible.');
            }
        } else if (change < 0) {
            // Disminuir
            cartItem.quantity--;
            if (cartItem.quantity <= 0) {
                // Eliminar si llega a 0
                cart = cart.filter(item => item.id !== productId);
            }
        }
        renderCart();
    }

    /**
     * Maneja la eliminación de un item del carrito.
     */
    function handleRemoveItem(e) {
        const productId = e.currentTarget.dataset.id;
        cart = cart.filter(item => item.id !== productId);
        renderCart();
    }

    /**
     * Cancela la venta actual y limpia el carrito.
     */
    function cancelSale() {
        if (confirm('¿Estás seguro de que deseas cancelar esta venta y vaciar el carrito?')) {
            cart = [];
            renderCart();
        }
    }

    // --- Event Listeners del POS ---
    searchProductInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value;
        const activeCategory = document.querySelector('.cat-btn.active').dataset.category;
        renderProductsToPOS(activeCategory, searchTerm);
    });

    categoryButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            categoryButtons.forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            const category = e.currentTarget.dataset.category;
            renderProductsToPOS(category, searchProductInput.value);
        });
    });

    btnCancelSale.addEventListener('click', cancelSale);

    // ==========================================================
    // ===== MÓDULO 4: PROCESO DE COBRO (CHECKOUT) =====
    // ==========================================================

    /**
     * Abre el modal de cobro.
     */
    function openCheckoutModal() {
        if (cart.length === 0) return;
        const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) * (1 + IVA_RATE);
        modalTotalAmountEl.textContent = `$${total.toFixed(2)}`;
        customerNameInput.value = '';
        customerPhoneInput.value = '';
        checkoutModal.style.display = 'block';
    }

    /**
     * Cierra el modal de cobro.
     */
    function closeCheckoutModal() {
        checkoutModal.style.display = 'none';
    }

    /**
     * Maneja el envío del formulario de cobro.
     */
    function handleCheckoutSubmit(e) {
        e.preventDefault();
        
        const customerName = customerNameInput.value;
        const customerPhone = customerPhoneInput.value;
        const paymentMethod = document.querySelector('input[name="payment-method"]:checked').value;

        // 1. Encontrar o crear cliente
        const customer = findOrCreateCustomer(customerName, customerPhone);

        // 2. Encontrar o crear tarjeta de fidelidad
        const loyaltyCard = findOrCreateLoyaltyCard(customer.id);

        // 3. Agregar sello(s) a la tarjeta
        // (Añadiremos 1 sello por cada venta, puedes cambiar esta lógica)
        const prizeWon = addStampToCard(loyaltyCard.id);

        // 4. Registrar la venta
        const sale = createSaleRecord(customer.id, paymentMethod);

        // 5. Actualizar el stock de productos
        updateStock();

        // 6. Guardar todo en la BD
        saveDB();

        // 7. Generar mensaje de WhatsApp
        const whatsappMessage = generateWhatsAppMessage(sale, loyaltyCard, prizeWon);
        
        // 8. Enviar WhatsApp (se abre en una nueva pestaña)
        // Usamos 52 (código de México) + número. Ajusta si es necesario.
        const phoneWithCountryCode = `52${customerPhone}`;
        window.open(`https://wa.me/${phoneWithCountryCode}?text=${encodeURIComponent(whatsappMessage)}`, '_blank');

        // 9. Resetear el POS
        alert('¡Venta completada! Se generó el resumen de WhatsApp.');
        if (prizeWon) {
            alert(`¡El cliente ${customerName} ha ganado un premio: ${prizeWon}!`);
        }
        
        cart = [];
        renderCart();
        renderProductsToPOS(); // Actualiza el stock visualmente
        closeCheckoutModal();
    }

    /**
     * Crea un registro de la venta.
     */
    function createSaleRecord(customerId, paymentMethod) {
        const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        const tax = subtotal * IVA_RATE;
        const total = subtotal + tax;

        const sale = {
            id: generateId('S-'),
            date: new Date().toISOString(),
            customerId: customerId,
            items: [...cart], // Copia profunda del carrito
            subtotal: subtotal,
            tax: tax,
            total: total,
            paymentMethod: paymentMethod
        };
        
        db.sales.push(sale);
        return sale;
    }

    /**
     * Actualiza el stock de los productos vendidos.
     */
    function updateStock() {
        cart.forEach(cartItem => {
            const product = db.products.find(p => p.id === cartItem.id);
            if (product) {
                product.stock -= cartItem.quantity;
            }
        });
    }

    /**
     * Genera el texto del mensaje para WhatsApp.
     */
    function generateWhatsAppMessage(sale, loyaltyCard, prizeWon) {
        let message = `¡Gracias por tu compra en *POS Artesanal*!\n\n`;
        message += `*Resumen de tu Compra (Ticket: ${sale.id})*\n`;
        message += `------------------------------------\n`;

        sale.items.forEach(item => {
            message += `${item.quantity}x ${item.name} - $${(item.price * item.quantity).toFixed(2)}\n`;
        });

        message += `------------------------------------\n`;
        message += `Subtotal: $${sale.subtotal.toFixed(2)}\n`;
        message += `IVA (16%): $${sale.tax.toFixed(2)}\n`;
        message += `*Total Pagado: $${sale.total.toFixed(2)}*\n`;
        message += `(Método: ${sale.paymentMethod})\n\n`;

        message += `*Programa de Fidelidad*\n`;
        message += `ID Tarjeta: ${loyaltyCard.id}\n`;
        message += `Sellos: *${loyaltyCard.stamps} / 5*\n\n`;

        if (prizeWon) {
            message += `¡FELICIDADES! 🎉\n`;
            message += `¡Has completado tu tarjeta y ganado un *${prizeWon}*!\n`;
            message += `Muéstrale este mensaje al cajero para reclamarlo en tu próxima visita.\n\n`;
        } else {
            message += `¡Estás a ${5 - loyaltyCard.stamps} sello(s) de tu próximo premio!\n\n`;
        }

        message += `¡Vuelve pronto!`;
        return message;
    }

    // --- Event Listeners del Modal ---
    btnCheckout.addEventListener('click', openCheckoutModal);
    closeModalBtn.addEventListener('click', closeCheckoutModal);
    window.addEventListener('click', (e) => { // Cerrar al hacer clic fuera
        if (e.target === checkoutModal) {
            closeCheckoutModal();
        }
    });
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);

    // ==========================================================
    // ===== MÓDULO 5: GESTIÓN DE FIDELIDAD =====
    // ==========================================================

    const PRIZES = ['Vaso Tascalate', 'Tamal Chiapaneco', 'Atole de Cacao'];
    const MAX_STAMPS = 5;

    /**
     * Busca o crea un cliente por su teléfono.
     */
    function findOrCreateCustomer(name, phone) {
        let customer = db.customers.find(c => c.phone === phone);
        if (customer) {
            // Actualizar nombre si es diferente (opcional)
            if (customer.name !== name) {
                customer.name = name;
            }
        } else {
            // Crear nuevo cliente
            customer = {
                id: generateId('C-'),
                name: name,
                phone: phone,
                loyaltyCardId: null // Se asignará después
            };
            db.customers.push(customer);
        }
        return customer;
    }

    /**
     * Busca o crea una tarjeta de fidelidad para un cliente.
     */
    function findOrCreateLoyaltyCard(customerId) {
        const customer = db.customers.find(c => c.id === customerId);
        if (!customer) return null;

        let loyaltyCard = db.loyaltyCards.find(lc => lc.id === customer.loyaltyCardId);
        
        if (!loyaltyCard) {
            // Crear nueva tarjeta (límite de 2000 no se aplica aquí, es solo un dato)
            loyaltyCard = {
                id: generateId('LC-'),
                customerId: customerId,
                stamps: 0, // Inicia en 0
                totalStamps: 0 // Contador histórico
            };
            db.loyaltyCards.push(loyaltyCard);
            // Vincular tarjeta al cliente
            customer.loyaltyCardId = loyaltyCard.id;
        }
        return loyaltyCard;
    }

    /**
     * Añade un sello a una tarjeta y gestiona los premios.
     * @returns {string|null} El nombre del premio ganado, o null si no se ganó.
     */
    function addStampToCard(cardId) {
        const card = db.loyaltyCards.find(lc => lc.id === cardId);
        if (!card) return null;

        card.stamps++;
        card.totalStamps++;
        let prizeWon = null;

        if (card.stamps >= MAX_STAMPS) {
            // Ganó un premio
            // Seleccionar premio (aleatorio de la lista)
            prizeWon = PRIZES[Math.floor(Math.random() * PRIZES.length)];
            
            // Reiniciar sellos para la siguiente tarjeta
            card.stamps = 0; 
        }
        
        saveDB();
        return prizeWon;
    }

    /**
     * Maneja el escáner de fidelidad manual.
     */
    function handleFidelityScan() {
        const cardId = fidelityScanInput.value.trim().toUpperCase();
        if (!cardId) return;

        const card = db.loyaltyCards.find(lc => lc.id === cardId);
        if (!card) {
            fidelityScanResult.textContent = `Error: Tarjeta ${cardId} no encontrada.`;
            fidelityScanResult.style.color = 'red';
            return;
        }

        const prizeWon = addStampToCard(cardId);
        const customer = db.customers.find(c => c.id === card.customerId);

        let message = `¡Sello agregado para ${customer.name}!\n`;
        message += `Total de sellos: ${card.stamps} / ${MAX_STAMPS}.`;
        
        if (prizeWon) {
            message += `\n¡FELICIDADES! Acaba de ganar: ${prizeWon}.`;
        }

        fidelityScanResult.textContent = message;
        fidelityScanResult.style.color = 'var(--primary-color)';
        fidelityScanInput.value = ''; // Limpiar input
    }

    btnAddStamp.addEventListener('click', handleFidelityScan);

    // ==========================================================
    // ===== MÓDULO 6: GESTIÓN DE INVENTARIO =====
    // ==========================================================

    /**
     * Renderiza la tabla de inventario.
     */
    function renderInventoryTable(searchTerm = '') {
        inventoryTableBody.innerHTML = '';
        searchTerm = searchTerm.toLowerCase();

        const filteredProducts = db.products.filter(p => p.name.toLowerCase().includes(searchTerm));

        filteredProducts.forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>$${product.price.toFixed(2)}</td>
                <td>${product.stock}</td>
                <td class="action-buttons">
                    <button class="btn btn-primary btn-sm btn-edit" data-id="${product.id}"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm btn-delete" data-id="${product.id}"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            inventoryTableBody.appendChild(row);
        });

        // Event listeners para botones de editar/eliminar
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', handleEditProduct);
        });
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', handleDeleteProduct);
        });
    }

    /**
     * Maneja el guardado (crear o editar) de un producto.
     */
    function handleSaveProduct(e) {
        e.preventDefault();
        
        const id = productIdInput.value;
        const name = productNameInput.value;
        const category = productCategoryInput.value;
        const price = parseFloat(productPriceInput.value);
        const stock = parseInt(productStockInput.value);

        if (id) {
            // Editar
            const product = db.products.find(p => p.id === id);
            if (product) {
                product.name = name;
                product.category = category;
                product.price = price;
                product.stock = stock;
            }
        } else {
            // Crear
            const newProduct = {
                id: generateId(category.charAt(0) + '-'),
                name,
                category,
                price,
                stock
            };
            db.products.push(newProduct);
        }

        saveDB();
        renderInventoryTable();
        renderProductsToPOS(); // Actualizar POS
        clearInventoryForm();
    }

    /**
     * Carga los datos de un producto en el formulario para editarlo.
     */
    function handleEditProduct(e) {
        const id = e.currentTarget.dataset.id;
        const product = db.products.find(p => p.id === id);
        if (!product) return;

        productIdInput.value = product.id;
        productNameInput.value = product.name;
        productCategoryInput.value = product.category;
        productPriceInput.value = product.price;
        productStockInput.value = product.stock;

        window.scrollTo(0, 0); // Scroll al inicio de la página
    }

    /**
     * Elimina un producto del inventario.
     */
    function handleDeleteProduct(e) {
        const id = e.currentTarget.dataset.id;
        if (confirm('¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.')) {
            db.products = db.products.filter(p => p.id !== id);
            saveDB();
            renderInventoryTable();
            renderProductsToPOS(); // Actualizar POS
        }
    }

    /**
     * Limpia el formulario de inventario.
     */
    function clearInventoryForm() {
        productIdInput.value = '';
        inventoryForm.reset();
    }

    // --- Event Listeners de Inventario ---
    inventoryForm.addEventListener('submit', handleSaveProduct);
    btnClearForm.addEventListener('click', clearInventoryForm);
    searchInventoryInput.addEventListener('input', (e) => {
        renderInventoryTable(e.target.value);
    });

    // ==========================================================
    // ===== MÓDULO 7: GESTIÓN DE CLIENTES =====
    // ==========================================================

    /**
     * Renderiza la tabla de clientes.
     */
    function renderClientsTable() {
        clientsTableBody.innerHTML = '';
        db.customers.forEach(customer => {
            const card = db.loyaltyCards.find(lc => lc.id === customer.loyaltyCardId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${customer.id}</td>
                <td>${customer.name}</td>
                <td>${customer.phone}</td>
                <td>${card ? card.id : 'N/A'}</td>
                <td>${card ? `${card.stamps} / 5` : 'N/A'}</td>
            `;
            clientsTableBody.appendChild(row);
        });
    }

    // ==========================================================
    // ===== MÓDULO 8: REPORTES Y EXPORTACIÓN CSV =====
    // ==========================================================

    /**
     * Función genérica para descargar datos como CSV.
     * @param {Array<Object>} data - El array de objetos a exportar.
     * @param {string} filename - Nombre del archivo (ej: 'ventas.csv').
     */
    function exportToCSV(data, filename) {
        if (!data || data.length === 0) {
            alert('No hay datos para exportar.');
            return;
        }

        const headers = Object.keys(data[0]);
        // Escapar comas y crear la fila de cabecera
        const csvHeader = headers.map(h => `"${h}"`).join(',');

        // Crear filas de datos
        const csvRows = data.map(row => {
            return headers.map(header => {
                let value = row[header];
                if (typeof value === 'string') {
                    value = value.replace(/"/g, '""'); // Escapar comillas dobles
                } else if (Array.isArray(value)) {
                    // Para items de venta
                    value = value.map(item => `${item.quantity}x ${item.name}`).join(' | ');
                } else if (value === null || value === undefined) {
                    value = '';
                }
                return `"${value}"`;
            }).join(',');
        });

        const csvContent = [csvHeader, ...csvRows].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }

    // --- Lógica de cada botón de exportación ---

    exportVentasDiaBtn.addEventListener('click', () => {
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const ventasHoy = db.sales.filter(s => s.date.startsWith(today));
        exportToCSV(ventasHoy, `ventas_${today}.csv`);
    });

    exportVentasTodasBtn.addEventListener('click', () => {
        exportToCSV(db.sales, 'ventas_todas.csv');
    });

    exportProductosTopBtn.addEventListener('click', () => {
        const productSales = {};
        db.sales.forEach(sale => {
            sale.items.forEach(item => {
                if (!productSales[item.id]) {
                    productSales[item.id] = { id: item.id, name: item.name, cantidad_vendida: 0 };
                }
                productSales[item.id].cantidad_vendida += item.quantity;
            });
        });
        const sortedProducts = Object.values(productSales).sort((a, b) => b.cantidad_vendida - a.cantidad_vendida);
        exportToCSV(sortedProducts, 'productos_mas_vendidos.csv');
    });

    exportInventarioBtn.addEventListener('click', () => {
        exportToCSV(db.products, 'inventario.csv');
    });

    exportClientesBtn.addEventListener('click', () => {
        // Combinar datos de cliente y tarjeta
        const clientData = db.customers.map(c => {
            const card = db.loyaltyCards.find(lc => lc.id === c.loyaltyCardId);
            return {
                id_cliente: c.id,
                nombre: c.name,
                telefono: c.phone,
                id_tarjeta: card ? card.id : 'N/A',
                sellos_actuales: card ? card.stamps : 'N/A',
                sellos_totales: card ? card.totalStamps : 'N/A'
            };
        });
        exportToCSV(clientData, 'clientes.csv');
    });

    exportWhatsAppBtn.addEventListener('click', () => {
        const whatsappList = db.customers.map(c => ({ nombre: c.name, telefono: c.phone }));
        exportToCSV(whatsappList, 'contactos_whatsapp.csv');
    });

    exportFidelidadBtn.addEventListener('click', () => {
        exportToCSV(db.loyaltyCards, 'tarjetas_fidelidad.csv');
    });

    // ==========================================================
    // ===== INICIALIZACIÓN DE LA APLICACIÓN =====
    // ==========================================================
    
    function init() {
        loadDB();
        showSection('pos'); // Iniciar en la sección POS
        renderProductsToPOS();
        renderCart();
    }

    init(); // ¡Ejecutar la aplicación!

});
