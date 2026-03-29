window.WarehousesModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-wh-btn"><i class="fa-solid fa-plus"></i> Add Warehouse</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th> <th>Location</th> <th>Capacity (kg)</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="wh-table-body">
                        <tr><td colspan="4" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-wh-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/warehouses');
            const tbody = document.getElementById('wh-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="empty-state">No warehouses found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => `
                <tr>
                    <td>#WH-${item.Warehouse_ID}</td>
                    <td style="font-weight: 500">${item.Location}</td>
                    <td>${item.Capacity.toLocaleString()}</td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.WarehousesModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.WarehousesModule.delete(${item.Warehouse_ID})"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } catch(e) {}
    },

    showForm(item = null) {
        const isEdit = !!item;
        
        window.openModal({
            title: isEdit ? 'Edit Warehouse' : 'Add Warehouse',
            body: `
                <form id="wh-form" class="form-group" style="gap: 16px;">
                    <div class="form-group">
                        <label>Location</label>
                        <input type="text" id="wh-loc" class="form-control" value="${isEdit ? item.Location : ''}" required>
                    </div>
                    <div class="form-group">
                        <label>Capacity (kg)</label>
                        <input type="number" id="wh-cap" class="form-control" value="${isEdit ? item.Capacity : ''}" step="100" min="10" required>
                    </div>
                </form>
            `,
            onSave: async () => {
                const payload = {
                    Location: document.getElementById('wh-loc').value,
                    Capacity: parseFloat(document.getElementById('wh-cap').value)
                };
                
                if (isEdit) {
                    await window.apiFetch('/api/warehouses/' + item.Warehouse_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    await window.apiFetch('/api/warehouses', { method: 'POST', body: JSON.stringify(payload) });
                }
                
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/warehouses/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
