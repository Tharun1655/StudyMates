const express = require('express');
const { google } = require('googleapis');
const User = require('../models/User');
const Session = require('../models/Session');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * Build an OAuth2 client using env vars.
 * If user already has a refresh token stored, attach it.
 */
const getOAuth2Client = (refreshToken) => {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  if (refreshToken) {
    oauth2Client.setCredentials({ refresh_token: refreshToken });
  }

  return oauth2Client;
};

// ─── GET /api/calendar/auth-url ───────────────────────────
// Returns the Google OAuth2 consent URL for the authenticated user.
// The frontend redirects the user to this URL.
router.get('/auth-url', protect, (req, res, next) => {
  try {
    const oauth2Client = getOAuth2Client();

    const scopes = ['https://www.googleapis.com/auth/calendar.events'];

    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent', // Force refresh-token generation every time
      state: req.user._id.toString(), // pass userId through the flow
    });

    res.json({
      success: true,
      data: { url },
      message: 'Google OAuth2 URL generated',
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/calendar/oauth2callback ─────────────────────
// Google redirects here after the user grants consent.
// Exchanges the code for tokens and stores the refresh token.
router.get('/oauth2callback', async (req, res, next) => {
  try {
    const { code, state: userId } = req.query;

    if (!code || !userId) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Missing authorization code or user state',
      });
    }

    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    // Persist the refresh token so we can create calendar events later
    if (tokens.refresh_token) {
      await User.findByIdAndUpdate(userId, {
        googleRefreshToken: tokens.refresh_token,
      });
    }

    // Redirect user back to the frontend with a success indicator
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    res.redirect(`${clientUrl}/calendar?connected=true`);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/calendar/create-event ──────────────────────
// Create a Google Calendar event from a StudyMates session.
// Requires the user to have previously connected their Google account.
router.post('/create-event', protect, async (req, res, next) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'Session ID is required',
      });
    }

    // Fetch user with refresh token
    const user = await User.findById(req.user._id).select('+googleRefreshToken');

    if (!user.googleRefreshToken) {
      return res.status(400).json({
        success: false,
        data: null,
        message:
          'Google Calendar not connected. Please connect via /api/calendar/auth-url first.',
      });
    }

    const session = await Session.findById(sessionId).populate('groupId', 'name');
    if (!session) {
      return res.status(404).json({
        success: false,
        data: null,
        message: 'Session not found',
      });
    }

    const oauth2Client = getOAuth2Client(user.googleRefreshToken);
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const event = {
      summary: session.title,
      description: `StudyMates session for group "${session.groupId.name}"`,
      start: {
        dateTime: session.startTime.toISOString(),
        timeZone: 'UTC',
      },
      end: {
        dateTime: session.endTime.toISOString(),
        timeZone: 'UTC',
      },
    };

    const { data: createdEvent } = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
    });

    // Store the Google Calendar event ID on the session
    session.googleCalendarEventId = createdEvent.id;
    await session.save();

    res.status(201).json({
      success: true,
      data: {
        googleEventId: createdEvent.id,
        htmlLink: createdEvent.htmlLink,
      },
      message: 'Google Calendar event created',
    });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/calendar/status ─────────────────────────────
// Returns whether the user has connected their Google Calendar account.
router.get('/status', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+googleRefreshToken');
    res.json({
      success: true,
      data: {
        connected: !!(user && user.googleRefreshToken),
      },
      message: 'Google Calendar connection status retrieved',
    });
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/calendar/disconnect ────────────────────────
// Disconnects the user's Google Calendar account.
router.post('/disconnect', protect, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      googleRefreshToken: '',
    });
    res.json({
      success: true,
      data: {
        connected: false,
      },
      message: 'Google Calendar disconnected successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
