const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Helper to handle SQLite callback
const handleResult = (res) => (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
};

// Helper for Run statements (INSERT, UPDATE, DELETE)
const handleRun = (res) => function(err) {
    if (err) {
        if (err.message.includes('FOREIGN KEY constraint failed')) {
            return res.status(400).json({ error: "Foreign key constraint failed. This entity is linked to other records." });
        }
        return res.status(400).json({ error: err.message });
    }
    res.json({ success: true, changes: this.changes, id: this.lastID });
};

// ---------------- CUSTOMERS ----------------
router.get('/customers', (req, res) => db.all('SELECT * FROM CUSTOMER', [], handleResult(res)));
router.post('/customers', (req, res) => {
    const { Name, Phone, Email, Address } = req.body;
    db.run('INSERT INTO CUSTOMER (Name, Phone, Email, Address) VALUES (?, ?, ?, ?)', [Name, Phone, Email, Address], handleRun(res));
});
router.put('/customers/:id', (req, res) => {
    const { Name, Phone, Email, Address } = req.body;
    db.run('UPDATE CUSTOMER SET Name=?, Phone=?, Email=?, Address=? WHERE Customer_ID=?', [Name, Phone, Email, Address, req.params.id], handleRun(res));
});
router.delete('/customers/:id', (req, res) => db.run('DELETE FROM CUSTOMER WHERE Customer_ID=?', [req.params.id], handleRun(res)));

// ---------------- ORDERS ----------------
// GET includes Customer Name
router.get('/orders', (req, res) => {
    const query = `
        SELECT O.*, C.Name as Customer_Name 
        FROM ORDERS O 
        JOIN CUSTOMER C ON O.Customer_ID = C.Customer_ID
        ORDER BY O.Order_ID DESC`;
    db.all(query, [], handleResult(res));
});
router.post('/orders', (req, res) => {
    const { Order_Type, Total_Weight, Customer_ID } = req.body;
    db.run('INSERT INTO ORDERS (Order_Type, Total_Weight, Customer_ID) VALUES (?, ?, ?)', [Order_Type, Total_Weight, Customer_ID], handleRun(res));
});
router.put('/orders/:id', (req, res) => {
    const { Order_Status } = req.body;
    db.run('UPDATE ORDERS SET Order_Status=? WHERE Order_ID=?', [Order_Status, req.params.id], handleRun(res));
});
router.delete('/orders/:id', (req, res) => db.run('DELETE FROM ORDERS WHERE Order_ID=?', [req.params.id], handleRun(res)));

// ---------------- WAREHOUSE ----------------
router.get('/warehouses', (req, res) => db.all('SELECT * FROM WAREHOUSE', [], handleResult(res)));
router.post('/warehouses', (req, res) => {
    const { Location, Capacity } = req.body;
    db.run('INSERT INTO WAREHOUSE (Location, Capacity) VALUES (?, ?)', [Location, Capacity], handleRun(res));
});
router.put('/warehouses/:id', (req, res) => {
    const { Location, Capacity } = req.body;
    db.run('UPDATE WAREHOUSE SET Location=?, Capacity=? WHERE Warehouse_ID=?', [Location, Capacity, req.params.id], handleRun(res));
});
router.delete('/warehouses/:id', (req, res) => db.run('DELETE FROM WAREHOUSE WHERE Warehouse_ID=?', [req.params.id], handleRun(res)));

// ---------------- GOODS ----------------
router.get('/goods', (req, res) => {
    const query = `
        SELECT G.*, W.Location as Warehouse_Location 
        FROM GOODS G
        JOIN WAREHOUSE W ON G.Warehouse_ID = W.Warehouse_ID`;
    db.all(query, [], handleResult(res));
});
router.post('/goods', (req, res) => {
    const { Description, Weight, Category, Order_ID, Warehouse_ID } = req.body;
    db.run('INSERT INTO GOODS (Description, Weight, Category, Order_ID, Warehouse_ID) VALUES (?, ?, ?, ?, ?)', [Description, Weight, Category, Order_ID, Warehouse_ID], handleRun(res));
});
router.put('/goods/:id', (req, res) => {
    const { Description, Weight, Category, Warehouse_ID } = req.body;
    db.run('UPDATE GOODS SET Description=?, Weight=?, Category=?, Warehouse_ID=? WHERE Goods_ID=?', [Description, Weight, Category, Warehouse_ID, req.params.id], handleRun(res));
});
router.delete('/goods/:id', (req, res) => db.run('DELETE FROM GOODS WHERE Goods_ID=?', [req.params.id], handleRun(res)));

// ---------------- VEHICLE ----------------
router.get('/vehicles', (req, res) => db.all('SELECT * FROM VEHICLE', [], handleResult(res)));
router.post('/vehicles', (req, res) => {
    const { Vehicle_Number, Vehicle_Type, Capacity } = req.body;
    db.run('INSERT INTO VEHICLE (Vehicle_Number, Vehicle_Type, Capacity) VALUES (?, ?, ?)', [Vehicle_Number, Vehicle_Type, Capacity], handleRun(res));
});
router.put('/vehicles/:id', (req, res) => {
    const { Availability_Status } = req.body;
    db.run('UPDATE VEHICLE SET Availability_Status=? WHERE Vehicle_ID=?', [Availability_Status, req.params.id], handleRun(res));
});
router.delete('/vehicles/:id', (req, res) => db.run('DELETE FROM VEHICLE WHERE Vehicle_ID=?', [req.params.id], handleRun(res)));

// ---------------- DRIVER ----------------
router.get('/drivers', (req, res) => db.all('SELECT * FROM DRIVER', [], handleResult(res)));
router.post('/drivers', (req, res) => {
    const { Name, License_Number, Phone } = req.body;
    db.run('INSERT INTO DRIVER (Name, License_Number, Phone) VALUES (?, ?, ?)', [Name, License_Number, Phone], handleRun(res));
});
router.put('/drivers/:id', (req, res) => {
    const { Name, License_Number, Phone } = req.body;
    db.run('UPDATE DRIVER SET Name=?, License_Number=?, Phone=? WHERE Driver_ID=?', [Name, License_Number, Phone, req.params.id], handleRun(res));
});
router.delete('/drivers/:id', (req, res) => db.run('DELETE FROM DRIVER WHERE Driver_ID=?', [req.params.id], handleRun(res)));

// ---------------- SHIPMENT ----------------
router.get('/shipments', (req, res) => {
    const query = `
        SELECT S.*, O.Order_Type, V.Vehicle_Number, D.Name as Driver_Name
        FROM SHIPMENT S
        JOIN ORDERS O ON S.Order_ID = O.Order_ID
        JOIN VEHICLE V ON S.Vehicle_ID = V.Vehicle_ID
        JOIN DRIVER D ON S.Driver_ID = D.Driver_ID`;
    db.all(query, [], handleResult(res));
});
router.post('/shipments', (req, res) => {
    const { Order_ID, Vehicle_ID, Driver_ID } = req.body;
    db.run('INSERT INTO SHIPMENT (Order_ID, Vehicle_ID, Driver_ID) VALUES (?, ?, ?)', [Order_ID, Vehicle_ID, Driver_ID], handleRun(res));
});
router.put('/shipments/:id', (req, res) => {
    const { Shipment_Status, Delivery_Date } = req.body;
    db.run('UPDATE SHIPMENT SET Shipment_Status=?, Delivery_Date=? WHERE Shipment_ID=?', [Shipment_Status, Delivery_Date, req.params.id], handleRun(res));
});
router.delete('/shipments/:id', (req, res) => db.run('DELETE FROM SHIPMENT WHERE Shipment_ID=?', [req.params.id], handleRun(res)));

// ---------------- PAYMENT ----------------
router.get('/payments', (req, res) => db.all('SELECT * FROM PAYMENT', [], handleResult(res)));
router.post('/payments', (req, res) => {
    const { Amount, Payment_Mode, Order_ID } = req.body;
    db.run('INSERT INTO PAYMENT (Amount, Payment_Mode, Order_ID) VALUES (?, ?, ?)', [Amount, Payment_Mode, Order_ID], handleRun(res));
});
router.put('/payments/:id', (req, res) => {
    const { Payment_Status } = req.body;
    db.run('UPDATE PAYMENT SET Payment_Status=? WHERE Payment_ID=?', [Payment_Status, req.params.id], handleRun(res));
});
router.delete('/payments/:id', (req, res) => db.run('DELETE FROM PAYMENT WHERE Payment_ID=?', [req.params.id], handleRun(res)));

// ---------------- DASHBOARD STATS ----------------
router.get('/stats', (req, res) => {
    const stats = {};
    db.get("SELECT COUNT(*) as count FROM CUSTOMER", (err, row) => {
        stats.customers = row.count;
        db.get("SELECT COUNT(*) as count FROM ORDERS WHERE Order_Status != 'Delivered'", (err, row) => {
            stats.activeOrders = row.count;
            db.get("SELECT COUNT(*) as count FROM SHIPMENT WHERE Shipment_Status = 'In Transit'", (err, row) => {
                stats.inTransit = row.count;
                db.get("SELECT COUNT(*) as count FROM PAYMENT WHERE Payment_Status = 'Pending'", (err, row) => {
                    stats.pendingPayments = row.count;
                    res.json(stats);
                });
            });
        });
    });
});

module.exports = router;
