// Application Core Logic

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    loadDashboardStats();
});

// --- Theme Management ---
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (prefersDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        
        const icon = themeToggle.querySelector('i');
        icon.className = next === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    });
    
    // Set initial icon
    const current = document.documentElement.getAttribute('data-theme');
    const icon = themeToggle.querySelector('i');
    icon.className = current === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

// --- Navigation ---
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            
            // Update Active State
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Update Header
            document.getElementById('page-title').textContent = item.textContent.trim();
            
            // Load View
            loadView(target);
        });
    });
}

function loadView(viewName) {
    const container = document.getElementById('page-container');
    const headerActions = document.getElementById('header-actions');
    
    // Clear containers
    container.innerHTML = '';
    headerActions.innerHTML = '';
    
    // Add specific view class for animation
    const viewEl = document.createElement('div');
    viewEl.className = 'page-view active glass-panel';
    viewEl.style.padding = '24px';
    
    container.appendChild(viewEl);
    
    // Trigger module initialization
    if (viewName === 'dashboard') {
        renderDashboard(viewEl);
    } else {
        // Assume global window objects for modules (e.g., window.CustomersModule.init)
        const moduleName = viewName.charAt(0).toUpperCase() + viewName.slice(1) + 'Module';
        if (window[moduleName]) {
            window[moduleName].init(viewEl, headerActions);
        } else {
            viewEl.innerHTML = `<div class="empty-state">
                <i class="fa-solid fa-person-digging"></i>
                <h3>Module Under Construction</h3>
                <p>The ${viewName} module is being built.</p>
            </div>`;
        }
    }
}

// --- Dashboard Specifics ---
async function renderDashboard(container) {
    container.innerHTML = `
        <div class="stats-grid" id="dashboard-stats">
            <div class="stat-card glass-panel">
                <div class="stat-title">Customers</div>
                <div class="stat-value" id="stat-customers">--</div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-title">Active Orders</div>
                <div class="stat-value" id="stat-orders">--</div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-title">In Transit</div>
                <div class="stat-value" id="stat-transit">--</div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-title">Pending Payments</div>
                <div class="stat-value" id="stat-payments">--</div>
            </div>
        </div>
        <div class="glass-panel" style="padding: 24px; margin-top: 24px;">
            <h3>System Overview</h3>
            <p style="color: var(--text-muted); margin-top: 12px;">
                Welcome to the Logistics Management System. Select a module from the sidebar to begin managing data.
            </p>
        </div>
    `;
    loadDashboardStats();
}

async function loadDashboardStats() {
    try {
        const res = await fetch('/api/stats');
        const stats = await res.json();
        
        const c = document.getElementById('stat-customers');
        const o = document.getElementById('stat-orders');
        const t = document.getElementById('stat-transit');
        const p = document.getElementById('stat-payments');
        
        if (c) c.textContent = stats.customers;
        if (o) o.textContent = stats.activeOrders;
        if (t) t.textContent = stats.inTransit;
        if (p) p.textContent = stats.pendingPayments;
    } catch(e) {
        console.error("Failed to load stats", e);
    }
}

// --- Global Utilities (Toast & Modal) ---
window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

window.apiFetch = async function(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: { 'Content-Type': 'application/json', ...options.headers },
            ...options
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'API Error');
        }
        return data;
    } catch(err) {
        showToast(err.message, 'error');
        throw err;
    }
};

window.openModal = function({ title, body, onSave }) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const saveBtn = document.getElementById('modal-save');
    const cancelBtn = document.getElementById('modal-cancel');
    const closeBtn = document.getElementById('modal-close');
    
    titleEl.textContent = title;
    bodyEl.innerHTML = body;
    
    // Clear old listeners
    const newSave = saveBtn.cloneNode(true);
    saveBtn.parentNode.replaceChild(newSave, saveBtn);
    
    const closeModal = () => overlay.classList.remove('active');
    
    cancelBtn.onclick = closeModal;
    closeBtn.onclick = closeModal;
    
    newSave.onclick = async () => {
        const form = bodyEl.querySelector('form');
        if (form && !form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        try {
            // Disable button during save
            newSave.disabled = true;
            newSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
            
            await onSave();
            closeModal();
            showToast('Operation successful');
            // Refresh stats on dashboard
            loadDashboardStats();
        } catch(e) {
            // Toast is handled in apiFetch
        } finally {
            newSave.disabled = false;
            newSave.textContent = 'Save';
        }
    };
    
    overlay.classList.add('active');
};

window.confirmDelete = function(onConfirm) {
    openModal({
        title: 'Confirm Deletion',
        body: `<div class="empty-state" style="padding: 20px">
            <i class="fa-solid fa-triangle-exclamation" style="color: var(--danger)"></i>
            <h4 style="color: var(--text-main)">Are you sure you want to delete this record?</h4>
            <p style="margin-top: 8px">This action cannot be undone. Associated records like orders or shipments may also be deleted or restrict this action.</p>
        </div>`,
        onSave: onConfirm
    });
};

// Initial Load
setTimeout(() => {
    // Show dashboard by default
    loadView('dashboard');
}, 100);
