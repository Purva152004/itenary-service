# TripForge AI

TripForge AI is a MERN stack web application that turns travel booking documents into structured AI-powered itineraries. Users can upload flight tickets, hotel bookings, train tickets, travel confirmations, PDFs, or images, and the app extracts useful details to generate a polished day-wise travel plan.

## Features

- JWT-based user authentication
- Register, login, logout, and protected routes
- Upload travel booking PDFs and images
- Drag-and-drop document upload
- PDF text extraction using `pdf-parse`
- Image OCR using `tesseract.js`
- AI itinerary generation using Groq and OpenRouter
- Cloudinary integration for uploaded documents
- Local upload fallback when Cloudinary is unavailable
- Save generated itineraries in MongoDB
- View itinerary history
- Open detailed itinerary pages
- Regenerate itinerary from extracted document text
- Delete saved itineraries
- Public itinerary sharing with share links
- Toggle itinerary public/private
- Responsive React Vite frontend
- Modern UI with animations, icons, loading states, and empty states

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Framer Motion
- Lucide React
- React Hot Toast
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer
- pdf-parse
- tesseract.js
- Cloudinary
- Groq API
- OpenRouter API

## Project Structure

```text
travel-ai-itinerary/
  backend/
    package.json
    server.js
    .env
    .env.example
    .gitignore
    src/
      app.js
      config/
        db.js
        cloudinary.js
      controllers/
        authController.js
        itineraryController.js
        publicController.js
      middleware/
        authMiddleware.js
        errorMiddleware.js
        uploadMiddleware.js
      models/
        User.js
        Itinerary.js
      routes/
        authRoutes.js
        itineraryRoutes.js
        publicRoutes.js
      services/
        aiService.js
        extractionService.js
        cloudinaryService.js
      utils/
        generateToken.js
        asyncHandler.js
        apiError.js
      uploads/
        .gitkeep

  frontend/
    package.json
    index.html
    vite.config.js
    .env
    .env.example
    src/
      main.jsx
      App.jsx
      api/
        axios.js
        authApi.js
        itineraryApi.js
      context/
        AuthContext.jsx
      components/
        Navbar.jsx
        ProtectedRoute.jsx
        FileDropzone.jsx
        ItineraryCard.jsx
        LoadingSpinner.jsx
        EmptyState.jsx
        ShareButton.jsx
      pages/
        Landing.jsx
        Login.jsx
        Register.jsx
        Dashboard.jsx
        Upload.jsx
        ItineraryDetail.jsx
        History.jsx
        PublicItinerary.jsx
        NotFound.jsx
      styles/
        index.css
      utils/
        formatDate.js
        ```

  ## Installation

Clone the repository:

```bash
git clone your-github-repository-url
cd travel-ai-itinerary
```
Backend Setup
Go to backend folder:

cd backend
Install dependencies:

npm install
Create .env file:

PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/travel_ai_itinerary?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_secure_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-8b-instant

OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
Start backend server:

npm run dev
Backend runs on:

http://localhost:5000
Frontend Setup
Open another terminal and go to frontend folder:

cd frontend
Install dependencies:

npm install
Create .env file:

VITE_API_BASE_URL=http://localhost:5000/api
Start frontend:

npm run dev
Frontend runs on:

http://localhost:5173
API Endpoints
Auth Routes
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
Itinerary Routes
Protected routes. Requires JWT token.

POST   /api/itineraries/generate
GET    /api/itineraries
GET    /api/itineraries/:id
DELETE /api/itineraries/:id
PATCH  /api/itineraries/:id/share
POST   /api/itineraries/:id/regenerate
Public Routes
GET /api/public/itineraries/:shareId
Environment Variables
Backend
Variable	Description
PORT	Backend server port
MONGO_URI	MongoDB connection string
JWT_SECRET	Secret key for JWT signing
JWT_EXPIRES_IN	JWT expiry duration
CLIENT_URL	Frontend URL
GROQ_API_KEY	Groq API key
GROQ_MODEL	Groq model name
OPENROUTER_API_KEY	OpenRouter API key
OPENROUTER_MODEL	OpenRouter model name
CLOUDINARY_CLOUD_NAME	Cloudinary cloud name
CLOUDINARY_API_KEY	Cloudinary API key
CLOUDINARY_API_SECRET	Cloudinary API secret
Frontend
Variable	Description
VITE_API_BASE_URL	Backend API base URL
Test User Flow
Register a new account.
Login with the registered account.
Upload a travel booking PDF or image.
Generate an AI itinerary.
View itinerary detail page.
Check transport, accommodation, day-wise plan, packing suggestions, notes, and local tips.
Regenerate itinerary if needed.
Enable sharing.
Copy public share link.
Open public link in another browser/incognito window.
Disable sharing.
Delete itinerary.