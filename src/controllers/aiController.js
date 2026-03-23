// server/src/controllers/aiController.js

import { AI_SYSTEM_PROMPT, PORTFOLIO_OWNER } from '../config/aiContext.js';
import dotenv from 'dotenv';

dotenv.config();

// LongCat API Configuration
const LONGCAT_API_KEY = process.env.LONGCAT_API_KEY;
const LONGCAT_API_URL = 'https://api.longcat.chat/openai/chat/completions';

// Conversation history store (in-memory, per session)
// Production এ Redis বা database use করতে পারো
const conversationStore = new Map();

// Cleanup old conversations every 30 minutes
setInterval(() => {
  const now = Date.now();
  for (const [sessionId, data] of conversationStore.entries()) {
    if (now - data.lastActivity > 30 * 60 * 1000) {
      conversationStore.delete(sessionId);
    }
  }
}, 15 * 60 * 1000);

/**
 * Chat with AI
 * POST /api/ai/chat
 */
export const chatWithAI = async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    // Validate input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message is required',
      });
    }

    if (message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long. Maximum 1000 characters allowed.',
      });
    }

    // Get or create conversation history
    const currentSessionId = sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    if (!conversationStore.has(currentSessionId)) {
      conversationStore.set(currentSessionId, {
        history: [],
        lastActivity: Date.now(),
      });
    }

    const session = conversationStore.get(currentSessionId);
    session.lastActivity = Date.now();

    // Format history for LongCat (OpenAI compatible API)
    const messages = [
      { role: 'system', content: AI_SYSTEM_PROMPT },
      ...session.history.map((msg) => ({
        // Map 'model' (from Gemini) to 'assistant' (for LongCat/OpenAI) just in case
        role: msg.role === 'model' ? 'assistant' : msg.role,
        content: msg.text,
      })),
      { role: 'user', content: message.trim() },
    ];

    // Call LongCat API
    const response = await fetch(LONGCAT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LONGCAT_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'LongCat-Flash-Chat',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1024,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('429 Too Many Requests');
      }
      throw new Error(data.error?.message || 'LongCat API request failed');
    }

    const aiReply = data.choices[0].message.content;

    // Save to history (keep last 20 messages to save memory)
    session.history.push({ role: 'user', text: message.trim() });
    session.history.push({ role: 'assistant', text: aiReply });

    // Trim history if too long
    if (session.history.length > 40) {
      session.history = session.history.slice(-20);
    }

    res.status(200).json({
      success: true,
      message: aiReply,
      sessionId: currentSessionId,
    });
  } catch (error) {
    console.error('AI Chat Error:', error);

    // Handle specific API errors
    if (error.message?.includes('API key') || error.message?.includes('Unauthorized')) {
      return res.status(500).json({
        success: false,
        message: 'AI service is temporarily unavailable (Configuration Error). Please try again later.',
      });
    }

    if (error.message?.includes('quota') || error.message?.includes('429') || error.message?.toLowerCase().includes('rate limit')) {
      return res.status(429).json({
        success: false,
        message: 'AI Quota limit reached. অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
        retryAfter: '30s',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to get AI response. Please try again.',
    });
  }
};

/**
 * Get suggested questions
 * GET /api/ai/suggestions
 */
export const getSuggestions = async (req, res) => {
  try {
    const suggestions = [
      "Ishtiaq Robin কে?",
      "কি কি technology জানে?",
      "কি কি প্রজেক্ট করেছে?",
      "Ezbitly প্রজেক্ট সম্পর্কে বলো",
      "কিভাবে যোগাযোগ করবো?",
      "কি কি সার্ভিস দেয়?",
      "What is his experience?",
      "Is he available for freelance?",
    ];

    res.status(200).json({
      success: true,
      suggestions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      suggestions: [],
    });
  }
};

/**
 * Clear conversation
 * POST /api/ai/clear
 */
export const clearConversation = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (sessionId && conversationStore.has(sessionId)) {
      conversationStore.delete(sessionId);
    }
    res.status(200).json({
      success: true,
      message: 'Conversation cleared',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to clear conversation',
    });
  }
};