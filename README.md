# Python Ecommerce (Full Stack)

A complete ecommerce application built with Flask backend, React frontend, SQLAlchemy ORM, and user authentication.

## Tech Stack

### Backend
- **Flask** - Lightweight Python web framework
- **SQLAlchemy** - ORM for database operations
- **SQLite** - Local database (upgrade to PostgreSQL for production)
- **Flask-Login** - User authentication and session management
- **Flask-CORS** - Cross-origin resource sharing
- **Gunicorn** - Production WSGI server

### Frontend
- **React 18** - UI library loaded via CDN
- **Babel** - JSX transpilation in the browser
- **Vanilla CSS** - Responsive styling

### Deployment
- **Docker** - Containerization
- **Heroku** - Cloud platform (Procfile included)
- **Fly.io** - Alternative cloud platform (fly.toml included)

## Features

✅ **Authentication**
- User registration and login
- Session management
- Password hashing

✅ **Products**
- Browse 4 sample products
- Product images and descriptions
- Real-time price calculations

✅ **Shopping Cart**
- Add/remove items
- Adjust quantities
- Real-time total calculation

✅ **Orders**
- Place orders (requires authentication)
- Order history
- Order tracking

✅ **Database**
- User profiles
- Product catalog
- Order management with items

## Project Structure

```
.
├── app.py                    # Flask application & API routes
├── templates/
│   └── index.html            # React entry point
├── static/
│   ├── App.jsx               # React app component
│   ├── styles.css            # CSS styles
│   └── (app.js deleted - using React now)
├── requirements.txt          # Python dependencies
├── Dockerfile                # Docker container config
├── docker-compose.yml        # Local development with Docker
├── Procfile                  # Heroku deployment config
├── fly.toml                  # Fly.io deployment config
└── README.md
```

## Setup & Run (Local)

### Option 1: Manual Setup (Windows)

1. **Create virtual environment:**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. **Install dependencies:**
```powershell
pip install -r requirements.txt
```

3. **Run the app:**
```powershell
python app.py
```

4. **Open in browser:**
   - Visit http://127.0.0.1:5000

### Option 2: Docker Setup

1. **Build and run:**
```bash
docker-compose up --build
```

2. **Access:**
   - Visit http://localhost:5000

## Usage

### First Time
1. Register a new account
2. Login with your credentials
3. Browse products and add to cart
4. Click "Checkout" to place an order
5. View your order history in the "Orders" tab

### API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/products` | No | Get all products |
| POST | `/api/register` | No | Register new user |
| POST | `/api/login` | No | Login user |
| POST | `/api/logout` | Yes | Logout user |
| GET | `/api/user` | Yes | Get current user |
| POST | `/api/checkout` | Yes | Place an order |
| GET | `/api/orders` | Yes | Get user's orders |

## Deployment

### Heroku
```bash
heroku create your-app-name
git push heroku main
```

### Fly.io
```bash
flyctl launch
flyctl deploy
```

### Environment Variables
```
SECRET_KEY=your-secret-key-here
FLASK_ENV=production
```

## Notes

- Database file (`ecommerce.db`) is created automatically on first run
- Default products are seeded on initialization
- Passwords are hashed using Werkzeug security
- Session-based authentication (can be switched to JWT)
- To reset database, delete `ecommerce.db` and restart

## Future Enhancements

- [ ] Payment integration (Stripe/PayPal)
- [ ] Email notifications
- [ ] Product search and filtering
- [ ] Admin dashboard
- [ ] Review system
- [ ] Wishlist feature
- [ ] PostgreSQL for production
- [ ] API rate limiting
- [ ] Advanced logging

