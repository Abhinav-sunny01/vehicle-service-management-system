const API_BASE = '../backend/';

async function api(file, options = {}) {
    if (window.location.protocol === 'file:') {
        return {
            success: false,
            message: 'Do not open the HTML file directly. Put the project inside XAMPP htdocs and open it using http://localhost/...'
        };
    }

    try {
        const response = await fetch(API_BASE + file, {
            credentials: 'include',
            ...options
        });
        let data;
        try {
            data = await response.json();
        } catch (e) {
            data = { success: false, message: 'Invalid server response. Make sure Apache and PHP are running.' };
        }
        if (response.status === 401 && data.message === 'not_logged_in') {
            window.location.href = 'login.html';
        }
        return data;
    } catch (e) {
        return {
            success: false,
            message: 'Cannot connect to backend. Open through localhost and make sure Apache is running in XAMPP.'
        };
    }
}

function formData(form) {
    return new FormData(form);
}

function showMessage(id, message, type = 'success') {
    const box = document.getElementById(id);
    if (!box) return;
    box.className = 'message ' + type;
    box.textContent = message;
    setTimeout(() => {
        box.className = 'message';
        box.textContent = '';
    }, 3500);
}

function rupees(value) {
    return '₹' + Number(value || 0).toFixed(2);
}

function statusClass(status) {
    if (status === 'Delivered' || status === 'Ready for Delivery') return 'green';
    if (status === 'In Progress' || status === 'Quality Check') return 'orange';
    if (status === 'Parts Ordered') return 'red';
    return '';
}

function navHTML() {
    return `
    <nav class="navbar">
        <div class="nav-title">Vehicle Service Center</div>
        <div class="nav-links">
            <a href="dashboard.html">Dashboard</a>
            <a href="customers.html">Customers</a>
            <a href="vehicles.html">Vehicles</a>
            <a href="services.html">Job Cards</a>
            <a href="bills.html">Billing</a>
            <a href="service-history.html">History</a>
            <a href="track-service.html">Track</a>
            <a href="reports.html">Reports</a>
            <button onclick="logout()">Logout</button>
        </div>
    </nav>`;
}

function loadNav() {
    const root = document.getElementById('nav-root');
    if (root) root.innerHTML = navHTML();
}

async function logout() {
    await api('auth.php', {
        method: 'POST',
        body: new URLSearchParams({ action: 'logout' })
    });
    window.location.href = 'login.html';
}

async function login(event) {
    event.preventDefault();
    const button = event.target.querySelector('button[type="submit"]');
    if (button) {
        button.disabled = true;
        button.textContent = 'Logging in...';
    }
    const data = await api('auth.php?action=login', {
        method: 'POST',
        body: formData(event.target)
    });
    if (data.success) {
        window.location.href = 'dashboard.html';
    } else {
        showMessage('authMessage', data.message || 'Login failed', 'error');
        if (button) {
            button.disabled = false;
            button.textContent = 'Login';
        }
    }
}

async function registerUser(event) {
    event.preventDefault();
    const data = await api('auth.php?action=register', {
        method: 'POST',
        body: formData(event.target)
    });
    if (data.success) {
        showMessage('authMessage', data.message, 'success');
        event.target.reset();
    } else showMessage('authMessage', data.message, 'error');
}

async function loadDashboard() {
    loadNav();
    const data = await api('dashboard.php');
    if (!data.success) return;
    document.getElementById('totalCustomers').textContent = data.stats.customers;
    document.getElementById('totalVehicles').textContent = data.stats.vehicles;
    document.getElementById('pendingJobs').textContent = data.stats.pending;
    document.getElementById('totalRevenue').textContent = rupees(data.stats.revenue);
    document.getElementById('recentServices').innerHTML = data.recent.map(row => `
        <tr>
            <td>J${row.service_id}</td>
            <td>${row.customer_name}</td>
            <td>${row.reg_no} - ${row.model}</td>
            <td><span class="badge ${statusClass(row.status)}">${row.status}</span></td>
            <td>${row.service_date}</td>
        </tr>`).join('') || '<tr><td colspan="5">No recent services</td></tr>';
}

async function loadCustomers() {
    loadNav();
    const data = await api('customers.php');
    if (!data.success) return;
    document.getElementById('customersTable').innerHTML = data.customers.map(c => `
        <tr>
            <td>${c.customer_id}</td>
            <td>${c.name}</td>
            <td>${c.phone}</td>
            <td>${c.email || '-'}</td>
            <td>${c.address || '-'}</td>
            <td class="actions">
                <button class="btn btn-light" onclick='editCustomer(${JSON.stringify(c)})'>Edit</button>
                <button class="btn btn-danger" onclick="deleteCustomer(${c.customer_id})">Delete</button>
            </td>
        </tr>`).join('') || '<tr><td colspan="6">No customers found</td></tr>';
}

function editCustomer(c) {
    const f = document.getElementById('customerForm');
    f.customer_id.value = c.customer_id;
    f.action.value = 'update';
    f.name.value = c.name;
    f.phone.value = c.phone;
    f.email.value = c.email || '';
    f.address.value = c.address || '';
    document.getElementById('customerSubmit').textContent = 'Update Customer';
}

async function saveCustomer(event) {
    event.preventDefault();
    const data = await api('customers.php', { method: 'POST', body: formData(event.target) });
    showMessage('customerMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) {
        event.target.reset();
        event.target.action.value = 'create';
        document.getElementById('customerSubmit').textContent = 'Add Customer';
        loadCustomers();
    }
}

async function deleteCustomer(id) {
    if (!confirm('Delete this customer and related vehicles/services?')) return;
    const data = await api('customers.php', { method: 'POST', body: new URLSearchParams({ action: 'delete', customer_id: id }) });
    showMessage('customerMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) loadCustomers();
}

async function fillCustomerSelect(id) {
    const data = await api('customers.php');
    const select = document.getElementById(id);
    if (!select || !data.success) return;
    select.innerHTML = '<option value="">Select customer</option>' + data.customers.map(c => `<option value="${c.customer_id}">${c.name} - ${c.phone}</option>`).join('');
}

async function fillVehicleSelect(id) {
    const data = await api('vehicles.php');
    const select = document.getElementById(id);
    if (!select || !data.success) return;
    select.innerHTML = '<option value="">Select vehicle</option>' + data.vehicles.map(v => `<option value="${v.vehicle_id}">${v.reg_no} - ${v.model} (${v.customer_name})</option>`).join('');
}

async function fillServiceSelect(id) {
    const data = await api('services.php');
    const select = document.getElementById(id);
    if (!select || !data.success) return;
    select.innerHTML = '<option value="">Select service</option>' + data.services.map(s => `<option value="${s.service_id}">J${s.service_id} - ${s.reg_no} - ${s.customer_name}</option>`).join('');
}

async function loadVehicles() {
    loadNav();
    await fillCustomerSelect('customer_id');
    const data = await api('vehicles.php');
    if (!data.success) return;
    document.getElementById('vehiclesTable').innerHTML = data.vehicles.map(v => `
        <tr>
            <td>${v.vehicle_id}</td>
            <td>${v.reg_no}</td>
            <td>${v.manufacturer} ${v.model}</td>
            <td>${v.year || '-'}</td>
            <td>${v.fuel_type || '-'}</td>
            <td>${v.customer_name}</td>
            <td class="actions">
                <button class="btn btn-light" onclick='editVehicle(${JSON.stringify(v)})'>Edit</button>
                <button class="btn btn-danger" onclick="deleteVehicle(${v.vehicle_id})">Delete</button>
            </td>
        </tr>`).join('') || '<tr><td colspan="7">No vehicles found</td></tr>';
}

function editVehicle(v) {
    const f = document.getElementById('vehicleForm');
    f.vehicle_id.value = v.vehicle_id;
    f.action.value = 'update';
    f.customer_id.value = v.customer_id;
    f.reg_no.value = v.reg_no;
    f.manufacturer.value = v.manufacturer;
    f.model.value = v.model;
    f.year.value = v.year || '';
    f.fuel_type.value = v.fuel_type || '';
    document.getElementById('vehicleSubmit').textContent = 'Update Vehicle';
}

async function saveVehicle(event) {
    event.preventDefault();
    const data = await api('vehicles.php', { method: 'POST', body: formData(event.target) });
    showMessage('vehicleMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) {
        event.target.reset();
        event.target.action.value = 'create';
        document.getElementById('vehicleSubmit').textContent = 'Add Vehicle';
        loadVehicles();
    }
}

async function deleteVehicle(id) {
    if (!confirm('Delete this vehicle and related services?')) return;
    const data = await api('vehicles.php', { method: 'POST', body: new URLSearchParams({ action: 'delete', vehicle_id: id }) });
    showMessage('vehicleMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) loadVehicles();
}

async function loadServices() {
    loadNav();
    await fillVehicleSelect('vehicle_id');
    const data = await api('services.php');
    if (!data.success) return;
    document.getElementById('servicesTable').innerHTML = data.services.map(s => `
        <tr>
            <td>J${s.service_id}</td>
            <td>${s.reg_no}<br><span class="small-text">${s.manufacturer} ${s.model}</span></td>
            <td>${s.customer_name}</td>
            <td>${s.complaint}</td>
            <td>${s.mechanic || '-'}</td>
            <td><span class="badge ${statusClass(s.status)}">${s.status}</span></td>
            <td>${s.service_date}</td>
            <td class="actions">
                <button class="btn btn-light" onclick='editService(${JSON.stringify(s)})'>Edit</button>
                <button class="btn btn-danger" onclick="deleteService(${s.service_id})">Delete</button>
            </td>
        </tr>`).join('') || '<tr><td colspan="8">No service records found</td></tr>';
}

function editService(s) {
    const f = document.getElementById('serviceForm');
    f.service_id.value = s.service_id;
    f.action.value = 'update';
    f.vehicle_id.value = s.vehicle_id;
    f.complaint.value = s.complaint;
    f.mechanic.value = s.mechanic || '';
    f.service_date.value = s.service_date;
    f.expected_delivery.value = s.expected_delivery || '';
    f.status.value = s.status;
    f.remarks.value = s.remarks || '';
    document.getElementById('serviceSubmit').textContent = 'Update Job Card';
}

async function saveService(event) {
    event.preventDefault();
    const data = await api('services.php', { method: 'POST', body: formData(event.target) });
    showMessage('serviceMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) {
        event.target.reset();
        event.target.action.value = 'create';
        document.getElementById('serviceSubmit').textContent = 'Create Job Card';
        loadServices();
    }
}

async function deleteService(id) {
    if (!confirm('Delete this service record?')) return;
    const data = await api('services.php', { method: 'POST', body: new URLSearchParams({ action: 'delete', service_id: id }) });
    showMessage('serviceMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) loadServices();
}

async function loadBills() {
    loadNav();
    await fillServiceSelect('service_id');
    const data = await api('bills.php');
    if (!data.success) return;
    document.getElementById('billsTable').innerHTML = data.bills.map(b => `
        <tr>
            <td>B${b.bill_id}</td>
            <td>J${b.service_id}</td>
            <td>${b.customer_name}</td>
            <td>${b.reg_no} - ${b.model}</td>
            <td>${rupees(b.parts_charge)}</td>
            <td>${rupees(b.labour_charge)}</td>
            <td>${rupees(b.total_amount)}</td>
            <td>${b.bill_date}</td>
            <td class="actions">
                <a class="btn btn-success" href="invoice.html?id=${b.bill_id}">Invoice</a>
                <button class="btn btn-danger" onclick="deleteBill(${b.bill_id})">Delete</button>
            </td>
        </tr>`).join('') || '<tr><td colspan="9">No bills found</td></tr>';
}

async function saveBill(event) {
    event.preventDefault();
    const data = await api('bills.php', { method: 'POST', body: formData(event.target) });
    showMessage('billMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) {
        event.target.reset();
        loadBills();
    }
}

async function deleteBill(id) {
    if (!confirm('Delete this bill?')) return;
    const data = await api('bills.php', { method: 'POST', body: new URLSearchParams({ action: 'delete', bill_id: id }) });
    showMessage('billMessage', data.message, data.success ? 'success' : 'error');
    if (data.success) loadBills();
}

async function loadInvoice() {
    loadNav();
    const id = new URLSearchParams(location.search).get('id');
    const data = await api('invoice.php?id=' + encodeURIComponent(id || ''));
    const box = document.getElementById('invoiceBox');
    if (!data.success) {
        box.innerHTML = `<p>${data.message}</p>`;
        return;
    }
    const i = data.invoice;
    box.innerHTML = `
        <div class="invoice-head">
            <div>
                <h1>Vehicle Service Center</h1>
                <p>Mini Project Invoice</p>
            </div>
            <div>
                <strong>Invoice No:</strong> B${i.bill_id}<br>
                <strong>Date:</strong> ${i.bill_date}<br>
                <strong>Job ID:</strong> J${i.service_id}
            </div>
        </div>
        <div class="grid-2">
            <div>
                <h3>Customer Details</h3>
                <p><strong>${i.customer_name}</strong><br>${i.phone}<br>${i.email || ''}<br>${i.address || ''}</p>
            </div>
            <div>
                <h3>Vehicle Details</h3>
                <p><strong>${i.reg_no}</strong><br>${i.manufacturer} ${i.model} (${i.year || '-'})</p>
            </div>
        </div>
        <h3>Service Details</h3>
        <p>${i.complaint}</p>
        <table>
            <tr><th>Description</th><th>Amount</th></tr>
            <tr><td>Parts Charge</td><td>${rupees(i.parts_charge)}</td></tr>
            <tr><td>Labour Charge</td><td>${rupees(i.labour_charge)}</td></tr>
            <tr><td>Discount</td><td>${rupees(i.discount)}</td></tr>
        </table>
        <p class="total-line">Total: ${rupees(i.total_amount)}</p>
        <div class="print-hide btn-row"><button onclick="window.print()" class="btn btn-primary">Print Invoice</button></div>`;
}

async function searchHistory(event) {
    event.preventDefault();
    const reg = event.target.reg_no.value;
    const data = await api('history.php?reg_no=' + encodeURIComponent(reg));
    const tbody = document.getElementById('historyTable');
    if (!data.success) {
        showMessage('historyMessage', data.message, 'error');
        return;
    }
    tbody.innerHTML = data.history.map(h => `
        <tr>
            <td>J${h.service_id}</td>
            <td>${h.reg_no}</td>
            <td>${h.customer_name}</td>
            <td>${h.complaint}</td>
            <td><span class="badge ${statusClass(h.status)}">${h.status}</span></td>
            <td>${h.service_date}</td>
            <td>${h.total_amount ? rupees(h.total_amount) : '-'}</td>
        </tr>`).join('') || '<tr><td colspan="7">No history found</td></tr>';
}

async function trackService(event) {
    event.preventDefault();
    const q = event.target.q.value;
    const data = await api('track.php?q=' + encodeURIComponent(q));
    const result = document.getElementById('trackResult');
    if (!data.success) {
        result.innerHTML = `<div class="message error">${data.message}</div>`;
        return;
    }
    const s = data.service;
    const steps = ['Received','Inspection','Parts Ordered','In Progress','Quality Check','Ready for Delivery','Delivered'];
    const current = steps.indexOf(s.status);
    result.innerHTML = `
        <div class="card">
            <h2>Service Status</h2>
            <p><strong>Job ID:</strong> J${s.service_id}</p>
            <p><strong>Vehicle:</strong> ${s.reg_no} - ${s.manufacturer} ${s.model}</p>
            <p><strong>Customer:</strong> ${s.customer_name}</p>
            <p><strong>Expected Delivery:</strong> ${s.expected_delivery || 'Not updated'}</p>
            <p><strong>Current Status:</strong> <span class="badge ${statusClass(s.status)}">${s.status}</span></p>
            <div class="timeline">
                ${steps.map((step, index) => `<div class="step ${index <= current ? 'done' : ''}">${index <= current ? '✓' : '□'} ${step}</div>`).join('')}
            </div>
        </div>`;
}

async function loadReports() {
    loadNav();
    const data = await api('reports.php');
    if (!data.success) return;
    document.getElementById('reportRevenue').textContent = rupees(data.summary.revenue);
    document.getElementById('reportCompleted').textContent = data.summary.completed;
    document.getElementById('reportActive').textContent = data.summary.active;
    document.getElementById('statusReport').innerHTML = data.status.map(r => `<tr><td>${r.status}</td><td>${r.count}</td></tr>`).join('');
    document.getElementById('revenueReport').innerHTML = data.daily_revenue.map(r => `<tr><td>${r.bill_date}</td><td>${rupees(r.total)}</td></tr>`).join('') || '<tr><td colspan="2">No revenue yet</td></tr>';
}
