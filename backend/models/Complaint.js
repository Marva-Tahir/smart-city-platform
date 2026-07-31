const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  user: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Submitted', 'Under Review', 'In Progress', 'Resolved'],
    default: 'Submitted',
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Emergency'],
    default: 'Medium',
  },
  // ✅ SLA Tracking Fields
  sla: {
    targetResolutionHours: {
      type: Number,
      default: 48, // Default SLA: 48 hours
    },
    resolvedAt: {
      type: Date,
    },
    slaBreached: {
      type: Boolean,
      default: false,
    },
    resolutionTime: {
      type: Number, // in hours
    },
  },
  // ✅ Rating Fields
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5,
    },
    feedback: {
      type: String,
    },
    ratedAt: {
      type: Date,
    },
  },
  // ✅ Email Follow-up Tracking Fields
  emailFollowUp: {
    sent: {
      type: Boolean,
      default: false,
    },
    sentAt: {
      type: Date,
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
    reminderSentAt: {
      type: Date,
    },
    emailStatus: {
      type: String,
      enum: ['pending', 'sent', 'opened', 'rated'],
      default: 'pending',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Virtual: Check if SLA was breached
complaintSchema.virtual('isSlaBreached').get(function() {
  if (this.status === 'Resolved' && this.sla.resolvedAt) {
    const resolutionHours = (this.sla.resolvedAt - this.createdAt) / (1000 * 60 * 60);
    return resolutionHours > this.sla.targetResolutionHours;
  }
  return false;
});

module.exports = mongoose.model('Complaint', complaintSchema);