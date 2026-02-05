# Intelligent Notes API

A minimal, robust RESTful API for managing notes, built with Node.js and Express. 
This project goes beyond basic CRUD by implementing "basic intelligence" features like strict validation, idempotency checks, and fuzzy search.

## 🚀 Features

- **Smart Creation**: Automatically trims whitespace and rejects empty or whitespace-only strings.
- **Intelligent Updates**: Checks if data has actually changed before updating the timestamp (Idempotency).
- **Advanced Search**: Case-insensitive partial matching for both titles and content.
- **Security**: Rate limiting enabled (Max 5 notes per minute) to prevent spam.
- **Sorting**: Returns notes sorted by the most recently updated.

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Utilities**: `uuid` (for unique IDs), `express-rate-limit` (for security)

## 📦 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone [https://github.com/whitedevil-cybertech/Notes-API.git](https://github.com/whitedevil-cybertech/Notes-API.git)
   cd Notes-API
 
2. Install Dependencies
   ```Bash
   npm install 

3. Start the Server
   ```bash
   npm start
The server will start on http://localhost:3000.

API Endpoints

1. Create a Note
POST /notes

 Rules: title and content are required. Whitespace is trimmed. Empty strings are rejected.
 
 Body:
 
   JSON
   {
     "title": "Meeting Notes",
     "content": "Discussed hiring plan."
   }
2. Get All Notes
GET /notes

 Returns: A list of all notes, sorted by updated_at (newest first).

3. Update a Note
PUT /notes/:id

 Rules: Supports partial updates. If no changes are detected, the updated_at timestamp is NOT updated.

 Body:

   JSON
   {
     "title": "Updated Meeting Notes"
   }
4. Search Notes
GET /notes/search?q=query

  Rules: Case-insensitive. Searches both title and content.

  Example: /notes/search?q=meet will match "Meeting".