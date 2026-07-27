const Hackathon = require('../models/hackathon.model');
const User = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Create a new hackathon
 * @route   POST /api/hackathons
 * @access  Private (Organizer, Admin)
 */
const createHackathon = async (req, res, next) => {
  try {
    // Attach logged in organizer's ID
    req.body.organizer = req.user._id;

    // Create document (pre-validate hook handles slugification)
    const hackathon = await Hackathon.create(req.body);

    return sendSuccess(res, 'Hackathon created successfully', { hackathon }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get paginated, searched, and filtered hackathons list
 * @route   GET /api/hackathons
 * @access  Public
 */
const getHackathons = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const { q, mode, theme, status, featured, timeline } = req.query;
    const query = {};

    // 1. Debounced Search Parameter (title, theme, or shortDescription)
    if (q) {
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { theme: { $regex: q, $options: 'i' } },
        { shortDescription: { $regex: q, $options: 'i' } }
      ];
    }

    // 2. Mode Filter (Online / Offline)
    if (mode) {
      query.mode = mode;
    }

    // 3. Theme Filter
    if (theme) {
      query.theme = { $regex: theme, $options: 'i' };
    }

    // 4. Status Filter (Hide Draft events for guest viewers by default)
    if (status) {
      // If explicitly looking for Draft, ensure authorization happens at client/controller
      query.status = status;
    } else {
      // Guests and participants shouldn't see Draft hackathons
      // If user is logged in, they can query drafts separately.
      query.status = { $ne: 'Draft' };
    }

    // 5. Featured Status Filter
    if (featured) {
      query.featuredStatus = featured === 'true';
    }

    // 6. Timeline Filter (Upcoming, Ongoing, Completed)
    const now = new Date();
    if (timeline === 'upcoming') {
      query.startDate = { $gt: now };
    } else if (timeline === 'ongoing') {
      query.startDate = { $lte: now };
      query.endDate = { $gte: now };
    } else if (timeline === 'completed') {
      query.endDate = { $lt: now };
    }

    // Execute queries
    const hackathons = await Hackathon.find(query)
      .populate('organizer', 'name email profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await Hackathon.countDocuments(query);

    return sendSuccess(res, 'Hackathons retrieved successfully', {
      hackathons,
      pagination: {
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
        limit
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single hackathon details by slug
 * @route   GET /api/hackathons/:slug
 * @access  Public
 */
const getHackathonBySlug = async (req, res, next) => {
  try {
    const hackathon = await Hackathon.findOne({ slug: req.params.slug })
      .populate('organizer', 'name email profilePicture')
      .populate('assignedJudges', 'name email profilePicture');

    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    // Restrict Draft events from public views
    if (hackathon.status === 'Draft') {
      const isOrganizer = req.user && req.user._id.toString() === hackathon.organizer._id.toString();
      const isAdmin = req.user && req.user.role === 'admin';
      
      if (!isOrganizer && !isAdmin) {
        return sendError(res, 'You do not have permission to view this hackathon draft.', [], 403);
      }
    }

    return sendSuccess(res, 'Hackathon retrieved successfully', { hackathon });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update hackathon details
 * @route   PUT /api/hackathons/:id
 * @access  Private (Organizer, Admin)
 */
const updateHackathon = async (req, res, next) => {
  try {
    let hackathon = await Hackathon.findById(req.params.id);

    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    // Ownership Enforcement check: must be the creator organizer or an admin
    const isOwner = hackathon.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return sendError(res, 'You are not authorized to edit this hackathon', [], 403);
    }

    // Perform Update
    hackathon = await Hackathon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('organizer', 'name email');

    return sendSuccess(res, 'Hackathon updated successfully', { hackathon });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a hackathon
 * @route   DELETE /api/hackathons/:id
 * @access  Private (Organizer, Admin)
 */
const deleteHackathon = async (req, res, next) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);

    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    // Ownership Check
    const isOwner = hackathon.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return sendError(res, 'You are not authorized to delete this hackathon', [], 403);
    }

    await Hackathon.findByIdAndDelete(req.params.id);

    return sendSuccess(res, 'Hackathon deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign judges to a hackathon
 * @route   PUT /api/hackathons/:id/judges
 * @access  Private (Organizer, Admin)
 */
const assignJudges = async (req, res, next) => {
  try {
    const { judgeIds } = req.body;
    
    if (!judgeIds || !Array.isArray(judgeIds)) {
      return sendError(res, 'Please provide an array of judgeIds', [], 400);
    }

    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    const isOwner = hackathon.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return sendError(res, 'You are not authorized to assign judges to this hackathon', [], 403);
    }

    // Validate all IDs are users with role='judge'
    const judges = await User.find({ _id: { $in: judgeIds }, role: 'judge' });
    if (judges.length !== judgeIds.length) {
      return sendError(res, 'One or more users provided are not valid judges', [], 400);
    }

    hackathon.assignedJudges = judgeIds;
    await hackathon.save();

    return sendSuccess(res, 'Judges assigned successfully', { hackathon });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update hackathon status
 * @route   PATCH /api/hackathons/:id/status
 * @access  Private (Organizer, Admin)
 */
const updateHackathonStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    const allowedStatuses = ['Registration Open', 'Registration Closed', 'Ongoing', 'Judging', 'Completed', 'Cancelled', 'Draft'];
    if (!allowedStatuses.includes(status)) {
      return sendError(res, 'Invalid status provided', [], 400);
    }

    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    const isOwner = hackathon.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return sendError(res, 'You are not authorized to update this hackathon status', [], 403);
    }

    hackathon.status = status;
    await hackathon.save();

    return sendSuccess(res, 'Hackathon status updated successfully', { hackathon });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle publish results status
 * @route   PATCH /api/hackathons/:id/publish-results
 * @access  Private (Organizer, Admin)
 */
const publishResults = async (req, res, next) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    const isOwner = hackathon.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return sendError(res, 'You are not authorized to publish results for this hackathon', [], 403);
    }

    hackathon.publishedResultStatus = !hackathon.publishedResultStatus;
    await hackathon.save();

    return sendSuccess(res, 'Hackathon results visibility toggled', { hackathon });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createHackathon,
  getHackathons,
  getHackathonBySlug,
  updateHackathon,
  deleteHackathon,
  assignJudges,
  updateHackathonStatus,
  publishResults
};
