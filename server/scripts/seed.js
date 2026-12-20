import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import User from '../models/User.js';
import Movie from '../models/Movie.js';
import Anime from '../models/Anime.js';
import Song from '../models/Song.js';
import Album from '../models/Album.js';
import Artist from '../models/Artist.js';
import Game from '../models/Game.js';
import Category from '../models/Category.js';
import Banner from '../models/Banner.js';
import HomepageSection from '../models/HomepageSection.js';
import Settings from '../models/Settings.js';

dotenv.config({ path: './.env' });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vibe_db';

const seedDatabase = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('[Seed] Connected.');

    // Clear existing data
    console.log('[Seed] Cleaning old records...');
    await Promise.all([
      User.deleteMany(),
      Movie.deleteMany(),
      Anime.deleteMany(),
      Song.deleteMany(),
      Album.deleteMany(),
      Artist.deleteMany(),
      Game.deleteMany(),
      Category.deleteMany(),
      Banner.deleteMany(),
      HomepageSection.deleteMany(),
      Settings.deleteMany()
    ]);

    // 1. Users
    console.log('[Seed] Seeding Users...');
    const superAdmin = await User.create({
      name: 'Alexander Vance',
      email: 'guru2005savi@gmail.com',
      password: 'guru2762vibe',
      role: 'super_admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bio: 'Lead System Architect & Platform Director at VIBE.'
    });

    const standardUser = await User.create({
      name: 'Elena Rostova',
      email: 'user@vibe.io',
      password: 'VibeUser2026!',
      role: 'user',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
      bio: 'Cinema lover, anime binger, music audiophile and indie gamer.'
    });

    // 2. Settings
    console.log('[Seed] Seeding System Settings...');
    await Settings.create({
      siteName: 'VIBE',
      tagline: 'One platform. Every vibe.',
      contactEmail: 'support@vibe.entertainment',
      allowRegistration: true,
      maintenanceMode: false,
      defaultHeroTitle: 'ONE PLATFORM. EVERY VIBE.',
      providers: {
        youtubeApiKey: '',
        enableTmdb: true,
        enableJikan: true,
        enableFreeToGame: true
      }
    });

    // 3. Homepage Sections
    console.log('[Seed] Seeding Homepage Sections...');
    await HomepageSection.create([
      { title: 'Hero Carousel', sectionKey: 'hero', type: 'hero', isEnabled: true, order: 1 },
      { title: 'Continue Watching', sectionKey: 'continueWatching', type: 'continueWatching', isEnabled: true, order: 2 },
      { title: 'Trending Movies', sectionKey: 'movies', type: 'movies', isEnabled: true, order: 3 },
      { title: 'Trending Anime', sectionKey: 'anime', type: 'anime', isEnabled: true, order: 4 },
      { title: 'Popular Music', sectionKey: 'music', type: 'music', isEnabled: true, order: 5 },
      { title: 'Popular Games', sectionKey: 'games', type: 'games', isEnabled: true, order: 6 },
      { title: 'Recently Played', sectionKey: 'recentlyPlayed', type: 'recentlyPlayed', isEnabled: true, order: 7 },
      { title: 'Recommended For You', sectionKey: 'recommended', type: 'recommended', isEnabled: true, order: 8 }
    ]);

    // 4. Banners
    console.log('[Seed] Seeding Banners...');
    await Banner.create([
      {
        title: 'CYBERPUNK: EDGERUNNERS',
        subtitle: 'A street kid trying to survive in a technology and body modification-obsessed city of the future.',
        tag: 'CRIMSON ANIME PREMIERE',
        backdropUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80',
        posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80',
        ctaText: 'Watch Anime',
        ctaLink: '/anime',
        secondaryText: 'Full Details',
        secondaryLink: '/anime',
        sectionType: 'home',
        order: 1
      },
      {
        title: 'INTERSTELLAR',
        subtitle: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
        tag: 'CINEMATIC ODYSSEY',
        backdropUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
        posterUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
        ctaText: 'Watch Movie',
        ctaLink: '/movies',
        secondaryText: 'Explore Universe',
        secondaryLink: '/movies',
        sectionType: 'home',
        order: 2
      },
      {
        title: 'NEON VELOCITY 2049',
        subtitle: 'Immerse into hypersonic synthwave racing through towering holographic megacities.',
        tag: 'FOREST GAMING HIGHLIGHT',
        backdropUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80',
        posterUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
        ctaText: 'Play Now',
        ctaLink: '/games',
        secondaryText: 'Game Specs',
        secondaryLink: '/games',
        sectionType: 'home',
        order: 3
      }
    ]);

    // 5. Movies
    console.log('[Seed] Seeding Movies...');
    const moviesData = [
      {
        title: 'Interstellar: Beyond Time',
        description: 'When Earth becomes uninhabitable in the near future, a farmer and ex-NASA pilot is tasked with piloting a spacecraft along with a team of researchers to find a new planet for humans.',
        releaseYear: 2014,
        duration: '2h 49m',
        durationMinutes: 169,
        genres: ['Science Fiction', 'Adventure', 'Drama'],
        director: 'Christopher Nolan',
        cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain', 'Michael Caine'],
        posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80',
        rating: 8.7,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        featured: true,
        trending: true,
        views: 124500
      },
      {
        title: 'Blade Runner 2049: Replicant',
        description: 'Young Blade Runner K\'s discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard, who\'s been missing for thirty years.',
        releaseYear: 2017,
        duration: '2h 44m',
        durationMinutes: 164,
        genres: ['Science Fiction', 'Thriller', 'Action'],
        director: 'Denis Villeneuve',
        cast: ['Ryan Gosling', 'Harrison Ford', 'Ana de Armas', 'Sylvia Hoeks'],
        posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80',
        rating: 8.0,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=gCcx85zbxz4',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        featured: true,
        trending: true,
        views: 98400
      },
      {
        title: 'The Dark Knight: Legacy',
        description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        releaseYear: 2008,
        duration: '2h 32m',
        durationMinutes: 152,
        genres: ['Action', 'Crime', 'Drama'],
        director: 'Christopher Nolan',
        cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine'],
        posterUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80',
        rating: 9.0,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        featured: true,
        trending: true,
        views: 245000
      },
      {
        title: 'Inception: Dream Horizon',
        description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
        releaseYear: 2010,
        duration: '2h 28m',
        durationMinutes: 148,
        genres: ['Action', 'Adventure', 'Science Fiction'],
        director: 'Christopher Nolan',
        cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy'],
        posterUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=1920&q=80',
        rating: 8.8,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        featured: false,
        trending: true,
        views: 182300
      },
      {
        title: 'Dune: Awakening',
        description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family, facing a choice between love and the fate of the known universe.',
        releaseYear: 2024,
        duration: '2h 46m',
        durationMinutes: 166,
        genres: ['Science Fiction', 'Adventure', 'Fantasy'],
        director: 'Denis Villeneuve',
        cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Javier Bardem'],
        posterUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1920&q=80',
        rating: 8.6,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=Way9Dexny3w',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        featured: true,
        trending: true,
        views: 210000
      },
      {
        title: 'Oppenheimer: Flame of Cosmos',
        description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II.',
        releaseYear: 2023,
        duration: '3h 00m',
        durationMinutes: 180,
        genres: ['Drama', 'History', 'Thriller'],
        director: 'Christopher Nolan',
        cast: ['Cillian Murphy', 'Emily Blunt', 'Matt Damon', 'Robert Downey Jr.'],
        posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1920&q=80',
        rating: 8.9,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=uYPbbksJxIg',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        featured: false,
        trending: true,
        views: 195000
      },
      {
        title: 'Cyber Heist: Tokyo Matrix',
        description: 'An elite rogue syndicate infiltrates the world\'s most secure quantum network in neo-Tokyo to expose an artificial consciousness conspiracy.',
        releaseYear: 2024,
        duration: '2h 10m',
        durationMinutes: 130,
        genres: ['Action', 'Thriller', 'Science Fiction'],
        director: 'Kenji Sato',
        cast: ['Ken Watanabe', 'Hiroyuki Sanada', 'Rinko Kikuchi'],
        posterUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1920&q=80',
        rating: 8.2,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        featured: false,
        trending: false,
        views: 52000
      },
      {
        title: 'Shadows of Olympus',
        description: 'In an alternate classical Greece, mortal gladiators discover divine weapons left behind by departed deities to overthrow an immortal tyrant.',
        releaseYear: 2023,
        duration: '2h 18m',
        durationMinutes: 138,
        genres: ['Fantasy', 'Action', 'Adventure'],
        director: 'Sophia Thorne',
        cast: ['Alexander Skarsgård', 'Charlize Theron', 'Karl Urban'],
        posterUrl: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1533929736458-ca588d08c8be?auto=format&fit=crop&w=1920&q=80',
        rating: 7.9,
        ratingSource: 'IMDb',
        trailerUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        featured: false,
        trending: false,
        views: 43200
      }
    ];
    await Movie.create(moviesData);

    // 6. Anime
    console.log('[Seed] Seeding Anime...');
    const animeData = [
      {
        title: 'Attack on Titan: The Final Season',
        altTitle: 'Shingeki no Kyojin',
        synopsis: 'After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans that have brought humanity to the brink of extinction.',
        releaseYear: 2023,
        status: 'Completed',
        genres: ['Action', 'Drama', 'Fantasy', 'Mystery'],
        posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80',
        rating: 9.1,
        totalEpisodes: 28,
        featured: true,
        trending: true,
        views: 312000,
        seasons: [
          {
            seasonNumber: 1,
            title: 'Final Season Part 1',
            episodes: [
              { episodeNumber: 1, title: 'The Other Side of the Sea', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=300&q=80', synopsis: 'On the continent across the sea, young Marleyan warriors fight for the honor of inheriting the Armored Titan.' },
              { episodeNumber: 2, title: 'Midnight Train', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=300&q=80', synopsis: 'Reiner reflects on his childhood infiltration mission to Paradis Island.' },
              { episodeNumber: 3, title: 'The Door of Hope', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=300&q=80', synopsis: 'Memories of the warrior candidates and their vows before the fall of Wall Maria.' }
            ]
          }
        ]
      },
      {
        title: 'Jujutsu Kaisen: Shibuya Incident',
        altTitle: 'Sorcery Fight',
        synopsis: 'A boy swallows a cursed talisman - the finger of a demon - and becomes cursed himself. He enters a shaman\'s school to be able to locate the demon\'s other body parts and thus exorcise himself.',
        releaseYear: 2023,
        status: 'Ongoing',
        genres: ['Action', 'Fantasy', 'Supernatural'],
        posterUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1920&q=80',
        rating: 8.9,
        totalEpisodes: 23,
        featured: true,
        trending: true,
        views: 298000,
        seasons: [
          {
            seasonNumber: 2,
            title: 'Shibuya Arc',
            episodes: [
              { episodeNumber: 1, title: 'Hidden Inventory', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', thumbnail: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=300&q=80', synopsis: 'Satoru Gojo and Suguru Geto are assigned an escort mission with the Star Plasma Vessel.' },
              { episodeNumber: 2, title: 'Premature Death', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', thumbnail: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=300&q=80', synopsis: 'Toji Fushiguro launches his calculated ambush at Jujutsu High.' }
            ]
          }
        ]
      },
      {
        title: 'Demon Slayer: Hashira Training',
        altTitle: 'Kimetsu no Yaiba',
        synopsis: 'A family is attacked by demons and only two members survive - Tanjiro and his sister Nezuko, who is turning into a demon herself. Tanjiro sets out to avenge his family and cure his sister.',
        releaseYear: 2024,
        status: 'Ongoing',
        genres: ['Action', 'Adventure', 'Fantasy'],
        posterUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=1920&q=80',
        rating: 8.8,
        totalEpisodes: 8,
        featured: true,
        trending: true,
        views: 240000,
        seasons: [
          {
            seasonNumber: 4,
            title: 'Hashira Training Arc',
            episodes: [
              { episodeNumber: 1, title: 'To Defeat Muzan Kibutsuji', duration: '48 min', durationMinutes: 48, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', thumbnail: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=300&q=80', synopsis: 'The Hashira gather to initiate unprecedented combat training for all Demon Slayers.' }
            ]
          }
        ]
      },
      {
        title: 'Frieren: Beyond Journey\'s End',
        altTitle: 'Sousou no Frieren',
        synopsis: 'An elf and her friends defeat a demon king in a great ten-year war, but now the party separates and the elf must face the mortal passage of time for her companions.',
        releaseYear: 2023,
        status: 'Completed',
        genres: ['Adventure', 'Drama', 'Fantasy', 'Slice of Life'],
        posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=80',
        rating: 9.3,
        totalEpisodes: 28,
        featured: true,
        trending: true,
        views: 350000,
        seasons: [
          {
            seasonNumber: 1,
            title: 'Journey to the North',
            episodes: [
              { episodeNumber: 1, title: 'The Journey\'s End', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=300&q=80', synopsis: 'Fifty years after the Hero Party defeats the Demon King, Frieren reunites with her old friends.' }
            ]
          }
        ]
      },
      {
        title: 'Solo Leveling: Arise',
        altTitle: 'Ore dake Level Up na Ken',
        synopsis: 'In a world where hunters must battle deadly monsters, Sung Jinwoo, notoriously known as the weakest hunter of all mankind, finds himself in a deadly double dungeon and receives a mysterious quest log.',
        releaseYear: 2024,
        status: 'Ongoing',
        genres: ['Action', 'Adventure', 'Fantasy'],
        posterUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80',
        rating: 8.7,
        totalEpisodes: 12,
        featured: false,
        trending: true,
        views: 280000,
        seasons: [
          {
            seasonNumber: 1,
            title: 'The System Awakening',
            episodes: [
              { episodeNumber: 1, title: 'I\'m Used to It', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4', thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=300&q=80', synopsis: 'Sung Jin-woo enters a low-rank D-rank gate that hides an ancient catastrophic sanctuary.' }
            ]
          }
        ]
      },
      {
        title: 'Steins;Gate: World Line',
        altTitle: 'Steins;Gate',
        synopsis: 'After discovering time travel, an eccentric scientist and his colleagues must use their knowledge to stop an evil organization and their nefarious plans.',
        releaseYear: 2011,
        status: 'Completed',
        genres: ['Sci-Fi', 'Thriller', 'Mystery'],
        posterUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80',
        rating: 9.1,
        totalEpisodes: 24,
        featured: false,
        trending: false,
        views: 160000,
        seasons: [
          {
            seasonNumber: 1,
            title: 'Original Timeline',
            episodes: [
              { episodeNumber: 1, title: 'Turning Point', duration: '24 min', durationMinutes: 24, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=300&q=80', synopsis: 'Rintaro Okabe attends Dr. Nakabachi\'s conference on time travel in Akihabara.' }
            ]
          }
        ]
      }
    ];
    await Anime.create(animeData);

    // 7. Artists & Songs
    console.log('[Seed] Seeding Music Artists & Tracks...');
    const artist1 = await Artist.create({
      name: 'A.R. Rahman',
      bio: 'Legendary Academy Award & Grammy winning Indian composer, music producer and singer.',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1920&q=80',
      genres: ['Tamil', 'Hindi', 'Classical', 'World'],
      monthlyListeners: 14200000
    });

    const artist2 = await Artist.create({
      name: 'Anirudh Ravichander',
      bio: 'Sensational Indian music composer and singer dominating contemporary Indian film music.',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1920&q=80',
      genres: ['Tamil', 'Electronic', 'Pop', 'Hip-Hop'],
      monthlyListeners: 18500000
    });

    const artist3 = await Artist.create({
      name: 'The Weeknd',
      bio: 'Global chart-topping Canadian singer, songwriter, and record producer defining modern synthpop & R&B.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1920&q=80',
      genres: ['English', 'Pop', 'R&B', 'Electronic'],
      monthlyListeners: 104000000
    });

    const artist4 = await Artist.create({
      name: 'Kavinsky & Daft Punk',
      bio: 'Pioneers of French electro house and cinematic synthwave.',
      avatarUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=300&q=80',
      bannerUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1920&q=80',
      genres: ['Electronic', 'Synthwave', 'Indie'],
      monthlyListeners: 8400000
    });

    // Real audio URLs from publicly licensed / free sound repositories
    const songsData = [
      {
        title: 'Hukum – Alappara Theme',
        artist: 'Anirudh Ravichander',
        album: 'Jailer',
        duration: '3:27',
        durationSeconds: 207,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=cinematic-time-lapse-115672.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
        genre: 'Tamil',
        releaseYear: 2023,
        plays: 420000,
        featured: true,
        trending: true
      },
      {
        title: 'Blinding Lights (After Hours)',
        artist: 'The Weeknd',
        album: 'After Hours',
        duration: '3:20',
        durationSeconds: 200,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=electronic-future-beats-117997.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        genre: 'English',
        releaseYear: 2020,
        plays: 890000,
        featured: true,
        trending: true
      },
      {
        title: 'Jai Ho (Slumdog Millionaire)',
        artist: 'A.R. Rahman',
        album: 'Slumdog Millionaire',
        duration: '5:19',
        durationSeconds: 319,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=inspiring-cinematic-ambient-116199.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
        genre: 'Hindi',
        releaseYear: 2008,
        plays: 650000,
        featured: true,
        trending: true
      },
      {
        title: 'Nightcall (Drive Horizon)',
        artist: 'Kavinsky & Daft Punk',
        album: 'OutRun',
        duration: '4:18',
        durationSeconds: 258,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_bb630cc098.mp3?filename=lofi-study-112191.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80',
        genre: 'Electronic',
        releaseYear: 2013,
        plays: 512000,
        featured: true,
        trending: true
      },
      {
        title: 'Neon Odyssey (Lo-fi Beats)',
        artist: 'VIBE Sound Lab',
        album: 'Midnight Tokyo',
        duration: '2:45',
        durationSeconds: 165,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939f77549.mp3?filename=tuesday-glitch-lo-fi-123412.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
        genre: 'Lo-fi',
        releaseYear: 2024,
        plays: 310000,
        featured: false,
        trending: true
      },
      {
        title: 'Challa (Jab Tak Hai Jaan)',
        artist: 'A.R. Rahman',
        album: 'Jab Tak Hai Jaan',
        duration: '5:23',
        durationSeconds: 323,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3?filename=cinematic-time-lapse-115672.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
        genre: 'Hindi',
        releaseYear: 2012,
        plays: 480000,
        featured: false,
        trending: false
      },
      {
        title: 'Badass (Leo Soundtrack)',
        artist: 'Anirudh Ravichander',
        album: 'Leo',
        duration: '3:48',
        durationSeconds: 228,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=electronic-future-beats-117997.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
        genre: 'Tamil',
        releaseYear: 2023,
        plays: 740000,
        featured: true,
        trending: true
      },
      {
        title: 'Starboy (Cosmic Pulse)',
        artist: 'The Weeknd',
        album: 'Starboy',
        duration: '3:50',
        durationSeconds: 230,
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=inspiring-cinematic-ambient-116199.mp3',
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        genre: 'Pop',
        releaseYear: 2016,
        plays: 910000,
        featured: false,
        trending: false
      }
    ];

    const createdSongs = await Song.create(songsData);

    // Album
    await Album.create({
      title: 'After Hours (Deluxe)',
      artist: 'The Weeknd',
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      releaseYear: 2020,
      genre: 'Pop',
      songs: [createdSongs[1]._id]
    });

    // 8. Games
    console.log('[Seed] Seeding Games...');
    const gamesData = [
      {
        title: 'Cyber 2048: Neon Fusion',
        description: 'Merge futuristic cyber-power nodes to reach the legendary 2048 singularity. Built with high-speed glass physics and electronic feedback.',
        genre: 'Puzzle',
        platform: ['Web', 'PC', 'Mobile'],
        rating: 9.2,
        thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80',
        screenshots: [
          'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80'
        ],
        developer: 'VIBE Interactive Labs',
        publisher: 'VIBE Media',
        releaseYear: 2024,
        isEmbedded: true,
        gameType: 'playable_2048',
        launchUrl: '',
        plays: 74200,
        featured: true,
        trending: true,
        systemRequirements: {
          os: 'Any Modern Browser / Windows / macOS',
          processor: '1.5 GHz Dual Core or higher',
          memory: '2 GB RAM',
          graphics: 'HTML5 Canvas / WebGL compatible',
          storage: '50 MB'
        }
      },
      {
        title: 'AeroStrike: Space Defender',
        description: 'Take command of an advanced hypersonic starfighter defending the orbital station against waves of hostile alien invaders.',
        genre: 'Arcade',
        platform: ['Web', 'PC'],
        rating: 9.4,
        thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1920&q=80',
        screenshots: [
          'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
        ],
        developer: 'Quantum Arc Games',
        publisher: 'VIBE Games',
        releaseYear: 2024,
        isEmbedded: true,
        gameType: 'playable_space_shooter',
        launchUrl: '',
        plays: 89100,
        featured: true,
        trending: true,
        systemRequirements: {
          os: 'Windows 10/11 64-bit or Chrome/Edge/Firefox',
          processor: 'Intel Core i3 / AMD Ryzen 3',
          memory: '4 GB RAM',
          graphics: 'Intel UHD 620 / WebGL 2.0',
          storage: '100 MB'
        }
      },
      {
        title: 'Cyberpunk 2077: Phantom Liberty',
        description: 'An open-world, action-adventure RPG set in the megalopolis of Night City, where you play as a cyberpunk mercenary wrapped up in a do-or-die fight for survival.',
        genre: 'RPG',
        platform: ['PC', 'PlayStation', 'Xbox'],
        rating: 9.1,
        thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80',
        screenshots: [
          'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80'
        ],
        developer: 'CD PROJEKT RED',
        publisher: 'CD PROJEKT',
        releaseYear: 2023,
        isEmbedded: false,
        gameType: 'external',
        launchUrl: 'https://www.cyberpunk.net',
        plays: 165000,
        featured: true,
        trending: true,
        systemRequirements: {
          os: 'Windows 10 64-bit',
          processor: 'Core i7-6700 or Ryzen 5 3600',
          memory: '16 GB RAM',
          graphics: 'GeForce RTX 2060 or Radeon RX 5700 XT',
          storage: '70 GB SSD space'
        }
      },
      {
        title: 'Elden Ring: Shadow of the Erdtree',
        description: 'Guided by Empyrean Miquella, players are summoned to the Land of Shadow, a place obscured by the Erdtree where the goddess Marika first set foot.',
        genre: 'Action',
        platform: ['PC', 'PlayStation', 'Xbox'],
        rating: 9.6,
        thumbnail: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1920&q=80',
        screenshots: [
          'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80'
        ],
        developer: 'FromSoftware Inc.',
        publisher: 'Bandai Namco Entertainment',
        releaseYear: 2024,
        isEmbedded: false,
        gameType: 'external',
        launchUrl: 'https://en.bandainamcoent.eu/elden-ring/elden-ring',
        plays: 210000,
        featured: true,
        trending: true,
        systemRequirements: {
          os: 'Windows 10/11',
          processor: 'INTEL CORE I7-8700K or AMD RYZEN 5 3600X',
          memory: '16 GB RAM',
          graphics: 'NVIDIA GEFORCE GTX 1070 8 GB or AMD RADEON RX VEGA 56 8 GB',
          storage: '60 GB available space'
        }
      },
      {
        title: 'Forza Horizon 5: Apex Velocity',
        description: 'Explore the vibrant and ever-evolving open world landscapes of Mexico with limitless, fun driving action in hundreds of the world’s greatest cars.',
        genre: 'Racing',
        platform: ['PC', 'Xbox'],
        rating: 9.0,
        thumbnail: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1920&q=80',
        screenshots: [
          'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=800&q=80'
        ],
        developer: 'Playground Games',
        publisher: 'Xbox Game Studios',
        releaseYear: 2021,
        isEmbedded: false,
        gameType: 'external',
        launchUrl: 'https://forza.net/horizon',
        plays: 130000,
        featured: false,
        trending: true,
        systemRequirements: {
          os: 'Windows 10 version 15063.0 or higher',
          processor: 'Intel i5-8400 or AMD Ryzen 5 2600',
          memory: '16 GB RAM',
          graphics: 'NVidia GTX 1070 or AMD RX 590',
          storage: '110 GB available space'
        }
      },
      {
        title: 'Hollow Knight: Silksong',
        description: 'Discover a vast, haunted kingdom in Hollow Knight: Silksong! Explore, fight and survive as Hornet, princess-protector of Hallownest.',
        genre: 'Adventure',
        platform: ['PC', 'Nintendo Switch', 'PlayStation', 'Xbox'],
        rating: 9.5,
        thumbnail: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?auto=format&fit=crop&w=1920&q=80',
        screenshots: [
          'https://images.unsplash.com/photo-1579373903781-fd5c0c30c4cd?auto=format&fit=crop&w=800&q=80'
        ],
        developer: 'Team Cherry',
        publisher: 'Team Cherry',
        releaseYear: 2024,
        isEmbedded: false,
        gameType: 'external',
        launchUrl: 'https://www.teamcherry.com.au',
        plays: 180000,
        featured: false,
        trending: false,
        systemRequirements: {
          os: 'Windows 7/8/10 64-bit',
          processor: 'Intel Core 2 Duo E5200',
          memory: '4 GB RAM',
          graphics: 'GeForce 9800GTX+ (1GB)',
          storage: '9 GB available space'
        }
      }
    ];
    await Game.create(gamesData);

    // 9. Categories
    console.log('[Seed] Seeding Categories...');
    const categoriesData = [
      // Movies
      { name: 'Action', slug: 'action-movies', type: 'movie' },
      { name: 'Adventure', slug: 'adventure-movies', type: 'movie' },
      { name: 'Comedy', slug: 'comedy-movies', type: 'movie' },
      { name: 'Crime', slug: 'crime-movies', type: 'movie' },
      { name: 'Drama', slug: 'drama-movies', type: 'movie' },
      { name: 'Fantasy', slug: 'fantasy-movies', type: 'movie' },
      { name: 'Horror', slug: 'horror-movies', type: 'movie' },
      { name: 'Romance', slug: 'romance-movies', type: 'movie' },
      { name: 'Science Fiction', slug: 'scifi-movies', type: 'movie' },
      { name: 'Thriller', slug: 'thriller-movies', type: 'movie' },
      { name: 'Animation', slug: 'animation-movies', type: 'movie' },
      { name: 'Documentary', slug: 'documentary-movies', type: 'movie' },
      // Anime
      { name: 'Action', slug: 'action-anime', type: 'anime' },
      { name: 'Adventure', slug: 'adventure-anime', type: 'anime' },
      { name: 'Comedy', slug: 'comedy-anime', type: 'anime' },
      { name: 'Drama', slug: 'drama-anime', type: 'anime' },
      { name: 'Fantasy', slug: 'fantasy-anime', type: 'anime' },
      { name: 'Romance', slug: 'romance-anime', type: 'anime' },
      { name: 'Sci-Fi', slug: 'scifi-anime', type: 'anime' },
      { name: 'Slice of Life', slug: 'slice-of-life-anime', type: 'anime' },
      { name: 'Horror', slug: 'horror-anime', type: 'anime' },
      { name: 'Mystery', slug: 'mystery-anime', type: 'anime' },
      { name: 'Sports', slug: 'sports-anime', type: 'anime' },
      { name: 'Supernatural', slug: 'supernatural-anime', type: 'anime' },
      // Music
      { name: 'Tamil', slug: 'tamil-music', type: 'music' },
      { name: 'English', slug: 'english-music', type: 'music' },
      { name: 'Hindi', slug: 'hindi-music', type: 'music' },
      { name: 'Hip-Hop', slug: 'hiphop-music', type: 'music' },
      { name: 'Pop', slug: 'pop-music', type: 'music' },
      { name: 'Rock', slug: 'rock-music', type: 'music' },
      { name: 'Classical', slug: 'classical-music', type: 'music' },
      { name: 'Electronic', slug: 'electronic-music', type: 'music' },
      { name: 'Jazz', slug: 'jazz-music', type: 'music' },
      { name: 'Indie', slug: 'indie-music', type: 'music' },
      { name: 'Lo-fi', slug: 'lofi-music', type: 'music' },
      // Games
      { name: 'Action', slug: 'action-games', type: 'game' },
      { name: 'Adventure', slug: 'adventure-games', type: 'game' },
      { name: 'Arcade', slug: 'arcade-games', type: 'game' },
      { name: 'Racing', slug: 'racing-games', type: 'game' },
      { name: 'Sports', slug: 'sports-games', type: 'game' },
      { name: 'Strategy', slug: 'strategy-games', type: 'game' },
      { name: 'Puzzle', slug: 'puzzle-games', type: 'game' },
      { name: 'Simulation', slug: 'simulation-games', type: 'game' },
      { name: 'RPG', slug: 'rpg-games', type: 'game' },
      { name: 'Multiplayer', slug: 'multiplayer-games', type: 'game' },
      { name: 'Casual', slug: 'casual-games', type: 'game' }
    ];
    await Category.create(categoriesData);

    console.log('[Seed] Database successfully seeded with premium VIBE content!');
    console.log('Super Admin Login: guru2005savi@gmail.com / guru2762vibe');
    console.log('Standard User Login: user@vibe.io / VibeUser2026!');

    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]', err);
    process.exit(1);
  }
};

seedDatabase();
