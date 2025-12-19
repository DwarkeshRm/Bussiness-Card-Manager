# Business Card Manager Backend

## Setup Instructions

### Option 1: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://mongodb.com/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Replace `MONGODB_URI` in `.env` with your Atlas connection string

### Option 2: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. Keep the default `MONGODB_URI=mongodb://localhost:27017/businesscards`

## Running the Backend

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Clear database for fresh start:
   ```bash
   npm run clear-db
   ```

3. Start the server:
   ```bash
   npm run dev
   ```

The server will run on http://localhost:5000

## Getting Started
- Register your first user through the web interface
- Choose 'Admin' role for full management access
- Choose 'Member' role for personal card management

## API Endpoints
- `POST /api/auth/login` - User login
- `GET /api/cards` - Get cards (role-based)
- `POST /api/cards` - Create card
- `PUT /api/cards/:id` - Update card
- `DELETE /api/cards/:id` - Delete card