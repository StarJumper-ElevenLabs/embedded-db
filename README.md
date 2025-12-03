# PostgreSQL Vector Database for Semantic Search

A semantic search implementation using PostgreSQL with pgvector extension for storing and querying vector embeddings.

## Prerequisites

1. **PostgreSQL** with **pgvector** extension installed
2. **Node.js** 18+
3. **OpenAI API key** for generating embeddings

### Installing pgvector

```bash
# macOS with Homebrew
brew install pgvector

# Ubuntu/Debian
sudo apt install postgresql-16-pgvector

# Or compile from source
git clone https://github.com/pgvector/pgvector.git
cd pgvector
make
sudo make install
```

## Setup

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Create a PostgreSQL database:**
   ```bash
   createdb vector_db
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your database URL and OpenAI API key
   ```

4. **Seed the database with action phrases:**
   ```bash
   npm run seed
   ```

## Usage

### Interactive Search
```bash
npm start
```

This launches an interactive CLI where you can:
- Type queries to find similar actions
- Type `list` to see all actions
- Type `exit` to quit

### Single Search
```bash
npm run search "get my money back"
```

## Example Searches

| Query | Top Results |
|-------|-------------|
| "get my money back" | process refund, request refund, refund status check |
| "buy something" | purchase item, buy product, place order |
| "change my login" | change password, reset password, update profile |
| "stop my subscription" | cancel subscription, pause subscription |

## Project Structure

```
src/
├── data/
│   └── actions.js    # Array of 75+ action phrases
├── db.js             # PostgreSQL connection and queries
├── embeddings.js     # OpenAI embedding generation
├── index.js          # Interactive CLI
├── search.js         # Single query search script
└── seed.js           # Database seeding script
```

## How It Works

1. **Embedding Generation**: Each action phrase is converted to a 1536-dimensional vector using OpenAI's `text-embedding-3-small` model

2. **Vector Storage**: Vectors are stored in PostgreSQL using the pgvector extension with IVFFlat indexing for fast similarity search

3. **Semantic Search**: When you search, your query is embedded and compared against stored vectors using cosine similarity

## API

```javascript
import { generateEmbedding } from './embeddings.js';
import { searchActions, initializeDatabase } from './db.js';

// Initialize
await initializeDatabase();

// Generate embedding for a query
const embedding = await generateEmbedding("refund my purchase");

// Search for similar actions (returns top 5)
const results = await searchActions(embedding, 5);
// Returns: [{ name: "process refund", similarity: 0.89 }, ...]
```
