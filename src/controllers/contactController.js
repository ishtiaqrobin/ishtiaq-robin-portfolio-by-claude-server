// server/src/controllers/contactController.js
import { createContact, trackPageView, getPageViewCount } from '../models/queries.js';
import { validateContactInput, sanitizeInput } from '../utils/validators.js';
import { sendContactEmail } from '../utils/sendEmail.js';

export const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate
    const errors = validateContactInput({ name, email, subject, message });
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const contactData = {
      name: sanitizeInput(name),
      email: email.trim().toLowerCase(),
      subject: subject ? sanitizeInput(subject) : '',
      message: sanitizeInput(message),
    };

    // Save to database
    await createContact(contactData);

    // Send email notification (non-blocking)
    sendContactEmail(contactData).catch((err) =>
      console.error('Email notification failed:', err)
    );

    res.status(201).json({
      success: true,
      message: "Message sent successfully! I'll get back to you soon.",
    });
  } catch (error) {
    console.error('Contact Submit Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again.',
    });
  }
};

export const recordPageView = async (req, res) => {
  try {
    const { page } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'] || '';

    await trackPageView(page || '/', ipAddress, userAgent);

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
};

export const getViewCount = async (req, res) => {
  try {
    const count = await getPageViewCount();
    res.status(200).json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, count: 0 });
  }
};