window.CustomersModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-customer-btn"><i class="fa-solid fa-plus"></i> Add Customer</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th> <th>Name</th> <th>Phone</th> <th>Email</th> <th>Address</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="customers-table-body">
                        <tr><td colspan="6" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-customer-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/customers');
            const tbody = document.getElementById('customers-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No customers found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => `
                <tr>
                    <td>#${item.Customer_ID}</td>
                    <td style="font-weight: 500">${item.Name}</td>
                    <td>${item.Phone}</td>
                    <td>${item.Email}</td>
                    <td><span style="max-width:200px; display:inline-block; text-overflow:ellipsis; overflow:hidden; white-space:nowrap;">${item.Address}</span></td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.CustomersModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.CustomersModule.delete(${item.Customer_ID})"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } catch(e) {}
    },

    showForm(item = null) {
        const isEdit = !!item;
        
        window.openModal({
            title: isEdit ? 'Edit Customer' : 'Add New Customer',
            body: `
                <form id="customer-form" class="form-group" style="gap: 16px;">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="cust-name" class="form-control" value="${isEdit ? item.Name : ''}" required>
                    </div>
                    <div class="form-group" style="flex-direction: row;">
                        <div style="flex:1" class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" id="cust-phone" class="form-control" value="${isEdit ? item.Phone : ''}" required>
                        </div>
                        <div style="flex:1" class="form-group">
                            <label>Email Address</label>
                            <input type="email" id="cust-email" class="form-control" value="${isEdit ? item.Email : ''}" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Mailing Address</label>
                        <textarea id="cust-address" class="form-control" rows="3" required>${isEdit ? item.Address : ''}</textarea>
                    </div>
                </form>
            `,
            onSave: async () => {
                const payload = {
                    Name: document.getElementById('cust-name').value,
                    Phone: document.getElementById('cust-phone').value,
                    Email: document.getElementById('cust-email').value,
                    Address: document.getElementById('cust-address').value
                };
                
                if (isEdit) {
                    await window.apiFetch('/api/customers/' + item.Customer_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    await window.apiFetch('/api/customers', { method: 'POST', body: JSON.stringify(payload) });
                }
                
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/customers/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
