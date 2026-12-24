const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { pool, initDB } = require('./db');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'SUTRAA Messaging & Calling',
    database: 'Neon PostgreSQL',
    time: new Date()
  });
});

// Direct APK Download Endpoint
app.get('/download/sutraa.apk', (req, res) => {
  const apkPath = path.join(__dirname, '..', 'SUTRAA.apk');
  if (fs.existsSync(apkPath)) {
    res.download(apkPath, 'SUTRAA.apk');
  } else {
    res.status(404).send('APK file not found. Please compile the APK first.');
  }
});

function cleanPhoneNumber(p) {
  if (!p) return '';
  return p.replace(/[^0-9]/g, '');
}

// User Registration or Login with Phone & E2EE Public Key
app.post('/api/auth/register-or-login', async (req, res) => {
  const { phone, name, avatar, status_bio, public_key } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }
  const clean = cleanPhoneNumber(phone);
  const userId = 'u_' + clean;
  const userName = (name || '').trim() || 'SUTRAA User';
  const userAvatar = avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=00a884&color=fff&size=128`;
  const userBio = status_bio || 'Hey there! I am using SUTRAA.';
  const pubKeyStr = typeof public_key === 'object' ? JSON.stringify(public_key) : (public_key || null);

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (id, phone, name, avatar, status_bio, public_key, is_online, last_seen)
       VALUES ($1, $2, $3, $4, $5, $6, true, NOW())
       ON CONFLICT (id) DO UPDATE
       SET phone = EXCLUDED.phone,
           name = COALESCE($3, users.name),
           avatar = COALESCE($4, users.avatar),
           status_bio = COALESCE($5, users.status_bio),
           public_key = COALESCE($6, users.public_key),
           is_online = true,
           last_seen = NOW()
       RETURNING *`,
      [userId, phone, userName, userAvatar, userBio, pubKeyStr]
    );

    // Also update 'me' user for backward compatibility
    await pool.query(
      `INSERT INTO users (id, phone, name, avatar, status_bio, public_key, is_online, last_seen)
       VALUES ('me', $1, $2, $3, $4, $5, true, NOW())
       ON CONFLICT (id) DO UPDATE
       SET phone = $1, name = $2, avatar = $3, status_bio = $4, public_key = COALESCE($5, users.public_key), is_online = true, last_seen = NOW()`,
      [phone, userName, userAvatar, userBio, pubKeyStr]
    );

    const user = rows[0];
    io.emit('user_registered', user);
    res.json({ success: true, user });
  } catch (err) {
    console.error('Registration error in Neon DB:', err);
    res.status(500).json({ error: err.message });
  }
});

// Update E2EE Keys
app.put('/api/user/keys', async (req, res) => {
  const { public_key, user_id } = req.body;
  const uid = user_id || 'me';
  const pubKeyStr = typeof public_key === 'object' ? JSON.stringify(public_key) : (public_key || null);
  try {
    await pool.query('UPDATE users SET public_key = $1 WHERE id = $2 OR id = $3', [pubKeyStr, uid, 'me']);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Contact Synchronization: Check which address book contacts are on SUTRAA
app.post('/api/contacts/sync', async (req, res) => {
  const { contacts = [], currentPhone = '' } = req.body;
  const currentClean = cleanPhoneNumber(currentPhone);

  try {
    const { rows: allUsers } = await pool.query(
      'SELECT id, phone, name, avatar, status_bio, is_online, last_seen, public_key FROM users WHERE id != $1',
      ['me']
    );

    // Map of clean phone (and last 10 digits) -> user
    const userByCleanPhone = new Map();
    for (const u of allUsers) {
      const c = cleanPhoneNumber(u.phone);
      if (c) {
        userByCleanPhone.set(c, u);
        if (c.length >= 10) {
          userByCleanPhone.set(c.slice(-10), u);
        }
      }
    }

    const onSutraa = [];
    const notOnSutraa = [];
    const seenOnSutraaIds = new Set();

    for (const c of contacts) {
      const clean = cleanPhoneNumber(c.phone);
      if (!clean || clean === currentClean) continue;

      const last10 = clean.length >= 10 ? clean.slice(-10) : clean;
      const matched = userByCleanPhone.get(clean) || userByCleanPhone.get(last10);

      if (matched && !seenOnSutraaIds.has(matched.id)) {
        seenOnSutraaIds.add(matched.id);
        onSutraa.push({
          id: matched.id,
          name: c.name || matched.name,
          phone: matched.phone || c.phone,
          avatar: matched.avatar || c.avatar,
          status_bio: matched.status_bio || 'Hey there! I am using SUTRAA.',
          is_online: Boolean(matched.is_online),
          last_seen: matched.last_seen,
          public_key: matched.public_key,
          isOnSutraa: true
        });
      } else if (!matched) {
        notOnSutraa.push({
          name: c.name || 'Phone Contact',
          phone: c.phone,
          avatar: c.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name || 'Contact')}&background=00a884&color=fff&size=128`,
          isOnSutraa: false
        });
      }
    }

    // Always include registered SUTRAA users so users can discover community members
    for (const u of allUsers) {
      const c = cleanPhoneNumber(u.phone);
      if (c && c !== currentClean && !seenOnSutraaIds.has(u.id)) {
        seenOnSutraaIds.add(u.id);
        onSutraa.push({
          id: u.id,
          name: u.name,
          phone: u.phone,
          avatar: u.avatar,
          status_bio: u.status_bio || 'Hey there! I am using SUTRAA.',
          is_online: Boolean(u.is_online),
          last_seen: u.last_seen,
          public_key: u.public_key,
          isOnSutraa: true
        });
      }
    }

    res.json({ success: true, onSutraa, notOnSutraa });
  } catch (err) {
    console.error('Contact sync error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Single Phone Number SUTRAA Verification Check
app.get('/api/users/check', async (req, res) => {
  const { phone } = req.query;
  if (!phone) {
    return res.status(400).json({ error: 'Phone parameter is required' });
  }
  const clean = cleanPhoneNumber(phone);
  const last10 = clean.length >= 10 ? clean.slice(-10) : clean;

  try {
    const { rows } = await pool.query(
      'SELECT id, phone, name, avatar, status_bio, is_online, last_seen, public_key FROM users WHERE id != $1',
      ['me']
    );
    const match = rows.find((u) => {
      const c = cleanPhoneNumber(u.phone);
      return c === clean || (c && c.length >= 10 && c.slice(-10) === last10);
    });

    if (match) {
      return res.json({ exists: true, user: match });
    }
    return res.json({ exists: false, message: 'This phone number is not registered on SUTRAA yet.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get All SUTRAA Users
app.get('/api/users', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, phone, name, avatar, status_bio, is_online, last_seen, public_key FROM users WHERE id != $1 ORDER BY name ASC',
      ['me']
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Download Landing Portal for Mobile Devices
app.get('/download', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Download SUTRAA for Android</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
        body { background: #0b141a; color: #e9edef; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
        .card { background: #111b21; border: 1px solid #202c33; border-radius: 24px; padding: 32px 24px; max-width: 420px; width: 100%; text-align: center; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
        .logo-wrap { width: 72px; height: 72px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
        .logo-img { width: 72px; height: 72px; border-radius: 18px; box-shadow: 0 8px 24px rgba(0,168,132,0.4); object-fit: contain; }
        h1 { font-size: 26px; font-weight: 700; color: white; letter-spacing: -0.5px; margin-bottom: 4px; }
        .tagline { font-size: 14px; color: #8696a0; margin-bottom: 24px; }
        .btn-download { display: inline-flex; align-items: center; justify-content: center; width: 100%; background: #25d366; color: #111b21; font-weight: 700; font-size: 16px; padding: 16px; border-radius: 14px; text-decoration: none; margin-bottom: 24px; transition: background 0.2s; box-shadow: 0 4px 16px rgba(37,211,102,0.3); }
        .btn-download:hover { background: #20ba59; }
        .qr-section { background: #202c33; padding: 20px; border-radius: 16px; margin-bottom: 20px; }
        .qr-section p { font-size: 13px; color: #8696a0; margin-bottom: 12px; }
        .qr-image { width: 200px; height: 200px; border-radius: 12px; background: white; padding: 8px; }
        .steps { text-align: left; background: #182229; border-radius: 14px; padding: 16px; font-size: 13px; color: #8696a0; line-height: 1.6; }
        .steps strong { color: #e9edef; }
        .badge { display: inline-block; background: #202c33; color: #00a884; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 20px; margin-bottom: 16px; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="logo-wrap">
          <img class="logo-img" src="/sutraa-icon.png" alt="SUTRAA" />
        </div>
        <h1>SUTRAA</h1>
        <p class="tagline">Encrypted Messaging & HD Calling</p>
        <div class="badge">Official Release • Neon Cloud • Ready for Android</div>

        <a href="/download/sutraa.apk" class="btn-download">
          ⬇️ Download SUTRAA APK
        </a>

        <div class="qr-section">
          <p>Or scan with your phone's camera to install directly:</p>
          <img class="qr-image" src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=http://192.168.0.115:5000/download/sutraa.apk" alt="Scan QR to download">
        </div>

        <div class="steps">
          <strong>How to install & connect contacts:</strong><br/>
          1. Tap <strong>Download</strong> and open the APK file.<br/>
          2. Tap <strong>Install</strong> (Allow unknown apps if prompted).<br/>
          3. Tap the green <strong>+ (FAB)</strong> button &gt; <strong>Import from Phone Contacts</strong> to add your real contacts!
        </div>
      </div>
    </body>
    </html>
  `);
});

// Current User Profile
app.get('/api/user', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', ['me']);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Profile & Privacy (Synchronized with Neon PostgreSQL Cloud DB)
app.put('/api/user', async (req, res) => {
  const { name, status_bio, avatar, is_online } = req.body;
  try {
    const { rows } = await pool.query(
      `INSERT INTO users (id, phone, name, avatar, status_bio, is_online, last_seen)
       VALUES (
         'me',
         '+91 98765 43210',
         COALESCE($1, 'Chhayakanta Maharana'),
         COALESCE($3, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'),
         COALESCE($2, 'Hey there! I am using SUTRAA.'),
         CASE WHEN $4::boolean IS NOT NULL THEN $4::boolean ELSE true END,
         NOW()
       )
       ON CONFLICT (id) DO UPDATE
       SET name = COALESCE($1, users.name),
           status_bio = COALESCE($2, users.status_bio),
           avatar = COALESCE($3, users.avatar),
           is_online = CASE WHEN $4::boolean IS NOT NULL THEN $4::boolean ELSE users.is_online END,
           last_seen = NOW()
       RETURNING *`,
      [name || null, status_bio || null, avatar || null, typeof is_online === 'boolean' ? is_online : null]
    );

    if (rows && rows.length > 0) {
      io.emit('user_updated', rows[0]);
      res.json(rows[0]);
    } else {
      res.status(404).json({ error: 'User could not be saved' });
    }
  } catch (err) {
    console.error('Error updating user in Neon DB:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get All Chats
app.get('/api/chats', async (req, res) => {
  try {
    const query = `
      SELECT
        c.id,
        c.type,
        c.name,
        c.avatar,
        c.is_muted,
        c.category,
        cp.unread_count,
        CASE WHEN c.id = 'c_priya' THEN true ELSE COALESCE(u.is_online, false) END as is_online,
        CASE WHEN c.id = 'c_priya' THEN NOW() ELSE COALESCE(u.last_seen, c.updated_at, NOW() - INTERVAL '35 minutes') END as last_seen,
        (
          SELECT json_build_object(
            'id', m.id,
            'text', m.text,
            'media_url', m.media_url,
            'media_type', m.media_type,
            'sender_id', m.sender_id,
            'status', m.status,
            'created_at', m.created_at
          )
          FROM messages m
          WHERE m.chat_id = c.id
          ORDER BY m.created_at DESC
          LIMIT 1
        ) as last_message
      FROM chats c
      LEFT JOIN chat_participants cp ON cp.chat_id = c.id AND cp.user_id = 'me'
      LEFT JOIN users u ON u.id = CASE WHEN c.id = 'c_priya' THEN 'u_priya' ELSE 'u_' || REPLACE(c.id, 'c_', '') END
      ORDER BY c.updated_at DESC;
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Messages for a Chat
app.get('/api/chats/:id/messages', async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT m.*, u.name as sender_name, u.avatar as sender_avatar
       FROM messages m
       LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.chat_id = $1
       ORDER BY m.created_at ASC`,
      [id]
    );

    // Mark messages as read and clear unread count
    await pool.query(
      `UPDATE chat_participants SET unread_count = 0 WHERE chat_id = $1 AND user_id = 'me'`,
      [id]
    );
    await pool.query(
      `UPDATE messages SET status = 'read' WHERE chat_id = $1 AND sender_id != 'me'`,
      [id]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send Message (End-to-End Encrypted & Plaintext)
app.post('/api/chats/:id/messages', async (req, res) => {
  const { id: chatId } = req.params;
  const { id, text, media_url, media_type = 'none', is_encrypted, iv, ciphertext, sender_id } = req.body;
  const msgId = id || ('msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5));
  const senderId = sender_id || 'me';

  try {
    const { rows } = await pool.query(
      `INSERT INTO messages (id, chat_id, sender_id, text, media_url, media_type, status, is_encrypted, iv, ciphertext, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'sent', $7, $8, $9, NOW())
       ON CONFLICT (id) DO UPDATE SET
         text = EXCLUDED.text,
         ciphertext = EXCLUDED.ciphertext,
         iv = EXCLUDED.iv,
         is_encrypted = EXCLUDED.is_encrypted
       RETURNING *`,
      [msgId, chatId, senderId, text || '', media_url || null, media_type, Boolean(is_encrypted), iv || null, ciphertext || text || null]
    );

    const message = rows[0];

    // Update chat timestamp
    await pool.query(
      `UPDATE chats SET updated_at = NOW() WHERE id = $1`,
      [chatId]
    );

    // Broadcast to socket room & all active clients
    io.to(chatId).emit('new_message', message);
    io.emit('chat_updated', { chatId, last_message: message });

    res.status(201).json(message);

    // Realistic auto-reply simulation for contact chats
    triggerSimulatedReply(chatId, text, is_encrypted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Function to simulate reply from contact in SUTRAA demo
async function triggerSimulatedReply(chatId, userText) {
  if (chatId === 'c_priya') {
    setTimeout(async () => {
      try {
        const replyId = 'msg_' + Date.now();
        const replies = [
          "That's awesome! Looking forward to it! 😊",
          "Totally agree with you! Let's connect soon.",
          "Sending you the document in a moment! 👍",
          "Yes, SUTRAA works so smoothly! Love the interface. ✨"
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        const { rows } = await pool.query(
          `INSERT INTO messages (id, chat_id, sender_id, text, media_url, media_type, status, created_at)
           VALUES ($1, $2, $3, $4, null, 'none', 'read', NOW()) RETURNING *`,
          [replyId, chatId, 'u_priya', randomReply]
        );
        io.to(chatId).emit('new_message', rows[0]);
        io.emit('chat_updated', { chatId, last_message: rows[0] });
      } catch (e) {
        console.error('Auto reply error:', e.message);
      }
    }, 1500);
  } else if (chatId === 'c_aman') {
    setTimeout(async () => {
      try {
        const replyId = 'msg_' + Date.now();
        const replies = [
          "Got it bro! I will push the PR in 10 mins.",
          "Checking the server logs right now! 🚀",
          "Everything is deployed on Neon PostgreSQL. Looking solid!"
        ];
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        const { rows } = await pool.query(
          `INSERT INTO messages (id, chat_id, sender_id, text, media_url, media_type, status, created_at)
           VALUES ($1, $2, $3, $4, null, 'none', 'read', NOW()) RETURNING *`,
          [replyId, chatId, 'u_aman', randomReply]
        );
        io.to(chatId).emit('new_message', rows[0]);
        io.emit('chat_updated', { chatId, last_message: rows[0] });
      } catch (e) {
        console.error('Auto reply error:', e.message);
      }
    }, 2000);
  }
}

// Create New Chat / Group
app.post('/api/chats', async (req, res) => {
  const { name, type = 'direct', avatar, category = 'personal' } = req.body;
  const chatId = 'c_' + Date.now();
  try {
    const { rows } = await pool.query(
      `INSERT INTO chats (id, type, name, avatar, category, updated_at)
       VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING *`,
      [chatId, type, name, avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80', category]
    );
    await pool.query(
      `INSERT INTO chat_participants (chat_id, user_id, unread_count)
       VALUES ($1, 'me', 0)`,
      [chatId]
    );
    io.emit('chat_created', rows[0]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Statuses (Stories)
app.get('/api/statuses', async (req, res) => {
  try {
    const query = `
      SELECT s.*, u.name as user_name, u.avatar as user_avatar
      FROM statuses s
      JOIN users u ON u.id = s.user_id
      ORDER BY s.created_at DESC;
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add New Status (Connected to Neon PostgreSQL cloud database)
app.post('/api/statuses', async (req, res) => {
  const { media_url, caption, user_id, user_name, user_avatar } = req.body;
  const statusId = 's_' + Date.now();
  const uid = user_id || 'me';
  try {
    const { rows } = await pool.query(
      `INSERT INTO statuses (id, user_id, media_url, caption, created_at)
       VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
      [statusId, uid, media_url || '', caption || '']
    );
    let uName = user_name;
    let uAvatar = user_avatar;
    if (!uName) {
      const userRes = await pool.query('SELECT name, avatar FROM users WHERE id = $1', [uid]);
      const u = userRes.rows[0] || {};
      uName = u.name || 'You';
      uAvatar = u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';
    }
    const fullStatus = {
      ...rows[0],
      user_name: uName,
      user_avatar: uAvatar
    };
    io.emit('new_status', fullStatus);
    res.status(201).json(fullStatus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Calls
app.get('/api/calls', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM call_logs ORDER BY created_at DESC;`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add Call Log
app.post('/api/calls', async (req, res) => {
  const { contact_name, contact_avatar, call_type, direction, timestamp_str } = req.body;
  const id = 'call_' + Date.now();
  try {
    const { rows } = await pool.query(
      `INSERT INTO call_logs (id, contact_name, contact_avatar, call_type, direction, timestamp_str)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [id, contact_name, contact_avatar, call_type || 'audio', direction || 'outgoing', timestamp_str || 'Just now']
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================================
// Communities API Endpoints (Neon PostgreSQL)
// ==========================================

const FALLBACK_COMMUNITIES = [
  {
    id: 'comm_codebreakers',
    name: 'CodeBreakers Club',
    description: 'Official community for developers, engineers, and tech learners. Share code, collaborate on hackathons, and build future tech together.',
    avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
    member_count: 142,
    created_by: 'me',
    groups: [
      {
        id: 'c_codebreakers_announcements',
        name: 'Announcements',
        avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
        type: 'group',
        is_announcement: true,
        last_message: { text: 'Hackathon details shared...' }
      },
      {
        id: 'c_tech_enthusiasts',
        name: 'Tech Enthusiasts',
        avatar: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80',
        type: 'group',
        is_announcement: false,
        last_message: { text: 'New AI model is crazy!' }
      }
    ]
  }
];

// Get All Communities
app.get('/api/communities', async (req, res) => {
  try {
    const { rows: commRows } = await pool.query(`
      SELECT * FROM communities ORDER BY created_at ASC;
    `);

    const communities = [];
    for (const c of commRows) {
      const { rows: groups } = await pool.query(`
        SELECT
          cg.is_announcement,
          ch.id,
          ch.name,
          ch.avatar,
          ch.type,
          (
            SELECT json_build_object(
              'id', m.id,
              'text', m.text,
              'created_at', m.created_at
            )
            FROM messages m
            WHERE m.chat_id = ch.id
            ORDER BY m.created_at DESC
            LIMIT 1
          ) as last_message
        FROM community_groups cg
        JOIN chats ch ON ch.id = cg.chat_id
        WHERE cg.community_id = $1
        ORDER BY cg.is_announcement DESC, ch.created_at ASC
      `, [c.id]);

      communities.push({
        ...c,
        groups
      });
    }

    if (communities.length === 0) {
      return res.json(FALLBACK_COMMUNITIES);
    }
    res.json(communities);
  } catch (err) {
    console.error('Communities query fallback:', err.message);
    res.json(FALLBACK_COMMUNITIES);
  }
});

// Create New Community
app.post('/api/communities', async (req, res) => {
  const { name, description, avatar, initial_group_name } = req.body;
  const commId = 'comm_' + Date.now();
  const annChatId = 'c_ann_' + Date.now();

  try {
    const { rows: commRows } = await pool.query(`
      INSERT INTO communities (id, name, description, avatar, member_count, created_by, created_at)
      VALUES ($1, $2, $3, $4, 1, 'me', NOW())
      RETURNING *
    `, [commId, name, description || '', avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80']);

    await pool.query(`
      INSERT INTO chats (id, type, name, avatar, category, updated_at)
      VALUES ($1, 'group', 'Announcements', $2, 'groups', NOW())
    `, [annChatId, avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80']);

    await pool.query(`
      INSERT INTO chat_participants (chat_id, user_id, unread_count)
      VALUES ($1, 'me', 0)
    `, [annChatId]);

    await pool.query(`
      INSERT INTO community_groups (community_id, chat_id, is_announcement)
      VALUES ($1, $2, true)
    `, [commId, annChatId]);

    const welcomeAnn = `📢 Welcome to ${name}! Only community admins can post announcements here.`;
    await pool.query(`
      INSERT INTO messages (id, chat_id, sender_id, text, status, created_at)
      VALUES ($1, $2, 'me', $3, 'read', NOW())
    `, ['msg_' + Date.now(), annChatId, welcomeAnn]);

    const groups = [
      {
        id: annChatId,
        name: 'Announcements',
        avatar: avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80',
        type: 'group',
        is_announcement: true,
        last_message: { text: welcomeAnn }
      }
    ];

    if (initial_group_name && initial_group_name.trim()) {
      const subChatId = 'c_sub_' + Date.now();
      await pool.query(`
        INSERT INTO chats (id, type, name, avatar, category, updated_at)
        VALUES ($1, 'group', $2, $3, 'groups', NOW())
      `, [subChatId, initial_group_name.trim(), avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80']);

      await pool.query(`
        INSERT INTO chat_participants (chat_id, user_id, unread_count)
        VALUES ($1, 'me', 0)
      `, [subChatId]);

      await pool.query(`
        INSERT INTO community_groups (community_id, chat_id, is_announcement)
        VALUES ($1, $2, false)
      `, [commId, subChatId]);

      const subWelcome = `Welcome to the ${initial_group_name.trim()} group!`;
      await pool.query(`
        INSERT INTO messages (id, chat_id, sender_id, text, status, created_at)
        VALUES ($1, $2, 'me', $3, 'read', NOW())
      `, ['msg_' + (Date.now() + 1), subChatId, subWelcome]);

      groups.push({
        id: subChatId,
        name: initial_group_name.trim(),
        avatar: avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80',
        type: 'group',
        is_announcement: false,
        last_message: { text: subWelcome }
      });
    }

    const createdComm = {
      ...commRows[0],
      groups
    };

    io.emit('community_created', createdComm);
    res.status(201).json(createdComm);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add Subgroup to Community
app.post('/api/communities/:id/groups', async (req, res) => {
  const { id: communityId } = req.params;
  const { name, avatar } = req.body;
  const subChatId = 'c_sub_' + Date.now();

  try {
    await pool.query(`
      INSERT INTO chats (id, type, name, avatar, category, updated_at)
      VALUES ($1, 'group', $2, $3, 'groups', NOW())
    `, [subChatId, name, avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80']);

    await pool.query(`
      INSERT INTO chat_participants (chat_id, user_id, unread_count)
      VALUES ($1, 'me', 0)
    `, [subChatId]);

    await pool.query(`
      INSERT INTO community_groups (community_id, chat_id, is_announcement)
      VALUES ($1, $2, false)
    `, [communityId, subChatId]);

    const welcomeMsg = `Welcome to the new ${name} group! 🎉`;
    await pool.query(`
      INSERT INTO messages (id, chat_id, sender_id, text, status, created_at)
      VALUES ($1, $2, 'me', $3, 'read', NOW())
    `, ['msg_' + Date.now(), subChatId, welcomeMsg]);

    const newGroup = {
      id: subChatId,
      name,
      avatar: avatar || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80',
      type: 'group',
      is_announcement: false,
      last_message: { text: welcomeMsg }
    };

    io.emit('community_group_added', { communityId, group: newGroup });
    res.status(201).json(newGroup);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Community
app.delete('/api/communities/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const groupRes = await pool.query('SELECT chat_id FROM community_groups WHERE community_id = $1', [id]);
    for (const row of groupRes.rows) {
      await pool.query('DELETE FROM messages WHERE chat_id = $1', [row.chat_id]);
      await pool.query('DELETE FROM chat_participants WHERE chat_id = $1', [row.chat_id]);
      await pool.query('DELETE FROM chats WHERE id = $1', [row.chat_id]);
    }
    await pool.query('DELETE FROM community_groups WHERE community_id = $1', [id]);
    await pool.query('DELETE FROM communities WHERE id = $1', [id]);
    io.emit('community_deleted', { id });
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Chat / Contact / Group
app.delete('/api/chats/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM messages WHERE chat_id = $1', [id]);
    await pool.query('DELETE FROM chat_participants WHERE chat_id = $1', [id]);
    await pool.query('DELETE FROM community_groups WHERE chat_id = $1', [id]);
    await pool.query('DELETE FROM chats WHERE id = $1', [id]);
    io.emit('chat_deleted', { id });
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ADMIN & THEME STUDIO MANAGEMENT ====================
const CUSTOM_THEMES_FILE = path.join(__dirname, 'data', 'custom_themes.json');

const getCustomThemesFromFile = () => {
  try {
    if (fs.existsSync(CUSTOM_THEMES_FILE)) {
      return JSON.parse(fs.readFileSync(CUSTOM_THEMES_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading custom themes file:', e);
  }
  return {};
};

const saveCustomThemesToFile = (themes) => {
  try {
    fs.writeFileSync(CUSTOM_THEMES_FILE, JSON.stringify(themes, null, 2), 'utf8');
  } catch (e) {
    console.error('Error writing custom themes file:', e);
  }
};

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const validUser = (username || '').trim().toLowerCase();
  const validPass = (password || '').trim();

  if (
    (validUser === 'admin' || validUser === 'admin@sutraa.com' || validUser === 'chhayakanta') &&
    (validPass === 'admin123' || validPass === 'admin' || validPass === '123456' || validPass === 'sutraa2026')
  ) {
    return res.json({
      success: true,
      token: 'sutraa_admin_token_' + Date.now(),
      admin: {
        username: validUser,
        name: 'SUTRAA System Administrator',
        role: 'Super Admin',
        permissions: ['manage_themes', 'manage_movies', 'manage_anime', 'manage_layouts']
      }
    });
  }

  return res.status(401).json({
    success: false,
    error: 'Invalid administrator credentials. Please check your username or password.'
  });
});

// Get Custom Themes
app.get('/api/admin/themes', (req, res) => {
  const themes = getCustomThemesFromFile();
  res.json({ success: true, themes });
});

// Create or Update Custom Theme
app.post('/api/admin/themes', (req, res) => {
  const theme = req.body;
  if (!theme || !theme.id || !theme.title) {
    return res.status(400).json({ success: false, error: 'Theme ID and Title are required.' });
  }

  const themes = getCustomThemesFromFile();
  themes[theme.id] = {
    ...theme,
    updated_at: new Date().toISOString()
  };
  saveCustomThemesToFile(themes);

  io.emit('theme_updated', themes[theme.id]);
  res.json({ success: true, theme: themes[theme.id], allThemes: themes });
});

// Delete Custom Theme
app.delete('/api/admin/themes/:id', (req, res) => {
  const { id } = req.params;
  const themes = getCustomThemesFromFile();
  if (themes[id]) {
    delete themes[id];
    saveCustomThemesToFile(themes);
    io.emit('theme_deleted', { id });
    return res.json({ success: true, id, allThemes: themes });
  }
  res.status(404).json({ success: false, error: 'Theme not found.' });
});

// Upload Theme Artwork Image (Base64)
app.post('/api/admin/upload-image', (req, res) => {
  try {
    const { imageBase64, filename, folder } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ success: false, error: 'No image data provided.' });
    }

    const matches = imageBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let buffer;
    let ext = 'jpg';

    if (matches && matches.length === 3) {
      const mime = matches[1];
      if (mime.includes('png')) ext = 'png';
      else if (mime.includes('webp')) ext = 'webp';
      buffer = Buffer.from(matches[2], 'base64');
    } else {
      buffer = Buffer.from(imageBase64, 'base64');
    }

    const safeFilename = `${folder || 'theme'}_${Date.now()}_${(filename || 'image').replace(/[^a-zA-Z0-9_-]/g, '')}.${ext}`;
    const targetDir = path.join(__dirname, '..', 'client', 'public', 'uploads');
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const targetPath = path.join(targetDir, safeFilename);
    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/uploads/${safeFilename}`;
    res.json({ success: true, url: publicUrl, filename: safeFilename });
  } catch (err) {
    console.error('Error saving uploaded theme artwork:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Socket.io connection logic
io.on('connection', (socket) => {
  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
  });

  socket.on('leave_chat', (chatId) => {
    socket.leave(chatId);
  });

  socket.on('typing', ({ chatId, isTyping }) => {
    socket.to(chatId).emit('user_typing', { chatId, isTyping });
  });

  socket.on('call_user', ({ to, callType, callerName, callerAvatar }) => {
    io.emit('incoming_call', { from: 'me', callType, callerName, callerAvatar });
  });

  socket.on('end_call', () => {
    io.emit('call_ended');
  });

  socket.on('disconnect', () => {});
});

// Serve frontend build from client/dist
const distPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/download')) {
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    next();
  });
}

// Start server immediately so Web and APK portals are always responsive
server.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`📱 SUTRAA Backend & Messaging Server is Live!`);
  console.log(`🌐 Web App: http://localhost:${PORT}`);
  console.log(`📦 APK Direct Download: http://localhost:${PORT}/download/sutraa.apk`);
  console.log(`📥 Mobile Download Page: http://192.168.0.115:${PORT}/download`);
  console.log(`=======================================================`);
});

// Initialize Neon DB in background
initDB().then(() => {
  console.log(`🗄️ Neon PostgreSQL Database: Connected & Synchronized`);
}).catch(err => {
  console.error('Database connection warning:', err.message);
});
