const mongoose = require('mongoose');

const journalSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000
  },
  mood: {
    type: String,
    enum: ['very-happy', 'happy', 'neutral', 'sad', 'very-sad', 'anxious', 'stressed', 'excited'],
    required: true
  },
  isAnonymous: {
    type: Boolean,
    default: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  category: {
    type: String,
    enum: ['general', 'academic', 'personal', 'relationships', 'health', 'future', 'gratitude'],
    default: 'general'
  },
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    type: {
      type: String,
      enum: ['heart', 'hug', 'support', 'understand', 'pray']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: {
      type: String,
      required: true,
      maxlength: 500
    },
    isAnonymous: {
      type: Boolean,
      default: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isFlagged: {
    type: Boolean,
    default: false
  },
  flagReason: {
    type: String,
    enum: ['inappropriate', 'spam', 'harassment', 'crisis', 'other'],
    default: undefined
  },
  flaggedBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isModerated: {
    type: Boolean,
    default: false
  },
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  moderationAction: {
    type: String,
    enum: ['approved', 'hidden', 'deleted'],
    default: undefined
  },
  crisisLevel: {
    type: String,
    enum: ['none', 'low', 'medium', 'high', 'critical'],
    default: 'none'
  },
  aiAnalysis: {
    sentiment: {
      type: String,
      enum: ['positive', 'negative', 'neutral', 'mixed']
    },
    keywords: [String],
    riskScore: {
      type: Number,
      min: 0,
      max: 100
    },
    suggestions: [String]
  },
  location: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: [Number] // [longitude, latitude]
  },
  weather: {
    condition: String,
    temperature: Number
  },
  activities: [{
    type: String,
    enum: ['study', 'exercise', 'social', 'work', 'rest', 'hobby', 'family', 'other']
  }],
  sleepHours: {
    type: Number,
    min: 0,
    max: 24
  },
  stressLevel: {
    type: Number,
    min: 1,
    max: 10
  }
}, {
  timestamps: true
});

// Index for efficient queries
journalSchema.index({ author: 1, createdAt: -1 });
journalSchema.index({ isPublic: 1, createdAt: -1 });
journalSchema.index({ mood: 1, createdAt: -1 });
journalSchema.index({ category: 1, createdAt: -1 });
journalSchema.index({ crisisLevel: 1, createdAt: -1 });

// Virtual for reaction counts
journalSchema.virtual('reactionCounts').get(function() {
  const counts = {};
  this.reactions.forEach(reaction => {
    counts[reaction.type] = (counts[reaction.type] || 0) + 1;
  });
  return counts;
});

// Virtual for total reactions
journalSchema.virtual('totalReactions').get(function() {
  return this.reactions.length;
});

// Virtual for total comments
journalSchema.virtual('totalComments').get(function() {
  return this.comments.length;
});

module.exports = mongoose.model('Journal', journalSchema); 