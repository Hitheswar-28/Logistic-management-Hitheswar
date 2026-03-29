window.ShipmentsModule = {
    init(container, headerActions) {
        this.container = container;
        this.renderLayout(container, headerActions);
        this.loadData();
    },
    
    renderLayout(container, headerActions) {
        headerActions.innerHTML = `<button class="btn btn-primary glow" id="add-ship-btn"><i class="fa-solid fa-plus"></i> Dispatch Shipment</button>`;
        
        container.innerHTML = `
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Shipment ID</th> <th>Order Link</th> <th>Dispatch Date</th> <th>Status</th> <th>Carrier / Driver</th> <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="ship-table-body">
                        <tr><td colspan="6" style="text-align: center;"><i class="fa-solid fa-spinner fa-spin"></i> Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('add-ship-btn').onclick = () => this.showForm();
    },

    async loadData() {
        try {
            const data = await window.apiFetch('/api/shipments');
            const tbody = document.getElementById('ship-table-body');
            
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="6" class="empty-state">No shipments found</td></tr>`;
                return;
            }
            
            tbody.innerHTML = data.map(item => {
                let badgeClass = 'badge ';
                if(item.Shipment_Status === 'In Transit') badgeClass += 'primary';
                else if(item.Shipment_Status === 'Delivered') badgeClass += 'success';
                else badgeClass += 'warning';

                return `<tr>
                    <td><span style="font-weight: 600;">#SHP-${item.Shipment_ID}</span></td>
                    <td><span style="color: var(--secondary)">#ORD-${item.Order_ID}</span> (${item.Order_Type})</td>
                    <td>${new Date(item.Shipment_Date).toLocaleDateString()}</td>
                    <td><span class="${badgeClass}">${item.Shipment_Status}</span></td>
                    <td>
                        <div style="font-size: 13px;">${item.Vehicle_Number}</div>
                        <div style="font-size: 12px; color: var(--text-muted);">${item.Driver_Name}</div>
                    </td>
                    <td>
                        <div class="action-btns">
                            <button class="action-btn edit" onclick='window.ShipmentsModule.showForm(${JSON.stringify(item).replace(/'/g, "&#39;")})'><i class="fa-solid fa-pen"></i></button>
                            <button class="action-btn delete" onclick="window.ShipmentsModule.delete(${item.Shipment_ID})"><i class="fa-solid fa-trash"></i></button>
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
                    <label>Shipment Status</label>
                    <select id="sh-status" class="form-control" required>
                        <option value="Preparing" ${item.Shipment_Status === 'Preparing' ? 'selected':''}>Preparing</option>
                        <option value="In Transit" ${item.Shipment_Status === 'In Transit' ? 'selected':''}>In Transit</option>
                        <option value="Delivered" ${item.Shipment_Status === 'Delivered' ? 'selected':''}>Delivered</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Delivery Date (Optional)</label>
                    <input type="date" id="sh-deldate" class="form-control" value="${item.Delivery_Date ? item.Delivery_Date.split('T')[0] : ''}">
                </div>
            `;
        } else {
            let ordOptions = '', vhOptions = '', drOptions = '';
            try {
                const [orders, vehicles, drivers] = await Promise.all([
                    window.apiFetch('/api/orders'),
                    window.apiFetch('/api/vehicles'),
                    window.apiFetch('/api/drivers')
                ]);
                
                // Only show not delivered orders
                const pendingOrders = orders.filter(o => o.Order_Status !== 'Delivered');
                ordOptions = pendingOrders.map(o => `<option value="${o.Order_ID}">#ORD-${o.Order_ID} (${o.Customer_Name})</option>`).join('');
                
                // Only show available vehicles
                const availVehicles = vehicles.filter(v => v.Availability_Status === 'Available');
                vhOptions = availVehicles.map(v => `<option value="${v.Vehicle_ID}">${v.Vehicle_Number} (${v.Vehicle_Type})</option>`).join('');
                
                drOptions = drivers.map(d => `<option value="${d.Driver_ID}">${d.Name}</option>`).join('');
            } catch(e) {}
            
            formHTML = `
                <div class="form-group">
                    <label>Select Order</label>
                    <select id="sh-ord" class="form-control" required>
                        <option value="" disabled selected>-- Choose Unshipped Order --</option>
                        ${ordOptions}
                    </select>
                </div>
                <div class="form-group" style="flex-direction: row; gap: 16px;">
                    <div style="flex:1" class="form-group">
                        <label>Assign Vehicle</label>
                        <select id="sh-vh" class="form-control" required>
                            <option value="" disabled selected>-- Available Vehicles --</option>
                            ${vhOptions}
                        </select>
                    </div>
                    <div style="flex:1" class="form-group">
                        <label>Assign Driver</label>
                        <select id="sh-dr" class="form-control" required>
                            <option value="" disabled selected>-- Select Driver --</option>
                            ${drOptions}
                        </select>
                    </div>
                </div>
            `;
        }
        
        window.openModal({
            title: isEdit ? 'Update Shipment' : 'Dispatch New Shipment',
            body: `<form id="ship-form" class="form-group" style="gap: 16px;">${formHTML}</form>`,
            onSave: async () => {
                if (isEdit) {
                    const payload = {
                        Shipment_Status: document.getElementById('sh-status').value,
                        Delivery_Date: document.getElementById('sh-deldate').value || null
                    };
                    await window.apiFetch('/api/shipments/' + item.Shipment_ID, { method: 'PUT', body: JSON.stringify(payload) });
                } else {
                    const payload = {
                        Order_ID: parseInt(document.getElementById('sh-ord').value),
                        Vehicle_ID: parseInt(document.getElementById('sh-vh').value),
                        Driver_ID: parseInt(document.getElementById('sh-dr').value)
                    };
                    await window.apiFetch('/api/shipments', { method: 'POST', body: JSON.stringify(payload) });
                    
                    // Also attempt to update vehicles and orders automatically? 
                    // Let's keep it simple for now as requested.
                }
                
                this.loadData();
            }
        });
    },
    
    async delete(id) {
        window.confirmDelete(async () => {
            await window.apiFetch('/api/shipments/' + id, { method: 'DELETE' });
            this.loadData();
        });
    }
};
