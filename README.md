# SUTRAA - WhatsApp-Style Messaging & Calling Application

**SUTRAA** is a messaging and calling application built to match WhatsApp architecture and design down to the pixel, backed by **Neon PostgreSQL** cloud database, **End-to-End Encryption (ECDH + AES-256-GCM)**, dynamic **Anime & Movie Themes**, and compiled into a standalone **Android APK**.

---

## 📲 Download SUTRAA Android App (`SUTRAA.apk`)

[![Download SUTRAA APK](https://img.shields.io/badge/Download-SUTRAA.apk%20(9.22%20MB)-00A884?style=for-the-badge&logo=android&logoColor=white)](https://github.com/Chhayakanta-Maharana/SUTRAA/raw/main/SUTRAA.apk)

- **Direct Download Link:** 👉 [Click here to Download SUTRAA.apk](https://github.com/Chhayakanta-Maharana/SUTRAA/raw/main/SUTRAA.apk)
- **View APK File on GitHub:** [SUTRAA.apk](./SUTRAA.apk)
- **File Size:** `9.22 MB`
- **Package Name:** `com.sutraa.messenger`
- **Target OS:** Android 7.0 (API 24) to Android 15 (API 36)

### How to Install on Your Android Phone:
1. **Direct Download from GitHub (Recommended):**
   - Open this repository on your phone's browser and tap **[Download SUTRAA.apk](https://github.com/Chhayakanta-Maharana/SUTRAA/raw/main/SUTRAA.apk)**.
   - Once downloaded, open `SUTRAA.apk` and tap **Install** *(allow "Install unknown apps" if prompted)*.
2. **Via Local Wi-Fi Server:**
   - Start the backend server on your PC (`node server/index.js`).
   - On the same Wi-Fi, open `http://<YOUR-PC-IP>:5000/download` on your phone's browser and tap **Download SUTRAA APK**.

---

## 🎨 Features & Architecture (Matching Reference Design)

### 1. Chats Tab (Left Screen in Reference)
- **Header:** SUTRAA logo in WhatsApp green, Search bar, and 3-dots Menu (New group, Broadcast, Linked devices, Starred, Settings).
- **Filter Chips:**
  - `All`
  - `Unread` (with dynamic counter badge)
  - `Groups`
  - `Personal`
- **Seeded & Live Neon DB Contacts:**
  - **Aman Kumar** (Online dot, *"✔ Bro, project ka update?"*, unread: 2, 9:32 AM)
  - **CodeBreakers Club** (`</>` group icon, *"Riya: Hackathon details shared..."*, unread: 5, 9:15 AM)
  - **Priya Sharma** (Avatar, *"Perfect! 👍"*, double blue ticks, 8:47 AM)
  - **College Friends** (*"Let's plan for the trip 😄"*, unread: 1, Yesterday)
  - **Rahul Mehta** (*"See you tomorrow!"*, double check, Yesterday)
  - **Study Group** (*"Notes updated 📄"*, muted icon, Mon)
  - **Sneha Das** (*"Thanks! ❤️"*, double ticks, Mon)
  - **Tech Enthusiasts** (*"New AI model is crazy!"*, Mon)
- **Floating Action Button (FAB):** Green button with pencil icon to start new chats or groups.

### 2. Conversation Screen (Middle Screen in Reference)
- **Top Bar:** Back button, Contact Avatar, Name ("Priya Sharma"), "online" / "typing..." status, Voice call icon, Video call icon, 3-dots menu.
- **WhatsApp Dark Doodle Wallpaper:** Custom subtle doodle background pattern (`#0b141a`).
- **Date Pill:** Center "Today" pill.
- **Message Bubbles:**
  - Incoming bubble (`#202c33`): *"Hey! 👋 Are you free this evening?"* (8:45 AM)
  - Outgoing bubble (`#005c4b`): *"Yes! 😄"* (8:46 AM ✔✔ double blue ticks)
  - Incoming bubble: *"Great! Let's catch up over video call?"* (8:47 AM)
  - Outgoing bubble: *"Sure, sounds good! 🎉"* (8:48 AM ✔✔)
  - **Media Bubble:** Mountain Sunset landscape image with quick forward button (8:52 AM)
  - Incoming bubble: *"This view 😍"* (8:52 AM)
  - Outgoing bubble: *"Wow! 😍"* (8:53 AM ✔✔)
- **Bottom Bar:**
  - Smiley button (WhatsApp emoji bar)
  - Input: *"Type a message..."*
  - Paperclip attachment sheet (Document, Camera, Gallery, Sunset Photo, Location, Contact)
  - Camera capture button
  - Mic button (Hold/Tap to record voice notes with live waveform duration timer)
  - Send button (Switches dynamically when text is entered)
- **Realistic Auto-Replies:** Simulated replies from contacts when you message them!

### 3. Profile & Settings Screen (Right Screen in Reference)
- **Top Bar:** Back button, "Settings", 3-dots menu.
- **Profile Header:** Large profile photo with green camera edit badge, User Name ("Chhayakanta Maharana") with pencil edit, Bio status ("Hey there! 👋") with pencil edit.
- **SUTRAA Brand Banner:** Green logo with *"SUTRAA - Connecting People, Anytime..."*
- **Settings Items:**
  - **Account** (Privacy, security, change number)
  - **Chats & Appearance** (Theme switcher: Dark & Light WhatsApp themes)
  - **Notifications** (Sound, vibration, notifications)
  - **Storage and Data** (Network usage, auto-download)
  - **Help** (FAQ, contact us, report problem)
  - **About** (v1.0.0 Neon Edition)
- **Log Out:** Red logout action.

### 4. Updates (Stories / Status) Tab
- **My Status:** Add photos and captions to status.
- **Recent Updates:** Green circular status ring around contacts (Priya Sharma, Aman Kumar, Sneha Das).
- **Interactive Story Viewer:** Full-screen story player with 5-second animated progress bar, caption, and bottom quick reply!

### 5. In-App Audio & Video Calling
- Full-screen calling screen with active duration timer.
- Live camera stream integration via `getUserMedia` for video calls.
- Speakerphone toggle, Mute microphone toggle, and red End Call button.

---

## 🗄️ Neon PostgreSQL Database Schema
Configured and synchronized directly with your Neon pooler connection:
- `users` (id, phone, name, avatar, status_bio, is_online, last_seen, created_at)
- `chats` (id, type, name, avatar, is_muted, category, created_at, updated_at)
- `chat_participants` (chat_id, user_id, unread_count, role)
- `messages` (id, chat_id, sender_id, text, media_url, media_type, status, created_at)
- `statuses` (id, user_id, media_url, caption, created_at, expires_at)
- `call_logs` (id, contact_name, contact_avatar, call_type, direction, timestamp_str, created_at)

---

## 🚀 How to Run the Web Application
```bash
# Start backend server
node server/index.js

# Or double-click:
start-server.bat
```
- Open browser at: `http://localhost:5000`

