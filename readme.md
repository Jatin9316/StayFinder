# StayFinder - Airbnb-like Property Booking Platform

StayFinder is a full-stack web application similar to Airbnb, where users can list and book properties for short-term or long-term stays. This project demonstrates modern web development with React frontend and FastAPI backend.

## 🚀 Tech Stack

### Frontend
- **React 18** with Hooks and Context API
- **React Router DOM** for navigation
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **React Hook Form** for form handling
- **React Hot Toast** for notifications

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database operations
- **PostgreSQL** - Production database
- **JWT Authentication** - Secure user authentication
- **Pydantic** - Data validation and serialization
- **Stripe** - Payment processing
- **Google Maps API** - Location services

## 🎯 Key Features

### 🏠 Property Management
- **Property Listings** with detailed information, images, and amenities
- **Advanced Search & Filtering** by location, price, dates, and property type
- **Interactive Maps** with Google Maps integration for property locations
- **Property Creation** with location picker and amenity selection
- **Host Dashboard** with property management and analytics

### 👤 User System
- **Secure Authentication** with JWT tokens and password encryption
- **User Profiles** with personal information and preferences
- **Role-based Access** - Guests can book, Hosts can list properties
- **Account Management** with profile updates and settings

### 💰 Booking & Payments
- **Real-time Booking System** with availability checking
- **Secure Payment Processing** via Stripe integration
- **Booking Management** for both guests and hosts
- **Payment History** and transaction tracking

### 🗺️ Location Services
- **Google Maps Integration** for property locations
- **Address Autocomplete** with geocoding
- **Interactive Map Picker** for property creation
- **Location-based Search** with radius filtering

### 📱 User Experience
- **Responsive Design** optimized for mobile and desktop
- **Modern UI** with Tailwind CSS styling
- **Real-time Notifications** for booking updates
- **Fast Loading** with optimized performance

### 🔒 Security & Reliability
- **Secure Authentication** with JWT tokens
- **Data Validation** with Pydantic schemas
- **Error Handling** with comprehensive 404 and error responses
- **CORS Configuration** for secure cross-origin requests

## 🛠️ Installation & Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
# On Windows:
venv\\Scripts\\activate
# On macOS/Linux:
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables in `.env` file

5. Run the application:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at: http://localhost:8000
API documentation: http://localhost:8000/docs

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables in `.env` file

4. Start the development server:
```bash
npm start
```

The frontend will be available at: http://localhost:3000

## � Deployment

This application is designed for easy deployment on modern platforms:

- **Frontend**: Deploy on Vercel, Netlify, or any static hosting
- **Backend**: Deploy on Railway, Render, or any Python hosting platform
- **Database**: Use Supabase, PostgreSQL, or any cloud database

## 📝 License

This project is licensed under the MIT License.
