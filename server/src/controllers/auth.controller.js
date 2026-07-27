const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const PasswordResetToken = require('../models/passwordResetToken.model');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * Helper: Signs JWT token
 */
const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * Helper: Formats and sets JWT HTTP-only cookie, then sends user details.
 */
const sendTokenResponse = (user, statusCode, res, message) => {
  const token = signToken(user._id, user.role);

  // Cookie options
  const cookieOptions = {
    expires: new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days (matching standard JWT config)
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Send cookie over HTTPS in production only
    sameSite: 'strict'
  };

  // Remove password from output response
  user.password = undefined;

  res.cookie('token', token, cookieOptions);

  return sendSuccess(res, message, { user }, statusCode);
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup
 * @access  Public
 */
const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 'A user with this email address already exists', [], 400);
    }

    // Create User (pre-save hook hashes password)
    const user = await User.create({
      name,
      email,
      password,
      role
    });

    return sendTokenResponse(user, 201, res, 'Account created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log in an existing user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user and explicitly select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return sendError(res, 'Invalid email or password', [], 401);
    }

    // Verify Password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', [], 401);
    }

    // Verify if account is blocked
    if (user.isBlocked) {
      return sendError(
        res,
        'Your account has been blocked. Please contact the administrator.',
        [],
        403
      );
    }

    return sendTokenResponse(user, 200, res, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log out user and clear cookie
 * @route   POST /api/auth/logout
 * @access  Public (Authenticated/Unauthenticated)
 */
const logout = (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 5000), // Expiries in 5s
    httpOnly: true
  });

  return sendSuccess(res, 'Logged out successfully');
};

/**
 * @desc    Get current logged in user details
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    // req.user has already been loaded from DB in protect middleware
    return sendSuccess(res, 'Current user loaded successfully', { user: req.user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate password reset token and "send" link
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    // Secure response: do not confirm if email exists to prevent enumeration
    if (!user) {
      return sendSuccess(
        res,
        'If a matching user account exists, a reset link will be sent to your email.'
      );
    }

    // 1. Generate random token (raw)
    const rawResetToken = crypto.randomBytes(32).toString('hex');

    // 2. Hash token for database storage
    const hashedResetToken = crypto
      .createHash('sha256')
      .update(rawResetToken)
      .digest('hex');

    // 3. Define token expiry (10 minutes)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // 4. Save/update reset token in DB
    await PasswordResetToken.findOneAndUpdate(
      { userId: user._id },
      { token: hashedResetToken, expiresAt },
      { upsert: true, returnDocument: 'after' }
    );

    // 5. Generate Reset URL
    const resetUrl = `${req.protocol}://${req.get('host')}/reset-password?token=${rawResetToken}`;

    // 6. Logging simulated email for dev manual testing
    console.log('\n--- 🔑 PASSWORD RESET REQUESTED ---');
    console.log(`User: ${user.name} (${user.email})`);
    console.log(`Token: ${rawResetToken}`);
    console.log(`Reset URL: ${resetUrl}`);
    console.log('-----------------------------------\n');

    return sendSuccess(
      res,
      'If a matching user account exists, a reset link will be sent to your email.'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset password using token
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    // 1. Hash the incoming raw token to match the DB
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // 2. Query valid token and check expiry (Mongoose TTL handles deletion, but double check date)
    const resetTokenDoc = await PasswordResetToken.findOne({
      token: hashedToken,
      expiresAt: { $gt: Date.now() }
    });

    if (!resetTokenDoc) {
      return sendError(res, 'Reset token is invalid or has expired', [], 400);
    }

    // 3. Retrieve user
    const user = await User.findById(resetTokenDoc.userId);
    if (!user) {
      return sendError(res, 'User associated with this token no longer exists', [], 400);
    }

    // 4. Set new password (pre-save hook hashes it)
    user.password = password;
    await user.save();

    // 5. Delete reset token from DB
    await PasswordResetToken.deleteOne({ _id: resetTokenDoc._id });

    // 6. Automatically log in user and set cookie
    return sendTokenResponse(user, 200, res, 'Password reset successfully. You are now logged in.');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle hackathon bookmark
 * @route   POST /api/auth/bookmarks/:hackathonId
 * @access  Private (Participant)
 */
const toggleBookmark = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return sendError(res, 'User not found', [], 404);
    }

    const isBookmarked = user.bookmarks.includes(hackathonId);

    if (isBookmarked) {
      user.bookmarks = user.bookmarks.filter((id) => id.toString() !== hackathonId);
    } else {
      user.bookmarks.push(hackathonId);
    }

    await user.save();
    return sendSuccess(res, isBookmarked ? 'Bookmark removed' : 'Bookmark added', { bookmarks: user.bookmarks });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's bookmarked hackathons
 * @route   GET /api/auth/bookmarks
 * @access  Private (Participant)
 */
const getBookmarks = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('bookmarks', 'title slug theme status startDate endDate');
    
    if (!user) {
      return sendError(res, 'User not found', [], 404);
    }

    return sendSuccess(res, 'Bookmarks retrieved successfully', { bookmarks: user.bookmarks });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, profilePicture } = req.body;
    const userId = req.user._id;

    if (name && (name.length < 2 || name.length > 50)) {
      return sendError(res, 'Name must be between 2 and 50 characters', [], 400);
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, profilePicture },
      { new: true, runValidators: true }
    );

    return sendSuccess(res, 'Profile updated successfully', { user: updatedUser });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user password
 * @route   PUT /api/auth/password
 * @access  Private
 */
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;

    if (!currentPassword || !newPassword) {
      return sendError(res, 'Please provide both current and new passwords', [], 400);
    }

    const user = await User.findById(userId).select('+password');
    
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return sendError(res, 'Incorrect current password', [], 401);
    }

    user.password = newPassword;
    await user.save();

    return sendTokenResponse(user, 200, res, 'Password updated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  toggleBookmark,
  getBookmarks,
  updateProfile,
  updatePassword
};
