const mongoose = require('mongoose');

// Schema for judging criteria configuration
const criteriaSchema = new mongoose.Schema({
  criteriaName: {
    type: String,
    required: [true, 'Criteria name is required'],
    trim: true
  },
  maxMarks: {
    type: Number,
    required: [true, 'Max marks for criteria is required'],
    min: [1, 'Marks must be at least 1']
  }
}, { _id: false });

const hackathonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a hackathon title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    shortDescription: {
      type: String,
      required: [true, 'Please provide a short description'],
      trim: true,
      maxlength: [300, 'Short description cannot exceed 300 characters']
    },
    fullDescription: {
      type: String,
      required: [true, 'Please provide a full description'],
      trim: true
    },
    theme: {
      type: String,
      required: [true, 'Please provide a theme'],
      trim: true
    },
    mode: {
      type: String,
      enum: ['Online', 'Offline'],
      required: [true, 'Please specify the mode (Online or Offline)']
    },
    venue: {
      type: String,
      required: [
        function () {
          return this.mode === 'Offline';
        },
        'Venue is required for offline hackathons'
      ],
      default: '',
      trim: true
    },
    startDate: {
      type: Date,
      required: [true, 'Please provide a start date']
    },
    endDate: {
      type: Date,
      required: [true, 'Please provide an end date']
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Please provide a registration deadline']
    },
    submissionDeadline: {
      type: Date,
      required: [true, 'Please provide a submission deadline']
    },
    bannerImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop'
    },
    prizePool: {
      type: Number,
      required: [true, 'Please provide a prize pool amount'],
      min: [0, 'Prize pool cannot be negative']
    },
    minTeamSize: {
      type: Number,
      default: 1,
      min: [1, 'Minimum team size must be at least 1']
    },
    maxTeamSize: {
      type: Number,
      default: 4,
      min: [1, 'Maximum team size must be at least 1']
    },
    rules: {
      type: String,
      required: [true, 'Please provide rules']
    },
    eligibility: {
      type: String,
      required: [true, 'Please provide eligibility details']
    },
    judgingCriteria: {
      type: [criteriaSchema],
      default: [
        { criteriaName: 'Innovation', maxMarks: 10 },
        { criteriaName: 'Technical Complexity', maxMarks: 10 },
        { criteriaName: 'User Interface', maxMarks: 10 },
        { criteriaName: 'Functionality', maxMarks: 10 },
        { criteriaName: 'Scalability', maxMarks: 10 },
        { criteriaName: 'Documentation', maxMarks: 10 },
        { criteriaName: 'Presentation', maxMarks: 10 }
      ]
    },
    contactInformation: {
      type: String,
      required: [true, 'Please provide contact information']
    },
    status: {
      type: String,
      enum: ['Draft', 'Registration Open', 'Registration Closed', 'Ongoing', 'Judging', 'Completed', 'Cancelled'],
      default: 'Draft'
    },
    featuredStatus: {
      type: Boolean,
      default: false
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    assignedJudges: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    publishedResultStatus: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Indexes for searching and sorting performance
hackathonSchema.index({ organizer: 1 });
hackathonSchema.index({ status: 1 });
hackathonSchema.index({ featuredStatus: 1 });
hackathonSchema.index({ startDate: 1 });

/**
 * Pre-validation Hook: Auto-generates a unique URL slug from the hackathon title.
 */
hackathonSchema.pre('validate', async function () {
  if (!this.title) return;

  if (this.isModified('title') || !this.slug) {
    // Generate clean base slug (lowercase, alphanumerics and hyphens only)
    const baseSlug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s-]+/g, '-');

    let uniqueSlug = baseSlug;
    let count = 0;

    // Check for collisions and append suffix counts if duplicate is found
    while (true) {
      const existing = await mongoose.models.Hackathon.findOne({
        slug: uniqueSlug,
        _id: { $ne: this._id }
      });

      if (!existing) {
        this.slug = uniqueSlug;
        break;
      }

      count++;
      uniqueSlug = `${baseSlug}-${count}`;
    }
  }
});

const Hackathon = mongoose.model('Hackathon', hackathonSchema);
module.exports = Hackathon;
