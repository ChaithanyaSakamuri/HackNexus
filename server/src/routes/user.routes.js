const express = require('express');
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleBlockUser
} = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', getUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.patch('/:id/block', toggleBlockUser);

module.exports = router;
