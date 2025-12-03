import readline from 'readline';
import { generateEmbedding } from './embeddings.js';
import { initializeDatabase, searchActions, getAllActions, closePool } from './db.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function interactiveSearch() {
  console.log('\n===========================================');
  console.log('  PostgreSQL Vector Database Search Demo');
  console.log('===========================================\n');

  try {
    // Initialize database connection
    await initializeDatabase();

    // Show available actions count
    const actions = await getAllActions();
    console.log(`Database contains ${actions.length} actions\n`);

    if (actions.length === 0) {
      console.log('No actions found. Run "npm run seed" first to populate the database.\n');
      await closePool();
      rl.close();
      return;
    }

    console.log('Enter a search query to find similar actions.');
    console.log('Type "list" to see all actions, or "exit" to quit.\n');

    const promptUser = () => {
      rl.question('Search: ', async (input) => {
        const query = input.trim();

        if (query.toLowerCase() === 'exit') {
          console.log('\nGoodbye!');
          await closePool();
          rl.close();
          return;
        }

        if (query.toLowerCase() === 'list') {
          console.log('\nAll actions in database:');
          console.log('------------------------');
          const allActions = await getAllActions();
          allActions.forEach((action, i) => {
            console.log(`${i + 1}. ${action.name}`);
          });
          console.log('');
          promptUser();
          return;
        }

        if (!query) {
          promptUser();
          return;
        }

        try {
          console.log(`\nSearching for: "${query}"...\n`);

          // Generate embedding for search query
          const queryEmbedding = await generateEmbedding(query);

          // Search for similar actions
          const results = await searchActions(queryEmbedding, 5);

          console.log('Top matches:');
          console.log('------------');
          results.forEach((result, index) => {
            const similarity = (result.similarity * 100).toFixed(1);
            const bar = '█'.repeat(Math.floor(result.similarity * 20));
            console.log(`${index + 1}. ${result.name.padEnd(35)} ${similarity}% ${bar}`);
          });
          console.log('');
        } catch (error) {
          console.error('Search error:', error.message);
        }

        promptUser();
      });
    };

    promptUser();
  } catch (error) {
    console.error('Initialization error:', error);
    await closePool();
    rl.close();
    process.exit(1);
  }
}

interactiveSearch();
