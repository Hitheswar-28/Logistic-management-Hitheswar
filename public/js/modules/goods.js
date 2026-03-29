window.GoodsModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-goods-btn"><i class="fa-solid fa-plus"></i> Add Goods</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th> <th>Description</th> <th>Category</th> <th>Weight</th> <th>Order ID</th> <th>Warehouse</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="goods-table-body">
                        <tr><td colspan="7" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-goods-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/goods');
            const tbody = document.getElementById('goods-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="empty-state">No goods found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => `
                <tr>
                    <td>#ITM-${item.Goods_ID}</td>
                    <td style="font-weight: 500">${item.Description}</td>
                    <td><span class="badge primary">${item.Category}</span></td>
                    <td>${item.Weight} kg</td>
                    <td><span style="color: var(--secondary)">#ORD-${item.Order_ID}</span></td>
                    <td>${item.Warehouse_Location}</td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.GoodsModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.GoodsModule.delete(${item.Goods_ID})"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } catch(e) {}
    },

    async showForm(item = null) {
        const isEdit = !!item;
        
        // Fetch warehouses
        let whOptions = '';
        try {
            const wh = await window.apiFetch('/api/warehouses');
            whOptions = wh.map(w => `<option value="${w.Warehouse_ID}" ${isEdit && item.Warehouse_ID === w.Warehouse_ID ? 'selected':''}>${w.Location}</option>`).join('');
        } catch(e) {}

        let ordOptions = '';
        if (!isEdit) {
            try {
                const ord = await window.apiFetch('/api/orders');
                ordOptions = ord.map(o => `<option value="${o.Order_ID}">#ORD-${o.Order_ID} (${o.Customer_Name})</option>`).join('');
            } catch(e) {}
        }
        
        window.openModal({
            title: isEdit ? 'Edit Goods' : 'Add Goods',
            body: `
                <form id="goods-form" class="form-group" style="gap: 16px;">
                    <div class="form-group">
                        <label>Description</label>
                        <input type="text" id="g-desc" class="form-control" value="${isEdit ? item.Description : ''}" required>
                    </div>
                    <div class="form-group" style="flex-direction: row; gap: 16px;">
                        <div style="flex:1" class="form-group">
                            <label>Category</label>
                            <select id="g-cat" class="form-control" required>
                                <option value="Electronics" ${isEdit && item.Category === 'Electronics' ? 'selected':''}>Electronics</option>
                                <option value="Apparel" ${isEdit && item.Category === 'Apparel' ? 'selected':''}>Apparel</option>
                                <option value="Books" ${isEdit && item.Category === 'Books' ? 'selected':''}>Books</option>
                                <option value="Furniture" ${isEdit && item.Category === 'Furniture' ? 'selected':''}>Furniture</option>
                                <option value="Perishables" ${isEdit && item.Category === 'Perishables' ? 'selected':''}>Perishables</option>
                                <option value="Other" ${isEdit && item.Category === 'Other' ? 'selected':''}>Other</option>
                            </select>
                        </div>
                        <div style="flex:1" class="form-group">
                            <label>Weight (kg)</label>
                            <input type="number" id="g-weight" class="form-control" value="${isEdit ? item.Weight : ''}" step="0.1" min="0.1" required>
                        </div>
                    </div>
                    ${!isEdit ? `
                    <div class="form-group">
                        <label>Link to Order</label>
                        <select id="g-ord" class="form-control" required>
                            <option value="" disabled selected>-- Select Order --</option>
                            ${ordOptions}
                        </select>
                    </div>
                    ` : ''}
                    <div class="form-group">
                        <label>Warehouse Storage Location</label>
                        <select id="g-wh" class="form-control" required>
                            <option value="" disabled selected>-- Select Warehouse --</option>
                            ${whOptions}
                        </select>
                    </div>
                </form>
            `,
            onSave: async () => {
                const payload = {
                    Description: document.getElementById('g-desc').value,
                    Category: document.getElementById('g-cat').value,
                    Weight: parseFloat(document.getElementById('g-weight').value),
                    Warehouse_ID: parseInt(document.getElementById('g-wh').value)
                };
                
                if (isEdit) {
                    await window.apiFetch('/api/goods/' + item.Goods_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    payload.Order_ID = parseInt(document.getElementById('g-ord').value);
                    await window.apiFetch('/api/goods', { method: 'POST', body: JSON.stringify(payload) });
                }
                
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/goods/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
