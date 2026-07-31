const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['road', 'street_light', 'park', 'building', 'vehicle', 'water_pipeline', 'utility_equipment'],
    required: true,
  },
  category: {
    type: String,
    enum: ['infrastructure', 'transportation', 'utilities', 'public_space', 'equipment'],
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  coordinates: {
    lat: Number,
    lng: Number,
  },
  department: {
    type: String,
    enum: ['health', 'education', 'transport', 'water', 'electricity', 'municipal', 'emergency', 'general'],
    default: 'general',
  },
  status: {
    type: String,
    enum: ['Operational', 'Maintenance', 'Repair', 'Out of Service'],
    default: 'Operational',
  },
  health: {
    type: Number,
    min: 0,
    max: 100,
    default: 100,
  },
  condition: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor', 'Critical'],
    default: 'Good',
  },
  lastMaintenance: {
    type: Date,
  },
  nextMaintenance: {
    type: Date,
  },
  installedDate: {
    type: Date,
  },
  lifespan: {
    type: Number, // in years
  },
  manufacturer: {
    type: String,
  },
  model: {
    type: String,
  },
  serialNumber: {
    type: String,
  },
  notes: {
    type: String,
  },
  createdBy: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Virtual: Get asset age
assetSchema.virtual('age').get(function() {
  if (!this.installedDate) return null;
  const now = new Date();
  const diff = now - this.installedDate;
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365));
});

// Pre-save middleware to update health based on condition
assetSchema.pre('save', function(next) {
  const healthMap = {
    'Excellent': 100,
    'Good': 80,
    'Fair': 60,
    'Poor': 40,
    'Critical': 20,
  };
  if (this.condition) {
    this.health = healthMap[this.condition] || 80;
  }
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Asset', assetSchema);