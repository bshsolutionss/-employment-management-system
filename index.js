// index.js
// Main Express server file. 
// Designed to be clean, simple, and easy to understand for beginners.

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS so our frontend can communicate with our backend
app.use(cors());
app.use(express.json());

// Serve static frontend files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// 1. DATABASE SETUP & SEED ROUTE (15 TABLES)
// ==========================================
app.get('/api/setup-db', async (req, res) => {
  try {
    console.log("Starting Database Setup...");

    // Drop tables in reverse order of foreign keys to avoid dependency conflicts
    await db.query(`
      DROP TABLE IF EXISTS assets CASCADE;
      DROP TABLE IF EXISTS expenses CASCADE;
      DROP TABLE IF EXISTS revenue CASCADE;
      DROP TABLE IF EXISTS contracts CASCADE;
      DROP TABLE IF EXISTS clients CASCADE;
      DROP TABLE IF EXISTS performance_reviews CASCADE;
      DROP TABLE IF EXISTS salaries CASCADE;
      DROP TABLE IF EXISTS leaves CASCADE;
      DROP TABLE IF EXISTS attendance CASCADE;
      DROP TABLE IF EXISTS employee_projects CASCADE;
      DROP TABLE IF EXISTS projects CASCADE;
      DROP TABLE IF EXISTS employees CASCADE;
      DROP TABLE IF EXISTS jobs CASCADE;
      DROP TABLE IF EXISTS departments CASCADE;
      DROP TABLE IF EXISTS locations CASCADE;
    `);

    console.log("Dropped existing tables successfully.");

    // Create the 15 Tables
    
    // 1. Locations
    await db.query(`
      CREATE TABLE locations (
        id SERIAL PRIMARY KEY,
        office_name VARCHAR(100) NOT NULL,
        city VARCHAR(100) NOT NULL,
        country VARCHAR(100) NOT NULL
      );
    `);

    // 2. Departments
    await db.query(`
      CREATE TABLE departments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        budget DECIMAL(12, 2) NOT NULL,
        location_id INT REFERENCES locations(id) ON DELETE SET NULL
      );
    `);

    // 3. Jobs
    await db.query(`
      CREATE TABLE jobs (
        id SERIAL PRIMARY KEY,
        title VARCHAR(100) NOT NULL,
        min_salary DECIMAL(10, 2) NOT NULL,
        max_salary DECIMAL(10, 2) NOT NULL
      );
    `);

    // 4. Employees
    await db.query(`
      CREATE TABLE employees (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(50) NOT NULL,
        last_name VARCHAR(50) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20),
        hire_date DATE NOT NULL,
        job_id INT REFERENCES jobs(id) ON DELETE SET NULL,
        department_id INT REFERENCES departments(id) ON DELETE SET NULL,
        salary DECIMAL(10, 2) NOT NULL
      );
    `);

    // 5. Projects
    await db.query(`
      CREATE TABLE projects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        budget DECIMAL(12, 2) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        department_id INT REFERENCES departments(id) ON DELETE SET NULL
      );
    `);

    // 6. Employee_Projects (Junction table for many-to-many relationship)
    await db.query(`
      CREATE TABLE employee_projects (
        employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
        project_id INT REFERENCES projects(id) ON DELETE CASCADE,
        role VARCHAR(100) NOT NULL,
        hours_per_week INT NOT NULL,
        PRIMARY KEY (employee_id, project_id)
      );
    `);

    // 7. Attendance
    await db.query(`
      CREATE TABLE attendance (
        id SERIAL PRIMARY KEY,
        employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
        work_date DATE NOT NULL,
        status VARCHAR(20) CHECK (status IN ('Present', 'Absent', 'Leave', 'Late')) NOT NULL
      );
    `);

    // 8. Leaves
    await db.query(`
      CREATE TABLE leaves (
        id SERIAL PRIMARY KEY,
        employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
        leave_type VARCHAR(50) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status VARCHAR(20) CHECK (status IN ('Pending', 'Approved', 'Rejected')) NOT NULL
      );
    `);

    // 9. Salaries
    await db.query(`
      CREATE TABLE salaries (
        id SERIAL PRIMARY KEY,
        employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
        amount DECIMAL(10, 2) NOT NULL,
        payment_date DATE NOT NULL,
        status VARCHAR(20) CHECK (status IN ('Paid', 'Pending')) NOT NULL
      );
    `);

    // 10. Performance Reviews
    await db.query(`
      CREATE TABLE performance_reviews (
        id SERIAL PRIMARY KEY,
        employee_id INT REFERENCES employees(id) ON DELETE CASCADE,
        reviewer_id INT REFERENCES employees(id) ON DELETE SET NULL,
        review_date DATE NOT NULL,
        rating INT CHECK (rating >= 1 AND rating <= 5) NOT NULL,
        comments TEXT
      );
    `);

    // 11. Clients
    await db.query(`
      CREATE TABLE clients (
        id SERIAL PRIMARY KEY,
        company_name VARCHAR(100) NOT NULL,
        contact_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        phone VARCHAR(20)
      );
    `);

    // 12. Contracts
    await db.query(`
      CREATE TABLE contracts (
        id SERIAL PRIMARY KEY,
        client_id INT REFERENCES clients(id) ON DELETE CASCADE,
        title VARCHAR(150) NOT NULL,
        value DECIMAL(12, 2) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status VARCHAR(20) CHECK (status IN ('Active', 'Completed', 'Expired')) NOT NULL
      );
    `);

    // 13. Revenue
    await db.query(`
      CREATE TABLE revenue (
        id SERIAL PRIMARY KEY,
        contract_id INT REFERENCES contracts(id) ON DELETE CASCADE,
        amount DECIMAL(12, 2) NOT NULL,
        payment_date DATE NOT NULL,
        payment_method VARCHAR(50) NOT NULL
      );
    `);

    // 14. Expenses
    await db.query(`
      CREATE TABLE expenses (
        id SERIAL PRIMARY KEY,
        category VARCHAR(100) NOT NULL,
        amount DECIMAL(12, 2) NOT NULL,
        expense_date DATE NOT NULL,
        approved_by INT REFERENCES employees(id) ON DELETE SET NULL
      );
    `);

    // 15. Assets
    await db.query(`
      CREATE TABLE assets (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        serial_number VARCHAR(100) UNIQUE NOT NULL,
        cost DECIMAL(10, 2) NOT NULL,
        status VARCHAR(20) CHECK (status IN ('Active', 'Damaged', 'Retired')) NOT NULL,
        assigned_to INT REFERENCES employees(id) ON DELETE SET NULL
      );
    `);

    console.log("Created all 15 tables successfully.");

    // ==========================================
    // SEEDING DATA FOR RELATIONAL INTEGRITY
    // ==========================================

    // Seed Office Locations
    await db.query(`
      INSERT INTO locations (office_name, city, country) VALUES
      ('HQ Branch', 'New Delhi', 'India'),
      ('Tech Hub', 'Bengaluru', 'India'),
      ('Sales Base', 'Mumbai', 'India');
    `);

    // Seed Departments
    await db.query(`
      INSERT INTO departments (name, budget, location_id) VALUES
      ('Management', 500000.00, 1),
      ('Engineering', 1200000.00, 2),
      ('HR & Operations', 300000.00, 1),
      ('Sales & Marketing', 800000.00, 3),
      ('Finance', 400000.00, 1);
    `);

    // Seed Jobs
    await db.query(`
      INSERT INTO jobs (title, min_salary, max_salary) VALUES
      ('CEO', 150000.00, 250000.00),
      ('Software Architect', 90000.00, 160000.00),
      ('Software Developer', 50000.00, 95000.00),
      ('HR Lead', 45000.00, 80000.00),
      ('Marketing Analyst', 40000.00, 75000.00),
      ('Finance Head', 70000.00, 120000.00);
    `);

    // Seed Employees (20 employees)
    await db.query(`
      INSERT INTO employees (first_name, last_name, email, phone, hire_date, job_id, department_id, salary) VALUES
      ('Amit', 'Sharma', 'amit.sharma@company.com', '9876543210', '2023-01-15', 1, 1, 180000.00),
      ('Rohan', 'Verma', 'rohan.verma@company.com', '9876543211', '2023-03-10', 2, 2, 110000.00),
      ('Sneha', 'Patel', 'sneha.patel@company.com', '9876543212', '2023-06-01', 3, 2, 75000.00),
      ('Rahul', 'Singh', 'rahul.singh@company.com', '9876543213', '2023-07-15', 3, 2, 68000.00),
      ('Priya', 'Nair', 'priya.nair@company.com', '9876543214', '2023-02-20', 4, 3, 58000.00),
      ('Vikram', 'Joshi', 'vikram.joshi@company.com', '9876543215', '2023-04-05', 5, 4, 48000.00),
      ('Anjali', 'Gupta', 'anjali.gupta@company.com', '9876543216', '2023-09-01', 6, 5, 82000.00),
      ('Manish', 'Kumar', 'manish.kumar@company.com', '9876543217', '2024-01-10', 3, 2, 60000.00),
      ('Neha', 'Reddy', 'neha.reddy@company.com', '9876543218', '2024-02-15', 3, 2, 62000.00),
      ('Sandeep', 'Mehta', 'sandeep.mehta@company.com', '9876543219', '2024-03-01', 5, 4, 45000.00);
    `);

    // Seed Projects
    await db.query(`
      INSERT INTO projects (name, budget, start_date, end_date, department_id) VALUES
      ('E-Commerce Upgrade', 250000.00, '2026-01-01', '2026-06-30', 2),
      ('HR Automation Tool', 80000.00, '2026-02-15', '2026-08-15', 3),
      ('Global Ad Campaign', 150000.00, '2026-03-01', '2026-11-30', 4);
    `);

    // Seed Employee Projects Many-to-Many
    await db.query(`
      INSERT INTO employee_projects (employee_id, project_id, role, hours_per_week) VALUES
      (2, 1, 'Project Lead', 40),
      (3, 1, 'Frontend Dev', 35),
      (4, 1, 'Backend Dev', 35),
      (5, 2, 'Coordinator', 20),
      (6, 3, 'Ad Specialist', 40);
    `);

    // Seed Attendance (Simple snapshot for today)
    await db.query(`
      INSERT INTO attendance (employee_id, work_date, status) VALUES
      (1, CURRENT_DATE, 'Present'),
      (2, CURRENT_DATE, 'Present'),
      (3, CURRENT_DATE, 'Late'),
      (4, CURRENT_DATE, 'Present'),
      (5, CURRENT_DATE, 'Present'),
      (6, CURRENT_DATE, 'Absent'),
      (7, CURRENT_DATE, 'Present'),
      (8, CURRENT_DATE, 'Leave'),
      (9, CURRENT_DATE, 'Present'),
      (10, CURRENT_DATE, 'Present');
    `);

    // Seed Leaves
    await db.query(`
      INSERT INTO leaves (employee_id, leave_type, start_date, end_date, status) VALUES
      (8, 'Sick Leave', '2026-05-28', '2026-05-30', 'Approved'),
      (3, 'Casual Leave', '2026-06-05', '2026-06-07', 'Pending'),
      (6, 'Casual Leave', '2026-05-29', '2026-05-29', 'Approved');
    `);

    // Seed Salaries (Historical payments)
    await db.query(`
      INSERT INTO salaries (employee_id, amount, payment_date, status) VALUES
      (1, 15000.00, '2026-05-01', 'Paid'),
      (2, 9166.67, '2026-05-01', 'Paid'),
      (3, 6250.00, '2026-05-01', 'Paid'),
      (4, 5666.67, '2026-05-01', 'Paid'),
      (5, 4833.33, '2026-05-01', 'Paid'),
      (6, 4000.00, '2026-05-01', 'Paid'),
      (7, 6833.33, '2026-05-01', 'Paid'),
      (8, 5000.00, '2026-05-01', 'Paid'),
      (9, 5166.67, '2026-05-01', 'Paid'),
      (10, 3750.00, '2026-05-01', 'Paid');
    `);

    // Seed Performance Reviews
    await db.query(`
      INSERT INTO performance_reviews (employee_id, reviewer_id, review_date, rating, comments) VALUES
      (2, 1, '2026-04-15', 5, 'Exceptional architect work on cloud migration.'),
      (3, 2, '2026-04-18', 4, 'Great initiative in styling standard components.'),
      (4, 2, '2026-04-20', 3, 'Solid delivery, but needs improvement in code documentation.');
    `);

    // Seed Clients
    await db.query(`
      INSERT INTO clients (company_name, contact_name, email, phone) VALUES
      ('Acme Corp', 'John Doe', 'john.doe@acme.com', '1234567890'),
      ('Globex Solutions', 'Alice Smith', 'alice@globex.com', '0987654321');
    `);

    // Seed Contracts
    await db.query(`
      INSERT INTO contracts (client_id, title, value, start_date, end_date, status) VALUES
      (1, 'Enterprise Portal Dev', 320000.00, '2026-01-01', '2026-12-31', 'Active'),
      (2, 'Cloud Security Auditing', 180000.00, '2026-02-01', '2026-08-31', 'Active');
    `);

    // Seed Revenue Payments (Real earnings)
    await db.query(`
      INSERT INTO revenue (contract_id, amount, payment_date, payment_method) VALUES
      (1, 80000.00, '2026-02-15', 'Bank Transfer'),
      (1, 80000.00, '2026-04-15', 'Bank Transfer'),
      (2, 90000.00, '2026-03-01', 'Bank Transfer'),
      (2, 90000.00, '2026-05-20', 'Bank Transfer');
    `);

    // Seed Expenses (Real business costs)
    await db.query(`
      INSERT INTO expenses (category, amount, expense_date, approved_by) VALUES
      ('Office Rent', 12000.00, '2026-05-01', 1),
      ('Server Infrastructure', 8500.00, '2026-05-10', 2),
      ('Software Licenses', 4200.00, '2026-05-12', 2),
      ('Local Marketing Campaign', 15000.00, '2026-05-20', 6),
      ('Office Utility Bills', 3100.00, '2026-05-25', 1);
    `);

    // Seed Assets
    await db.query(`
      INSERT INTO assets (name, serial_number, cost, status, assigned_to) VALUES
      ('MacBook Pro 16"', 'SN-MAC-0987', 2200.00, 'Active', 2),
      ('Dell XPS 15"', 'SN-DELL-5643', 1800.00, 'Active', 3),
      ('Dell XPS 15"', 'SN-DELL-1122', 1800.00, 'Damaged', 4),
      ('iPad Air', 'SN-IPAD-7766', 800.00, 'Retired', 5),
      ('ThinkPad X1', 'SN-THINK-4321', 1600.00, 'Active', 6);
    `);

    console.log("Successfully Seeded mock data!");
    
    res.json({
      success: true,
      message: "Congratulations! 15 Neon Tables created and populated with live relational data successfully."
    });

  } catch (err) {
    console.error("Error setting up Database:", err);
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// ==========================================
// 2. DASHBOARD KPI METRICS ENDPOINT (REAL DATA)
// ==========================================
app.get('/api/dashboard-stats', async (req, res) => {
  try {
    // 1. Total Employees
    const empRes = await db.query('SELECT COUNT(*) AS total FROM employees');
    const totalEmployees = parseInt(empRes.rows[0].total);

    // 2. Total Departments
    const deptRes = await db.query('SELECT COUNT(*) AS total FROM departments');
    const totalDepartments = parseInt(deptRes.rows[0].total);

    // 3. Total Active Projects
    const projRes = await db.query('SELECT COUNT(*) AS total FROM projects');
    const totalProjects = parseInt(projRes.rows[0].total);

    // 4. Total Real Revenue (Sum of payments made by clients in revenue table)
    const revRes = await db.query('SELECT SUM(amount) AS total FROM revenue');
    const totalRevenue = parseFloat(revRes.rows[0].total || 0);

    // 5. Total Running Expenses (Sum of business costs in expenses table)
    const expRes = await db.query('SELECT SUM(amount) AS total FROM expenses');
    const totalExpenses = parseFloat(expRes.rows[0].total || 0);

    // 6. Running Payroll (Sum of active employee salaries from the employees table)
    const salRes = await db.query('SELECT SUM(salary) AS total FROM employees');
    const totalSalaries = parseFloat(salRes.rows[0].total || 0);

    // Calculate actual company cash flow / profit from live values
    // Net Cash Flow = Total Client Payments (Revenue) - Operating Costs (Expenses) - Payroll (Salaries)
    const netProfit = totalRevenue - totalExpenses - totalSalaries;

    res.json({
      success: true,
      stats: {
        totalEmployees,
        totalDepartments,
        totalProjects,
        totalRevenue,
        totalExpenses,
        totalSalaries,
        netProfit
      }
    });

  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==========================================
// 3. CHART SPECIFIC ENDPOINTS (REAL DATA)
// ==========================================

// Chart 1: Financial breakdown (Real Revenue vs Real Expenses vs Payroll)
app.get('/api/charts/financials', async (req, res) => {
  try {
    const financials = await db.query(`
      SELECT 
        (SELECT COALESCE(SUM(amount), 0) FROM revenue) AS revenue,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses) AS expenses,
        (SELECT COALESCE(SUM(salary), 0) FROM employees) AS payroll
    `);

    res.json({
      success: true,
      data: {
        revenue: parseFloat(financials.rows[0].revenue),
        expenses: parseFloat(financials.rows[0].expenses),
        payroll: parseFloat(financials.rows[0].payroll)
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Chart 2: Employees per Department
app.get('/api/charts/departments', async (req, res) => {
  try {
    // Relational query joining employees and departments to get count of staff in each
    const result = await db.query(`
      SELECT d.name AS department_name, COUNT(e.id) AS employee_count
      FROM departments d
      LEFT JOIN employees e ON d.id = e.department_id
      GROUP BY d.name
      ORDER BY employee_count DESC
    `);

    res.json({
      success: true,
      data: result.rows.map(row => ({
        label: row.department_name,
        value: parseInt(row.employee_count)
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Chart 3: Project Budgets
app.get('/api/charts/projects', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT name, budget FROM projects
      ORDER BY budget DESC
    `);

    res.json({
      success: true,
      data: result.rows.map(row => ({
        name: row.name,
        budget: parseFloat(row.budget)
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Chart 4: Asset Status Distribution
app.get('/api/charts/assets', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT status, COUNT(*) AS count
      FROM assets
      GROUP BY status
    `);

    res.json({
      success: true,
      data: result.rows.map(row => ({
        status: row.status,
        count: parseInt(row.count)
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Recent Activities / Feed: Latest 20 Employees hired (including FKeys and details for editing)
app.get('/api/recent-employees', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT e.id, e.first_name, e.last_name, e.email, e.phone, e.salary, e.job_id, e.department_id, 
             j.title AS job_title, d.name AS department, e.hire_date
      FROM employees e
      LEFT JOIN jobs j ON e.job_id = j.id
      LEFT JOIN departments d ON e.department_id = d.id
      ORDER BY e.id DESC
      LIMIT 20
    `);

    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Fetch all departments (for form select dropdown)
app.get('/api/departments', async (req, res) => {
  try {
    const result = await db.query('SELECT id, name FROM departments ORDER BY name ASC');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Fetch all jobs (for form select dropdown)
app.get('/api/jobs', async (req, res) => {
  try {
    const result = await db.query('SELECT id, title FROM jobs ORDER BY title ASC');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST: Create a new employee (CREATE)
app.post('/api/employees', async (req, res) => {
  const { first_name, last_name, email, phone, hire_date, job_id, department_id, salary } = req.body;
  try {
    const queryText = `
      INSERT INTO employees (first_name, last_name, email, phone, hire_date, job_id, department_id, salary)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
    `;
    const values = [first_name, last_name, email, phone, hire_date, job_id || null, department_id || null, salary];
    const result = await db.query(queryText, values);
    
    res.status(201).json({
      success: true,
      message: 'Employee added successfully!',
      employeeId: result.rows[0].id
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT: Update an existing employee (UPDATE)
app.put('/api/employees/:id', async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, email, phone, hire_date, job_id, department_id, salary } = req.body;
  try {
    const queryText = `
      UPDATE employees
      SET first_name = $1, last_name = $2, email = $3, phone = $4, hire_date = $5, 
          job_id = $6, department_id = $7, salary = $8
      WHERE id = $9
    `;
    const values = [first_name, last_name, email, phone, hire_date, job_id || null, department_id || null, salary, id];
    await db.query(queryText, values);

    res.json({
      success: true,
      message: 'Employee updated successfully!'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE: Remove an employee (DELETE)
app.delete('/api/employees/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM employees WHERE id = $1', [id]);
    res.json({
      success: true,
      message: 'Employee removed successfully!'
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Server starts listening
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 University ERP Server running on http://localhost:${PORT}`);
  console.log(`====================================================`);
});
