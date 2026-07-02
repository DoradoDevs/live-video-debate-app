const { onRequest } = require('firebase-functions/v2/https');
const { onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { RtcTokenBuilder, RtcRole } = require('agora-token');
const admin = require('firebase-admin');

admin.initializeApp();

// ─── Agora Token Endpoint ───────────────────────────────
//
// Set environment variables in functions/.env:
//   AGORA_APP_ID=your_app_id
//   AGORA_APP_CERTIFICATE=your_certificate

const APP_ID = process.env.AGORA_APP_ID;
const APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE;

exports.getAgoraToken = onRequest({ cors: true }, async (req, res) => {
  // Verify Firebase Auth
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const idToken = authHeader.split('Bearer ')[1];
    await admin.auth().verifyIdToken(idToken);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
    return;
  }

  const { channelName, uid, role } = req.body;

  if (!channelName || uid === undefined || !role) {
    res.status(400).json({ error: 'Missing channelName, uid, or role' });
    return;
  }

  if (!APP_ID || !APP_CERTIFICATE) {
    res.status(500).json({ error: 'Agora credentials not configured on server' });
    return;
  }

  const agoraRole =
    role === 'publisher' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER;

  const expirationInSeconds = 3600;
  const privilegeExpiredTs = Math.floor(Date.now() / 1000) + expirationInSeconds;

  const agoraToken = RtcTokenBuilder.buildTokenWithUid(
    APP_ID,
    APP_CERTIFICATE,
    channelName,
    uid,
    agoraRole,
    privilegeExpiredTs,
  );

  res.json({ token: agoraToken });
});

// ─── Auto-update wins/losses when debate completes ──────

exports.onDebateCompleted = onDocumentUpdated('debates/{debateId}', async (event) => {
  const before = event.data.before.data();
  const after = event.data.after.data();

  // Only trigger when status changes to 'completed'
  if (before.status === 'completed' || after.status !== 'completed') {
    return;
  }

  const { sideAUserId, sideBUserId, votesSideA, votesSideB } = after;
  if (!sideAUserId || !sideBUserId) return;

  const db = admin.firestore();
  const batch = db.batch();

  if (votesSideA > votesSideB) {
    batch.update(db.collection('users').doc(sideAUserId), {
      wins: admin.firestore.FieldValue.increment(1),
    });
    batch.update(db.collection('users').doc(sideBUserId), {
      losses: admin.firestore.FieldValue.increment(1),
    });
  } else if (votesSideB > votesSideA) {
    batch.update(db.collection('users').doc(sideBUserId), {
      wins: admin.firestore.FieldValue.increment(1),
    });
    batch.update(db.collection('users').doc(sideAUserId), {
      losses: admin.firestore.FieldValue.increment(1),
    });
  }
  // Tie = no win/loss changes

  await batch.commit();
});
