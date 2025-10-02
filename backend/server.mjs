import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve frontend folder
app.use(express.static(path.join(__dirname, "../frontend")));

let messages = [];
let callbacksForNewMessages = [];

// GET messages (with support for ?since)
app.get("/messages", (req, res) => {
  const since = req.query.since ? Number(req.query.since) : 0;

  const messagesToSend = messages.filter(
    (m) => new Date(m.timestamp).getTime() > since
  );

  if (messagesToSend.length === 0) {
    // No new messages, wait until one arrives
    callbacksForNewMessages.push((value) => res.json(value));
  } else {
    res.json(messagesToSend);
  }
});

// POST a new message
app.post("/messages", (req, res) => {
  const { user, text, color } = req.body;

  if (!user || !text) {
    return res.status(400).json({ error: "User and text are required" });
  }

  const newMessage = {
    id: messages.length + 1,
    user,
    text,
    color: color || "black", // default to black if none given
    timestamp: Date.now(),
  };

  messages.push(newMessage);

  
  while (callbacksForNewMessages.length > 0) {
    const callback = callbacksForNewMessages.pop();
    callback([newMessage]); 
  }

  res.status(201).json(newMessage);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
