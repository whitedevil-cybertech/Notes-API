const express = require('express');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

let notes = [];

// Rate limiter
const createNoteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: 'Too many note creations from this IP, please try again after a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Helper: Trim and Validate
function validateAndTrim(str, fieldName) {
  if (typeof str !== 'string') {
    throw new Error(`${fieldName} must be a string.`);
  }
  const trimmed = str.trim();
  if (trimmed === '') {
    throw new Error(`${fieldName} cannot be an empty string.`);
  }
  return trimmed;
}

// 1. POST /notes
app.post('/notes', createNoteLimiter, (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) throw new Error("Both 'title' and 'content' are required.");

    const newNote = {
      id: uuidv4(),
      title: validateAndTrim(title, 'title'),
      content: validateAndTrim(content, 'content'),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    notes.push(newNote);
    res.status(201).json(newNote);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 2. GET /notes
app.get('/notes', (req, res) => {
  const sortedNotes = [...notes].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  res.json(sortedNotes);
});

// 3. PUT /notes/:id (SAFE VERSION)
app.put('/notes/:id', (req, res) => {
  try {
    const { id } = req.params;
    const noteIndex = notes.findIndex(n => n.id === id);
    if (noteIndex === -1) return res.status(404).json({ error: 'Note not found.' });

    const current = notes[noteIndex];
    const { title, content } = req.body;
    
    let newTitle = current.title;
    let newContent = current.content;
    let hasChanges = false;

    if (title !== undefined) {
      newTitle = validateAndTrim(title, 'title');
      if (newTitle !== current.title) hasChanges = true;
    }
    if (content !== undefined) {
      newContent = validateAndTrim(content, 'content');
      if (newContent !== current.content) hasChanges = true;
    }

    if (!hasChanges) {
      return res.status(200).json({ message: 'No changes detected.', note: current });
    }

    notes[noteIndex] = { ...current, title: newTitle, content: newContent, updated_at: new Date().toISOString() };
    res.json(notes[noteIndex]);
  } catch (error) {
    // This catches the error and sends a clean 400 instead of a crash
    res.status(400).json({ error: error.message });
  }
});

// 4. GET /notes/search
app.get('/notes/search', (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') throw new Error('Query parameter "q" is required.');
    
    const term = q.trim().toLowerCase();
    const results = notes.filter(n => 
      n.title.toLowerCase().includes(term) || n.content.toLowerCase().includes(term)
    );
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));