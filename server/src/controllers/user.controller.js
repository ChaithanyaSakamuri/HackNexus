const User = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Get all users with search, pagination, and role filter
 * @route   GET /api/users
 * @access  Private (Admin)
 */
const getUsers = async (req, res, next) => {
  try {
    const { q, role, page = 1, limit = 10 } = req.query;

    const query = {};

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ];
    }

    if (role) {
      query.role = role;
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    return sendSuccess(res, 'Users retrieved successfully', {
      users,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single user by ID
 * @route   GET /api/users/:id
 * @access  Private (Admin)
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return sendError(res, 'User not found', [], 404);
    }
    return sendSuccess(res, 'User retrieved successfully', { user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user (name, email, role)
 * @route   PUT /api/users/:id
 * @access  Private (Admin)
 */
const updateUser = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;
    const userId = req.params.id;

    if (userId === req.user._id.toString() && role && role !== req.user.role) {
      return sendError(res, 'You cannot change your own role', [], 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 'User not found', [], 404);
    }

    if (user.role === 'admin' && role && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return sendError(res, 'Cannot change role of the last admin', [], 400);
      }
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;

    await user.save();

    return sendSuccess(res, 'User updated successfully', { user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/users/:id
 * @access  Private (Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    if (userId === req.user._id.toString()) {
      return sendError(res, 'You cannot delete yourself', [], 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 'User not found', [], 404);
    }

    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return sendError(res, 'Cannot delete the last admin', [], 400);
      }
    }

    await User.findByIdAndDelete(userId);

    return sendSuccess(res, 'User deleted successfully', null);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle isBlocked field
 * @route   PATCH /api/users/:id/block
 * @access  Private (Admin)
 */
const toggleBlockUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    if (userId === req.user._id.toString()) {
      return sendError(res, 'You cannot block yourself', [], 400);
    }

    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 'User not found', [], 404);
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    return sendSuccess(res, user.isBlocked ? 'User blocked successfully' : 'User unblocked successfully', { user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleBlockUser
};
