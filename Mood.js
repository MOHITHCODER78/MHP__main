const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mood: {
    type: String,
    enum: ['very-happy', 'happy', 'neutral', 'sad', 'very-sad', 'anxious', 'stressed', 'excited', 'angry', 'tired'],
    required: true
  },
  intensity: {
    type: Number,
    min: 1,
    max: 10,
    default: 5
  },
  date: {
    type: Date,
    default: Date.now
  },
  timeOfDay: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'night'],
    required: true
  },
  activities: [{
    type: String,
    enum: [
      'study', 'exercise', 'social', 'work', 'rest', 'hobby', 
      'family', 'eating', 'sleeping', 'commuting', 'entertainment'
    ]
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
  },
  energyLevel: {
    type: Number,
    min: 1,
    max: 10
  },
  socialInteraction: {
    type: String,
    enum: ['none', 'minimal', 'moderate', 'high', 'excessive']
  },
  academicPressure: {
    type: Number,
    min: 1,
    max: 10
  },
  weather: {
    condition: String,
    temperature: Number,
    humidity: Number
  },
  location: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: [Number] // [longitude, latitude]
  },
  notes: {
    type: String,
    maxlength: 500
  },
  triggers: [{
    type: String,
    enum: [
      'academic', 'social', 'family', 'health', 'financial', 
      'relationship', 'work', 'environment', 'other'
    ]
  }],
  copingStrategies: [{
    type: String,
    enum: [
      'exercise', 'meditation', 'talking', 'music', 'reading',
      'gaming', 'sleeping', 'eating', 'walking', 'journaling',
      'therapy', 'medication', 'other'
    ]
  }],
  effectiveness: {
    type: Number,
    min: 1,
    max: 10
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [String],
  aiInsights: {
    pattern: String,
    suggestion: String,
    riskLevel: {
      type: String,
      enum: ['low', 'medium', 'high']
    }
  }
}, {
  timestamps: true
});

// Index for efficient queries
moodSchema.index({ user: 1, date: -1 });
moodSchema.index({ user: 1, mood: 1, date: -1 });
moodSchema.index({ date: 1, mood: 1 });

// Virtual for mood score (numeric representation)
moodSchema.virtual('moodScore').get(function() {
  const moodScores = {
    'very-happy': 10,
    'happy': 8,
    'excited': 9,
    'neutral': 5,
    'tired': 4,
    'sad': 3,
    'anxious': 2,
    'stressed': 2,
    'angry': 1,
    'very-sad': 0
  };
  return moodScores[this.mood] || 5;
});

// Virtual for day of week
moodSchema.virtual('dayOfWeek').get(function() {
  return this.date.toLocaleDateString('en-US', { weekday: 'long' });
});

// Virtual for week number
moodSchema.virtual('weekNumber').get(function() {
  const date = new Date(this.date);
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - startOfYear) / (24 * 60 * 60 * 1000));
  return Math.ceil((days + startOfYear.getDay() + 1) / 7);
});

// Static method to get mood statistics
moodSchema.statics.getMoodStats = async function(userId, startDate, endDate) {
  const stats = await this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: '$mood',
        count: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' },
        avgStressLevel: { $avg: '$stressLevel' },
        avgEnergyLevel: { $avg: '$energyLevel' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
  
  return stats;
};

// Static method to get mood trends
moodSchema.statics.getMoodTrends = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const trends = await this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$date" }
        },
        avgMoodScore: { $avg: '$moodScore' },
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);
  
  return trends;
};

module.exports = mongoose.model('Mood', moodSchema); 