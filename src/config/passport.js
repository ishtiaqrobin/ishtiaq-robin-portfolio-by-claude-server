// server/src/config/passport.js
// Using @react-oauth/google on frontend + google-auth-library on backend
// No passport needed - simpler approach
import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const verifyGoogleToken = async (token) => {
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    return {
      google_id: payload.sub,
      name: payload.name,
      email: payload.email,
      avatar: payload.picture,
    };
  } catch (error) {
    throw new Error('Invalid Google token');
  }
};