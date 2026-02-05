const express = require('express');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(express.json());

// In-memory store for notes
let notes = [];

// Rate limiter for note creation: max 5 per minute
const createNoteLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: 'Too many note creations from this IP, please try again after a minute.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Helper function to trim and validate strings
function validateAndTrim(str, fieldName) {
  if (!str || typeof str !== 'string') {
    throw new Error(`${fieldName} is required and must be a non-empty string.`);
  }
  const trimmed = str.trim();
  if (trimmed === '') {
    throw new Error(`${fieldName} cannot be an empty string after trimming.`);
  }
  return trimmed;
}

// Helper function for search
function searchNotes(query) {
  if (!query || query.trim() === '') {
    throw new Error('Query parameter "q" is required and cannot be empty.');
  }
  const trimmedQuery = query.trim().toLowerCase();
  return notes.filter(note => 
    note.title.toLowerCase().includes(trimmedQuery) || 
    note.content.toLowerCase().includes(trimmedQuery)
  ).sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
}

// POST /notes - Create a note
app.post('/notes', createNoteLimiter, (req, res) => {
  try {
    const { title, content } = req.body;
    const trimmedTitle = validateAndTrim(title, 'title');
    const trimmedContent = validateAndTrim(content, 'content');
    
    const newNote = {
      id: uuidv4(),
      title: trimmedTitle,
      content: trimmedContent,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    notes.push(newNote);
    res.status(201).json(newNote);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /notes - Get all notes, sorted by most recently updated
app.get('/notes', (req, res) => {
  const sortedNotes = notes.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  res.json(sortedNotes);
});

// PUT /notes/:id - Update a note (partial updates allowed)
app.put('/notes/:id', (req, res) => {
  const { id } = req.params;
  const note = notes.find(n => n.id === id);
  
  if (!note) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  
  const { title, content } = req.body;
  let hasChanges = false;
  
  if (title !== undefined) {
    const trimmedTitle = validateAndTrim(title, 'title');
    if (trimmedTitle !== note.title) {
      note.title = trimmedTitle;
      hasChanges = true;
    }
  }
  
  if (content !== undefined) {
    const trimmedContent = validateAndTrim(content, 'content');
    if (trimmedContent !== note.content) {
      note.content = trimmedContent;
      hasChanges = true;
    }
  }
  
  if (!hasChanges) {
    return res.status(200).json({ message: 'No changes detected. Note was not updated.', note });
  }
  
  note.updated_at = new Date().toISOString();
  res.json(note);
});

// GET /notes/search?q=query - Search notes
app.get('/notes/search', (req, res) => {
  try {
    const { q } = req.query;
    const results = searchNotes(q);
    res.json(results);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});