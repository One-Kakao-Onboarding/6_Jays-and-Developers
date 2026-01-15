import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { GoogleGenerativeAI } from '@google/generative-ai';
import next from 'next';

const dev = process.env.NODE_ENV !== 'production';
const nextApp = next({ dev });
const handle = nextApp.getRequestHandler();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow all origins for simplicity in this monolithic setup, or specific if needed
    methods: ["GET", "POST"]
  }
});


if (!process.env.GEMINI_API_KEY) {
  console.error("CRITICAL ERROR: GEMINI_API_KEY is missing in environment variables!");
} else {
  console.log("Gemini API Key loaded (length: " + process.env.GEMINI_API_KEY.length + ")");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// app.use(cors()); // CORS not strictly needed if serving from same origin, but good for safety if detached
app.use(express.json());

// In-memory data storage
// users: { [userId]: { id: userId, name: string, friends: string[] } }
const users = {
  "jay": {
    id: "jay",
    name: "Jay",
    friends: [
      { id: "jay.jinn", tags: ["회사", "기획팀"] },
      { id: "chunsk", tags: ["친구", "동창"] },
      { id: "ryan", tags: ["가족"] },
      { id: "apeach", tags: ["동호회"] }
    ]
  },
  "jay.jinn": { id: "jay.jinn", name: "Jay Jinn", friends: [] },
  "chunsk": { id: "chunsk", name: "춘식이", friends: [] },
  "ryan": { id: "ryan", name: "라이언", friends: [] },
  "apeach": { id: "apeach", name: "어피치", friends: [] }
};

// chats: { [roomId]: Message[] }
// roomId is sorted "user1_user2"
const chats = {};

// User socket mapping for global notifications
const userSockets = {}; // { [userId]: socketId }

// Helper to get roomId
const getRoomId = (user1, user2) => {
  return [user1, user2].sort().join('_');
};

nextApp.prepare().then(() => {

  // API Routes
  // Login (Create user if new)
  app.post('/api/login', (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'UserID required' });

    if (!users[userId]) {
      users[userId] = { id: userId, name: userId, friends: [] };
    }
    res.json(users[userId]);
  });

  // Get Friends for a user
  app.get('/api/friends/:userId', (req, res) => {
    const userId = req.params.userId;
    const user = users[userId];
    if (!user) return res.json([]);

    // Return friend objects combined with their current tags
    const friendList = user.friends.map(f => {
      const friendUser = users[f.id];
      if (!friendUser) return null;
      return {
        ...friendUser,
        tags: f.tags // Attach the tags specific to this relationship
      };
    }).filter(Boolean);

    res.json(friendList);
  });

  // Add Friend
  app.post('/api/friends/add', (req, res) => {
    const { userId, friendId } = req.body;

    if (!users[userId] || !users[friendId]) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (userId === friendId) {
      return res.status(400).json({ error: 'Cannot add self' });
    }

    // Check if already friend
    const existingFriend = users[userId].friends.find(f => f.id === friendId);
    if (!existingFriend) {
      // friends array now stores objects: { id: string, tags: [] }
      users[userId].friends.push({ id: friendId, tags: [] });
    }

    res.json({ success: true, friend: users[friendId] });
  });

  // Update Tags
  app.post('/api/friends/tag', (req, res) => {
    const { userId, friendId, tag } = req.body;
    const user = users[userId];
    if (!user) return res.status(404).json({ error: 'User not found' });

    const friendEntry = user.friends.find(f => f.id === friendId);
    if (friendEntry) {
      if (!friendEntry.tags.includes(tag)) {
        friendEntry.tags.push(tag);
      }
      res.json({ success: true, tags: friendEntry.tags });
    } else {
      res.status(404).json({ error: 'Friend not found' });
    }
  });

  app.post('/api/friends/untag', (req, res) => {
    const { userId, friendId, tag } = req.body;
    const user = users[userId];
    const friendEntry = user && user.friends.find(f => f.id === friendId);

    if (friendEntry) {
      friendEntry.tags = friendEntry.tags.filter(t => t !== tag);
      res.json({ success: true, tags: friendEntry.tags });
    } else {
      res.status(404).json({ error: 'Friend lookup failed' });
    }
  });

  // AI Analysis using Gemini
  app.post('/api/chat/analyze', async (req, res) => {
    const { messages, userId, friendId } = req.body;
    if (!messages || messages.length === 0) return res.json({ suggestion: null });

    // Check if friend already has a tag from the potential list
    // If we already know they are "Family", we might not need to suggest it again,
    // or the user asked "if already in that group, don't show".

    // Get current tags for this friend
    let existingTags = [];
    if (userId && friendId && users[userId]) {
      const friendEntry = users[userId].friends.find(f => f.id === friendId);
      if (friendEntry) {
        existingTags = friendEntry.tags || [];
      }
    }

    // Optimize prompt input: take last 30 messages
    const recentMessages = messages.slice(-30).map(m =>
      `${m.senderId === userId ? 'Me' : 'Partner'}: ${m.text}`
    ).join('\n');

    const prompt = `
    Analyze the following chat history between 'Me' and 'Partner'.
    Determine who 'Partner' is relative to 'Me'.
    Choose exactly ONE category from this list:
    [친구, 가족, 친척, 회사, 연인, 동호회, 학교선배, 학교후배, 기타]

    **CRITICAL RULES:**
    1. **Perspective**: You are analyzing from 'Me's perspective. Who is 'Partner' to 'Me'?
    2. **Workplace (Company)**:
       - If they use honorifics like "부장님(Manager)", "팀장님", "대리님", "representative(대표님)" OR discuss work tasks, schedules, meetings -> Classify as **회사**.
       - Regardless of hierarchy (boss, colleague, subordinate), just use **회사**.
    3. **Family**: Even if casual speech is used, if words like "Mom", "Dad" appear:
       - If 'Me' calls 'Partner' "Mom/Dad" -> Partner is **가족** (Parent).
       - If 'Partner' calls 'Me' "Mom/Dad" -> Partner is **가족** (Child).

    If the relationship is ambiguous or not clear enough, return "Skip".
    
    Current tags for this person: ${JSON.stringify(existingTags)}
    If the determined category is ALREADY in the current tags, return "Skip".

    Chat History:
    ${recentMessages}

    Return ONLY the category name (or "Skip"). Do not add any explanation.
  `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();

      console.log(`AI Analysis Result for ${userId} <-> ${friendId}: ${text}`);

      if (text === "Skip" || existingTags.includes(text)) {
        return res.json({ suggestion: null });
      }

      res.json({ suggestion: text });
    } catch (error) {
      console.error("Gemini API Error:", error);
      res.json({ suggestion: null });
    }
  });

  // Endpoint to Generate AI Message for Bulk Send
  app.post('/api/chat/generate', async (req, res) => {
    const { situation, tag, userId } = req.body;

    // Fallback for missing userId or no Gemini (though we have Gemini now)
    if (!userId) {
      let text = "";
      if (situation.includes("새해")) {
        text = "{name}님, 새해 복 많이 받으세요! ...";
      } else if (tag.includes("직장")) {
        text = "안녕하세요 {name}님, " + situation + " ...";
      } else {
        text = "{name}님, " + situation + "!";
      }
      return res.json({ text });
    }

    // Find a sample friend in this group to analyze conversation style
    let sampleChat = "";
    let sampleRelation = tag;

    if (users[userId]) {
      const friendInGroup = users[userId].friends.find(f => f.tags && f.tags.includes(tag));
      if (friendInGroup) {
        // Get chat history with this friend
        const roomId = getRoomId(userId, friendInGroup.id);
        if (chats[roomId] && chats[roomId].length > 0) {
          // Get last 10 messages from ME to analyze my speech style
          const myMessages = chats[roomId]
            .filter(m => m.senderId === userId)
            .slice(-10)
            .map(m => m.text)
            .join("\n");

          if (myMessages) {
            sampleChat = myMessages;
          }
        }
      }
    }

    const prompt = `
    I want to send a group message to my contacts in the group "${tag}".
    The situation/topic is: "${situation}".

    Here is a sample of how I usually talk to people in this group (my past messages):
    """
    ${sampleChat || "(No past history available, please guess style based on the group name)"}
    """

    Based on the group name ("${tag}") and my past speech style, generate a natural 1-sentence message template.
    
    CRITICAL INSTRUCTIONS:
    1. If the group is "가족(Family)" or "친구(Friend)", use casual Korean (Banmal) unless the sample shows otherwise.
    2. If the group is "직장(Work)", use formal Korean (John-dae-mal).
    3. Use the placeholder "{name}" where the recipient's name should go.
    4. Keep it warm, natural, and appropriate for the context.
    5. ONLY return the message text. No explanations.

    Example Output for "Family/New Year": "{name}아, 새해 복 많이 받아! 올해도 건강하자~"
    Example Output for "Work/Notice": "{name}님, 요청하신 자료 확인 부탁드립니다."
  `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim().replace(/^"|"$/g, ''); // Remove quotes if any

      console.log(`AI Message Gen for ${tag}/${situation}: ${text}`);
      res.json({ text });

    } catch (error) {
      console.error("Gemini Gen Error:", error);
      // Fallback if API fails
      res.json({ text: `{name}님, ${situation} 행복한 하루 되세요!` });
    }
  });

  // Standard Send Endpoint (used by ChatRoom and AiMessagePreview)
  app.post('/api/chat/send', (req, res) => {
    const { senderId, receiverId, text } = req.body;
    if (!senderId || !receiverId || !text) return res.status(400).json({ error: "Missing fields" });

    const roomId = getRoomId(senderId, receiverId);

    if (!chats[roomId]) {
      chats[roomId] = [];
    }

    const newMessage = {
      id: Date.now(),
      senderId,
      text,
      timestamp: new Date().toISOString()
    };

    chats[roomId].push(newMessage);

    // Broadcast to chat room
    console.log(`Broadcasting message to room ${roomId}:`, newMessage);
    io.to(roomId).emit('newMessage', { message: newMessage });
    console.log(`Clients in room ${roomId}:`, io.sockets.adapter.rooms.get(roomId)?.size || 0);

    // Send global notification to receiver if they are online
    const receiverSocketId = userSockets[receiverId];
    if (receiverSocketId) {
      const senderUser = users[senderId];
      io.to(receiverSocketId).emit('globalMessage', {
        senderId,
        senderName: senderUser ? senderUser.name : senderId,
        text,
        receiverId
      });
      console.log(`Sent global notification to ${receiverId}`);
    }

    res.json(newMessage);
  });

  // Endpoint for Bulk Send
  app.post('/api/chat/bulk_send', (req, res) => {
    const { senderId, tag, message } = req.body;
    const user = users[senderId];

    if (!user) return res.status(404).json({ error: "User not found" });

    const taggedFriends = user.friends.filter(f => f.tags && f.tags.includes(tag));
    let sentCount = 0;

    taggedFriends.forEach(friendRef => {
      const friendUser = users[friendRef.id];
      if (!friendUser) return; // Skip if user not found

      // Personalize message
      const personalizedText = message.replace(/{name}/g, friendUser.name);

      const roomKey = [senderId, friendRef.id].sort().join('_');
      if (!chats[roomKey]) {
        chats[roomKey] = [];
      }

      const newMessage = {
        id: Date.now() + Math.random(),
        senderId: senderId,
        text: personalizedText,
        timestamp: new Date().toISOString()
      };

      chats[roomKey].push(newMessage);

      // Emit to room
      io.to(roomKey).emit('newMessage', { message: newMessage });
      sentCount++;
    });

    res.json({ success: true, count: sentCount });
  });

  // Get Chat History
  app.get('/api/chats/:user1/:user2', (req, res) => {
    const { user1, user2 } = req.params;
    const roomId = getRoomId(user1, user2);
    res.json(chats[roomId] || []);
  });

  // Send Message
  app.post('/api/chats/:user1/:user2', (req, res) => {
    const { user1, user2 } = req.params;
    const { text, senderId } = req.body;
    const roomId = getRoomId(user1, user2);

    if (!chats[roomId]) {
      chats[roomId] = [];
    }

    const newMessage = {
      id: Date.now(),
      senderId,
      text,
      timestamp: new Date().toISOString()
    };

    chats[roomId].push(newMessage);

    // Broadcast to the specific room
    io.to(roomId).emit('newMessage', { message: newMessage });

    res.json(newMessage);
  });

  // Catch-all handler for Next.js pages
  app.all('*', (req, res) => {
    return handle(req, res);
  });

  // WebSocket connection
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Register user for global notifications
    socket.on('registerUser', ({ userId }) => {
      userSockets[userId] = socket.id;
      console.log(`User ${userId} registered with socket ${socket.id}`);
    });

    socket.on('joinRoom', ({ user1, user2 }) => {
      const roomId = getRoomId(user1, user2);
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room ${roomId}`);
    });

    socket.on('leaveRoom', ({ user1, user2 }) => {
      const roomId = getRoomId(user1, user2);
      socket.leave(roomId);
    });

    socket.on('disconnect', () => {
      // Remove user from userSockets mapping
      for (const [userId, socketId] of Object.entries(userSockets)) {
        if (socketId === socket.id) {
          delete userSockets[userId];
          console.log(`User ${userId} disconnected`);
          break;
        }
      }
      console.log('Client disconnected:', socket.id);
    });
  });

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
