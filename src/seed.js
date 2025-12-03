import { actions } from './data/actions.js';
import { generateEmbeddings } from './embeddings.js';
import { initializeDatabase, insertActions, closePool } from './db.js';

async function seed() {
  console.log('Starting database seeding...');
  console.log(`Processing ${actions.length} actions\n`);

  try {
    // Initialize database (create tables and extensions)
    await initializeDatabase();

    // Generate embeddings for all actions in batch
    console.log('Generating embeddings for all actions...');
    const embeddings = await generateEmbeddings(actions);
    console.log(`Generated ${embeddings.length} embeddings\n`);

    // Combine actions with their embeddings
    const actionsWithEmbeddings = actions.map((name, index) => ({
      name,
      embedding: embeddings[index]
    }));

    // Insert all actions into the database
    console.log('Inserting actions into database...');
    await insertActions(actionsWithEmbeddings);

    console.log('\nSeeding completed successfully!');
    console.log(`Total actions in database: ${actions.length}`);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await closePool();
  }
}

seed();
