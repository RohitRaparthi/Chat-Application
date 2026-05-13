const { User, Room, RoomMember } = require('./models');
const { hashPassword } = require('./utils/auth');

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Check if data already exists
    const userCount = await User.count();
    if (userCount > 0) {
      console.log('Database already has data. Skipping seed.');
      return;
    }

    // Create sample users
    const hashedPassword = await hashPassword('password123');

    const users = await User.bulkCreate([
      {
        username: 'john_doe',
        email: 'john@example.com',
        password: hashedPassword,
        avatar: 'https://i.pravatar.cc/150?img=1',
        status: 'online',
      },
      {
        username: 'jane_smith',
        email: 'jane@example.com',
        password: hashedPassword,
        avatar: 'https://i.pravatar.cc/150?img=2',
        status: 'online',
      },
      {
        username: 'bob_wilson',
        email: 'bob@example.com',
        password: hashedPassword,
        avatar: 'https://i.pravatar.cc/150?img=3',
        status: 'offline',
      },
      {
        username: 'alice_johnson',
        email: 'alice@example.com',
        password: hashedPassword,
        avatar: 'https://i.pravatar.cc/150?img=4',
        status: 'online',
      },
      {
        username: 'charlie_brown',
        email: 'charlie@example.com',
        password: hashedPassword,
        avatar: 'https://i.pravatar.cc/150?img=5',
        status: 'away',
      },
    ]);

    console.log('✅ Created 5 sample users');

    // Create sample rooms
    const rooms = await Room.bulkCreate([
      {
        name: 'general',
        description: 'General discussion for everyone',
        creatorId: users[0].id,
        isPublic: true,
      },
      {
        name: 'random',
        description: 'Random topics and off-topic chat',
        creatorId: users[1].id,
        isPublic: true,
      },
      {
        name: 'announcements',
        description: 'Important announcements and updates',
        creatorId: users[0].id,
        isPublic: true,
      },
      {
        name: 'tech-talk',
        description: 'Technology and programming discussions',
        creatorId: users[2].id,
        isPublic: true,
      },
      {
        name: 'introductions',
        description: 'Introduce yourself to the community',
        creatorId: users[3].id,
        isPublic: true,
      },
    ]);

    console.log('✅ Created 5 sample rooms');

    // Add room members
    for (const room of rooms) {
      await RoomMember.bulkCreate(
        users.map((user) => ({
          userId: user.id,
          roomId: room.id,
        }))
      );
    }

    console.log('✅ Added all users to all rooms');
    console.log('\n🎉 Database seeding completed successfully!\n');
    console.log('Sample Users (Password: password123):');
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.username} (${user.email})`);
    });
    console.log('\nSample Rooms:');
    rooms.forEach((room, index) => {
      console.log(`  ${index + 1}. #${room.name}`);
    });
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = seedDatabase;
