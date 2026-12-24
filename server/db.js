const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_G8DpZkCxFI1E@ep-long-art-az5y1p7x-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require';

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  max: 10,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000
});

pool.on('error', (err) => {
  console.log('PostgreSQL pool notice:', err.message);
});

async function initDB() {
  let client;
  try {
    console.log('Connecting to Neon PostgreSQL database...');
    client = await pool.connect();
    console.log('Initializing SUTRAA database schema on Neon PostgreSQL...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(64) PRIMARY KEY,
        phone VARCHAR(32),
        name VARCHAR(128) NOT NULL,
        avatar TEXT,
        status_bio TEXT DEFAULT 'Hey there! I am using SUTRAA.',
        is_online BOOLEAN DEFAULT false,
        last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS chats (
        id VARCHAR(64) PRIMARY KEY,
        type VARCHAR(16) DEFAULT 'direct', -- direct, group
        name VARCHAR(128) NOT NULL,
        avatar TEXT,
        is_muted BOOLEAN DEFAULT false,
        category VARCHAR(32) DEFAULT 'personal', -- personal, groups
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS chat_participants (
        id SERIAL PRIMARY KEY,
        chat_id VARCHAR(64) REFERENCES chats(id) ON DELETE CASCADE,
        user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
        unread_count INT DEFAULT 0,
        role VARCHAR(32) DEFAULT 'member',
        UNIQUE(chat_id, user_id)
      );

      CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(64) PRIMARY KEY,
        chat_id VARCHAR(64) REFERENCES chats(id) ON DELETE CASCADE,
        sender_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
        text TEXT,
        media_url TEXT,
        media_type VARCHAR(32) DEFAULT 'none', -- none, image, audio, document
        status VARCHAR(16) DEFAULT 'read', -- sent, delivered, read
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS statuses (
        id VARCHAR(64) PRIMARY KEY,
        user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
        media_url TEXT,
        caption TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours')
      );

      CREATE TABLE IF NOT EXISTS call_logs (
        id VARCHAR(64) PRIMARY KEY,
        contact_name VARCHAR(128) NOT NULL,
        contact_avatar TEXT,
        call_type VARCHAR(16) DEFAULT 'audio', -- audio, video
        direction VARCHAR(16) DEFAULT 'incoming', -- incoming, outgoing, missed
        timestamp_str VARCHAR(64) DEFAULT 'Today, 10:24 AM',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS communities (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(128) NOT NULL,
        description TEXT,
        avatar TEXT,
        member_count INT DEFAULT 1,
        created_by VARCHAR(64) DEFAULT 'me',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS community_groups (
        id SERIAL PRIMARY KEY,
        community_id VARCHAR(64) REFERENCES communities(id) ON DELETE CASCADE,
        chat_id VARCHAR(64) REFERENCES chats(id) ON DELETE CASCADE,
        is_announcement BOOLEAN DEFAULT false,
        UNIQUE(community_id, chat_id)
      );

      -- E2EE & SUTRAA User Columns
      ALTER TABLE users ADD COLUMN IF NOT EXISTS public_key TEXT;
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_encrypted BOOLEAN DEFAULT false;
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS iv TEXT;
      ALTER TABLE messages ADD COLUMN IF NOT EXISTS ciphertext TEXT;
    `);

    // Check if initial users exist
    const { rows: existingUsers } = await client.query('SELECT count(*) FROM users');
    if (parseInt(existingUsers[0].count) === 0) {
      console.log('Seeding initial SUTRAA contacts and chats matching reference design...');

      // Seed Users
      const usersData = [
        {
          id: 'me',
          phone: '+91 98765 43210',
          name: 'Chhayakanta Maharana',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
          status_bio: 'Hey there! 👋',
          is_online: true
        },
        {
          id: 'u_aman',
          phone: '+91 98765 11111',
          name: 'Aman Kumar',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
          status_bio: 'Coding day and night 💻',
          is_online: true
        },
        {
          id: 'u_priya',
          phone: '+91 98765 22222',
          name: 'Priya Sharma',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
          status_bio: 'Nature lover 🌸',
          is_online: true
        },
        {
          id: 'u_rahul',
          phone: '+91 98765 33333',
          name: 'Rahul Mehta',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
          status_bio: 'Busy with work',
          is_online: false
        },
        {
          id: 'u_sneha',
          phone: '+91 98765 44444',
          name: 'Sneha Das',
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
          status_bio: 'Living the dream ✨',
          is_online: false
        }
      ];

      for (const u of usersData) {
        await client.query(
          `INSERT INTO users (id, phone, name, avatar, status_bio, is_online)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
          [u.id, u.phone, u.name, u.avatar, u.status_bio, u.is_online]
        );
      }

      // Seed Chats - Keep only 1 dummy test contact for checking and testing messages
      const chatsData = [
        {
          id: 'c_priya',
          type: 'direct',
          name: 'Priya Sharma',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
          is_muted: false,
          category: 'personal',
          unread: 0,
          lastMsg: 'Wow! 😍',
          time: '8:53 AM',
          status: 'read'
        }
      ];

      for (const c of chatsData) {
        await client.query(
          `INSERT INTO chats (id, type, name, avatar, is_muted, category)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
          [c.id, c.type, c.name, c.avatar, c.is_muted, c.category]
        );
        // Add me as participant
        await client.query(
          `INSERT INTO chat_participants (chat_id, user_id, unread_count)
           VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
          [c.id, 'me', c.unread]
        );
      }

      // Seed Conversation with Priya Sharma (matching reference screenshot exactly!)
      const priyaMessages = [
        {
          id: 'm_p1',
          chat_id: 'c_priya',
          sender_id: 'u_priya',
          text: 'Hey! 👋\nAre you free this evening?',
          media_url: null,
          media_type: 'none',
          status: 'read',
          created_at: new Date(Date.now() - 45 * 60 * 1000)
        },
        {
          id: 'm_p2',
          chat_id: 'c_priya',
          sender_id: 'me',
          text: 'Yes! 😄',
          media_url: null,
          media_type: 'none',
          status: 'read',
          created_at: new Date(Date.now() - 44 * 60 * 1000)
        },
        {
          id: 'm_p3',
          chat_id: 'c_priya',
          sender_id: 'u_priya',
          text: "Great! Let's catch up over video call?",
          media_url: null,
          media_type: 'none',
          status: 'read',
          created_at: new Date(Date.now() - 43 * 60 * 1000)
        },
        {
          id: 'm_p4',
          chat_id: 'c_priya',
          sender_id: 'me',
          text: 'Sure, sounds good! 🎉',
          media_url: null,
          media_type: 'none',
          status: 'read',
          created_at: new Date(Date.now() - 42 * 60 * 1000)
        },
        {
          id: 'm_p5',
          chat_id: 'c_priya',
          sender_id: 'u_priya',
          text: '',
          media_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
          media_type: 'image',
          status: 'read',
          created_at: new Date(Date.now() - 38 * 60 * 1000)
        },
        {
          id: 'm_p6',
          chat_id: 'c_priya',
          sender_id: 'u_priya',
          text: 'This view 😍',
          media_url: null,
          media_type: 'none',
          status: 'read',
          created_at: new Date(Date.now() - 38 * 60 * 1000)
        },
        {
          id: 'm_p7',
          chat_id: 'c_priya',
          sender_id: 'me',
          text: 'Wow! 😍',
          media_url: null,
          media_type: 'none',
          status: 'read',
          created_at: new Date(Date.now() - 37 * 60 * 1000)
        }
      ];

      for (const m of priyaMessages) {
        await client.query(
          `INSERT INTO messages (id, chat_id, sender_id, text, media_url, media_type, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
          [m.id, m.chat_id, m.sender_id, m.text, m.media_url, m.media_type, m.status, m.created_at]
        );
      }

      // Seed Statuses (Keep only 1 dummy test status: Priya Sharma)
      const statusesData = [
        {
          id: 's_priya',
          user_id: 'u_priya',
          media_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
          caption: 'Sunset vibes in the valley 🌅'
        }
      ];

      for (const s of statusesData) {
        await client.query(
          `INSERT INTO statuses (id, user_id, media_url, caption)
           VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING`,
          [s.id, s.user_id, s.media_url, s.caption]
        );
      }

      // Purge any old dummy statuses so only 1 dummy test contact status exists
      await client.query("DELETE FROM statuses WHERE id IN ('s_aman', 's_sneha')");

      // Seed Call Logs
      const callsData = [
        {
          id: 'call_1',
          contact_name: 'Priya Sharma',
          contact_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
          call_type: 'video',
          direction: 'incoming',
          timestamp_str: 'Today, 8:47 AM'
        },
        {
          id: 'call_2',
          contact_name: 'Aman Kumar',
          contact_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
          call_type: 'audio',
          direction: 'outgoing',
          timestamp_str: 'Yesterday, 6:15 PM'
        },
        {
          id: 'call_3',
          contact_name: 'Rahul Mehta',
          contact_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
          call_type: 'audio',
          direction: 'missed',
          timestamp_str: 'November 4, 2:30 PM'
        }
      ];

      for (const cl of callsData) {
        await client.query(
          `INSERT INTO call_logs (id, contact_name, contact_avatar, call_type, direction, timestamp_str)
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
          [cl.id, cl.contact_name, cl.contact_avatar, cl.call_type, cl.direction, cl.timestamp_str]
        );
      }

      console.log('Seeding completed successfully!');
    }

    // Always ensure CodeBreakers Community and its sub-groups exist in Neon DB
    await client.query("DELETE FROM statuses WHERE id IN ('s_aman', 's_sneha')");
    const { rows: existingComm } = await client.query("SELECT count(*) FROM communities WHERE id = 'comm_codebreakers'");
    if (parseInt(existingComm[0]?.count || 0) === 0) {
      console.log('Seeding CodeBreakers Club Community and subgroups on Neon PostgreSQL...');
      await client.query(
        `INSERT INTO communities (id, name, description, avatar, member_count, created_by)
         VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
        [
          'comm_codebreakers',
          'CodeBreakers Club',
          'Official community for developers, engineers, and tech learners. Share code, collaborate on hackathons, and build future tech together.',
          'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
          142,
          'me'
        ]
      );

      const commChats = [
        {
          id: 'c_codebreakers_announcements',
          type: 'group',
          name: 'Announcements',
          avatar: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=400&q=80',
          category: 'groups',
          is_announcement: true
        },
        {
          id: 'c_tech_enthusiasts',
          type: 'group',
          name: 'Tech Enthusiasts',
          avatar: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80',
          category: 'groups',
          is_announcement: false
        }
      ];

      for (const cc of commChats) {
        await client.query(
          `INSERT INTO chats (id, type, name, avatar, category)
           VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING`,
          [cc.id, cc.type, cc.name, cc.avatar, cc.category]
        );
        await client.query(
          `INSERT INTO chat_participants (chat_id, user_id, unread_count)
           VALUES ($1, 'me', 0) ON CONFLICT DO NOTHING`,
          [cc.id]
        );
        await client.query(
          `INSERT INTO community_groups (community_id, chat_id, is_announcement)
           VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
          ['comm_codebreakers', cc.id, cc.is_announcement]
        );
      }

      const initialCommMsgs = [
        {
          id: 'm_cb_1',
          chat_id: 'c_codebreakers_announcements',
          sender_id: 'me',
          text: '📢 Welcome everyone to the CodeBreakers Club Community! All hackathon details, campus workshops, and developer resources will be announced here.',
          created_at: new Date(Date.now() - 3 * 3600 * 1000)
        },
        {
          id: 'm_cb_2',
          chat_id: 'c_codebreakers_announcements',
          sender_id: 'me',
          text: 'Hackathon details shared... Please register your teams before Friday 5:00 PM!',
          created_at: new Date(Date.now() - 30 * 60 * 1000)
        },
        {
          id: 'm_te_1',
          chat_id: 'c_tech_enthusiasts',
          sender_id: 'u_aman',
          text: 'Hey all! Has anyone tried the new AI dev agents recently?',
          created_at: new Date(Date.now() - 40 * 60 * 1000)
        },
        {
          id: 'm_te_2',
          chat_id: 'c_tech_enthusiasts',
          sender_id: 'u_priya',
          text: 'New AI model is crazy! The context handling is super fast.',
          created_at: new Date(Date.now() - 15 * 60 * 1000)
        }
      ];

      for (const m of initialCommMsgs) {
        await client.query(
          `INSERT INTO messages (id, chat_id, sender_id, text, status, created_at)
           VALUES ($1, $2, $3, $4, 'read', $5) ON CONFLICT (id) DO NOTHING`,
          [m.id, m.chat_id, m.sender_id, m.text, m.created_at]
        );
      }
    }
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    if (client) client.release();
  }
}

module.exports = {
  pool,
  initDB
};

