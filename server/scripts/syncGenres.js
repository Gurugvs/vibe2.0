import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const GENRES = [
  { name: 'Action', slug: 'action-movies', tagline: 'High stakes, pulse-pounding thrills', image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80', color: '#D9A441', order: 1 },
  { name: 'Adventure', slug: 'adventure-movies', tagline: 'Vast horizons & epic journeys', image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=80', color: '#E5A93C', order: 2 },
  { name: 'Thriller', slug: 'thriller-movies', tagline: 'Psychological mystery & suspense', image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=700&q=80', color: '#C9912E', order: 3 },
  { name: 'Science Fiction', slug: 'scifi-movies', tagline: 'Cosmic frontiers & dystopian futures', image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=700&q=80', color: '#85B6FF', order: 4 },
  { name: 'Comedy', slug: 'comedy-movies', tagline: 'Irreverent humor & lighthearted joy', image: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=700&q=80', color: '#F4C542', order: 5 },
  { name: 'Romance', slug: 'romance-movies', tagline: 'Intimate passions & memorable love', image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=700&q=80', color: '#E06D7A', order: 6 },
  { name: 'Horror', slug: 'horror-movies', tagline: 'Dark shadows & chilling nightmares', image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=700&q=80', color: '#D21319', order: 7 },
  { name: 'Drama', slug: 'drama-movies', tagline: 'Profound human emotion & storytelling', image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=700&q=80', color: '#A1A8B7', order: 8 },
  { name: 'Animation', slug: 'animation-movies', tagline: 'Visually stunning imaginative artistry', image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=700&q=80', color: '#9C7CF8', order: 9 },
  { name: 'Documentary', slug: 'documentary-movies', tagline: 'Real stories, histories & truths', image: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=700&q=80', color: '#65D3A5', order: 10 }
];

async function sync() {
  await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vibe_db');
  const Category = mongoose.connection.collection('categories');

  for (const g of GENRES) {
    await Category.updateOne(
      { type: 'movie', $or: [{ name: g.name }, { slug: g.slug }] },
      { $set: { ...g, type: 'movie', isActive: true } },
      { upsert: true }
    );
    console.log(`Synced: ${g.name}`);
  }

  const list = await Category.find({ type: 'movie', isActive: true }).sort({ order: 1 }).toArray();
  console.log(`Successfully synced ${list.length} movie genres to MongoDB!`);
  process.exit(0);
}

sync().catch(err => {
  console.error(err);
  process.exit(1);
});
