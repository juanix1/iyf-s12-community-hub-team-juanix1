const Post = require('../models/Post');
const Comment = require('../models/Comment');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const { SUGGESTED_ROUTES, TRAFFIC_STATUSES } = Post;

// Fields from the User model that are safe to show with a post
const AUTHOR_FIELDS = 'name avatar role';

// Escape special characters so user search text is matched literally
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/posts - list posts with filters, search and pagination
const getPosts = asyncHandler(async (req, res) => {
  const { route, trafficStatus, author, search, page = 1, limit = 10 } = req.query;

  const query = { isRemoved: false };

  if (route && route !== 'All') {
    query.route = route;
  }

  if (trafficStatus && trafficStatus !== 'All') {
    query.trafficStatus = trafficStatus;
  }

  if (author) {
    query.author = author;
  }

  if (typeof search === 'string' && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { description: safeRegex },
      { route: safeRegex },
      { customRouteName: safeRegex },
    ];
  }

  const pageNumber = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNumber - 1) * pageSize;

  const [posts, total] = await Promise.all([
    Post.find(query)
      .populate('author', AUTHOR_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Post.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    posts,
    pagination: {
      page: pageNumber,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize) || 1,
      hasMore: skip + posts.length < total,
    },
  });
});

// GET /api/posts/:id - one post
const getPostById = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, isRemoved: false }).populate(
    'author',
    `${AUTHOR_FIELDS} createdAt`
  );

  if (!post) {
    throw new ApiError(404, 'Route update not found or has been removed.');
  }

  res.status(200).json({ success: true, post });
});

// POST /api/posts - create a post (logged-in users only)
const createPost = asyncHandler(async (req, res) => {
  const { route, customRouteName, fareKsh, trafficStatus, description } = req.body;

  if (!route || !SUGGESTED_ROUTES.includes(route)) {
    throw new ApiError(400, 'Please select a valid route.');
  }

  if (route === 'Other' && (typeof customRouteName !== 'string' || !customRouteName.trim())) {
    throw new ApiError(400, 'Please specify the route name when selecting "Other".');
  }

  const numericFare = Number(fareKsh);
  if (fareKsh === undefined || fareKsh === '' || Number.isNaN(numericFare) || numericFare < 0) {
    throw new ApiError(400, 'Please enter a valid fare amount in Kenyan Shillings (KSh).');
  }

  if (!trafficStatus || !TRAFFIC_STATUSES.includes(trafficStatus)) {
    throw new ApiError(400, 'Traffic status must be Smooth, Slow, or Gridlock.');
  }

  if (typeof description !== 'string' || description.trim().length < 10) {
    throw new ApiError(400, 'Please enter at least 10 characters describing current road/fare conditions.');
  }

  const post = await Post.create({
    author: req.user._id,
    route,
    customRouteName: route === 'Other' ? customRouteName.trim() : '',
    fareKsh: Math.round(numericFare),
    trafficStatus,
    description: description.trim(),
  });

  await post.populate('author', AUTHOR_FIELDS);

  res.status(201).json({
    success: true,
    message: 'Route update shared with the community!',
    post,
  });
});

// PUT /api/posts/:id - edit a post (owner or admin only)
const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, isRemoved: false });

  if (!post) {
    throw new ApiError(404, 'Route update not found.');
  }

  const isOwner = post.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You can only edit your own route updates.');
  }

  const { route, customRouteName, fareKsh, trafficStatus, description } = req.body;

  if (route !== undefined) {
    if (!SUGGESTED_ROUTES.includes(route)) {
      throw new ApiError(400, 'Please select a valid route.');
    }
    if (route === 'Other' && (typeof customRouteName !== 'string' || !customRouteName.trim())) {
      throw new ApiError(400, 'Please specify the route name when selecting "Other".');
    }
    post.route = route;
    post.customRouteName = route === 'Other' ? customRouteName.trim() : '';
  }

  if (fareKsh !== undefined) {
    const numericFare = Number(fareKsh);
    if (fareKsh === '' || Number.isNaN(numericFare) || numericFare < 0) {
      throw new ApiError(400, 'Please enter a valid fare amount in KSh.');
    }
    post.fareKsh = Math.round(numericFare);
  }

  if (trafficStatus !== undefined) {
    if (!TRAFFIC_STATUSES.includes(trafficStatus)) {
      throw new ApiError(400, 'Traffic status must be Smooth, Slow, or Gridlock.');
    }
    post.trafficStatus = trafficStatus;
  }

  if (description !== undefined) {
    if (typeof description !== 'string' || description.trim().length < 10) {
      throw new ApiError(400, 'Description must be at least 10 characters long.');
    }
    post.description = description.trim();
  }

  await post.save();
  await post.populate('author', AUTHOR_FIELDS);

  res.status(200).json({
    success: true,
    message: 'Route update edited successfully.',
    post,
  });
});

// DELETE /api/posts/:id - delete a post and its comments (owner or admin only)
const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, isRemoved: false });

  if (!post) {
    throw new ApiError(404, 'Route update not found.');
  }

  const isOwner = post.author.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to delete this update.');
  }

  await Comment.deleteMany({ post: post._id });
  await Post.findByIdAndDelete(post._id);

  res.status(200).json({
    success: true,
    message: 'Route update deleted successfully.',
  });
});

// POST /api/posts/:id/helpful - mark or unmark a post as helpful
const toggleHelpful = asyncHandler(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, isRemoved: false });

  if (!post) {
    throw new ApiError(404, 'Route update not found.');
  }

  const userIdStr = req.user._id.toString();
  const existingIndex = post.helpfulVotes.findIndex((id) => id.toString() === userIdStr);

  let markedHelpful;
  if (existingIndex >= 0) {
    post.helpfulVotes.splice(existingIndex, 1);
    markedHelpful = false;
  } else {
    post.helpfulVotes.push(req.user._id);
    markedHelpful = true;
  }

  await post.save();

  res.status(200).json({
    success: true,
    markedHelpful,
    helpfulCount: post.helpfulVotes.length,
    helpfulVotes: post.helpfulVotes,
  });
});

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleHelpful,
};
