const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
  criteriaName: {
    type: String,
    required: [true, 'Criteria name is required'],
    trim: true
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: [0, 'Score cannot be negative']
  }
}, { _id: false });

const evaluationSchema = new mongoose.Schema(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Submission',
      required: [true, 'Submission ID is required']
    },
    judgeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Judge User ID is required']
    },
    hackathonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon ID is required']
    },
    scores: {
      type: [scoreSchema],
      required: [true, 'Scores list is required'],
      validate: [
        function(val) {
          return val.length > 0;
        },
        'Scores list cannot be empty'
      ]
    },
    feedback: {
      type: String,
      default: '',
      trim: true
    },
    totalScore: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// Prevent a judge from evaluating the same project submission twice
evaluationSchema.index({ submissionId: 1, judgeId: 1 }, { unique: true });
evaluationSchema.index({ hackathonId: 1 });
evaluationSchema.index({ judgeId: 1 });

/**
 * Pre-save Hook: Cache calculated sum of scores before saving document.
 */
evaluationSchema.pre('save', async function () {
  if (this.scores && this.scores.length > 0) {
    this.totalScore = this.scores.reduce((sum, item) => sum + item.score, 0);
  } else {
    this.totalScore = 0;
  }
});

const Evaluation = mongoose.model('Evaluation', evaluationSchema);
module.exports = Evaluation;
