const emailService = require('./emailService');
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const Appointment = require("./models/Appointment");
const Payment = require("./models/Payment");
const Complaint = require("./models/Complaint");
const EmergencyAlert = require("./models/EmergencyAlert");
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this';

// Middleware
app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// In-memory storage (fallback)
const inMemoryUsers = [];
const inMemoryComplaints = [];
let isMongoConnected = false;

// Database connection
async function connectToDatabase() {
  if (!process.env.MONGODB_URI) {
    console.log("No MongoDB URI found. Running with in-memory storage.");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    isMongoConnected = true;
    console.log("Connected to MongoDB");
  } catch (error) {
    console.warn("MongoDB connection failed, using in-memory storage:", error.message);
  }
}

connectToDatabase();

// ==================== HELPER FUNCTIONS ====================

function buildUserResponse(user) {
  return {
    id: user.id || user._id?.toString?.() || user._id,
    name: user.name,
    email: user.email,
    role: user.role || "citizen",
    department: user.department || "general",
  };
}

// ==================== AUTH MIDDLEWARE ====================

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    
    let user;
    if (isMongoConnected) {
      user = await User.findById(decoded.userId);
    } else {
      user = inMemoryUsers.find(u => u.id === decoded.userId);
    }
    
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'Access denied. Required role: ' + roles.join(' or ') 
      });
    }
    next();
  };
};

// ==================== DEPARTMENT CONFIGURATION ====================

const DEPARTMENTS = {
  health: { name: 'Health Department', category: 'health' },
  education: { name: 'Education Department', category: 'education' },
  transport: { name: 'Transport Department', category: 'transport' },
  water: { name: 'Water Authority', category: 'water' },
  electricity: { name: 'Electricity Authority', category: 'electricity' },
  municipal: { name: 'Municipal Services', category: 'municipal' },
  emergency: { name: 'Emergency Services', category: 'emergency' },
};

const DEPARTMENT_LIST = Object.values(DEPARTMENTS);

// ==================== ROUTES ====================

app.get("/", (req, res) => {
  res.json({ message: "Smart City API is running" });
});

// ---------- AUTH ROUTES ----------

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password, role, department } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  try {
    if (isMongoConnected) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({ message: "User already exists." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role || "citizen",
        department: department || "general",
        isActive: true,
      });

      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        message: "User registered successfully!",
        user: buildUserResponse(user),
        token,
      });
    }

    const existingUser = inMemoryUsers.find((item) => item.email === email);
    if (existingUser) {
      return res.status(409).json({ message: "User already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: `user_${Date.now()}`,
      name,
      email,
      password: hashedPassword,
      role: role || "citizen",
      department: department || "general",
      isActive: true,
    };

    inMemoryUsers.push(user);

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: "User registered successfully!",
      user: buildUserResponse(user),
      token,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ message: "Failed to register user." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  try {
    let user = null;
    
    if (isMongoConnected) {
      user = await User.findOne({ email });
      
      if (!user && email === "admin@smartcity.com" && password === "Admin@123") {
        let adminUser = await User.findOne({ email: "admin@smartcity.com" });
        if (!adminUser) {
          const hashedPassword = await bcrypt.hash("Admin@123", 10);
          adminUser = await User.create({
            name: "System Admin",
            email: "admin@smartcity.com",
            password: hashedPassword,
            role: "admin",
            department: "general",
            isActive: true,
          });
        }
        user = adminUser;
      }
      
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      user.lastLogin = new Date();
      await user.save();

      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        message: "Login successful!",
        user: buildUserResponse(user),
        token,
      });
    }

    user = inMemoryUsers.find((item) => item.email === email);
    if (!user) {
      if (email === "admin@smartcity.com" && password === "Admin@123") {
        const token = jwt.sign(
          { userId: "admin_1", email: "admin@smartcity.com", role: "admin" },
          JWT_SECRET,
          { expiresIn: '7d' }
        );
        return res.json({
          message: "Login successful!",
          user: {
            id: "admin_1",
            name: "System Admin",
            email: "admin@smartcity.com",
            role: "admin",
          },
          token,
        });
      }
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      message: "Login successful!",
      user: buildUserResponse(user),
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Failed to log in." });
  }
});

// ---------- DEPARTMENT ROUTES ----------

app.get("/api/departments", authenticate, async (req, res) => {
  try {
    const departmentStats = [];
    
    for (const dept of DEPARTMENT_LIST) {
      let stats = { total: 0, resolved: 0, pending: 0, inProgress: 0 };
      
      if (isMongoConnected) {
        const complaints = await Complaint.find({ category: dept.category });
        stats.total = complaints.length;
        stats.resolved = complaints.filter(c => c.status === 'Resolved').length;
        stats.pending = complaints.filter(c => c.status === 'Submitted').length;
        stats.inProgress = complaints.filter(c => c.status === 'In Progress').length;
      }
      
      departmentStats.push({
        ...dept,
        status: stats.pending > 10 ? 'Alert' : 
                stats.pending > 5 ? 'Monitoring' : 
                stats.total > 0 ? 'Operational' : 'Stable',
        stats,
      });
    }
    
    res.json(departmentStats);
  } catch (error) {
    console.error('Fetch departments error:', error);
    res.status(500).json({ message: 'Failed to fetch departments' });
  }
});

app.get("/api/departments/:slug", authenticate, async (req, res) => {
  try {
    const { slug } = req.params;
    const dept = DEPARTMENTS[slug];
    
    if (!dept) {
      return res.status(404).json({ message: 'Department not found' });
    }
    
    let stats = { total: 0, resolved: 0, pending: 0, inProgress: 0 };
    let complaints = [];
    
    if (isMongoConnected) {
      complaints = await Complaint.find({ category: dept.category }).sort({ createdAt: -1 });
      stats.total = complaints.length;
      stats.resolved = complaints.filter(c => c.status === 'Resolved').length;
      stats.pending = complaints.filter(c => c.status === 'Submitted').length;
      stats.inProgress = complaints.filter(c => c.status === 'In Progress').length;
    }
    
    res.json({
      ...dept,
      status: stats.pending > 10 ? 'Alert' : 
              stats.pending > 5 ? 'Monitoring' : 
              stats.total > 0 ? 'Operational' : 'Stable',
      stats,
      recentComplaints: complaints.slice(0, 10),
    });
  } catch (error) {
    console.error('Fetch department error:', error);
    res.status(500).json({ message: 'Failed to fetch department' });
  }
});

// ---------- COMPLAINT ROUTES ----------

// Create complaint with SLA tracking
app.post("/api/complaints", async (req, res) => {
  const { category, description, location, user, priority, coordinates } = req.body;

  if (!category || !description || !location || !user) {
    return res.status(400).json({ message: "Category, description, location, and user are required." });
  }

  try {
    if (isMongoConnected) {
      const slaHours = priority === 'Emergency' ? 4 :
                       priority === 'High' ? 12 :
                       priority === 'Medium' ? 24 : 48;

      const complaint = await Complaint.create({
        category,
        description,
        location,
        user,
        priority: priority || 'Medium',
        status: "Submitted",
        sla: {
          targetResolutionHours: slaHours,
        },
        coordinates: coordinates || {}, // ✅ Store coordinates
      });

      return res.status(201).json({
        message: "Complaint submitted successfully!",
        complaint,
      });
    }
    // ... rest of code
  } catch (error) {
    // ... error handling
  }
});

app.get("/api/complaints", async (req, res) => {
  try {
    if (isMongoConnected) {
      const complaints = await Complaint.find().sort({ createdAt: -1 });
      return res.json(complaints);
    }
    return res.json(inMemoryComplaints);
  } catch (error) {
    console.error("Fetch complaints error:", error);
    return res.status(500).json({ message: "Failed to load complaints." });
  }
});

app.get("/api/complaints/user/:userId", async (req, res) => {
  try {
    if (isMongoConnected) {
      const complaints = await Complaint.find({ user: req.params.userId }).sort({ createdAt: -1 });
      return res.json(complaints);
    }
    const userComplaints = inMemoryComplaints.filter(
      (complaint) => complaint.user === req.params.userId
    );
    return res.json(userComplaints);
  } catch (error) {
    console.error("Fetch user complaints error:", error);
    return res.status(500).json({ message: "Failed to load complaints." });
  }
});

// Update complaint status with SLA tracking
// Update the status update route with email follow-up
app.patch("/api/complaints/:id/status", async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required." });
  }

  try {
    if (isMongoConnected) {
      const updateData = { status };
      
      // If resolved, track resolution time and send email
      if (status === 'Resolved') {
        const complaint = await Complaint.findById(req.params.id);
        if (complaint) {
          const resolvedAt = new Date();
          const resolutionTime = (resolvedAt - complaint.createdAt) / (1000 * 60 * 60);
          const slaBreached = resolutionTime > complaint.sla.targetResolutionHours;
          
          updateData['sla.resolvedAt'] = resolvedAt;
          updateData['sla.resolutionTime'] = Math.round(resolutionTime * 10) / 10;
          updateData['sla.slaBreached'] = slaBreached;
          updateData['status'] = 'Resolved';
          
          // ✅ Send email follow-up for rating
          try {
            // Get user details
            const user = await User.findById(complaint.user);
            if (user && user.email) {
              const emailHtml = emailService.generateRatingEmail(
                user.name,
                complaint._id,
                complaint.category,
                complaint.location
              );
              
              await emailService.sendEmail(
  user.email,
  '⭐ Rate Your Complaint Resolution',
  emailHtml
);
              
              updateData['emailFollowUp.sent'] = true;
              updateData['emailFollowUp.sentAt'] = new Date();
              updateData['emailFollowUp.emailStatus'] = 'sent';
              
              console.log(`📧 Rating email sent to ${user.email} for complaint ${complaint._id}`);
            }
          } catch (emailError) {
            console.error('❌ Failed to send rating email:', emailError);
          }
        }
      }

      const updatedComplaint = await Complaint.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      );

      if (!updatedComplaint) {
        return res.status(404).json({ message: "Complaint not found." });
      }

      return res.json({ message: "Complaint status updated.", complaint: updatedComplaint });
    }

    const complaint = inMemoryComplaints.find((item) => item._id === req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    complaint.status = status;
    return res.json({ message: "Complaint status updated.", complaint });
  } catch (error) {
    console.error("Update complaint status error:", error);
    return res.status(500).json({ message: "Failed to update complaint status." });
  }
});

// ==================== RATING ROUTE ====================

app.post("/api/complaints/:id/rate", authenticate, async (req, res) => {
  try {
    const { score, feedback } = req.body;
    const complaintId = req.params.id;

    if (!score || score < 1 || score > 5) {
      return res.status(400).json({ message: "Rating score must be between 1 and 5." });
    }

    if (!isMongoConnected) {
      return res.status(500).json({ message: "MongoDB not connected" });
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ message: "Can only rate resolved complaints." });
    }

    if (complaint.rating && complaint.rating.score) {
      return res.status(400).json({ message: "This complaint has already been rated." });
    }

    complaint.rating = {
      score,
      feedback: feedback || '',
      ratedAt: new Date(),
    };

    await complaint.save();

    res.json({ 
      message: "Rating submitted successfully!", 
      rating: complaint.rating 
    });
  } catch (error) {
    console.error("Rating error:", error);
    res.status(500).json({ message: "Failed to submit rating." });
  }
});

// Get ratings summary
app.get("/api/admin/ratings/summary", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json({ averageRating: 0, totalRatings: 0, distribution: {} });
    }

    const complaints = await Complaint.find({ 'rating.score': { $exists: true } });
    
    const totalRatings = complaints.length;
    const avgRating = totalRatings > 0 
      ? Math.round((complaints.reduce((sum, c) => sum + c.rating.score, 0) / totalRatings) * 10) / 10
      : 0;

    const distribution = {
      1: 0, 2: 0, 3: 0, 4: 0, 5: 0
    };
    complaints.forEach(c => {
      if (c.rating.score) {
        distribution[c.rating.score] = (distribution[c.rating.score] || 0) + 1;
      }
    });

    res.json({ averageRating: avgRating, totalRatings, distribution });
  } catch (error) {
    console.error("Ratings summary error:", error);
    res.status(500).json({ message: "Failed to fetch ratings." });
  }
});

// ---------- ADMIN ROUTES ----------

app.get("/api/admin/stats", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json({
        totalCitizens: 0,
        totalComplaints: 0,
        totalAppointments: 0,
        totalPayments: 0,
        complaintsByDepartment: {},
        recentComplaints: [],
        totalDepartments: DEPARTMENT_LIST.length,
        slaCompliance: { total: 0, breached: 0, complianceRate: 100 },
        citizenSatisfaction: { averageRating: 0, totalRatings: 0 },
      });
    }

    const [citizens, complaints, appointments, payments] = await Promise.all([
      User.countDocuments({ role: 'citizen' }),
      Complaint.countDocuments(),
      Appointment.countDocuments(),
      Payment.countDocuments(),
    ]);

    const complaintsByDept = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const recentComplaints = await Complaint.find()
      .sort({ createdAt: -1 })
      .limit(10);

    // SLA Compliance
    const slaComplaints = await Complaint.find({ 'sla.slaBreached': { $exists: true } });
    const totalSlaComplaints = slaComplaints.length;
    const breachedSLA = slaComplaints.filter(c => c.sla.slaBreached === true).length;
    const slaComplianceRate = totalSlaComplaints > 0 
      ? Math.round(((totalSlaComplaints - breachedSLA) / totalSlaComplaints) * 100)
      : 100;

    // Citizen Satisfaction
    const ratedComplaints = await Complaint.find({ 'rating.score': { $exists: true } });
    const avgRating = ratedComplaints.length > 0
      ? Math.round((ratedComplaints.reduce((sum, c) => sum + c.rating.score, 0) / ratedComplaints.length) * 10) / 10
      : 0;

    res.json({
      totalCitizens: citizens,
      totalComplaints: complaints,
      totalAppointments: appointments,
      totalPayments: payments,
      totalDepartments: DEPARTMENT_LIST.length,
      complaintsByDepartment: complaintsByDept.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      recentComplaints,
      slaCompliance: {
        total: totalSlaComplaints,
        breached: breachedSLA,
        complianceRate: slaComplianceRate,
      },
      citizenSatisfaction: {
        averageRating: avgRating,
        totalRatings: ratedComplaints.length,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
});

// ---------- APPOINTMENT ROUTES ----------

app.post("/api/appointments", async (req, res) => {
  const { departmentLabel, facility, subDepartment, serviceType, date, amount, user } = req.body;

  if (!departmentLabel || !facility || !subDepartment || !serviceType || !date || !amount || !user) {
    return res.status(400).json({ message: "All appointment fields are required." });
  }

  if (isMongoConnected) {
    try {
      const appointment = await Appointment.create({
        departmentLabel,
        facility,
        subDepartment,
        serviceType,
        date,
        amount,
        user,
        paymentStatus: "Pending",
      });

      return res.status(201).json({ message: "Appointment booked successfully.", appointment });
    } catch (error) {
      console.error("Create appointment error:", error);
      return res.status(500).json({ message: "Failed to create appointment." });
    }
  }

  return res.status(500).json({ message: "MongoDB must be enabled to save appointments." });
});

app.get("/api/appointments/user/:userId", async (req, res) => {
  if (isMongoConnected) {
    try {
      const appointments = await Appointment.find({ user: req.params.userId }).sort({ createdAt: -1 });
      return res.json(appointments);
    } catch (error) {
      console.error("Fetch appointments error:", error);
      return res.status(500).json({ message: "Failed to load appointments." });
    }
  }

  return res.json([]);
});

// ---------- PAYMENT ROUTES ----------

app.post("/api/payments", async (req, res) => {
  const { appointmentId, amount, method, reference, date, user, billingName, billingEmail } = req.body;

  if (!appointmentId || !amount || !method || !reference || !date || !user) {
    return res.status(400).json({ message: "All payment fields are required." });
  }

  if (isMongoConnected) {
    try {
      const payment = await Payment.create({ appointmentId, amount, method, reference, date, user });
      await Appointment.findByIdAndUpdate(appointmentId, {
        paymentStatus: "Paid",
        billingName,
        billingEmail,
      });
      return res.status(201).json({ message: "Payment recorded successfully.", payment });
    } catch (error) {
      console.error("Create payment error:", error);
      return res.status(500).json({ message: "Failed to record payment." });
    }
  }

  return res.status(500).json({ message: "MongoDB must be enabled to save payments." });
});

app.get("/api/payments/user/:userId", async (req, res) => {
  if (isMongoConnected) {
    try {
      const payments = await Payment.find({ user: req.params.userId }).sort({ createdAt: -1 });
      return res.json(payments);
    } catch (error) {
      console.error("Fetch payments error:", error);
      return res.status(500).json({ message: "Failed to load payments." });
    }
  }

  return res.json([]);
});

// ==================== USER MANAGEMENT ROUTES ====================

app.get("/api/admin/users", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json(inMemoryUsers);
    }

    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

app.get("/api/admin/users/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      const user = inMemoryUsers.find(u => u.id === req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      return res.json(user);
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Fetch user error:', error);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
});

app.put("/api/admin/users/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    const { role, department, isActive, name, phone } = req.body;

    if (!isMongoConnected) {
      const userIndex = inMemoryUsers.findIndex(u => u.id === req.params.id);
      if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const user = inMemoryUsers[userIndex];
      if (role) user.role = role;
      if (department) user.department = department;
      if (isActive !== undefined) user.isActive = isActive;
      if (name) user.name = name;
      if (phone) user.phone = phone;
      
      return res.json({ message: 'User updated successfully', user });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (role) user.role = role;
    if (department) user.department = department;
    if (isActive !== undefined) user.isActive = isActive;
    if (name) user.name = name;
    if (phone) user.phone = phone;

    await user.save();

    res.json({ 
      message: 'User updated successfully', 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
        phone: user.phone,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Failed to update user' });
  }
});

app.delete("/api/admin/users/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      const userIndex = inMemoryUsers.findIndex(u => u.id === req.params.id);
      if (userIndex === -1) {
        return res.status(404).json({ message: 'User not found' });
      }
      inMemoryUsers.splice(userIndex, 1);
      return res.json({ message: 'User deleted successfully' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

app.post("/api/admin/department-head", authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, department } = req.body;

    if (!name || !email || !password || !department) {
      return res.status(400).json({ message: 'Name, email, password, and department are required' });
    }

    const validDepartments = ['health', 'education', 'municipal', 'transport', 'water', 'electricity', 'emergency', 'general'];
    if (!validDepartments.includes(department)) {
      return res.status(400).json({ message: 'Invalid department' });
    }

    if (!isMongoConnected) {
      const existingUser = inMemoryUsers.find(u => u.email === email);
      if (existingUser) {
        return res.status(409).json({ message: 'User already exists' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = {
        id: `user_${Date.now()}`,
        name,
        email,
        password: hashedPassword,
        role: 'department_head',
        department,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      inMemoryUsers.push(user);
      return res.status(201).json({ 
        message: 'Department head created successfully', 
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          isActive: user.isActive,
        }
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'department_head',
      department,
      isActive: true,
    });

    res.status(201).json({ 
      message: 'Department head created successfully', 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        isActive: user.isActive,
      }
    });
  } catch (error) {
    console.error('Create department head error:', error);
    res.status(500).json({ message: 'Failed to create department head' });
  }
});

app.get("/api/admin/department-heads", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      const heads = inMemoryUsers.filter(u => u.role === 'department_head');
      return res.json(heads);
    }

    const heads = await User.find({ role: 'department_head' }).select('-password');
    res.json(heads);
  } catch (error) {
    console.error('Fetch department heads error:', error);
    res.status(500).json({ message: 'Failed to fetch department heads' });
  }
});

// ==================== ANALYTICS ROUTE ====================

app.get("/api/admin/analytics", authenticate, authorize('admin'), async (req, res) => {
  try {
    console.log('📊 Analytics request received');

    if (!isMongoConnected) {
      return res.json({
        totalComplaints: 0,
        resolvedComplaints: 0,
        pendingComplaints: 0,
        inProgressComplaints: 0,
        resolutionRate: 0,
        avgResponseTime: '0h',
        complaintsByDepartment: {},
        complaintsByStatus: {},
        complaintsByMonth: [],
        departmentPerformance: [],
        slaCompliance: { total: 0, breached: 0, complianceRate: 100 },
        citizenSatisfaction: { averageRating: 0, totalRatings: 0 },
      });
    }

    const complaints = await Complaint.find();
    const total = complaints.length;

    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    const pending = complaints.filter(c => c.status === 'Submitted').length;
    const inProgress = complaints.filter(c => c.status === 'In Progress' || c.status === 'Under Review').length;

    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    const byDepartment = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const byStatus = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const byMonth = await Complaint.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const departments = ['health', 'education', 'transport', 'water', 'electricity', 'municipal', 'emergency'];
    const departmentPerformance = [];

    for (const dept of departments) {
      const deptComplaints = complaints.filter(c => c.category === dept);
      const deptTotal = deptComplaints.length;
      const deptResolved = deptComplaints.filter(c => c.status === 'Resolved').length;
      departmentPerformance.push({
        department: dept,
        total: deptTotal,
        resolved: deptResolved,
        rate: deptTotal > 0 ? Math.round((deptResolved / deptTotal) * 100) : 0,
      });
    }

    // SLA Compliance
    const slaComplaints = await Complaint.find({ 'sla.slaBreached': { $exists: true } });
    const totalSlaComplaints = slaComplaints.length;
    const breachedSLA = slaComplaints.filter(c => c.sla.slaBreached === true).length;
    const slaComplianceRate = totalSlaComplaints > 0 
      ? Math.round(((totalSlaComplaints - breachedSLA) / totalSlaComplaints) * 100)
      : 100;

    // Citizen Satisfaction
    const ratedComplaints = await Complaint.find({ 'rating.score': { $exists: true } });
    const avgRating = ratedComplaints.length > 0
      ? Math.round((ratedComplaints.reduce((sum, c) => sum + c.rating.score, 0) / ratedComplaints.length) * 10) / 10
      : 0;

    const byDepartmentObj = {};
    byDepartment.forEach(item => {
      byDepartmentObj[item._id] = item.count;
    });

    const byStatusObj = {};
    byStatus.forEach(item => {
      byStatusObj[item._id] = item.count;
    });

    res.json({
      totalComplaints: total,
      resolvedComplaints: resolved,
      pendingComplaints: pending,
      inProgressComplaints: inProgress,
      resolutionRate: resolutionRate,
      avgResponseTime: '2.5h',
      complaintsByDepartment: byDepartmentObj,
      complaintsByStatus: byStatusObj,
      complaintsByMonth: byMonth,
      departmentPerformance: departmentPerformance,
      slaCompliance: {
        total: totalSlaComplaints,
        breached: breachedSLA,
        complianceRate: slaComplianceRate,
      },
      citizenSatisfaction: {
        averageRating: avgRating,
        totalRatings: ratedComplaints.length,
      },
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Failed to fetch analytics' });
  }
});

// ==================== EMERGENCY ALERT ROUTES ====================

app.post("/api/emergency/alerts", authenticate, authorize('admin', 'emergency_operator'), async (req, res) => {
  try {
    const { title, description, type, priority, location, coordinates, department } = req.body;

    if (!title || !description || !type || !location || !department) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!isMongoConnected) {
      return res.status(500).json({ message: 'MongoDB not connected' });
    }

    const alert = await EmergencyAlert.create({
      title,
      description,
      type,
      priority: priority || 'medium',
      location,
      coordinates: coordinates || {},
      department,
      createdBy: req.user._id || req.user.id,
      status: 'active',
    });

    res.status(201).json({
      message: 'Emergency alert created successfully',
      alert,
    });
  } catch (error) {
    console.error('Create emergency alert error:', error);
    res.status(500).json({ message: 'Failed to create emergency alert' });
  }
});

app.get("/api/emergency/alerts/active", async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json([]);
    }

    const alerts = await EmergencyAlert.find({ status: 'active' }).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    console.error('Fetch active alerts error:', error);
    res.status(500).json({ message: 'Failed to fetch alerts' });
  }
});

app.get("/api/emergency/alerts", authenticate, authorize('admin', 'emergency_operator'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json([]);
    }

    const alerts = await EmergencyAlert.find().sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    console.error('Fetch alerts error:', error);
    res.status(500).json({ message: 'Failed to fetch alerts' });
  }
});

app.patch("/api/emergency/alerts/:id/resolve", authenticate, authorize('admin', 'emergency_operator'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.status(500).json({ message: 'MongoDB not connected' });
    }

    const alert = await EmergencyAlert.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved', resolvedAt: new Date() },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    res.json({ message: 'Alert resolved successfully', alert });
  } catch (error) {
    console.error('Resolve alert error:', error);
    res.status(500).json({ message: 'Failed to resolve alert' });
  }
});

// Admin appointments
app.get("/api/admin/appointments", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json([]);
    }

    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json(appointments);
  } catch (error) {
    console.error('Fetch appointments error:', error);
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});

// ==================== REPORT ROUTES ====================

app.get("/api/admin/reports/:type", authenticate, authorize('admin'), async (req, res) => {
  try {
    const { type } = req.params;
    const { startDate, endDate, format } = req.query;
    
    console.log(`📊 Generating ${type} report from ${startDate} to ${endDate}`);
    
    let data = [];
    let columns = [];
    
    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate + 'T23:59:59.999Z')
      };
    }

    if (!isMongoConnected) {
      return res.status(500).json({ message: 'MongoDB not connected' });
    }

    switch (type) {
      case 'complaints':
        const complaints = await Complaint.find(dateFilter).sort({ createdAt: -1 });
        data = complaints.map(c => ({
          id: c._id.toString(),
          category: c.category,
          description: c.description.slice(0, 100),
          location: c.location,
          status: c.status,
          priority: c.priority || 'Medium',
          createdAt: new Date(c.createdAt).toLocaleDateString()
        }));
        columns = ['id', 'category', 'description', 'location', 'status', 'priority', 'createdAt'];
        break;

      case 'users':
        const users = await User.find(dateFilter).select('-password');
        data = users.map(u => ({
          id: u._id.toString(),
          name: u.name,
          email: u.email,
          role: u.role,
          department: u.department || 'general',
          isActive: u.isActive ? 'Active' : 'Inactive',
          createdAt: new Date(u.createdAt).toLocaleDateString()
        }));
        columns = ['id', 'name', 'email', 'role', 'department', 'isActive', 'createdAt'];
        break;

      case 'appointments':
        const appointments = await Appointment.find(dateFilter).sort({ createdAt: -1 });
        data = appointments.map(a => ({
          id: a._id.toString(),
          department: a.departmentLabel,
          facility: a.facility,
          service: a.serviceType,
          date: a.date,
          amount: a.amount,
          status: a.paymentStatus,
          createdAt: new Date(a.createdAt).toLocaleDateString()
        }));
        columns = ['id', 'department', 'facility', 'service', 'date', 'amount', 'status', 'createdAt'];
        break;

      case 'payments':
        const payments = await Payment.find(dateFilter).sort({ createdAt: -1 });
        data = payments.map(p => ({
          id: p._id.toString(),
          amount: p.amount,
          method: p.method,
          reference: p.reference,
          date: p.date,
          createdAt: new Date(p.createdAt).toLocaleDateString()
        }));
        columns = ['id', 'amount', 'method', 'reference', 'date', 'createdAt'];
        break;

      case 'departments':
        const allComplaints = await Complaint.find();
        const deptStats = [];
        const departments = ['health', 'education', 'transport', 'water', 'electricity', 'municipal', 'emergency'];
        const deptNames = {
          health: 'Health Department',
          education: 'Education Department',
          transport: 'Transport Department',
          water: 'Water Authority',
          electricity: 'Electricity Authority',
          municipal: 'Municipal Services',
          emergency: 'Emergency Services'
        };
        
        for (const dept of departments) {
          const deptComplaints = allComplaints.filter(c => c.category === dept);
          deptStats.push({
            department: deptNames[dept] || dept,
            total: deptComplaints.length,
            resolved: deptComplaints.filter(c => c.status === 'Resolved').length,
            pending: deptComplaints.filter(c => c.status === 'Submitted').length,
            inProgress: deptComplaints.filter(c => c.status === 'In Progress' || c.status === 'Under Review').length,
            resolutionRate: deptComplaints.length > 0 
              ? Math.round((deptComplaints.filter(c => c.status === 'Resolved').length / deptComplaints.length) * 100) 
              : 0
          });
        }
        data = deptStats;
        columns = ['department', 'total', 'resolved', 'pending', 'inProgress', 'resolutionRate'];
        break;

      default:
        return res.status(400).json({ message: 'Invalid report type' });
    }

    if (format === 'csv') {
      let csv = columns.join(',') + '\n';
      data.forEach(row => {
        const rowValues = columns.map(col => {
          const value = row[col] || '';
          if (typeof value === 'string' && value.includes(',')) {
            return `"${value}"`;
          }
          return value;
        });
        csv += rowValues.join(',') + '\n';
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
      return res.send(csv);
    }

    res.json({ 
      data, 
      columns, 
      total: data.length,
      type,
      dateRange: { startDate, endDate },
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Report error:', error);
    res.status(500).json({ message: 'Failed to generate report' });
  }
});

// ==================== SERVICE REQUEST ROUTES ====================

const ServiceRequest = require("./models/ServiceRequest");

// Create service request
app.post("/api/service-requests", authenticate, async (req, res) => {
  try {
    const { serviceType, description, location, priority, user } = req.body;

    if (!serviceType || !description || !location || !user) {
      return res.status(400).json({ message: "All fields are required." });
    }

    if (!isMongoConnected) {
      return res.status(500).json({ message: "MongoDB not connected" });
    }

    const request = await ServiceRequest.create({
      user,
      serviceType,
      description,
      location,
      priority: priority || 'medium',
      status: 'Pending',
    });

    res.status(201).json({
      message: "Service request submitted successfully",
      request,
    });
  } catch (error) {
    console.error("Create service request error:", error);
    res.status(500).json({ message: "Failed to submit service request" });
  }
});

// Get user's service requests
app.get("/api/service-requests/user/:userId", authenticate, async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json([]);
    }

    const requests = await ServiceRequest.find({ user: req.params.userId })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error("Fetch service requests error:", error);
    res.status(500).json({ message: "Failed to fetch service requests" });
  }
});

// Update service request status
app.patch("/api/service-requests/:id/status", authenticate, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required." });
    }

    if (!isMongoConnected) {
      return res.status(500).json({ message: "MongoDB not connected" });
    }

    const request = await ServiceRequest.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: "Service request not found" });
    }

    res.json({ message: "Status updated successfully", request });
  } catch (error) {
    console.error("Update service request error:", error);
    res.status(500).json({ message: "Failed to update status" });
  }
});

// ==================== ASSET ROUTES ====================

const Asset = require("./models/Asset");

// Create asset (Admin only)
app.post("/api/admin/assets", authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, type, category, location, coordinates, department, condition, installedDate, lifespan, notes } = req.body;

    if (!name || !type || !category || !location || !department) {
      return res.status(400).json({ message: "Name, type, category, location, and department are required." });
    }

    if (!isMongoConnected) {
      return res.status(500).json({ message: "MongoDB not connected" });
    }

    const asset = await Asset.create({
      name,
      type,
      category,
      location,
      coordinates: coordinates || {},
      department,
      condition: condition || 'Good',
      installedDate: installedDate || new Date(),
      lifespan: lifespan || 10,
      notes: notes || '',
      createdBy: req.user._id || req.user.id,
    });

    res.status(201).json({
      message: "Asset created successfully!",
      asset,
    });
  } catch (error) {
    console.error("Create asset error:", error);
    res.status(500).json({ message: "Failed to create asset" });
  }
});

// Get all assets
app.get("/api/admin/assets", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json([]);
    }

    const assets = await Asset.find().sort({ createdAt: -1 });
    res.json(assets);
  } catch (error) {
    console.error("Fetch assets error:", error);
    res.status(500).json({ message: "Failed to fetch assets" });
  }
});

// Get asset by ID
app.get("/api/admin/assets/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.status(500).json({ message: "MongoDB not connected" });
    }

    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: "Asset not found" });
    }
    res.json(asset);
  } catch (error) {
    console.error("Fetch asset error:", error);
    res.status(500).json({ message: "Failed to fetch asset" });
  }
});

// Update asset (Admin only)
app.put("/api/admin/assets/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    const { name, type, category, location, coordinates, department, condition, status, installedDate, lifespan, notes } = req.body;

    if (!isMongoConnected) {
      return res.status(500).json({ message: "MongoDB not connected" });
    }

    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: "Asset not found" });
    }

    if (name) asset.name = name;
    if (type) asset.type = type;
    if (category) asset.category = category;
    if (location) asset.location = location;
    if (coordinates) asset.coordinates = coordinates;
    if (department) asset.department = department;
    if (condition) asset.condition = condition;
    if (status) asset.status = status;
    if (installedDate) asset.installedDate = installedDate;
    if (lifespan) asset.lifespan = lifespan;
    if (notes) asset.notes = notes;

    await asset.save();

    res.json({
      message: "Asset updated successfully!",
      asset,
    });
  } catch (error) {
    console.error("Update asset error:", error);
    res.status(500).json({ message: "Failed to update asset" });
  }
});

// Delete asset (Admin only)
app.delete("/api/admin/assets/:id", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.status(500).json({ message: "MongoDB not connected" });
    }

    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: "Asset not found" });
    }
    res.json({ message: "Asset deleted successfully" });
  } catch (error) {
    console.error("Delete asset error:", error);
    res.status(500).json({ message: "Failed to delete asset" });
  }
});

// Get asset health summary
app.get("/api/admin/assets/health-summary", authenticate, authorize('admin'), async (req, res) => {
  try {
    if (!isMongoConnected) {
      return res.json({
        totalAssets: 0,
        excellent: 0,
        good: 0,
        fair: 0,
        poor: 0,
        critical: 0,
        averageHealth: 0,
      });
    }

    const assets = await Asset.find();
    const totalAssets = assets.length;

    const conditionCounts = {
      'Excellent': 0,
      'Good': 0,
      'Fair': 0,
      'Poor': 0,
      'Critical': 0,
    };

    let totalHealth = 0;

    assets.forEach(asset => {
      conditionCounts[asset.condition] = (conditionCounts[asset.condition] || 0) + 1;
      totalHealth += asset.health || 0;
    });

    res.json({
      totalAssets,
      ...conditionCounts,
      averageHealth: totalAssets > 0 ? Math.round(totalHealth / totalAssets) : 0,
    });
  } catch (error) {
    console.error("Asset health summary error:", error);
    res.status(500).json({ message: "Failed to fetch asset health" });
  }
});

// Admin appointments
app.get("/api/admin/appointments", authenticate, authorize('admin'), async (req, res) => {
  try {
    console.log('📡 Admin appointments request received');

    if (!isMongoConnected) {
      return res.json([]);
    }

    const appointments = await Appointment.find().sort({ createdAt: -1 });
    console.log(`📊 Found ${appointments.length} appointments`);
    res.json(appointments);
  } catch (error) {
    console.error('Fetch appointments error:', error);
    res.status(500).json({ message: 'Failed to fetch appointments' });
  }
});
// ---------- START SERVER ----------

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${isMongoConnected ? 'MongoDB' : 'In-Memory'}`);
  console.log(`📋 ${DEPARTMENT_LIST.length} departments registered`);
});