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
  // ✅ Add coordinates field
  coordinates: {
    lat: Number,
    lng: Number,
  },
  placeName: {
    type: String,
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
  sla: {
    targetResolutionHours: {
      type: Number,
      default: 48,
    },
    resolvedAt: {
      type: Date,
    },
    slaBreached: {
      type: Boolean,
      default: false,
    },
    resolutionTime: {
      type: Number,
    },
  },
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

module.exports = mongoose.model('Complaint', complaintSchema);