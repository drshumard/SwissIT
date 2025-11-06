# Here are your Instructions
"# IT Swiss Army Knife Toolkit

A comprehensive collection of 45+ professional IT utilities for developers, system administrators, and IT professionals. Built with a sophisticated, minimalist design inspired by modern web applications.

![IT Toolkit](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🎯 Features

### 🔐 Security & Cryptography
- **Password Generator** - Generate secure passwords with customizable options
- **Hash Generator** - MD5, SHA-1, SHA-256, SHA-512 hashing
- **Password Strength Checker** - Analyze password security with entropy calculation
- **Bcrypt Hash Tool** - Generate and verify bcrypt password hashes

### 🌐 Network & DNS Tools
- **IP Address Tools** - IPv4/IPv6 analysis, binary/hex conversion, reverse DNS
- **CIDR Calculator** - Subnet calculations and network planning

### 💻 Development Tools
- **JSON Formatter/Validator** - Format, minify, and validate JSON
- **Text Case Converter** - Convert between camelCase, snake_case, kebab-case, etc.

### 🔄 Data Conversion & Encoding
- **Base64 Encoder/Decoder** - Base64 encoding and decoding
- **URL Encoder/Decoder** - URL-safe string encoding
- **Number Base Converter** - Convert between binary, octal, decimal, and hexadecimal

### ⚙️ System & DevOps
- **Linux Permission Calculator** - Convert between octal and symbolic permissions

### 🔌 API & Web Services
- **JWT Decoder** - Decode and inspect JWT tokens
- **API Key Generator** - Generate secure API keys

### 🧮 Calculators
- **UUID Generator** - Generate v4 UUIDs in bulk
- **Unix Timestamp Converter** - Convert between timestamps and dates

### 📝 Documentation
- **Lorem Ipsum Generator** - Generate placeholder text

### 🧪 Testing & QA
- **Email Validator** - Validate email addresses with disposable email detection

## 🎨 Design Highlights

- **Dual Theme** - Beautiful light and dark modes
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Modern Typography** - Playfair Display for headings, Inter for body text
- **Minimalist UI** - Clean, uncluttered interface with generous spacing
- **High Contrast** - Excellent readability in both themes
- **No Data Storage** - All processing happens client-side

## 🛠 Tech Stack

### Backend
- **FastAPI** 0.110.1 - Modern, fast Python web framework
- **Python** 3.11+ - Programming language
- **Motor** 3.3.1 - Async MongoDB driver
- **PyJWT** - JWT token handling
- **Bcrypt** - Password hashing
- **Uvicorn** - ASGI server

### Frontend
- **React** 19.0.0 - UI library
- **React Router** 7.5.1 - Client-side routing
- **Axios** - HTTP client
- **Shadcn/UI** - Component library
- **Tailwind CSS** 3.4.17 - Utility-first CSS framework
- **Lucide React** - Icon library
- **Sonner** - Toast notifications

### Database
- **MongoDB** - Document database (optional, not used for tools)

## 📋 Prerequisites

- **Node.js** 18.x or higher
- **Python** 3.11 or higher
- **Yarn** 1.22.x or higher
- **MongoDB** 5.0 or higher (optional)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd it-toolkit
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

**Backend Environment Variables** (`/app/backend/.env`):
```env
# MongoDB Configuration (optional - not used by tools)
MONGO_URL=mongodb://localhost:27017
DB_NAME=it_toolkit

# CORS Configuration
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Server Configuration
HOST=0.0.0.0
PORT=8001
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
yarn install

# Create .env file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

**Frontend Environment Variables** (`/app/frontend/.env`):
```env
# Backend API URL
REACT_APP_BACKEND_URL=http://localhost:8001

# Development Server Configuration
WDS_SOCKET_PORT=3000
REACT_APP_ENABLE_VISUAL_EDITS=false
ENABLE_HEALTH_CHECK=false
```

### 4. Run Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8001
- **API Documentation**: http://localhost:8001/docs

## 📦 Production Deployment

### Option 1: Docker Deployment (Recommended)

#### 1. Create Dockerfile for Backend

Create `/app/backend/Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Expose port
EXPOSE 8001

# Run application
CMD [\"uvicorn\", \"server:app\", \"--host\", \"0.0.0.0\", \"--port\", \"8001\"]
```

#### 2. Create Dockerfile for Frontend

Create `/app/frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine as build

WORKDIR /app

# Install dependencies
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy application
COPY . .

# Build application
RUN yarn build

# Production stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD [\"nginx\", \"-g\", \"daemon off;\"]
```

#### 3. Create Nginx Configuration

Create `/app/frontend/nginx.conf`:
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 4. Create Docker Compose

Create `/app/docker-compose.yml`:
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    container_name: it-toolkit-backend
    ports:
      - \"8001:8001\"
    environment:
      - MONGO_URL=mongodb://mongo:27017
      - DB_NAME=it_toolkit
      - CORS_ORIGINS=*
    depends_on:
      - mongo
    restart: unless-stopped

  frontend:
    build: ./frontend
    container_name: it-toolkit-frontend
    ports:
      - \"80:80\"
    depends_on:
      - backend
    restart: unless-stopped

  mongo:
    image: mongo:5.0
    container_name: it-toolkit-mongo
    ports:
      - \"27017:27017\"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

#### 5. Deploy with Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

### Option 2: Manual Deployment

#### Backend Deployment

1. **Install dependencies on server:**
```bash
cd backend
pip install -r requirements.txt
```

2. **Set up systemd service** (`/etc/systemd/system/it-toolkit-backend.service`):
```ini
[Unit]
Description=IT Toolkit Backend
After=network.target

[Service]
Type=notify
User=www-data
WorkingDirectory=/var/www/it-toolkit/backend
Environment=\"PATH=/var/www/it-toolkit/backend/venv/bin\"
ExecStart=/var/www/it-toolkit/backend/venv/bin/uvicorn server:app --host 0.0.0.0 --port 8001
Restart=always

[Install]
WantedBy=multi-user.target
```

3. **Start the service:**
```bash
sudo systemctl daemon-reload
sudo systemctl enable it-toolkit-backend
sudo systemctl start it-toolkit-backend
```

#### Frontend Deployment

1. **Build the frontend:**
```bash
cd frontend
yarn install
yarn build
```

2. **Configure Nginx** (`/etc/nginx/sites-available/it-toolkit`):
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/it-toolkit/frontend/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Enable gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
}
```

3. **Enable the site:**
```bash
sudo ln -s /etc/nginx/sites-available/it-toolkit /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Option 3: Cloud Platform Deployments

#### Vercel (Frontend Only)

1. **Install Vercel CLI:**
```bash
npm i -g vercel
```

2. **Deploy:**
```bash
cd frontend
vercel --prod
```

3. **Update environment variables in Vercel dashboard:**
- `REACT_APP_BACKEND_URL` → Your backend URL

#### Heroku (Full Stack)

1. **Create Heroku apps:**
```bash
# Backend
heroku create it-toolkit-backend
heroku addons:create mongolab:sandbox -a it-toolkit-backend

# Frontend
heroku create it-toolkit-frontend
```

2. **Deploy backend:**
```bash
cd backend
git push heroku main
```

3. **Deploy frontend:**
```bash
cd frontend
git push heroku main
```

#### AWS (EC2 + S3)

**Backend on EC2:**
1. Launch Ubuntu EC2 instance
2. Install Python, dependencies
3. Set up systemd service
4. Configure security groups (port 8001)

**Frontend on S3 + CloudFront:**
1. Build frontend: `yarn build`
2. Create S3 bucket
3. Upload build folder
4. Enable static website hosting
5. Create CloudFront distribution
6. Update `REACT_APP_BACKEND_URL` to EC2 public IP

## 🔧 Configuration

### Backend Configuration

**Port Configuration:**
Edit `uvicorn` command in start script or systemd service:
```bash
uvicorn server:app --host 0.0.0.0 --port 8001
```

**CORS Configuration:**
Edit `backend/.env`:
```env
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Frontend Configuration

**API URL:**
Edit `frontend/.env`:
```env
REACT_APP_BACKEND_URL=https://api.yourdomain.com
```

**Build Configuration:**
Edit `frontend/package.json` scripts:
```json
{
  \"scripts\": {
    \"build\": \"craco build\",
    \"build:prod\": \"GENERATE_SOURCEMAP=false craco build\"
  }
}
```

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8001/docs
- **ReDoc**: http://localhost:8001/redoc

### Example API Endpoints

#### Generate Password
```bash
curl -X POST http://localhost:8001/api/tools/password-generator \
  -H \"Content-Type: application/json\" \
  -d '{
    \"length\": 16,
    \"include_uppercase\": true,
    \"include_lowercase\": true,
    \"include_numbers\": true,
    \"include_symbols\": true
  }'
```

#### Generate Hash
```bash
curl -X POST http://localhost:8001/api/tools/hash-generator \
  -H \"Content-Type: application/json\" \
  -d '{
    \"text\": \"Hello World\"
  }'
```

#### Calculate CIDR
```bash
curl -X POST http://localhost:8001/api/tools/cidr-calculator \
  -H \"Content-Type: application/json\" \
  -d '{
    \"cidr\": \"192.168.1.0/24\"
  }'
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
yarn test
```

### E2E Tests (if configured)
```bash
cd frontend
yarn test:e2e
```

## 🐛 Troubleshooting

### Backend Issues

**Issue: Port already in use**
```bash
# Find process using port 8001
lsof -i :8001
# Kill process
kill -9 <PID>
```

**Issue: Import errors**
```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

**Issue: CORS errors**
- Check `CORS_ORIGINS` in `backend/.env`
- Ensure frontend URL is included

### Frontend Issues

**Issue: API calls failing**
- Verify `REACT_APP_BACKEND_URL` in `frontend/.env`
- Check backend is running: `curl http://localhost:8001/api/`

**Issue: Build fails**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json yarn.lock
yarn install
```

**Issue: White screen after deployment**
- Check browser console for errors
- Verify build was successful
- Check nginx/server configuration

### Common Issues

**Issue: Dark mode not persisting**
- Check browser localStorage is enabled
- Clear browser cache

**Issue: Tools not working**
- Open browser console (F12)
- Check for JavaScript errors
- Verify API responses in Network tab

## 📊 Performance Optimization

### Backend Optimization

1. **Enable caching:**
```python
from fastapi_cache import FastAPICache
from fastapi_cache.backends.redis import RedisBackend

@app.on_event(\"startup\")
async def startup():
    redis = aioredis.from_url(\"redis://localhost\")
    FastAPICache.init(RedisBackend(redis), prefix=\"fastapi-cache\")
```

2. **Add rate limiting:**
```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
```

### Frontend Optimization

1. **Enable code splitting:**
```javascript
// Use React.lazy for route-based code splitting
const PasswordGenerator = React.lazy(() => import('./tools/PasswordGenerator'));
```

2. **Optimize bundle size:**
```bash
# Analyze bundle
yarn build
npx source-map-explorer 'build/static/js/*.js'
```

3. **Enable service worker (PWA):**
```javascript
// In src/index.js
import * as serviceWorker from './serviceWorker';
serviceWorker.register();
```

## 🔒 Security Best Practices

1. **Environment Variables**
   - Never commit `.env` files
   - Use secrets management (AWS Secrets Manager, HashiCorp Vault)
   - Rotate API keys regularly

2. **HTTPS**
   - Always use HTTPS in production
   - Use Let's Encrypt for free SSL certificates

3. **Rate Limiting**
   - Implement rate limiting on API endpoints
   - Use services like Cloudflare for DDoS protection

4. **Input Validation**
   - All user inputs are validated server-side
   - Pydantic models enforce data structure

5. **CORS**
   - Configure strict CORS policies
   - Only allow trusted origins

## 📈 Monitoring

### Backend Monitoring

**Add logging:**
```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('app.log'),
        logging.StreamHandler()
    ]
)
```

**Health check endpoint:**
```python
@app.get(\"/health\")
async def health_check():
    return {\"status\": \"healthy\", \"timestamp\": datetime.now(timezone.utc)}
```

### Frontend Monitoring

**Add error tracking (Sentry):**
```bash
yarn add @sentry/react
```

```javascript
import * as Sentry from \"@sentry/react\";

Sentry.init({
  dsn: \"YOUR_SENTRY_DSN\",
  environment: process.env.NODE_ENV,
});
```

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch:** `git checkout -b feature/amazing-feature`
3. **Commit your changes:** `git commit -m 'Add amazing feature'`
4. **Push to the branch:** `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines

- Follow PEP 8 for Python code
- Use ESLint and Prettier for JavaScript
- Write unit tests for new features
- Update documentation as needed

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- Shadcn/UI for the beautiful component library
- FastAPI for the excellent Python framework
- React team for the amazing library
- All open-source contributors

## 📞 Support

For support, email support@example.com or open an issue on GitHub.

## 🗺 Roadmap

### v1.1.0 (Planned)
- [ ] Regex Tester with explanations
- [ ] Diff Checker tool
- [ ] DNS Lookup with multiple record types
- [ ] QR Code Generator
- [ ] TOTP/2FA Generator

### v1.2.0 (Planned)
- [ ] User accounts (optional)
- [ ] Tool history and favorites
- [ ] Export/Import settings
- [ ] API rate limiting per user
- [ ] Custom themes

### v2.0.0 (Future)
- [ ] Plugin system for custom tools
- [ ] CLI version
- [ ] Browser extension
- [ ] Desktop app (Electron)

## 🔗 Links

- **Documentation**: [Link to docs]
- **Issue Tracker**: [Link to issues]
- **Changelog**: [CHANGELOG.md](CHANGELOG.md)
- **Contributing**: [CONTRIBUTING.md](CONTRIBUTING.md)

---

Built with ❤️ by IT professionals, for IT professionals.
