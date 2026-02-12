import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import webPush from 'web-push';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'schedule.db');
const db = new Database(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    all_day INTEGER DEFAULT 0,
    category TEXT DEFAULT 'default',
    color TEXT DEFAULT '#4f46e5',
    reminder_minutes INTEGER DEFAULT 15,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS push_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    endpoint TEXT UNIQUE NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER,
    title TEXT NOT NULL,
    body TEXT,
    sent_at TEXT,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
  );
`);

// Web Push setup
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || 'BEl62iSMgVZxEO8B9ZtK8u7T8Q5X9X3X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5X5';
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || 'YourPrivateKey';
const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:admin@example.com';

webPush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

// API Routes

// Get all events
app.get('/api/events', (req, res) => {
  try {
    const { start, end } = req.query;
    let query = 'SELECT * FROM events';
    let params = [];

    if (start && end) {
      query += ' WHERE start_date <= ? AND end_date >= ?';
      params = [end, start];
    }

    query += ' ORDER BY start_date ASC';
    const events = db.prepare(query).all(...params);
    res.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event
app.get('/api/events/:id', (req, res) => {
  try {
    const event = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ error: 'Event not found' });
    }
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create event
app.post('/api/events', (req, res) => {
  try {
    const { title, description, start_date, end_date, all_day, category, color, reminder_minutes } = req.body;
    
    const result = db.prepare(`
      INSERT INTO events (title, description, start_date, end_date, all_day, category, color, reminder_minutes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, description, start_date, end_date, all_day ? 1 : 0, category, color, reminder_minutes);

    const newEvent = db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
    
    // Schedule notification if reminder is set
    if (reminder_minutes > 0) {
      scheduleNotification(newEvent);
    }

    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update event
app.put('/api/events/:id', (req, res) => {
  try {
    const { title, description, start_date, end_date, all_day, category, color, reminder_minutes } = req.body;
    
    const result = db.prepare(`
      UPDATE events 
      SET title = ?, description = ?, start_date = ?, end_date = ?, 
          all_day = ?, category = ?, color = ?, reminder_minutes = ?, 
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(title, description, start_date, end_date, all_day ? 1 : 0, category, color, reminder_minutes, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const updatedEvent = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
    res.json(updatedEvent);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event
app.delete('/api/events/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Push notification subscription
app.post('/api/subscribe', (req, res) => {
  try {
    const { endpoint, keys } = req.body;
    const { p256dh, auth } = keys;

    db.prepare(`
      INSERT OR REPLACE INTO push_subscriptions (endpoint, p256dh, auth)
      VALUES (?, ?, ?)
    `).run(endpoint, p256dh, auth);

    res.status(201).json({ message: 'Subscription saved' });
  } catch (error) {
    console.error('Error saving subscription:', error);
    res.status(500).json({ error: 'Failed to save subscription' });
  }
});

// Unsubscribe
app.post('/api/unsubscribe', (req, res) => {
  try {
    const { endpoint } = req.body;
    db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').run(endpoint);
    res.json({ message: 'Subscription removed' });
  } catch (error) {
    console.error('Error removing subscription:', error);
    res.status(500).json({ error: 'Failed to remove subscription' });
  }
});

// Get VAPID public key
app.get('/api/vapid-public-key', (req, res) => {
  res.json({ publicKey: vapidPublicKey });
});

// Send test notification
app.post('/api/send-test-notification', async (req, res) => {
  try {
    const subscriptions = db.prepare('SELECT * FROM push_subscriptions').all();
    
    const payload = JSON.stringify({
      title: '테스트 알림',
      body: '푸시 알림이 정상적으로 작동합니다!',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png'
    });

    const results = await Promise.allSettled(
      subscriptions.map(sub => 
        webPush.sendNotification({
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth
          }
        }, payload)
      )
    );

    res.json({ 
      message: 'Test notifications sent',
      total: subscriptions.length,
      success: results.filter(r => r.status === 'fulfilled').length,
      failed: results.filter(r => r.status === 'rejected').length
    });
  } catch (error) {
    console.error('Error sending test notification:', error);
    res.status(500).json({ error: 'Failed to send test notification' });
  }
});

// Schedule notification for event
async function scheduleNotification(event) {
  const eventStart = new Date(event.start_date);
  const reminderTime = new Date(eventStart.getTime() - event.reminder_minutes * 60000);
  const now = new Date();

  if (reminderTime <= now) {
    // Send immediately if reminder time has passed
    await sendEventNotification(event);
  } else {
    // Schedule for later
    const delay = reminderTime.getTime() - now.getTime();
    setTimeout(() => sendEventNotification(event), delay);
  }
}

// Send event notification
async function sendEventNotification(event) {
  try {
    const subscriptions = db.prepare('SELECT * FROM push_subscriptions').all();
    
    const payload = JSON.stringify({
      title: '일정 알림',
      body: `${event.title} - ${event.reminder_minutes}분 후 시작됩니다`,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      data: { eventId: event.id }
    });

    await Promise.allSettled(
      subscriptions.map(sub => 
        webPush.sendNotification({
          endpoint: sub.endpoint,
          keys: {
            p256dh: sub.p256dh,
            auth: sub.auth
          }
        }, payload)
      )
    );

    // Record notification
    db.prepare(`
      INSERT INTO notifications (event_id, title, body, sent_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `).run(event.id, '일정 알림', `${event.title} - ${event.reminder_minutes}분 후 시작됩니다`);

  } catch (error) {
    console.error('Error sending notification:', error);
  }
}

// Check for upcoming events every minute
setInterval(() => {
  const now = new Date();
  const upcomingEvents = db.prepare(`
    SELECT * FROM events 
    WHERE reminder_minutes > 0 
    AND datetime(start_date, '-' || reminder_minutes || ' minutes') <= datetime('now')
    AND datetime(start_date) > datetime('now')
    AND id NOT IN (SELECT event_id FROM notifications WHERE sent_at > datetime('now', '-1 hour'))
  `).all();

  upcomingEvents.forEach(event => {
    sendEventNotification(event);
  });
}, 60000);

// Serve static files in production
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Database: ${dbPath}`);
});

export default app;
