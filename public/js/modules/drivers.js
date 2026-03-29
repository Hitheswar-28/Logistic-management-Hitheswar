window.DriversModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-dr-btn"><i class="fa-solid fa-plus"></i> Add Driver</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th> <th>Name</th> <th>License No.</th> <th>Phone</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="dr-table-body">
                        <tr><td colspan="5" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-dr-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/drivers');
            const tbody = document.getElementById('dr-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No drivers found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => `
                <tr>
                    <td>#DRV-${item.Driver_ID}</td>
                    <td style="font-weight: 500">${item.Name}</td>
                    <td><span style="font-family: monospace;">${item.License_Number}</span></td>
                    <td>${item.Phone}</td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.DriversModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.DriversModule.delete(${item.Driver_ID})"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `).join('');
        } catch(e) {}
    },

    showForm(item = null) {
        const isEdit = !!item;
        
        window.openModal({
            title: isEdit ? 'Edit Driver Details' : 'Add New Driver',
            body: `
                <form id="dr-form" class="form-group" style="gap: 16px;">
                    <div class="form-group">
                        <label>Full Name</label>
                        <input type="text" id="dr-name" class="form-control" value="${isEdit ? item.Name : ''}" required>
                    </div>
                    <div class="form-group" style="flex-direction: row; gap: 16px;">
                        <div style="flex:1" class="form-group">
                            <label>License Number</label>
                            <input type="text" id="dr-license" class="form-control" value="${isEdit ? item.License_Number : ''}" style="text-transform: uppercase;" required>
                        </div>
                        <div style="flex:1" class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" id="dr-phone" class="form-control" value="${isEdit ? item.Phone : ''}" required>
                        </div>
                    </div>
                </form>
            `,
            onSave: async () => {
                const payload = {
                    Name: document.getElementById('dr-name').value,
                    License_Number: document.getElementById('dr-license').value.toUpperCase(),
                    Phone: document.getElementById('dr-phone').value
                };
                
                if (isEdit) {
                    await window.apiFetch('/api/drivers/' + item.Driver_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    await window.apiFetch('/api/drivers', { method: 'POST', body: JSON.stringify(payload) });
                }
                
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/drivers/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
