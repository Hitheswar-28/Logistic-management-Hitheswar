-- schema.sql
PRAGMA foreign_keys = ON;

-- CUSTOMER Table
CREATE TABLE IF NOT EXISTS CUSTOMER (
    Customer_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    Phone TEXT NOT NULL UNIQUE,
    Email TEXT NOT NULL UNIQUE,
    Address TEXT NOT NULL
);

-- ORDERS Table
CREATE TABLE IF NOT EXISTS ORDERS (
    Order_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Order_Date TEXT DEFAULT CURRENT_TIMESTAMP,
    Order_Type TEXT NOT NULL,
    Total_Weight REAL NOT NULL CHECK(Total_Weight > 0),
    Order_Status TEXT NOT NULL DEFAULT 'Pending',
    Customer_ID INTEGER NOT NULL,
    FOREIGN KEY(Customer_ID) REFERENCES CUSTOMER(Customer_ID) ON DELETE CASCADE
);

-- WAREHOUSE Table
CREATE TABLE IF NOT EXISTS WAREHOUSE (
    Warehouse_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Location TEXT NOT NULL,
    Capacity REAL NOT NULL CHECK(Capacity > 0)
);

-- GOODS Table
CREATE TABLE IF NOT EXISTS GOODS (
    Goods_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Description TEXT NOT NULL,
    Weight REAL NOT NULL CHECK(Weight > 0),
    Category TEXT NOT NULL,
    Order_ID INTEGER NOT NULL,
    Warehouse_ID INTEGER NOT NULL,
    FOREIGN KEY(Order_ID) REFERENCES ORDERS(Order_ID) ON DELETE CASCADE,
    FOREIGN KEY(Warehouse_ID) REFERENCES WAREHOUSE(Warehouse_ID) ON DELETE RESTRICT
);

-- VEHICLE Table
CREATE TABLE IF NOT EXISTS VEHICLE (
    Vehicle_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Vehicle_Number TEXT NOT NULL UNIQUE,
    Vehicle_Type TEXT NOT NULL,
    Capacity REAL NOT NULL CHECK(Capacity > 0),
    Availability_Status TEXT NOT NULL DEFAULT 'Available'
);

-- DRIVER Table
CREATE TABLE IF NOT EXISTS DRIVER (
    Driver_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    License_Number TEXT NOT NULL UNIQUE,
    Phone TEXT NOT NULL UNIQUE
);

-- SHIPMENT Table
CREATE TABLE IF NOT EXISTS SHIPMENT (
    Shipment_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Shipment_Date TEXT DEFAULT CURRENT_TIMESTAMP,
    Delivery_Date TEXT,
    Shipment_Status TEXT NOT NULL DEFAULT 'In Transit',
    Order_ID INTEGER NOT NULL UNIQUE,
    Vehicle_ID INTEGER NOT NULL,
    Driver_ID INTEGER NOT NULL,
    FOREIGN KEY(Order_ID) REFERENCES ORDERS(Order_ID) ON DELETE CASCADE,
    FOREIGN KEY(Vehicle_ID) REFERENCES VEHICLE(Vehicle_ID) ON DELETE RESTRICT,
    FOREIGN KEY(Driver_ID) REFERENCES DRIVER(Driver_ID) ON DELETE RESTRICT
);

-- PAYMENT Table
CREATE TABLE IF NOT EXISTS PAYMENT (
    Payment_ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Amount REAL NOT NULL CHECK(Amount > 0),
    Payment_Date TEXT DEFAULT CURRENT_TIMESTAMP,
    Payment_Mode TEXT NOT NULL,
    Payment_Status TEXT NOT NULL DEFAULT 'Pending',
    Order_ID INTEGER NOT NULL UNIQUE,
    FOREIGN KEY(Order_ID) REFERENCES ORDERS(Order_ID) ON DELETE CASCADE
);

-- DUMMY SEED DATA
INSERT OR IGNORE INTO CUSTOMER (Customer_ID, Name, Phone, Email, Address) VALUES 
(1, 'Alice Smith', '555-0101', 'alice@example.com', '123 Elm St, NY'),
(2, 'Bob Johnson', '555-0102', 'bob@example.com', '456 Oak St, CA'),
(3, 'Charlie Brown', '555-0103', 'charlie@example.com', '789 Pine St, TX');

INSERT OR IGNORE INTO ORDERS (Order_ID, Order_Type, Total_Weight, Order_Status, Customer_ID) VALUES 
(1, 'Express', 15.5, 'Pending', 1),
(2, 'Standard', 50.0, 'Shipped', 2),
(3, 'Express', 5.0, 'Delivered', 3);

INSERT OR IGNORE INTO WAREHOUSE (Warehouse_ID, Location, Capacity) VALUES 
(1, 'New York Central', 10000.0),
(2, 'California Hub', 25000.0),
(3, 'Texas Depot', 15000.0);

INSERT OR IGNORE INTO GOODS (Goods_ID, Description, Weight, Category, Order_ID, Warehouse_ID) VALUES 
(1, 'Electronics Batch', 10.0, 'Electronics', 1, 1),
(2, 'Clothing Bulk', 50.0, 'Apparel', 2, 2),
(3, 'Books set', 5.0, 'Books', 3, 3);

INSERT OR IGNORE INTO VEHICLE (Vehicle_ID, Vehicle_Number, Vehicle_Type, Capacity, Availability_Status) VALUES 
(1, 'TRK-1001', 'Truck', 5000.0, 'In Use'),
(2, 'VAN-2001', 'Van', 1000.0, 'Available'),
(3, 'LRY-3001', 'Lorry', 10000.0, 'Maintenance');

INSERT OR IGNORE INTO DRIVER (Driver_ID, Name, License_Number, Phone) VALUES 
(1, 'David Miller', 'DL123456', '555-2101'),
(2, 'Eva Green', 'DL654321', '555-2102'),
(3, 'Frank White', 'DL789012', '555-2103');

INSERT OR IGNORE INTO SHIPMENT (Shipment_ID, Shipment_Status, Order_ID, Vehicle_ID, Driver_ID) VALUES 
(1, 'In Transit', 2, 1, 1),
(2, 'Delivered', 3, 2, 2);

INSERT OR IGNORE INTO PAYMENT (Payment_ID, Amount, Payment_Mode, Payment_Status, Order_ID) VALUES 
(1, 150.0, 'Credit Card', 'Paid', 1),
(2, 450.0, 'Bank Transfer', 'Paid', 2),
(3, 50.0, 'PayPal', 'Paid', 3);
