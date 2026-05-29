// app.js
// Front-end JavaScript logic.
// Organized using clean, simple, and modular functional "components".

// Global chart references to allow safe recreating and avoid rendering bugs
let financialsChart = null;
let departmentsChart = null;
let projectsChart = null;
let assetsChart = null;

// Base API URL (uses relative path to prevent CORS/port mismatch bugs)
const API_BASE_URL = '/api';

document.addEventListener('DOMContentLoaded', () => {
  // Load all components initially
  loadAllDashboardComponents();

  // Attach event listener to the Setup & Seed Database Button
  const seedBtn = document.getElementById('seed-db-btn');
  if (seedBtn) {
    seedBtn.addEventListener('click', initializeDatabase);
  }
});

// ==========================================
// CENTRAL CONTROL COMPONENT
// ==========================================
async function loadAllDashboardComponents() {
  console.log("Loading ERP Dashboard components...");
  
  // 1. Load KPI statistics
  const stats = await fetchKPIStats();
  if (stats) {
    updateKPICardsComponent(stats);
  }

  // 2. Load and render each Chart
  loadFinancialsChartComponent();
  loadDepartmentsChartComponent();
  loadProjectsChartComponent();
  loadAssetsChartComponent();

  // 3. Load Recent Hires live table
  loadRecentHiresTableComponent();
}

// ==========================================
// DATABASE ACTION COMPONENT
// ==========================================
async function initializeDatabase() {
  const seedBtn = document.getElementById('seed-db-btn');
  const originalText = seedBtn.innerHTML;
  
  try {
    // Set loading state
    seedBtn.disabled = true;
    seedBtn.classList.add('btn-loading');
    seedBtn.innerHTML = 'Initializing Database...';

    const response = await fetch(`${API_BASE_URL}/setup-db`);
    const result = await response.json();

    if (result.success) {
      showToastComponent(result.message);
      // Reload all components with newly seeded live database entries
      await loadAllDashboardComponents();
    } else {
      showToastComponent('Failed to initialize database: ' + result.error);
    }
  } catch (error) {
    console.error('Error in database setup:', error);
    showToastComponent('Connection error: Ensure node backend is running.');
  } finally {
    // Restore button state
    seedBtn.disabled = false;
    seedBtn.classList.remove('btn-loading');
    seedBtn.innerHTML = originalText;
  }
}

// ==========================================
// TOAST ALERT COMPONENT
// ==========================================
function showToastComponent(message) {
  const toast = document.getElementById('toast');
  toast.innerText = message;
  toast.classList.remove('hidden');
  
  // Auto hide after 4 seconds
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 4000);
}

// ==========================================
// DATA FETCH COMPONENT
// ==========================================
async function fetchKPIStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard-stats`);
    const result = await response.json();
    if (result.success) {
      return result.stats;
    }
    return null;
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    return null;
  }
}

// ==========================================
// KPI CARDS RENDER COMPONENT
// ==========================================
function updateKPICardsComponent(stats) {
  // Helper to format currency numbers beautifully
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  document.getElementById('stat-employees').innerText = stats.totalEmployees;
  document.getElementById('stat-departments').innerText = stats.totalDepartments;
  
  document.getElementById('stat-revenue').innerText = formatCurrency(stats.totalRevenue);
  document.getElementById('stat-expenses').innerText = formatCurrency(stats.totalExpenses + stats.totalSalaries);
  
  const profitElement = document.getElementById('stat-profit');
  profitElement.innerText = formatCurrency(stats.netProfit);

  // Set net profit color status dynamically
  if (stats.netProfit >= 0) {
    profitElement.style.color = '#10b981'; // Green for positive profit
  } else {
    profitElement.style.color = '#ef4444'; // Red for negative cashflow
  }
}

// ==========================================
// CHART 1: FINANCIALS COMPONENT
// ==========================================
async function loadFinancialsChartComponent() {
  try {
    const response = await fetch(`${API_BASE_URL}/charts/financials`);
    const result = await response.json();
    if (!result.success) return;

    const data = result.data;
    const ctx = document.getElementById('chartFinancials').getContext('2d');

    // Destroy existing chart if it exists to avoid overlapping render bugs
    if (financialsChart) financialsChart.destroy();

    financialsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Direct Revenue', 'Operating Costs', 'Employee Salaries'],
        datasets: [{
          label: 'Financial Flow ($)',
          data: [data.revenue, data.expenses, data.payroll],
          backgroundColor: [
            'rgba(16, 185, 129, 0.75)', // Green
            'rgba(239, 68, 68, 0.75)',  // Red
            'rgba(124, 58, 237, 0.75)'  // Purple
          ],
          borderColor: [
            '#10b981',
            '#ef4444',
            '#7c3aed'
          ],
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: { color: '#64748b' }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#64748b' }
          }
        }
      }
    });
  } catch (err) {
    console.error("Error loading financials chart:", err);
  }
}

// ==========================================
// CHART 2: DEPARTMENTS COMPONENT
// ==========================================
async function loadDepartmentsChartComponent() {
  try {
    const response = await fetch(`${API_BASE_URL}/charts/departments`);
    const result = await response.json();
    if (!result.success) return;

    const items = result.data;
    const ctx = document.getElementById('chartDepartments').getContext('2d');

    if (departmentsChart) departmentsChart.destroy();

    departmentsChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: items.map(item => item.label),
        datasets: [{
          data: items.map(item => item.value),
          backgroundColor: [
            'rgba(37, 99, 235, 0.75)',   // Blue
            'rgba(124, 58, 237, 0.75)',  // Purple
            'rgba(16, 185, 129, 0.75)',  // Green
            'rgba(245, 158, 11, 0.75)',  // Orange
            'rgba(100, 116, 139, 0.75)'  // Gray
          ],
          borderWidth: 1.5,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#64748b', boxWidth: 12 }
          }
        }
      }
    });
  } catch (err) {
    console.error("Error loading departments chart:", err);
  }
}

// ==========================================
// CHART 3: PROJECTS BUDGETS COMPONENT
// ==========================================
async function loadProjectsChartComponent() {
  try {
    const response = await fetch(`${API_BASE_URL}/charts/projects`);
    const result = await response.json();
    if (!result.success) return;

    const items = result.data;
    const ctx = document.getElementById('chartProjects').getContext('2d');

    if (projectsChart) projectsChart.destroy();

    projectsChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: items.map(item => item.name),
        datasets: [{
          label: 'Budget Limit ($)',
          data: items.map(item => item.budget),
          backgroundColor: 'rgba(37, 99, 235, 0.75)', // Elegant corporate blue
          borderColor: '#2563eb',
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y', // Renders horizontal bar chart
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: { color: '#64748b' }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#64748b' }
          }
        }
      }
    });
  } catch (err) {
    console.error("Error loading projects chart:", err);
  }
}

// ==========================================
// CHART 4: INVENTORY ASSET STATUS COMPONENT
// ==========================================
async function loadAssetsChartComponent() {
  try {
    const response = await fetch(`${API_BASE_URL}/charts/assets`);
    const result = await response.json();
    if (!result.success) return;

    const items = result.data;
    const ctx = document.getElementById('chartAssets').getContext('2d');

    if (assetsChart) assetsChart.destroy();

    assetsChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: items.map(item => item.status),
        datasets: [{
          data: items.map(item => item.count),
          backgroundColor: [
            'rgba(16, 185, 129, 0.75)', // Active - Green
            'rgba(239, 68, 68, 0.75)',  // Damaged - Red
            'rgba(100, 116, 139, 0.75)'  // Retired - Gray
          ],
          borderWidth: 1.5,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#64748b', boxWidth: 12 }
          }
        },
        cutout: '60%' // Sleek thin doughnut ring
      }
    });
  } catch (err) {
    console.error("Error loading assets chart:", err);
  }
}

// ==========================================
// LIVE EMPLOYEES TABLE COMPONENT (REAL DATA)
// ==========================================
async function loadRecentHiresTableComponent() {
  try {
    const response = await fetch(`${API_BASE_URL}/recent-employees`);
    const result = await response.json();
    if (!result.success) return;

    const employees = result.data;
    const tbody = document.querySelector('#employees-table tbody');
    tbody.innerHTML = ''; // Clear loading row

    if (employees.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No records found. Click 'Re-Initialize' to load data!</td></tr>`;
      return;
    }

    // Format hire dates cleanly
    const formatDate = (dateStr) => {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      return new Date(dateStr).toLocaleDateString('en-US', options);
    };

    // Construct table rows dynamically with Edit & Delete action buttons
    employees.forEach(emp => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${emp.first_name} ${emp.last_name}</strong></td>
        <td>${emp.job_title || 'N/A'}</td>
        <td><span class="badge">${emp.department || 'N/A'}</span></td>
        <td>${formatDate(emp.hire_date)}</td>
        <td>
          <div class="action-buttons">
            <button class="btn-edit" onclick="openEditModal(${emp.id}, '${emp.first_name}', '${emp.last_name}', '${emp.email}', '${emp.phone || ''}', '${emp.hire_date ? emp.hire_date.substring(0,10) : ''}', ${emp.job_id || 'null'}, ${emp.department_id || 'null'}, ${emp.salary})">Edit</button>
            <button class="btn-delete" onclick="deleteEmployee(${emp.id}, '${emp.first_name} ${emp.last_name}')">Delete</button>
          </div>
        </td>
      `;
      tbody.appendChild(row);
    });

  } catch (err) {
    console.error("Error loading recent hires:", err);
    const tbody = document.querySelector('#employees-table tbody');
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">Failed to connect to Neon PostgreSQL API. Ensure server is running.</td></tr>`;
  }
}

// ==========================================
// MODAL OPEN / CLOSE COMPONENT
// ==========================================

// Open modal for ADDING a new employee (blank form)
function openAddModal() {
  // Reset form fields to blank
  document.getElementById('modal-title').innerText = 'Add New Employee';
  document.getElementById('employee-id').value = '';
  document.getElementById('employee-form').reset();
  
  // Show the modal
  document.getElementById('employee-modal').classList.remove('hidden');
}

// Open modal for EDITING an existing employee (pre-fill form)
async function openEditModal(id, firstName, lastName, email, phone, hireDate, jobId, deptId, salary) {
  document.getElementById('modal-title').innerText = 'Edit Employee';

  // First load dropdowns from DB, THEN set the selected values
  await loadDropdownOptions();
  
  // Pre-fill the form with employee's existing data
  document.getElementById('employee-id').value = id;
  document.getElementById('first-name').value = firstName;
  document.getElementById('last-name').value = lastName;
  document.getElementById('email').value = email;
  document.getElementById('phone').value = phone || '';
  document.getElementById('hire-date').value = hireDate;
  document.getElementById('salary').value = salary;
  
  // Set the selected dropdown values (must happen AFTER options are loaded)
  if (jobId) document.getElementById('job-select').value = jobId;
  if (deptId) document.getElementById('dept-select').value = deptId;

  // Show the modal
  document.getElementById('employee-modal').classList.remove('hidden');
}

// Close modal helper
function closeModal() {
  document.getElementById('employee-modal').classList.add('hidden');
}

// ==========================================
// DROPDOWN LOADER COMPONENT (Jobs + Depts)
// ==========================================
async function loadDropdownOptions() {
  try {
    // Fetch all departments
    const deptRes = await fetch(`${API_BASE_URL}/departments`);
    const deptResult = await deptRes.json();
    const deptSelect = document.getElementById('dept-select');
    deptSelect.innerHTML = '<option value="">Select a Department</option>';
    if (deptResult.success) {
      deptResult.data.forEach(dept => {
        const opt = document.createElement('option');
        opt.value = dept.id;
        opt.textContent = dept.name;
        deptSelect.appendChild(opt);
      });
    }

    // Fetch all jobs
    const jobRes = await fetch(`${API_BASE_URL}/jobs`);
    const jobResult = await jobRes.json();
    const jobSelect = document.getElementById('job-select');
    jobSelect.innerHTML = '<option value="">Select a Job</option>';
    if (jobResult.success) {
      jobResult.data.forEach(job => {
        const opt = document.createElement('option');
        opt.value = job.id;
        opt.textContent = job.title;
        jobSelect.appendChild(opt);
      });
    }
  } catch (err) {
    console.error('Error loading dropdown options:', err);
  }
}

// ==========================================
// SAVE EMPLOYEE COMPONENT (ADD or UPDATE)
// ==========================================
async function saveEmployeeHandler(event) {
  event.preventDefault(); // Stop default form submission/page reload

  const employeeId = document.getElementById('employee-id').value;
  const isEditing = employeeId !== ''; // If ID exists, it is an edit operation

  // Gather form data
  const employeeData = {
    first_name:    document.getElementById('first-name').value.trim(),
    last_name:     document.getElementById('last-name').value.trim(),
    email:         document.getElementById('email').value.trim(),
    phone:         document.getElementById('phone').value.trim(),
    hire_date:     document.getElementById('hire-date').value,
    job_id:        document.getElementById('job-select').value || null,
    department_id: document.getElementById('dept-select').value || null,
    salary:        parseFloat(document.getElementById('salary').value)
  };

  // Change button to loading state
  const saveBtn = document.getElementById('save-employee-btn');
  const originalText = saveBtn.innerText;
  saveBtn.disabled = true;
  saveBtn.innerText = 'Saving...';

  try {
    let response;

    if (isEditing) {
      // PUT request to UPDATE existing employee
      response = await fetch(`${API_BASE_URL}/employees/${employeeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
    } else {
      // POST request to CREATE a new employee
      response = await fetch(`${API_BASE_URL}/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
    }

    const result = await response.json();

    if (result.success) {
      closeModal(); // Close the modal popup
      showToastComponent(result.message); // Show success notification
      
      // Reload all components (table, KPIs, and charts) to keep them in perfect real-time sync
      await loadAllDashboardComponents();
    } else {
      showToastComponent('Error: ' + result.error);
    }

  } catch (err) {
    console.error('Error saving employee:', err);
    showToastComponent('Network error. Please check server connection.');
  } finally {
    // Restore save button state
    saveBtn.disabled = false;
    saveBtn.innerText = originalText;
  }
}

// ==========================================
// DELETE EMPLOYEE COMPONENT
// ==========================================
async function deleteEmployee(id, name) {
  // Simple confirmation dialog before deleting
  const confirmed = window.confirm(`Are you sure you want to remove "${name}" from the database? This action cannot be undone.`);
  if (!confirmed) return;

  try {
    const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
      method: 'DELETE'
    });
    const result = await response.json();

    if (result.success) {
      showToastComponent(result.message);
      // Reload all components (table, KPIs, and charts) to keep them in perfect real-time sync
      await loadAllDashboardComponents();
    } else {
      showToastComponent('Error: ' + result.error);
    }
  } catch (err) {
    console.error('Error deleting employee:', err);
    showToastComponent('Network error. Please check server connection.');
  }
}

// ==========================================
// MODAL BUTTON EVENT LISTENERS SETUP
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Add Employee button click - opens blank form
  const addBtn = document.getElementById('add-employee-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      loadDropdownOptions(); // Load fresh dropdown values from DB
      openAddModal();
    });
  }

  // Close modal button (X icon)
  const closeBtn = document.getElementById('close-modal-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  // Cancel button inside form
  const cancelBtn = document.getElementById('cancel-btn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', closeModal);
  }

  // Click on dark overlay background to dismiss modal
  const modalOverlay = document.getElementById('employee-modal');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  // Employee form submission (handles both Add and Edit)
  const employeeForm = document.getElementById('employee-form');
  if (employeeForm) {
    employeeForm.addEventListener('submit', saveEmployeeHandler);
  }

  // ==========================================
  // MOBILE SIDEBAR NAVIGATION TOGGLES
  // ==========================================
  const mobileToggleBtn = document.getElementById('mobile-toggle-btn');
  const sidebar = document.getElementById('sidebar');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');

  if (mobileToggleBtn && sidebar) {
    mobileToggleBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
    });
  }

  if (sidebarCloseBtn && sidebar) {
    sidebarCloseBtn.addEventListener('click', () => {
      sidebar.classList.remove('open');
    });
  }

  // Close sidebar drawer after selecting a navigation menu item on mobile screens
  const menuItems = document.querySelectorAll('.menu-item');
  menuItems.forEach(item => {
    item.addEventListener('click', () => {
      if (sidebar && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
      }
    });
  });
});


