const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a team name'],
      trim: true,
      minlength: [2, 'Team name must be at least 2 characters'],
      maxlength: [30, 'Team name cannot exceed 30 characters']
    },
    hackathonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: [true, 'Hackathon ID is required']
    },
    leader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Team leader is required']
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  {
    timestamps: true
  }
);

// Enforce unique team names within the scope of a single hackathon
teamSchema.index({ name: 1, hackathonId: 1 }, { unique: true });
teamSchema.index({ hackathonId: 1 });
teamSchema.index({ leader: 1 });
teamSchema.index({ members: 1 });

const Team = mongoose.model('Team', teamSchema);
module.exports = Team;
