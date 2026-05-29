# 🎓 Company ERP Dashboard: University Project Report & Viva/Exam Guide
This document is designed to serve as a comprehensive project guide, presentation report, and preparation material for your university examiners and teachers. It details everything from simple concepts to the hardest SQL queries and backend mechanisms.

---

## 💻 1. Project Technology Stack (What Technologies Are Used?)

Your dashboard is built using standard, robust, industry-grade technologies that are easy to explain to examiners:

| Technology | Layer | What is it used for? |
| :--- | :--- | :--- |
| **Node.js** | Runtime Environment | Runs JavaScript on the server machine (outside the browser). |
| **Express.js** | Backend Framework | A lightweight web framework for Node.js used to build standard REST APIs (Endpoints) and serve static frontend files. |
| **Neon PostgreSQL** | Database Server | A fully serverless cloud SQL database. We use the PostgreSQL engine to run relational database queries. |
| **`pg` (node-postgres)** | Database Driver | A Node.js module that allows our Express server to talk to, query, and fetch data from our Neon database pool. |
| **Vanilla HTML5** | Frontend Structure | Defines the structure, layout, input forms, metric cards, and charts canvas of our dashboard page. |
| **Vanilla CSS3** | Frontend Styling | A beautiful, minimalist light-theme stylesheet inspired by Stripe's UI design. Responsive, grid-based, and modular. |
| **Vanilla JavaScript (ES6)** | Frontend Logic | Runs in the user's browser. Fetches API data, handles modal popups, manages button clicks, and performs real-time syncs. |
| **Chart.js (via CDN)** | Data Visualization | A clean HTML5-based charting library used to render beautiful, animated Bar, Pie, Horizontal Bar, and Doughnut charts. |

---

## 🌐 2. Frontend vs. Backend (How Do They Communicate?)

This project uses the modern **Client-Server Architecture**.

```mermaid
graph LR
    subgraph Client [Frontend / Browser]
        HTML[index.html Structure] <--> JS[app.js Logic]
    end
    subgraph Server [Backend / Node.js]
        EXP[index.js API Envelopes] <--> DB[db.js Pool connection]
    end
    subgraph Cloud [Database Cloud]
        NEON[(Neon SQL Database)]
    end

    JS -- "1. HTTP Requests (fetch)" --> EXP
    EXP -- "2. PostgreSQL queries" --> NEON
    NEON -- "3. Query Rows returned" --> EXP
    EXP -- "4. JSON Response Data" --> JS
    JS -- "5. DOM Manipulations & Chart rendering" --> HTML
```

### 🖥️ What is the Frontend (Client-side)?
* **Definition**: Everything that the user sees and interacts with directly inside their web browser.
* **Our Files**: `index.html`, `style.css`, `app.js`.
* **How it works**: The browser renders the HTML and CSS, and runs the JavaScript (`app.js`). The frontend **does not have direct access to the database** for security and performance reasons. Instead, it sends HTTP requests (like `GET`, `POST`, `PUT`, `DELETE`) to the backend to request or modify data.

### ⚙️ What is the Backend (Server-side)?
* **Definition**: The "behind-the-scenes" engine that runs on a web server, processes logic, manages security, and connects directly to the database.
* **Our Files**: `index.js`, `db.js`.
* **How it works**: It listens on a specific port (like port `3000`) for incoming HTTP requests from the frontend. It runs SQL queries against Neon PostgreSQL, processes the retrieved rows, and sends clean data back to the frontend in **JSON format**.

---

## 📂 3. File-by-File Breakdown (Who Does What?)

### 🔌 1. `db.js` (Database Connection Pool)
* **Purpose**: Establish and maintain connection pools to our cloud Neon PostgreSQL database.
* **Key Logic**: It reads the standard `.env` file to fetch the highly secure `DATABASE_URL`. It uses `pg.Pool` which is highly optimized (instead of opening a fresh connection on every query, it maintains a "pool" of active connections that are reused, which saves server CPU).
* **SSL Rule**: Neon requires an encrypted connection, so `ssl: { rejectUnauthorized: false }` is enabled to allow secure SSL connections.

### 🚀 2. `index.js` (Express Server & API Routes)
* **Purpose**: This is the heart of the backend. It serves the static frontend files and exposes several REST API endpoints.
* **Key Logic**:
  * **Static File Server**: `app.use(express.static('public'))` tells Express to serve `index.html`, `style.css`, and `app.js` directly to the client's browser when they access `http://localhost:3000`.
  * **REST Endpoints**:
    * `GET /api/setup-db`: Re-creates and seeds all 15 relational tables in our Neon DB.
    * `GET /api/dashboard-stats`: Computes and aggregates KPIs (active employee counts, total revenue, operating costs, active payroll, and net profit).
    * `GET /api/charts/financials`, `/api/charts/departments`, etc.: Serve standard aggregated analytics datasets formatted specifically for Chart.js.
    * `GET /api/recent-employees`: Fetches the latest 20 employees using SQL Joins to display inside our dashboard table.
    * `POST /api/employees`: Inserts a new employee (CREATE).
    * `PUT /api/employees/:id`: Updates an employee record (UPDATE).
    * `DELETE /api/employees/:id`: Removes an employee (DELETE).

### 🎨 3. `public/index.html` (User Interface Structure)
* **Purpose**: Renders the complete visual interface of the ERP application.
* **Key Logic**:
  * Features a Left-aligned Sidebar component, a Content header with the seed database button, a metric cards section, a grid of 4 separate HTML5 Canvas blocks for Charts, and a data table representing recent employee records.
  * Includes a hidden modal backdrop (`#employee-modal`) that slides up dynamically whenever adding or editing an employee.

### 🎨 4. `public/style.css` (Minimalist Modern Stylesheet)
* **Purpose**: Styles the visual layout to look premium, modern, and Stripe-inspired.
* **Key Logic**:
  * Uses CSS custom variables (`:root`) for color themes, keeping typography clean via the **Inter** font.
  * Uses **Flexbox** for alignment and **CSS Grid** for metric cards (`.kpi-grid`) and charts (`.charts-grid`) grids.
  * Includes standard media queries (`@media (max-width: 768px)`) which reposition the sidebar off-screen to slide in as an drawer menu using a hamburger icon, and shifts multi-column grids to neat vertical layout streams on mobile screens.

### 🧠 5. `public/app.js` (Frontend Orchestrator)
* **Purpose**: Contains the frontend interactive mechanics.
* **Key Logic**:
  * Listens for `DOMContentLoaded` to kick off `loadAllDashboardComponents()`.
  * Makes asynchronous standard `fetch` API requests to relative backend endpoints (like `/api/dashboard-stats`, `/api/recent-employees`).
  * Re-renders high-performance animated charts using `new Chart()`.
  * Handles modal form resets, pre-fills forms with existing data on edit, and binds events for standard slide-out drawer menus on mobile.

---

## 🗄️ 4. Relational Database Design (15 Interconnected Tables)

Your Neon PostgreSQL database contains exactly **15 interconnected tables**. This is excellent for drawing a beautiful ER (Entity-Relationship) diagram on your big chart paper!

```mermaid
erDiagram
    locations ||--o{ departments : "houses"
    departments ||--o{ employees : "contains"
    departments ||--o{ projects : "manages"
    jobs ||--o{ employees : "assigns"
    employees ||--o{ employee_projects : "works on"
    projects ||--o{ employee_projects : "staffs"
    employees ||--o{ attendance : "logs"
    employees ||--o{ leaves : "requests"
    employees ||--o{ salaries : "receives"
    employees ||--o{ performance_reviews : "gets reviewed"
    employees ||--o{ performance_reviews : "reviews (reviewer_id)"
    clients ||--o{ contracts : "signs"
    contracts ||--o{ revenue : "earns"
    employees ||--o{ expenses : "approves"
    employees ||--o{ assets : "uses"
```

Here is a quick summary of what every table stores and how they are linked:

1. **`locations`**: Stores office branches.
   * *Columns*: `id` (PK), `office_name`, `city`, `country`.
2. **`departments`**: Company departments. Linked to location.
   * *Columns*: `id` (PK), `name`, `budget`, `location_id` (FK -> `locations.id`).
3. **`jobs`**: Job roles with salary brackets.
   * *Columns*: `id` (PK), `title`, `min_salary`, `max_salary`.
4. **`employees`**: Main staff table. Linked to jobs and departments.
   * *Columns*: `id` (PK), `first_name`, `last_name`, `email`, `phone`, `hire_date`, `job_id` (FK -> `jobs.id`), `department_id` (FK -> `departments.id`), `salary`.
5. **`projects`**: Projects managed by departments.
   * *Columns*: `id` (PK), `name`, `budget`, `start_date`, `end_date`, `department_id` (FK -> `departments.id`).
6. **`employee_projects`**: Junction table for Many-to-Many mapping (an employee can work on multiple projects; a project has multiple employees).
   * *Columns*: `employee_id` (FK -> `employees.id`), `project_id` (FK -> `projects.id`), `role`, `hours_per_week`. *Composite PK*: (`employee_id`, `project_id`).
7. **`attendance`**: Daily attendance logs.
   * *Columns*: `id` (PK), `employee_id` (FK -> `employees.id`), `work_date`, `status` (`Present`, `Absent`, `Leave`, `Late`).
8. **`leaves`**: Vacation/leave applications.
   * *Columns*: `id` (PK), `employee_id` (FK -> `employees.id`), `leave_type`, `start_date`, `end_date`, `status` (`Pending`, `Approved`, `Rejected`).
9. **`salaries`**: Historical database of paid payroll events.
   * *Columns*: `id` (PK), `employee_id` (FK -> `employees.id`), `amount`, `payment_date`, `status`.
10. **`performance_reviews`**: Periodic reviews. Dual foreign key relation to employees!
    * *Columns*: `id` (PK), `employee_id` (FK -> `employees.id` - *person reviewed*), `reviewer_id` (FK -> `employees.id` - *person reviewing*), `review_date`, `rating` (1-5), `comments`.
11. **`clients`**: Corporate clients.
    * *Columns*: `id` (PK), `company_name`, `contact_name`, `email`, `phone`.
12. **`contracts`**: Corporate agreements signed by clients.
    * *Columns*: `id` (PK), `client_id` (FK -> `clients.id`), `title`, `value`, `start_date`, `end_date`, `status`.
13. **`revenue`**: Actual payments received from contracts.
    * *Columns*: `id` (PK), `contract_id` (FK -> `contracts.id`), `amount`, `payment_date`, `payment_method`.
14. **`expenses`**: General operating expenses. Approved by an employee.
    * *Columns*: `id` (PK), `category`, `amount`, `expense_date`, `approved_by` (FK -> `employees.id`).
15. **`assets`**: Inventory equipment assigned to staff.
    * *Columns*: `id` (PK), `name`, `serial_number`, `cost`, `status`, `assigned_to` (FK -> `employees.id`).

### 🛡️ What is Referential Integrity? (Explain to Examiners)
It guarantees that relations between tables remain consistent. In our schema:
* **`ON DELETE CASCADE`**: Used in child-junction tables like `employee_projects`, `salaries`, and `attendance`. If an employee (parent record) with `id = 5` is deleted, all their attendance rows and salary payments are **automatically deleted** by the database engine to prevent orphaned records!
* **`ON DELETE SET NULL`**: Used in tables like `assets` (`assigned_to`) or `departments` (`location_id`). If an employee is deleted, the asset is not deleted! Instead, its `assigned_to` field is simply set to `NULL` (meaning the asset is currently unassigned).

---

## ⚡ 5. Real-Time Sync & Crucial App Features

One of the strongest parts of your project is its **real-time synchronization**. Examiners love this!

* **Relational Stat Updates**: Instead of reading static mock numbers, the KPI cards compute aggregations directly:
  * **Total Expenses** represents the sum of office running costs AND the active employee payroll:
    $$\text{Total Expenses} = \sum (\text{General Expenses}) + \sum (\text{Employee Salaries})$$
  * **Net Profit** represents the actual business cash flow surplus:
    $$\text{Net Profit} = \sum (\text{Revenue Client Payments}) - \text{Total Expenses}$$
* **Instant Event Driven Sync**: When you add a new employee with a salary of $\$100,000$, or delete one:
  * The frontend immediately invokes `loadAllDashboardComponents()`.
  * The server processes the updated `employees` relation.
  * The dashboard's metrics instantly update, and the **Cash Flow Bar Chart** and **Department Pie Chart** redraw themselves immediately in real-time, showing the new payroll expense and department counts!

---

## 👨‍🏫 6. Examiner Grill Prep (Hard Logic Explanations)

Here are the most common "hard questions" a teacher or external examiner will ask you, along with the precise technical answers you should give:

### 💬 Q1: "How does your seeding endpoint `/api/setup-db` work in one go?"
* **Answer**: It runs a single transaction sequence. First, it drops tables in reverse order of their foreign key dependencies using `DROP TABLE IF EXISTS ... CASCADE`. This prevents dependency lock errors. Then, it creates all 15 tables with active PK/FK references, and immediately inserts realistic records (Locations first, then Departments, then Jobs, then Employees, etc.) so that referential constraints are never violated during seeding.

### 💬 Q2: "What is CORS, and how did you resolve it?"
* **Answer**: **CORS** stands for *Cross-Origin Resource Sharing*. It is a browser security feature that blocks a frontend loaded on one domain (e.g. `http://127.0.0.1:3000`) from making API calls to another domain/port (e.g. `http://localhost:3000`) unless the backend explicitly permits it. 
* We resolved it in two ways:
  1. On the backend, we enabled the `cors()` middleware in Express.
  2. On the frontend, we set `API_BASE_URL` to a **relative path `'/api'`**. This ensures that the frontend automatically directs its API fetches to whichever origin and port it was served from, completely eliminating CORS conflicts.

### 💬 Q3: "Explain the SQL query used in the Recent Employee table."
* **Answer**: Look at this query from `index.js` (line 541):
  ```sql
  SELECT e.id, e.first_name, e.last_name, e.email, e.phone, e.salary, e.job_id, e.department_id, 
         j.title AS job_title, d.name AS department, e.hire_date
  FROM employees e
  LEFT JOIN jobs j ON e.job_id = j.id
  LEFT JOIN departments d ON e.department_id = d.id
  ORDER BY e.id DESC
  LIMIT 20
  ```
  We perform a `LEFT JOIN` from `employees` to `jobs` and `departments`. This retrieves all employees, and matches their `job_id` and `department_id` to fetch the actual Job Title (e.g. "Software Developer") and Department Name (e.g. "Engineering") instead of raw integer IDs. If an employee has no department, the `LEFT JOIN` guarantees they are still displayed (returning `NULL`/`N/A` for the department) instead of filtering them out like an `INNER JOIN` would.

### 💬 Q4: "Why do you call `.destroy()` on Chart.js charts before drawing new ones?"
* **Answer**: Chart.js attaches itself to the HTML5 `<canvas>` rendering context. If you fetch new data and call `new Chart()` on a canvas that already has an active chart instance, the canvas gets bugged. Old charts will overlap with new ones, and when the user hovers over a bar, the graph will flicker ("ghosting effect"). By saving references to the chart instances (e.g. `financialsChart`) and calling `if (financialsChart) financialsChart.destroy();` first, we safely wipe the canvas clean before rendering fresh data.

### 💬 Q5: "How does the frontend populate input forms when you click 'Edit'?"
* **Answer**: The Edit button in the table has inline parameters that pass all of that specific employee's values to the global `openEditModal(...)` function:
  ```html
  onclick="openEditModal(${emp.id}, '${emp.first_name}', '${emp.last_name}', ...)"
  ```
  When clicked, this function:
  1. Asynchronously calls `loadDropdownOptions()` to query live jobs and departments from the database.
  2. Fills the HTML input elements (`#first-name`, `#salary`, etc.) with the passed parameters.
  3. Sets the selected values of the dropdowns to match the employee's current `job_id` and `department_id`.
  4. Changes the hidden modal container state to visible (`.classList.remove('hidden')`).

---

## 🏃 7. Step-by-Step Guide: How to Run the Project

1. **Install Dependencies**: Open a terminal inside `c:\Users\STAR\Desktop\emploe\Project-main\API` and run:
   ```bash
   npm install
   ```
2. **Start the Server**: Start the server using node directly:
   ```bash
   node index.js
   ```
3. **Open the Web Browser**: Open your browser and go to `http://localhost:3000`.
4. **Seed the Relational Data**: Click the **"Re-Initialize & Seed DB"** button in the content header to generate all 15 tables and seed fresh records to your Neon database instantly!
5. **Manage Employee Records**: Click the **"+ Add Employee"** button to create new records. Click **Edit** to modify salaries or roles, and **Delete** to safely cascade delete employees in real-time!
