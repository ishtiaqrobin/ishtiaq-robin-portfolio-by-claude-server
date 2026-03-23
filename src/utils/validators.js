// server/src/utils/validators.js
import validator from 'validator';

export const validateContactInput = (data) => {
  const errors = [];

  if (!data.name || !validator.isLength(data.name.trim(), { min: 2, max: 255 })) {
    errors.push('Name must be between 2 and 255 characters');
  }

  if (!data.email || !validator.isEmail(data.email)) {
    errors.push('Please provide a valid email address');
  }

  if (data.subject && !validator.isLength(data.subject.trim(), { max: 500 })) {
    errors.push('Subject must be less than 500 characters');
  }

  if (!data.message || !validator.isLength(data.message.trim(), { min: 10, max: 5000 })) {
    errors.push('Message must be between 10 and 5000 characters');
  }

  return errors;
};

export const validateReviewInput = (data) => {
  const errors = [];

  if (!data.rating || data.rating < 1 || data.rating > 5) {
    errors.push('Rating must be between 1 and 5');
  }

  if (!data.title || !validator.isLength(data.title.trim(), { min: 3, max: 100 })) {
    errors.push('Title must be between 3 and 100 characters');
  }

  if (!data.message || !validator.isLength(data.message.trim(), { min: 10, max: 500 })) {
    errors.push('Message must be between 10 and 500 characters');
  }

  return errors;
};

export const sanitizeInput = (str) => {
  if (typeof str !== 'string') return str;
  return validator.escape(validator.trim(str));
};