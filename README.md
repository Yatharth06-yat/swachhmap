# 🗺️ SwachhMap - Smart Civic Issue Reporting System

A full-stack MERN web application that empowers citizens to report civic issues like garbage, potholes, waterlogging, and sanitation problems. Features real-time location detection, photo uploads, and an interactive map with colored status pins.

## ✨ Features

- **📍 Issue Reporting**: Upload photos with automatic location detection
- **🗺️ Interactive Map**: View all issues on OpenStreetMap with color-coded pins
- **👥 User Management**: JWT-based authentication for citizens and admins
- **📊 Admin Dashboard**: Track and manage all reported issues
- **📱 Responsive Design**: Works on desktop and mobile devices
- **🆓 100% Free**: Uses only free tools and APIs

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React.js + Leaflet.js | UI, Forms, and Interactive Map |
| Backend | Node.js + Express.js | REST API endpoints |
| Database | MongoDB (Local) | Issue and user storage |
| Image Hosting | Cloudinary (Free tier) | Photo upload & storage |
| Map | Leaflet.js + OpenStreetMap | Map visualization |
| Auth | JWT + bcrypt | Authentication system |

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SwachhMap
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```

3. **Set up MongoDB**
   - Install MongoDB locally
   - Start MongoDB service:
     ```bash
     # On macOS with Homebrew
     brew services start mongodb-community
     
     # On Ubuntu/Linux
     sudo systemctl start mongod
     
     # On Windows
     net start MongoDB
     ```

4. **Configure Environment Variables**
   
   Edit `backend/.env` file:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/swachhmap
   JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
   CLOUDINARY_CLOUD_NAME=demo
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

5. **Start the application**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend React app on http://localhost:3000

## 📋 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user & return JWT |
| GET | `/api/auth/me` | Get logged-in user |
| GET | `/api/issues` | Get all civic issues |
| POST | `/api/issues` | Report a new issue |
| PUT | `/api/issues/:id` | Update issue status |
| DELETE | `/api/issues/:id` | Delete issue (Admin only) |
| GET | `/api/issues/my-reports` | Get reports by logged-in user |
| GET | `/api/issues/admin/stats` | Get admin statistics |

## 🎯 Usage

### For Citizens

1. **Register/Login**: Create an account or sign in
2. **Report Issue**: 
   - Navigate to "Report Issue"
   - Fill in title, description, and category
   - Upload a photo (optional)
   - Allow location access for automatic coordinates
   - Submit the report
3. **Track Reports**: View your submitted reports in "My Reports"
4. **View Map**: See all community issues on the interactive map

### For Admins

1. **Login**: Use admin credentials
2. **Dashboard**: View statistics and all reported issues
3. **Manage Issues**: 
   - Update status (Reported → In-progress → Resolved)
   - Delete inappropriate reports
   - View detailed analytics
4. **Map View**: Monitor issues geographically

## 🗂️ Project Structure

```
SwachhMap/
├── backend/
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── issueController.js
│   ├── models/
│   │   ├── User.js
│   │   └── Issue.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── issueRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   └── utils/
│       └── cloudinary.js
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── MapComponent.jsx
│   │   │   ├── IssueCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Report.jsx
│   │   │   ├── Map.jsx
│   │   │   ├── MyReports.jsx
│   │   │   └── Admin.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   └── styles/
│   │       └── app.css
│   └── package.json
└── README.md
```

## 🎨 Issue Categories

- **🗑️ Garbage**: Overflowing bins, illegal dumping, waste management
- **🕳️ Potholes**: Road damage, broken pavements, traffic hazards
- **💧 Waterlogging**: Drainage issues, flooding, water stagnation
- **🚿 Sanitation**: Public toilet issues, sewage problems, hygiene

## 🔧 Configuration

### Cloudinary Setup (Optional)

1. Create a free account at [Cloudinary](https://cloudinary.com/)
2. Get your credentials from the dashboard
3. Update the `.env` file with your credentials
4. If not configured, images won't be uploaded but the app will still work

### MongoDB Setup

The app uses a local MongoDB database. Make sure MongoDB is running:

```bash
# Check if MongoDB is running
mongosh

# If not running, start it
# macOS: brew services start mongodb-community
# Ubuntu: sudo systemctl start mongod
# Windows: net start MongoDB
```

## 🚀 Deployment

### Backend Deployment
- Deploy to Heroku, Railway, or any Node.js hosting service
- Set environment variables in your hosting platform
- Use MongoDB Atlas for production database

### Frontend Deployment
- Build the React app: `npm run build`
- Deploy to Netlify, Vercel, or any static hosting service
- Update API URLs in production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 Demo Accounts

For testing purposes, you can create these demo accounts:

- **Admin**: admin@demo.com / password123
- **Citizen**: citizen@demo.com / password123

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running locally
   - Check the connection string in `.env`

2. **Location Not Working**
   - Enable location services in your browser
   - Use HTTPS in production for geolocation API

3. **Image Upload Failing**
   - Check Cloudinary credentials
   - Ensure file size is under 5MB

4. **Port Already in Use**
   - Change ports in package.json scripts
   - Kill existing processes: `lsof -ti:5000 | xargs kill`

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- OpenStreetMap for free map tiles
- Leaflet.js for map functionality
- Cloudinary for image hosting
- MongoDB for database
- React.js community for excellent documentation

---

**Made with ❤️ for cleaner, smarter cities**