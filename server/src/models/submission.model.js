const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    hackathonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon ID is required']
    },
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Team ID is required']
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Submitter User ID is required']
    },
    projectTitle: {
      type: String,
      required: [true, 'Please provide a project title'],
      trim: true,
      minlength: [3, 'Project title must be at least 3 characters'],
      maxlength: [100, 'Project title cannot exceed 100 characters']
    },
    projectDescription: {
      type: String,
      required: [true, 'Please provide a project description'],
      trim: true,
      minlength: [10, 'Project description must be at least 10 characters']
    },
    githubLink: {
      type: String,
      required: [true, 'Please provide a GitHub repository link'],
      trim: true
    },
    demoVideoLink: {
      type: String,
      default: '',
      trim: true
    },
    liveDemoLink: {
      type: String,
      default: '',
      trim: true
    },
    fileAttachment: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Evaluated'],
      default: 'Submitted'
    },
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Prevent a team from submitting multiple times for the same hackathon
submissionSchema.index({ teamId: 1, hackathonId: 1 }, { unique: true });
submissionSchema.index({ hackathonId: 1 });
submissionSchema.index({ status: 1 });

const Submission = mongoose.model('Submission', submissionSchema);
module.exports = Submission;
