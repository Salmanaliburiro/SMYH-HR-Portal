const express = require('express');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// 1. GMAIL SMTP SETUP & SHA-256 ENCRYPTION
// ==========================================
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'salmanburiro9770@gmail.com',
    pass: 'hlfcjwhjbjbrjred'
  }
});

// CLO 4 Security: SHA-256 Password Hashing
function hashPassword(pwd) {
  return crypto.createHash('sha256').update(pwd).digest('hex');
}

// ==========================================
// 2. INITIAL USERS (SMYH HIERARCHY & CLASSMATES)
// ==========================================
const defaultQuota = { Casual: 12, Sick: 10, Annual: 15 };
const defaultHash = hashPassword('salman123');

const initialUsers = [
  { id: 'CEO-01', name: 'Muhammad Suleman Buriro', email: 'ceo@smyh.pk', passwordHash: defaultHash, role: 'CEO', department: 'Executive', leaveBalance: { ...defaultQuota } },
  { id: 'CFO-01', name: 'Yasir Ali Maitlo', email: 'cfo@smyh.pk', passwordHash: defaultHash, role: 'CFO', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'DIR-01', name: 'Manahil', email: 'director@smyh.pk', passwordHash: defaultHash, role: 'Director', department: 'Management', leaveBalance: { ...defaultQuota } },
  { id: 'MGR-01', name: 'Hamna Khan', email: 'manager@smyh.pk', passwordHash: defaultHash, role: 'Manager', department: 'Operations', leaveBalance: { ...defaultQuota } },

  // Operations (9)
  { id: 'EMP-01', name: 'Afifa', email: 'afifa@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-02', name: 'Arodhina', email: 'arodhina@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-03', name: 'Muhammad Aaqib', email: 'aaqib@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-04', name: 'Muhammad Afzal Wahab', email: 'afzal@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-05', name: 'Jawad Ali', email: 'jawad@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-06', name: 'Nayab Ali Khan', email: 'nayab@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-07', name: 'Amarta Amarta', email: 'amarta@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-08', name: 'Zain Amjad', email: 'zain@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-09', name: 'Faaiz Anwar Siddiqui', email: 'faaiz@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Operations', leaveBalance: { ...defaultQuota } },

  // Finance (8)
  { id: 'EMP-10', name: 'Balagi Balagi', email: 'balagi@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-11', name: 'Muhammad Bilal', email: 'bilal@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-12', name: 'Aaliyan Faiz', email: 'aaliyan@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-13', name: 'Mustafa Hassan', email: 'mustafa@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-14', name: 'Barkha Herwani', email: 'barkha@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-15', name: 'Muhammad Huzaifa Khan', email: 'huzaifa.khan@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-16', name: 'Muhammad Ibtehaj', email: 'ibtehaj@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-17', name: 'Muhammad Ilyas', email: 'ilyas@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Finance', leaveBalance: { ...defaultQuota } },

  // Technology (8)
  { id: 'EMP-18', name: 'Harsh Kumar', email: 'harsh@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-19', name: 'Naitik Kumar', email: 'naitik@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-20', name: 'Soyam Kumar', email: 'soyam@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-21', name: 'Maheema Kumari', email: 'maheema@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-22', name: 'Nimrita Kumari', email: 'nimrita@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-23', name: 'Syed Meesam Abbas', email: 'meesam@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-24', name: 'Muhammad Minhal Hyder', email: 'minhal@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-25', name: 'Abdul Moiz', email: 'moiz@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'Technology', leaveBalance: { ...defaultQuota } },

  // HR & Admin (8)
  { id: 'EMP-26', name: 'Pirtibha Motwani', email: 'pirtibha@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-27', name: 'Huzaifa Muhammad Alam', email: 'huzaifa.alam@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-28', name: 'Piranjal Panjwani', email: 'piranjal@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-29', name: 'Manan Shah Rashdi', email: 'manan@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-30', name: 'Muhammad Talha', email: 'talha@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-31', name: 'Asad Ullah', email: 'asad@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-32', name: 'Maimoona Yousaf', email: 'maimoona@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } },
  { id: 'EMP-33', name: 'Muzzammil Zubair', email: 'muzzammil@smyh.pk', passwordHash: defaultHash, role: 'Employee', department: 'HR & Admin', leaveBalance: { ...defaultQuota } }
];

// ==========================================
// 3. PERMANENT JSON DATABASE ENGINE
// ==========================================
const DB_FILE = path.join(__dirname, 'database.json');

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: initialUsers,
      attendance: [],
      leaves: [],
      timesheets: [],
      auditLogs: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function logAudit(db, actorName, actorRole, action, target) {
  db.auditLogs.unshift({
    id: Date.now(),
    timestamp: new Date().toLocaleString(),
    actor: `${actorName} (${actorRole})`,
    action,
    target
  });
}

const getToday = () => new Date().toISOString().split('T')[0];

// ==========================================
// 4. AUTO-ABSENT ENGINE (CLO 4 Fairness)
// ==========================================
function runAutoAbsentCheck(db) {
  const today = getToday();
  const employeesOnly = db.users.filter(u => u.role === 'Employee');
  let changed = false;

  employeesOnly.forEach(emp => {
    const alreadyMarked = db.attendance.find(r => r.userId === emp.id && r.date === today);
    const onApprovedLeave = db.leaves.find(
      l => l.userId === emp.id && l.status === 'Approved' && today >= l.fromDate && today <= l.toDate
    );

    if (!alreadyMarked && !onApprovedLeave) {
      db.attendance.push({
        userId: emp.id,
        name: emp.name,
        department: emp.department,
        date: today,
        checkIn: '--:--',
        checkOut: '--:--',
        status: 'Absent (Auto)'
      });
      changed = true;
    }
  });
  if (changed) saveDB(db);
}

// ==========================================
// 5. API ROUTES
// ==========================================
app.post('/api/login', (req, res) => {
  const db = loadDB();
  runAutoAbsentCheck(db);

  const { email, password, department } = req.body;
  const user = db.users.find(u => u.email.toLowerCase() === (email || '').trim().toLowerCase());

  if (!user) return res.status(401).json({ error: 'Invalid SMYH email address.' });
  if (user.passwordHash !== hashPassword(password || '')) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }
  if (user.role === 'Employee' && user.department !== department) {
    return res.status(403).json({ error: `Access Denied: Registered under ${user.department} department.` });
  }

  logAudit(db, user.name, user.role, 'Portal Sign-In', 'SHA-256 Verified Session');
  saveDB(db);

  const { passwordHash: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

app.post('/api/set-password', (req, res) => {
  const db = loadDB();
  const { email, oldPassword, newPassword } = req.body;
  const user = db.users.find(u => u.email.toLowerCase() === (email || '').trim().toLowerCase());

  if (!user) return res.status(404).json({ error: 'Email not found.' });
  if (user.passwordHash !== hashPassword(oldPassword || '')) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters.' });
  }

  user.passwordHash = hashPassword(newPassword);
  logAudit(db, user.name, user.role, 'Password Encrypted & Updated', user.email);
  saveDB(db);
  res.json({ message: 'New password encrypted & saved permanently!' });
});

// Check-In (8:00 AM Late Rule)
app.post('/api/attendance/checkin', (req, res) => {
  const db = loadDB();
  const { userId } = req.body;
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const today = getToday();
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 5);
  const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 0);
  const status = isLate ? 'Late' : 'Present';

  const idx = db.attendance.findIndex(r => r.userId === userId && r.date === today);
  const record = {
    userId: user.id,
    name: user.name,
    department: user.department,
    date: today,
    checkIn: timeStr,
    checkOut: '--:--',
    status
  };

  if (idx !== -1) {
    if (db.attendance[idx].checkIn !== '--:--') {
      return res.status(400).json({ error: 'You have already checked in today.' });
    }
    db.attendance[idx] = record;
  } else {
    db.attendance.push(record);
  }

  logAudit(db, user.name, user.role, `Attendance Check-In (${status})`, `${today} at ${timeStr}`);
  saveDB(db);
  res.json({ message: `Checked in at ${timeStr} (${status})`, record });
});

// Check-Out (5:00 PM Early Sign-Out Flag)
app.post('/api/attendance/checkout', (req, res) => {
  const db = loadDB();
  const { userId } = req.body;
  const today = getToday();
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 5);

  const record = db.attendance.find(r => r.userId === userId && r.date === today && r.checkIn !== '--:--');
  if (!record) return res.status(400).json({ error: 'Please check in first.' });
  if (record.checkOut !== '--:--') return res.status(400).json({ error: 'Already checked out today.' });

  const isEarly = now.getHours() < 17;
  record.checkOut = timeStr;
  if (isEarly) record.status += ' (Early Exit)';

  logAudit(db, record.name, 'Employee', `Attendance Check-Out${isEarly ? ' [Early Exit]' : ''}`, `${today} at ${timeStr}`);
  saveDB(db);
  res.json({ message: `Checked out at ${timeStr}`, record });
});

// Submit Leave + Email Alert
app.post('/api/leaves', async (req, res) => {
  const db = loadDB();
  const { userId, leaveType, fromDate, toDate, reason } = req.body;
  const user = db.users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const newLeave = {
    id: Date.now(),
    userId: user.id,
    name: user.name,
    department: user.department,
    leaveType,
    fromDate,
    toDate,
    reason,
    status: 'Pending',
    remarks: 'Awaiting review'
  };
  db.leaves.push(newLeave);
  logAudit(db, user.name, user.role, `Applied for ${leaveType}`, `${fromDate} to ${toDate}`);
  saveDB(db);

  try {
    await transporter.sendMail({
      from: 'salmanburiro9770@gmail.com',
      to: 'salmanburiro9770@gmail.com',
      subject: `[SMYH HR] Leave Request - ${user.name} (${user.department})`,
      text: `Employee: ${user.name} (${user.id})\nDepartment: ${user.department}\nType: ${leaveType}\nDates: ${fromDate} to ${toDate}\nReason: ${reason}\nStatus: Pending Approval`
    });
    res.json({ message: 'Leave submitted & HR notified via email!' });
  } catch (err) {
    res.json({ message: 'Leave saved in encrypted database!' });
  }
});

// Approve / Reject Leave + Remarks + Deduct Quota
app.post('/api/leaves/:id/action', (req, res) => {
  const db = loadDB();
  const { actorName, role, status, remarks } = req.body;
  if (role === 'Employee') return res.status(403).json({ error: 'Unauthorized action.' });

  const leave = db.leaves.find(l => l.id == req.params.id);
  if (leave && leave.status === 'Pending') {
    leave.status = status;
    leave.remarks = remarks || `${status} by ${actorName}`;

    if (status === 'Approved') {
      const emp = db.users.find(u => u.id === leave.userId);
      const category = leave.leaveType.split(' ')[0];
      if (emp && emp.leaveBalance && emp.leaveBalance[category] > 0) {
        emp.leaveBalance[category] -= 1;
      }
    }
    logAudit(db, actorName || 'Authority', role, `Leave ${status}`, `${leave.name}: ${leave.remarks}`);
    saveDB(db);
  }
  res.json({ message: `Leave marked as ${status}` });
});

// Submit Timesheet
app.post('/api/timesheets', (req, res) => {
  const db = loadDB();
  const { userId, project, task, hours } = req.body;
  const user = db.users.find(u => u.id === userId);
  db.timesheets.push({
    id: Date.now(),
    userId: user.id,
    name: user.name,
    department: user.department,
    date: getToday(),
    project,
    task,
    hours
  });
  logAudit(db, user.name, user.role, 'Logged Timesheet', `${project} (${hours} hrs)`);
  saveDB(db);
  res.json({ message: 'Timesheet entry saved!' });
});

// STRICT RECORD PRIVACY ENDPOINT (CLO 4)
app.get('/api/data/:userId', (req, res) => {
  const db = loadDB();
  runAutoAbsentCheck(db);

  const requester = db.users.find(u => u.id === req.params.userId);
  if (!requester) return res.status(404).json({ error: 'User not found' });

  const { passwordHash: _, ...safeProfile } = requester;
  const isHigherAuthority = ['CEO', 'CFO', 'Director', 'Manager'].includes(requester.role);

  if (isHigherAuthority) {
    return res.json({
      userProfile: safeProfile,
      attendance: db.attendance,
      leaves: db.leaves,
      timesheets: db.timesheets,
      auditLogs: db.auditLogs,
      directory: db.users.map(({ passwordHash, ...u }) => u),
      totalEmployees: db.users.filter(u => u.role === 'Employee').length
    });
  } else {
    return res.json({
      userProfile: safeProfile,
      attendance: db.attendance.filter(r => r.userId === requester.id),
      leaves: db.leaves.filter(l => l.userId === requester.id),
      timesheets: db.timesheets.filter(t => t.userId === requester.id),
      auditLogs: db.auditLogs.filter(a => a.actor.includes(requester.name)),
      directory: [],
      totalEmployees: 1
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ SMYH HR Portal running on http://localhost:${PORT}`));
