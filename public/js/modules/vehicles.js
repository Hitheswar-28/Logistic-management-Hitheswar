window.VehiclesModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-vh-btn"><i class="fa-solid fa-plus"></i> Add Vehicle</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Number Plate</th> <th>Type</th> <th>Capacity (kg)</th> <th>Status</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="vh-table-body">
                        <tr><td colspan="5" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-vh-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/vehicles');
            const tbody = document.getElementById('vh-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="empty-state">No vehicles found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => {
                let statusClass = item.Availability_Status === 'Available' ? 'badge success' : (item.Availability_Status === 'In Use' ? 'badge primary' : 'badge danger');
                
                return `<tr>
                    <td><span style="font-weight: 600; font-family: monospace; font-size: 14px;">${item.Vehicle_Number}</span></td>
                    <td>${item.Vehicle_Type}</td>
                    <td>${item.Capacity.toLocaleString()}</td>
                    <td><span class="${statusClass}">${item.Availability_Status}</span></td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.VehiclesModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.VehiclesModule.delete(${item.Vehicle_ID})"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>`;
            }).join('');
        } catch(e) {}
    },

    showForm(item = null) {
        const isEdit = !!item;
        
        let formHTML = '';
        if (isEdit) {
            formHTML = `
                <div class="form-group">
                    <label>Availability Status for ${item.Vehicle_Number}</label>
                    <select id="vh-status" class="form-control" required>
                        <option value="Available" ${item.Availability_Status === 'Available' ? 'selected':''}>Available</option>
                        <option value="In Use" ${item.Availability_Status === 'In Use' ? 'selected':''}>In Use</option>
                        <option value="Maintenance" ${item.Availability_Status === 'Maintenance' ? 'selected':''}>Maintenance</option>
                    </select>
                </div>
            `;
        } else {
            formHTML = `
                <div class="form-group">
                    <label>Number Plate</label>
                    <input type="text" id="vh-num" class="form-control" style="text-transform: uppercase;" required>
                </div>
                <div class="form-group" style="flex-direction: row; gap: 16px;">
                    <div style="flex:1" class="form-group">
                        <label>Vehicle Type</label>
                        <select id="vh-type" class="form-control" required>
                            <option value="Van">Van</option>
                            <option value="Light Truck">Light Truck</option>
                            <option value="Heavy Truck">Heavy Truck</option>
                            <option value="Lorry">Lorry</option>
                        </select>
                    </div>
                    <div style="flex:1" class="form-group">
                        <label>Capacity (kg)</label>
                        <input type="number" id="vh-cap" class="form-control" step="10" min="10" required>
                    </div>
                </div>
            `;
        }
        
        window.openModal({
            title: isEdit ? 'Update Vehicle Status' : 'Add New Vehicle',
            body: `<form id="vh-form" class="form-group" style="gap: 16px;">${formHTML}</form>`,
            onSave: async () => {
                if (isEdit) {
                    const payload = { Availability_Status: document.getElementById('vh-status').value };
                    await window.apiFetch('/api/vehicles/' + item.Vehicle_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    const payload = {
                        Vehicle_Number: document.getElementById('vh-num').value.toUpperCase(),
                        Vehicle_Type: document.getElementById('vh-type').value,
                        Capacity: parseFloat(document.getElementById('vh-cap').value)
                    };
                    await window.apiFetch('/api/vehicles', { method: 'POST', body: JSON.stringify(payload) });
                }
                
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/vehicles/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
