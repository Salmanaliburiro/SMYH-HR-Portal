const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Default Data (First Time Run)
const defaultData = {
  employees: [
    { id: '1', username: 'ceo', password: 'salman123', name: 'Salman Ali (CEO)', department: 'Executive', role: 'admin', status: 'Active' },
    { id: '2', username: 'cfo', password: 'salman123', name: 'CFO Finance', department: 'Finance', role: 'admin', status: 'Active' },
    { id: '3', username: 'it_manager', password: 'salman123', name: 'Bilal Ahmed (HOD)', department: 'IT', role: 'manager', status: 'Active' },
    { id: '4', username: 'hr_manager', password: 'salman123', name: 'Sana Khan (HOD)', department: 'HR', role: 'manager', status: 'Active' },
    { id: '5', username: 'ali_it', password: 'salman123', name: 'Ali Raza', department: 'IT', role: 'employee', status: 'Active' },
    { id: '6', username: 'sara_hr', password: 'salman123', name: 'Sara Malik', department: 'HR', role: 'employee', status: 'Active' }
  ],
  leaves: [
    {
      id: '101',
      employeeId: '5',
      employeeName: 'Ali Raza',
      department: 'IT',
      type: 'Sick Leave',
      fromDate: '2026-12-28',
      toDate: '2026-12-29',
      reason: 'Fever and rest advised by doctor',
      status: 'Pending Manager',
      remarks: '',
      createdAt: new Date().toISOString()
    }
  ]
};

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (err) {
    return defaultData;
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 1. LOGIN (No Department Dropdown - Auto Detects Role & Department)
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const data = loadData();
  const user = data.employees.find(
    e => e.username.toLowerCase() === (username || '').trim().toLowerCase() && e.password === password
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid Username or Password' });
  }
  if (user.status === 'Inactive') {
    return res.status(403).json({ error: 'Account is Inactive. Contact Admin.' });
  }

  const { password: _, ...safeUser } = user;
  res.json({ message: 'Login successful', user: safeUser });
});

// 2. GET ALL EMPLOYEES (Admin)
app.get('/api/employees', (req, res) => {
  const data = loadData();
  const safeEmployees = data.employees.map(({ password, ...rest }) => rest);
  res.json(safeEmployees);
});

// 3. ADD EMPLOYEE (Admin)
app.post('/api/employees', (req, res) => {
  const { username, password, name, department, role } = req.body;
  if (!username || !password || !name || !department || !role) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const data = loadData();
  const exists = data.employees.find(
    e => e.username.toLowerCase() === username.trim().toLowerCase()
  );
  if (exists) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  const newEmp = {
    id: Date.now().toString(),
    username: username.trim().toLowerCase(),
    password,
    name: name.trim(),
    department: department.trim(),
    role, // 'employee' | 'manager' | 'admin'
    status: 'Active'
  };

  data.employees.push(newEmp);
  saveData(data);

  const { password: _, ...safeEmp } = newEmp;
  res.json({ message: 'Employee added successfully', employee: safeEmp });
});

// 4. REMOVE EMPLOYEE (Admin)
app.delete('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const data = loadData();
  const initialLen = data.employees.length;
  data.employees = data.employees.filter(e => e.id !== id);

  if (data.employees.length === initialLen) {
    return res.status(404).json({ error: 'Employee not found' });
  }

  saveData(data);
  res.json({ message: 'Employee removed successfully' });
});

// 5. GET LEAVES (Filtered by Hierarchy: Employee -> Manager -> Admin)
app.get('/api/leaves', (req, res) => {
  const { role, department, userId } = req.query;
  const data = loadData();

  let filtered = data.leaves;
  if (role === 'employee') {
    filtered = data.leaves.filter(l => l.employeeId === userId);
  } else if (role === 'manager') {
    filtered = data.leaves.filter(l => l.department === department);
  }
  // Admin sees all leaves (including Pending HR/CEO)

  res.json(filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

// 6. APPLY LEAVE (Employee or Manager)
app.post('/api/leaves', (req, res) => {
  const { employeeId, employeeName, department, role, type, fromDate, toDate, reason } = req.body;
  if (!employeeId || !type || !fromDate || !toDate || !reason) {
    return res.status(400).json({ error: 'All leave fields are required' });
  }

  const data = loadData();
  // Lower to Upper: Employee goes to Manager; Manager goes directly to Admin/CEO
  const initialStatus = role === 'manager' ? 'Pending Admin' : 'Pending Manager';

  const newLeave = {
    id: Date.now().toString(),
    employeeId,
    employeeName,
    department,
    type,
    fromDate,
    toDate,
    reason: reason.trim(),
    status: initialStatus,
    remarks: '',
    createdAt: new Date().toISOString()
  };

  data.leaves.push(newLeave);
  saveData(data);
  res.json({ message: 'Leave submitted successfully', leave: newLeave });
});

// 7. APPROVE / REJECT LEAVE (Lower to Upper Flow)
app.put('/api/leaves/:id/action', (req, res) => {
  const { id } = req.params;
  const { action, approverRole, remarks } = req.body; // action: 'approve' | 'reject'
  const data = loadData();
  const leave = data.leaves.find(l => l.id === id);

  if (!leave) {
    return res.status(404).json({ error: 'Leave application not found' });
  }

  if (action === 'reject') {
    leave.status = 'Rejected';
  } else if (action === 'approve') {
    if (approverRole === 'manager') {
      leave.status = 'Pending Admin'; // Escalates to Upper (CEO/CFO/HR)
    } else if (approverRole === 'admin') {
      leave.status = 'Approved'; // Final Approval
    }
  }

  leave.remarks = (remarks || '').trim();
  saveData(data);
  res.json({ message: `Leave status updated to ${leave.status}`, leave });
});

// Serve Main Frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`SMYH HR Portal running on port ${PORT}`);
});
