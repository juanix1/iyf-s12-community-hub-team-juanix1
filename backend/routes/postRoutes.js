const express = require('express');
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleHelpful,
} = require('../controllers/postController');
const { getCommentsByPost, addComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validate');

const router = express.Router();

// Public: anyone can read posts
router.get('/', getPosts);
router.get('/:id', validateObjectId('id'), getPostById);

// Logged-in users only
router.post('/', protect, createPost);
router.put('/:id', protect, validateObjectId('id'), updatePost);
router.delete('/:id', protect, validateObjectId('id'), deletePost);
router.post('/:id/helpful', protect, validateObjectId('id'), toggleHelpful);

// Comments on a post
router.get('/:id/comments', validateObjectId('id'), getCommentsByPost);
router.post('/:id/comments', protect, validateObjectId('id'), addComment);

module.exports = router;
