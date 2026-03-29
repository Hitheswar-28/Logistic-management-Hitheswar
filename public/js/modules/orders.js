window.OrdersModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-order-btn"><i class="fa-solid fa-plus"></i> Add Order</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th> <th>Customer</th> <th>Type</th> <th>Weight</th> <th>Status</th> <th>Date</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="orders-table-body">
                        <tr><td colspan="7" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-order-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/orders');
            const tbody = document.getElementById('orders-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No orders found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => {
                let badgeClass = 'badge ';
                if(item.Order_Status === 'Pending') badgeClass += 'pending';
                else if(item.Order_Status === 'Delivered') badgeClass += 'success';
                else if(item.Order_Status === 'Cancelled') badgeClass += 'danger';
                else badgeClass += 'primary';

                return `<tr>
                    <td><span style="font-weight: 600; color: var(--primary)">#ORD-${item.Order_ID}</span></td>
                    <td>${item.Customer_Name}</td>
                    <td>${item.Order_Type}</td>
                    <td>${item.Total_Weight} kg</td>
                    <td><span class="${badgeClass}">${item.Order_Status}</span></td>
                    <td>${new Date(item.Order_Date).toLocaleDateString()}</td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.OrdersModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.OrdersModule.delete(${item.Order_ID})"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>`;
            }).join('');
        } catch(e) {}
    },

    async showForm(item = null) {
        const isEdit = !!item;
        
        // Fetch customers for the dropdown
        let selectOptions = '';
        if (!isEdit) {
            try {
                const customers = await window.apiFetch('/api/customers');
                selectOptions = customers.map(c => `<option value="${c.Customer_ID}">${c.Name}</option>`).join('');
            } catch(e) {}
        }
        
        // Form layout changes based on Add vs Edit
        let formContent = '';
        if (isEdit) {
            formContent = `
                <div class="form-group">
                    <label>Order Status for #ORD-${item.Order_ID}</label>
                    <select id="ord-status" class="form-control" required>
                        <option value="Pending" ${item.Order_Status==='Pending'?'selected':''}>Pending</option>
                        <option value="Processing" ${item.Order_Status==='Processing'?'selected':''}>Processing</option>
                        <option value="Shipped" ${item.Order_Status==='Shipped'?'selected':''}>Shipped</option>
                        <option value="Delivered" ${item.Order_Status==='Delivered'?'selected':''}>Delivered</option>
                        <option value="Cancelled" ${item.Order_Status==='Cancelled'?'selected':''}>Cancelled</option>
                    </select>
                </div>
            `;
        } else {
            formContent = `
                <div class="form-group">
                    <label>Select Customer</label>
                    <select id="ord-customer" class="form-control" required>
                        <option value="" disabled selected>-- Choose Customer --</option>
                        ${selectOptions}
                    </select>
                </div>
                <div class="form-group" style="flex-direction: row; gap: 16px;">
                    <div style="flex:1" class="form-group">
                        <label>Order Type</label>
                        <select id="ord-type" class="form-control" required>
                            <option value="Standard">Standard</option>
                            <option value="Express">Express</option>
                            <option value="Freight">Freight</option>
                        </select>
                    </div>
                    <div style="flex:1" class="form-group">
                        <label>Total Weight (kg)</label>
                        <input type="number" id="ord-weight" class="form-control" step="0.1" min="0.1" required>
                    </div>
                </div>
            `;
        }
        
        window.openModal({
            title: isEdit ? 'Update Order Status' : 'Create New Order',
            body: `<form id="order-form" class="form-group" style="gap: 16px;">${formContent}</form>`,
            onSave: async () => {
                if (isEdit) {
                    const payload = { Order_Status: document.getElementById('ord-status').value };
                    await window.apiFetch('/api/orders/' + item.Order_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    const payload = {
                        Customer_ID: parseInt(document.getElementById('ord-customer').value),
                        Order_Type: document.getElementById('ord-type').value,
                        Total_Weight: parseFloat(document.getElementById('ord-weight').value)
                    };
                    await window.apiFetch('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
                }
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/orders/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
