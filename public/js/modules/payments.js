window.PaymentsModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-pay-btn"><i class="fa-solid fa-plus"></i> Record Payment</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Recipt ID</th> <th>Order Link</th> <th>Amount</th> <th>Mode</th> <th>Status</th> <th>Date</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="pay-table-body">
                        <tr><td colspan="7" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-pay-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/payments');
            const tbody = document.getElementById('pay-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No payments found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => {
                let badgeClass = 'badge ';
                if(item.Payment_Status === 'Paid') badgeClass += 'success';
                else if(item.Payment_Status === 'Failed' || item.Payment_Status === 'Refunded') badgeClass += 'danger';
                else badgeClass += 'warning';

                return `<tr>
                    <td><span style="font-weight: 600;">#RCPT-${item.Payment_ID}</span></td>
                    <td><span style="color: var(--secondary)">#ORD-${item.Order_ID}</span></td>
                    <td>$${item.Amount.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                    <td>${item.Payment_Mode}</td>
                    <td><span class="${badgeClass}">${item.Payment_Status}</span></td>
                    <td>${new Date(item.Payment_Date).toLocaleString()}</td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.PaymentsModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.PaymentsModule.delete(${item.Payment_ID})"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>`;
            }).join('');
        } catch(e) {}
    },

    async showForm(item = null) {
        const isEdit = !!item;
        
        let formHTML = '';
        if (isEdit) {
            formHTML = `
                <div class="form-group">
                    <label>Payment Status for #RCPT-${item.Payment_ID}</label>
                    <select id="pay-status" class="form-control" required>
                        <option value="Pending" ${item.Payment_Status === 'Pending' ? 'selected':''}>Pending</option>
                        <option value="Paid" ${item.Payment_Status === 'Paid' ? 'selected':''}>Paid</option>
                        <option value="Failed" ${item.Payment_Status === 'Failed' ? 'selected':''}>Failed</option>
                        <option value="Refunded" ${item.Payment_Status === 'Refunded' ? 'selected':''}>Refunded</option>
                    </select>
                </div>
            `;
        } else {
            let ordOptions = '';
            try {
                const orders = await window.apiFetch('/api/orders');
                // Could filter un-paid orders here
                ordOptions = orders.map(o => `<option value="${o.Order_ID}">#ORD-${o.Order_ID} - ${o.Customer_Name}</option>`).join('');
            } catch(e) {}
            
            formHTML = `
                <div class="form-group">
                    <label>Link to Order</label>
                    <select id="pay-ord" class="form-control" required>
                        <option value="" disabled selected>-- Choose Associated Order --</option>
                        ${ordOptions}
                    </select>
                </div>
                <div class="form-group" style="flex-direction: row; gap: 16px;">
                    <div style="flex:1" class="form-group">
                        <label>Amount ($)</label>
                        <input type="number" id="pay-amt" class="form-control" step="0.01" min="0.01" required>
                    </div>
                    <div style="flex:1" class="form-group">
                        <label>Payment Mode</label>
                        <select id="pay-mode" class="form-control" required>
                            <option value="Credit Card">Credit Card</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="PayPal">PayPal</option>
                            <option value="Cash">Cash</option>
                        </select>
                    </div>
                </div>
            `;
        }
        
        window.openModal({
            title: isEdit ? 'Update Payment Status' : 'Record New Payment',
            body: `<form id="pay-form" class="form-group" style="gap: 16px;">${formHTML}</form>`,
            onSave: async () => {
                if (isEdit) {
                    const payload = { Payment_Status: document.getElementById('pay-status').value };
                    await window.apiFetch('/api/payments/' + item.Payment_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    const payload = {
                        Order_ID: parseInt(document.getElementById('pay-ord').value),
                        Amount: parseFloat(document.getElementById('pay-amt').value),
                        Payment_Mode: document.getElementById('pay-mode').value
                    };
                    await window.apiFetch('/api/payments', { method: 'POST', body: JSON.stringify(payload) });
                }
                
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/payments/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
