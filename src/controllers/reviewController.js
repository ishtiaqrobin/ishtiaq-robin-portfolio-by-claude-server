// server/src/controllers/reviewController.js
import {
  getAllApprovedReviews,
  getReviewByUserId,
  createReview,
  updateReview,
  deleteReview,
} from '../models/queries.js';
import { validateReviewInput, sanitizeInput } from '../utils/validators.js';

export const getReviews = async (req, res) => {
  try {
    const reviews = await getAllApprovedReviews();
    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error('Get Reviews Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
    });
  }
};

export const getMyReview = async (req, res) => {
  try {
    const review = await getReviewByUserId(req.user.id);
    res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    console.error('Get My Review Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your review',
    });
  }
};

export const submitReview = async (req, res) => {
  try {
    // Check if user already has a review
    const existingReview = await getReviewByUserId(req.user.id);
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted a review. You can edit or delete it instead.',
      });
    }

    const { rating, title, message } = req.body;

    // Validate
    const errors = validateReviewInput({ rating, title, message });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const review = await createReview({
      user_id: req.user.id,
      rating: parseInt(rating),
      title: sanitizeInput(title),
      message: sanitizeInput(message),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your review! It\'s now live.',
      review: {
        ...review,
        user_name: req.user.name,
        user_avatar: req.user.avatar,
      },
    });
  } catch (error) {
    console.error('Submit Review Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit review',
    });
  }
};

export const editReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, title, message } = req.body;

    const errors = validateReviewInput({ rating, title, message });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const updated = await updateReview(parseInt(id), req.user.id, {
      rating: parseInt(rating),
      title: sanitizeInput(title),
      message: sanitizeInput(message),
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or you do not have permission to edit it.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Review updated successfully',
    });
  } catch (error) {
    console.error('Edit Review Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update review',
    });
  }
};

export const removeReview = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await deleteReview(parseInt(id), req.user.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Review not found or you do not have permission to delete it.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    console.error('Delete Review Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete review',
    });
  }
};