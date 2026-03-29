🚚 Logistics Management System (LMS)
📌 Overview

The Logistics Management System (LMS) is a database-driven web application developed to manage the complete lifecycle of logistics operations — from customer registration to shipment delivery and payment processing.

This project was primarily built to gain a deeper understanding of database schemas, constraints, and data management techniques, while also demonstrating how a database integrates with a front-end interface and backend API.

The system emphasizes data integrity, relational mapping, and real-world database design principles.

🎯 Objective
Understand and implement relational database schemas
Apply constraints (PK, FK, UNIQUE, CHECK, CASCADE, RESTRICT)
Demonstrate CRUD operations (Create, Read, Update, Delete)
Build a system that reflects real-world logistics workflows
Learn database + frontend + backend integration
🧩 System Modules

The system consists of 8 core entities/modules:

Module	Description
CUSTOMER	Stores customer details
ORDERS	Manages orders placed by customers
WAREHOUSE	Stores warehouse data and capacity
GOODS	Tracks goods linked to orders and warehouses
VEHICLE	Manages transport vehicles
DRIVER	Stores driver information
SHIPMENT	Maps orders to vehicles & drivers
PAYMENT	Handles order payments

These modules together form a fully normalized relational database system.

🔗 Database Relationships

The project strongly focuses on real-world relational mapping:

Customer → Orders (1 : Many)
Orders → Goods (1 : Many)
Orders → Shipment (1 : 1)
Orders → Payment (1 : 1)
Warehouse → Goods (1 : Many)
Vehicle → Shipment (1 : Many)
Driver → Shipment (1 : Many)
🔥 Key Concept

Changes in one module automatically reflect in others using Foreign Keys and constraints (e.g., deleting a customer cascades to orders, shipments, and payments).

🗄️ Database Features
🔹 Constraints Used
Primary Key → Unique identification
Foreign Key → Maintains relationships
UNIQUE → No duplicate values (Phone, Email, License, etc.)
CHECK → Ensures valid values (Weight > 0, Capacity > 0)
CASCADE → Automatic deletion propagation
RESTRICT → Prevents invalid deletions
🔹 Data Integrity
Prevents orphan records
Enforces referential integrity
Ensures consistent data across modules
⚙️ System Architecture
🖥️ Frontend
HTML5, CSS3, JavaScript
Bootstrap / Tailwind
Responsive UI with tables, forms, and filters
🔌 Backend / API
Node.js with Express.js
REST API for CRUD operations
🗃️ Database
MySQL / PostgreSQL
Structured relational schema
🔄 Data Flow
Frontend → API → Database → API → Frontend

All operations use JSON-based communication and parameterized queries for security.

🔄 CRUD Operations
Operation	SQL	Example
Create	INSERT	Add new customer
Read	SELECT	View orders with customer
Update	UPDATE	Change order status
Delete	DELETE	Remove customer (cascade)

💡 Why This Project Matters

This project is not just about building an application — it is focused on:

✔ Understanding how database schemas work in real systems
✔ Learning how constraints control data behavior
✔ Seeing how one change propagates across multiple tables
✔ Practicing normalized database design

📊 Key Learning Outcomes
Strong understanding of ER → Relational Mapping
Hands-on experience with SQL constraints and joins
Knowledge of database-driven application architecture
Experience with frontend + backend + database integration
📁 Project Structure
LMS/
│── database/
│   ├── schema.sql
│   ├── insert.sql
│
│── backend/
│   ├── routes/
│   ├── controllers/
│
│── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── script.js
│
│── README.md
🚀 How to Run
1. Setup Database
Create DB in MySQL/PostgreSQL
Run schema + insert scripts
2. Start Backend
npm install
node server.js
3. Run Frontend
Open index.html in browser
🔒 Security Features
Parameterized SQL queries (prevents SQL injection)
Input validation (frontend + backend)
Constraint-based data protection
