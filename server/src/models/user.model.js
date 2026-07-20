const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
      maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false // Ensures password isn't leaked in queries by default
    },
    role: {
      type: String,
      enum: ['admin', 'organizer', 'participant', 'judge'],
      default: 'participant'
    },
    profilePicture: {
      type: String,
      default: '' // Can be updated to Cloudinary URL later
    },
    isBlocked: {
      type: Boolean,
      default: false
    },
    bookmarks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Hackathon'
      }
    ]
  },
  {
    timestamps: true // Auto-manages createdAt and updatedAt fields
  }
);

// Pre-save Hook: Hashes the password using bcryptjs before writing to the database.
userSchema.pre('save', async function () {
  // Only hash the password if it is new or modified
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Instance Method: Compares a candidate password with the hashed password in database.
 * @param {string} candidatePassword - Password input by user during login
 * @returns {Promise<boolean>} Match result
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
