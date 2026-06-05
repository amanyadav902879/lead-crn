# Lead Management CRM

A full-stack CRM application for managing sales leads.

## Tech Stack
- **Frontend**: Next.js 14, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB Atlas + Mongoose

## Setup Instructions

1. Clone the repo
   git clone https://github.com/amanyadav902879/lead-crn.git
   cd lead-crm

2. Install dependencies
   npm install

3. Create .env.local file
   MONGODB_URI=your_mongodb_connection_string

4. Run the app
   npm run dev

## Live Demo


## API Endpoints
- GET    /api/leads          - Get all leads (pagination, sorting, filtering)
- POST   /api/leads          - Create new lead
- PUT    /api/leads/:id      - Update lead
- DELETE /api/leads/:id      - Delete lead
- GET    /api/leads/search   - Search leads
- GET    /api/leads/stats    - Get dashboard statistics