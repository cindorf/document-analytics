// MongoDB initialization script
// This script runs when the MongoDB container starts for the first time

// Get reference to the document-analytics database
db = db.getSiblingDB('document-analytics-prod');

// Create initial collections if they don't exist
db.createCollection('users');
db.createCollection('documents');  
db.createCollection('sessions');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.documents.createIndex({ "userId": 1 });
db.documents.createIndex({ "filename": 1 });
db.documents.createIndex({ "uploadDate": -1 });

// Create a default production user for testing
// Password: "password" (pre-hashed with bcrypt)
var defaultUser = {
  email: 'prod-user@example.com',
  password: '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // "password"  
  createdAt: new Date()
};

// Insert the default user if it doesn't exist
db.users.updateOne(
  { email: defaultUser.email },
  { $setOnInsert: defaultUser },
  { upsert: true }
);

print('Database initialization completed successfully');
print('Default user created: prod-user@example.com / password');