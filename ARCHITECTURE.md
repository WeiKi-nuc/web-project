# dodepcs - CS2 Case Opening Platform Architecture

## Project Structure

```
dodepcs/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js      # PostgreSQL configuration
│   │   │   ├── redis.js         # Redis configuration
│   │   │   ├── steam.js         # Steam API configuration
│   │   │   └── jwt.js           # JWT authentication config
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── caseController.js
│   │   │   ├── userController.js
│   │   │   ├── inventoryController.js
│   │   │   ├── paymentController.js
│   │   │   ├── chatController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT verification
│   │   │   ├── role.js           # RBAC middleware
│   │   │   ├── rateLimit.js      # Rate limiting
│   │   │   └── validation.js     # Request validation
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Case.js
│   │   │   ├── Item.js
│   │   │   ├── Opening.js
│   │   │   ├── Transaction.js
│   │   │   ├── ChatMessage.js
│   │   │   └── index.js          # Sequelize associations
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── cases.js
│   │   │   ├── users.js
│   │   │   ├── inventory.js
│   │   │   ├── payments.js
│   │   │   ├── chat.js
│   │   │   ├── admin.js
│   │   │   └── index.js
│   │   ├── services/
│   │   │   ├── steamService.js   # Steam Web API integration
│   │   │   ├── caseOpeningService.js
│   │   │   ├── paymentService.js
│   │   │   ├── socketService.js  # WebSocket handling
│   │   │   └── probabilityService.js
│   │   ├── websocket/
│   │   │   ├── server.js         # Socket.IO setup
│   │   │   ├── handlers/
│   │   │   │   ├── chatHandler.js
│   │   │   │   ├── caseOpeningHandler.js
│   │   │   │   └── liveFeedHandler.js
│   │   │   └── middleware/
│   │   │       └── socketAuth.js
│   │   └── server.js             # Main entry point
│   ├── migrations/               # Database migrations
│   ├── seeders/                  # Seed data
│   ├── .env
│   ├── package.json
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   │   ├── locales/
│   │   │   ├── en/
│   │   │   │   └── translation.json
│   │   │   ├── zh/
│   │   │   │   └── translation.json
│   │   │   └── ru/
│   │   │       └── translation.json
│   │   ├── images/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   ├── Loader.jsx
│   │   │   │   └── Toast.jsx
│   │   │   ├── layout/
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── Layout.jsx
│   │   │   ├── cases/
│   │   │   │   ├── CaseCard.jsx
│   │   │   │   ├── CaseGrid.jsx
│   │   │   │   ├── OpeningAnimation.jsx
│   │   │   │   └── ItemReveal.jsx
│   │   │   ├── inventory/
│   │   │   │   ├── InventoryGrid.jsx
│   │   │   │   ├── ItemCard.jsx
│   │   │   │   └── WithdrawModal.jsx
│   │   │   ├── chat/
│   │   │   │   ├── ChatWidget.jsx
│   │   │   │   └── ChatMessage.jsx
│   │   │   └── auth/
│   │   │       ├── SteamLogin.jsx
│   │   │       └── UserProfile.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Cases.jsx
│   │   │   ├── Inventory.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Payments.jsx
│   │   │   ├── FAQ.jsx
│   │   │   ├── Admin/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── UserManagement.jsx
│   │   │   │   └── CaseManagement.jsx
│   │   │   └── NotFound.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useSocket.js
│   │   │   ├── useCases.js
│   │   │   └── useInventory.js
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── SocketContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── services/
│   │   │   ├── api.js            # Axios instance
│   │   │   ├── caseService.js
│   │   │   ├── userService.js
│   │   │   └── paymentService.js
│   │   ├── i18n.js               # i18next configuration
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── tailwind.config.js
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
├── .github/
│   └── workflows/
│       └── ci-cd.yml
└── README.md
```

---

## Backend API Endpoints

### Authentication Endpoints
| Method | Endpoint | Description | Access | Request Schema | Response Schema |
|--------|----------|-------------|--------|----------------|-----------------|
| `GET` | `/api/auth/steam` | Initialize Steam OAuth | Public | - | Redirect to Steam |
| `GET` | `/api/auth/steam/callback` | Steam OAuth callback | Public | - | `{ user, token }` |
| `GET` | `/api/auth/me` | Get current user | Authenticated | - | `{ id, steamId, username, avatar, balance, role }` |
| `POST` | `/api/auth/logout` | Logout user | Authenticated | - | `{ success: true }` |

### Cases Endpoints
| Method | Endpoint | Description | Access | Request Schema | Response Schema |
|--------|----------|-------------|--------|----------------|-----------------|
| `GET` | `/api/cases` | Get all available cases | Public | - | `[{ id, name, price, image, items, rtp }]` |
| `GET` | `/api/cases/:id` | Get case details | Public | - | `{ id, name, price, items[] }` |
| `POST` | `/api/cases/:id/open` | Open a case | Authenticated | - | `{ openingId, item, rarity, value }` |
| `GET` | `/api/cases/openings` | Get case opening history | Authenticated | `?page=1&limit=20` | `{ data[], total, page }` |
| `GET` | `/api/cases/live-feed` | Get recent public openings | Public | `?limit=50` | `[{ user, case, item, timestamp }]` |

### User/Inventory Endpoints
| Method | Endpoint | Description | Access | Request Schema | Response Schema |
|--------|----------|-------------|--------|----------------|-----------------|
| `GET` | `/api/users/:id/inventory` | Get user inventory | Authenticated | `?page=1&limit=50` | `{ items[], total }` |
| `POST` | `/api/inventory/:itemId/withdraw` | Withdraw to Steam | Authenticated | - | `{ tradeUrl, status }` |
| `POST` | `/api/inventory/:itemId/sell` | Sell item for balance | Authenticated | - | `{ success, newBalance }` |

### Payment Endpoints
| Method | Endpoint | Description | Access | Request Schema | Response Schema |
|--------|----------|-------------|--------|----------------|-----------------|
| `POST` | `/api/payments/deposit` | Create deposit | Authenticated | `{ amount, method }` | `{ paymentId, url }` |
| `GET` | `/api/payments/history` | Payment history | Authenticated | - | `[{ id, amount, status, date }]` |
| `POST` | `/api/payments/webhook` | Payment provider webhook | Public | Provider specific | `{ success }` |

### Admin Endpoints (RBAC Protected)
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/api/admin/users` | List all users | Admin |
| `PUT` | `/api/admin/users/:id` | Update user | Admin |
| `POST` | `/api/admin/cases` | Create case | Admin |
| `PUT` | `/api/admin/cases/:id` | Update case | Admin |
| `GET` | `/api/admin/statistics` | Platform statistics | Admin |
| `GET` | `/api/admin/transactions` | All transactions | Admin |

---

## Frontend Routes and Components

### Public Routes
| Path | Page Component | Embedded Components | Description |
|------|----------------|---------------------|-------------|
| `/` | `Home.jsx` | `CaseGrid`, `LiveFeed`, `PromoBanner` | Landing page with featured cases |
| `/cases` | `Cases.jsx` | `CaseCard`, `CategoryFilter`, `SearchBar` | Browse all available cases |
| `/cases/:id` | `CaseDetail.jsx` | `CaseViewer`, `ItemList`, `OpeningAnimation` | Single case view with opening functionality |
| `/faq` | `FAQ.jsx` | `Accordion` | Frequently asked questions |
| `/login` | `Login.jsx` | `SteamLogin` | Authentication page |

### Protected Routes (Authenticated Users)
| Path | Page Component | Embedded Components |
|------|----------------|---------------------|
| `/inventory` | `Inventory.jsx` | `InventoryGrid`, `WithdrawModal`, `ItemFilters` |
| `/profile` | `Profile.jsx` | `UserProfile`, `TransactionHistory`, `OpeningHistory` |
| `/deposit` | `Deposit.jsx` | `PaymentMethods`, `AmountSelector` |
| `/withdraw` | `Withdraw.jsx` | `SteamTradeForm`, `ItemSelection` |

### Admin Routes (Admin Only)
| Path | Page Component |
|------|----------------|
| `/admin` | `Dashboard.jsx` |
| `/admin/users` | `UserManagement.jsx` |
| `/admin/cases` | `CaseManagement.jsx` |
| `/admin/transactions` | `TransactionList.jsx` |

### Core Component Hierarchy
```
App
└── Layout
    ├── Header
    │   ├── Logo
    │   ├── Navigation
    │   ├── BalanceDisplay
    │   ├── LanguageSelector
    │   └── UserMenu
    ├── ChatWidget (persistent)
    ├── PageContent (Router Outlet)
    └── Footer
```

---

## Sample Component Code (JSX)

### CaseCard Component with i18n
```jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

export function CaseCard({ id, name, price, rtp, image, itemCount, onOpen }) {
  const { t } = useTranslation();
  
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-4 flex flex-col items-center border border-gray-700 hover:border-yellow-500 transition-all"
    >
      <div className="relative">
        <img 
          src={image} 
          alt={name} 
          className="w-40 h-40 object-contain drop-shadow-lg"
        />
        <span className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded-full font-bold">
          {itemCount} {t('items')}
        </span>
      </div>
      
      <h3 className="mt-3 text-lg font-bold text-white">{name}</h3>
      
      <div className="flex items-center gap-4 mt-2 w-full justify-center">
        <div className="text-center">
          <p className="text-xs text-gray-400">{t('price')}</p>
          <p className="text-yellow-400 font-bold">{price.toFixed(2)}€</p>
        </div>
        <div className="text-center">
          <p className="text-xs text-gray-400">{t('rtp')}</p>
          <p className="text-green-400 font-bold">{rtp}%</p>
        </div>
      </div>
      
      <button
        onClick={() => onOpen(id)}
        className="mt-4 w-full px-4 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg font-bold text-black hover:from-yellow-400 hover:to-orange-400 transition-all"
      >
        {t('open_case')}
      </button>
    </motion.div>
  );
}
```

### OpeningAnimation Component (Three.js Placeholder)
```jsx
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';

export function OpeningAnimation({ caseData, onComplete }) {
  const { t } = useTranslation();
  const containerRef = useRef();
  const [phase, setPhase] = useState('spinning');

  useEffect(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 400 / 300, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(400, 300);
    containerRef.current.appendChild(renderer.domElement);

    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshBasicMaterial({ color: 0xffd700 });
    const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
    camera.position.z = 5;

    let frame = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      cube.rotation.x += 0.05;
      cube.rotation.y += 0.05;
      frame++;
      
      if (frame > 180) setPhase('reveal');
      renderer.render(scene, camera);
    };
    animate();

    const timeout = setTimeout(() => onComplete(), 3000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div ref={containerRef} className="w-96 h-72" />
      <p className="text-xl font-bold text-white mt-4">
        {phase === 'spinning' ? t('opening_spinning') : t('opening_reveal')}
      </p>
    </div>
  );
}
```

### ChatWidget Component
```jsx
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSocket } from '../hooks/useSocket';

export function ChatWidget() {
  const { t } = useTranslation();
  const { socket, connected } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (socket) {
      socket.on('chat:message', (message) => {
        setMessages(prev => [...prev.slice(-49), message]);
      });
    }
    return () => socket?.off('chat:message');
  }, [socket]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && connected) {
      socket.emit('chat:send', { content: newMessage });
      setNewMessage('');
    }
  };

  return (
    <div className={`fixed bottom-4 right-4 w-80 bg-gray-900 rounded-xl shadow-2xl border border-gray-700 transition-all ${isOpen ? 'h-96' : 'h-12'}`}>
      <div 
        className="flex items-center justify-between p-3 border-b border-gray-700 cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-white font-semibold">{t('live_chat')}</span>
        <span className="text-green-400 text-sm">● {connected ? t('online') : t('offline')}</span>
      </div>
      
      {isOpen && (
        <>
          <div className="h-64 overflow-y-auto p-3 space-y-2">
            {messages.map((msg, i) => (
              <div key={i} className="flex gap-2">
                <img src={msg.userAvatar} alt="" className="w-7 h-7 rounded-full" />
                <div>
                  <span className="text-yellow-400 text-sm font-medium">{msg.username}</span>
                  <p className="text-gray-300 text-sm">{msg.content}</p>
                </div>
              </div>
            ))}
          </div>
          
          <form onSubmit={sendMessage} className="p-3 border-t border-gray-700">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={t('type_message')}
              className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </form>
        </>
      )}
    </div>
  );
}
```

### Backend Case Controller Example
```javascript
// backend/src/controllers/caseController.js
const { Case, Item, Opening } = require('../models');
const { Op } = require('sequelize');
const probabilityService = require('../services/probabilityService');

exports.openCase = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const caseItem = await Case.findByPk(id, { include: [Item] });
    if (!caseItem) return res.status(404).json({ error: 'Case not found' });
    
    if (req.user.balance < caseItem.price) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }
    
    const wonItem = probabilityService.selectItemByRarity(caseItem.items);
    const opening = await Opening.create({
      userId,
      caseId: caseItem.id,
      itemId: wonItem.id,
      value: wonItem.price
    });
    
    await req.user.decrement('balance', { by: caseItem.price });
    
    req.io.emit('live-feed:new', {
      id: opening.id,
      user: { username: req.user.username, avatar: req.user.avatar },
      case: { name: caseItem.name, image: caseItem.image },
      item: wonItem,
      timestamp: new Date()
    });
    
    res.json({
      openingId: opening.id,
      item: wonItem,
      rarity: wonItem.rarity,
      value: wonItem.price,
      newBalance: req.user.balance - caseItem.price
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to open case' });
  }
};
```

---

## WebSocket and Real-Time Features

### Socket.IO Events

#### Chat Namespace
| Event Name | Direction | Payload | Description |
|------------|-----------|---------|-------------|
| `chat:send` | Client → Server | `{ content: string }` | Send chat message |
| `chat:message` | Server → Client | `{ id, userId, username, userAvatar, content, timestamp }` | Broadcast new message |
| `chat:history` | Server → Client | `messages[]` | Send last 50 messages on connect |

#### Case Opening / Live Feed
| Event Name | Direction | Payload | Description |
|------------|-----------|---------|-------------|
| `live-feed:new` | Server → Client | `{ user, case, item, timestamp }` | Broadcast public case opening |
| `opening:start` | Client → Server | `{ caseId }` | Subscribe to opening updates |
| `opening:progress` | Server → Client | `{ phase, itemPreview }` | Opening animation progress |

#### User-Specific Events
| Event Name | Direction | Payload | Description |
|------------|-----------|---------|-------------|
| `balance:update` | Server → Client | `{ newBalance }` | Real-time balance update |
| `inventory:new` | Server → Client | `{ item }` | New item received |
| `withdraw:status` | Server → Client | `{ status, tradeId }` | Withdrawal status update |

### WebSocket Server Configuration
```javascript
// backend/src/websocket/server.js
const { Server } = require('socket.io');
const socketAuth = require('./middleware/socketAuth');
const chatHandler = require('./handlers/chatHandler');
const liveFeedHandler = require('./handlers/liveFeedHandler');

module.exports = (server) => {
  const io = new Server(server, {
    cors: { origin: process.env.FRONTEND_URL, credentials: true }
  });
  
  io.use(socketAuth);
  
  io.on('connection', (socket) => {
    console.log('User connected:', socket.user.username);
    
    chatHandler(io, socket);
    liveFeedHandler(io, socket);
    
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.user.username);
    });
  });
  
  return io;
};
```

---

## DevOps and Deployment

### docker-compose.yml
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: dodepcs
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U admin"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - REDIS_HOST=redis
      - STEAM_API_KEY=${STEAM_API_KEY}
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    environment:
      - VITE_API_URL=http://localhost:5000/api
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
```

### GitHub Actions CI/CD (.github/workflows/ci-cd.yml)
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Backend - Install dependencies
        working-directory: ./backend
        run: npm ci
      
      - name: Backend - Lint
        working-directory: ./backend
        run: npm run lint
      
      - name: Frontend - Install dependencies
        working-directory: ./frontend
        run: npm ci
      
      - name: Frontend - Lint & Type Check
        working-directory: ./frontend
        run: npm run lint && npm run typecheck

  build-and-deploy:
    needs: lint-and-test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      
      - name: Login to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push backend
        uses: docker/build-push-action@v5
        with:
          context: ./backend
          push: true
          tags: dodepcs/backend:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max
      
      - name: Build and push frontend
        uses: docker/build-push-action@v5
        with:
          context: ./frontend
          push: true
          tags: dodepcs/frontend:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Deploy to production
        run: |
          echo "Deploy to your server here"
```

---

## UI/UX and i18n Details

### Tailwind CSS Configuration
```javascript
// frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7e5',
          500: '#f59e0b', // Yellow/gold brand color
          600: '#d97706',
        },
        rarity: {
          consumer: '#b0c3d9',
          industrial: '#5e98d9',
          milspec: '#4b69ff',
          restricted: '#8847ff',
          classified: '#d32ce6',
          covert: '#eb4b4b',
          knife: '#ffd700',
        }
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #fff, 0 0 10px #f59e0b' },
          '100%': { boxShadow: '0 0 20px #fff, 0 0 30px #f59e0b' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
```

### i18next Configuration
```javascript
// frontend/src/i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    debug: false,
    supportedLngs: ['en', 'zh', 'ru'],
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: '/locales/{{lng}}/translation.json',
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
```

### Example Translation File (en/translation.json)
```json
{
  "nav": {
    "home": "Home",
    "cases": "Cases",
    "inventory": "Inventory",
    "deposit": "Deposit",
    "faq": "FAQ"
  },
  "common": {
    "price": "Price",
    "items": "items",
    "rtp": "RTP",
    "balance": "Balance",
    "loading": "Loading..."
  },
  "cases": {
    "open_case": "Open Case",
    "opening_spinning": "Spinning...",
    "opening_reveal": "Revealing Item!",
    "you_won": "You won!"
  },
  "chat": {
    "live_chat": "Live Chat",
    "online": "Online",
    "offline": "Offline",
    "type_message": "Type a message..."
  },
  "auth": {
    "login_steam": "Login with Steam",
    "logout": "Logout"
  }
}
```

### Layout Component
```jsx
// frontend/src/components/layout/Layout.jsx
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { ChatWidget } from '../chat/ChatWidget';

export function Layout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>
      <ChatWidget />
      <Footer />
    </div>
  );
}
```

### Language Selector Component
```jsx
// frontend/src/components/common/LanguageSelector.jsx
import { useTranslation } from 'react-i18next';

export function LanguageSelector() {
  const { i18n } = useTranslation();
  
  const languages = [
    { code: 'en', label: 'EN' },
    { code: 'zh', label: '中文' },
    { code: 'ru', label: 'RU' },
  ];

  return (
    <div className="flex gap-1">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => i18n.changeLanguage(lang.code)}
          className={`px-2 py-1 text-xs rounded transition-all ${
            i18n.language === lang.code
              ? 'bg-yellow-500 text-black font-bold'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
```

---

## Summary

This architecture provides a complete foundation for the dodepcs CS2 case opening platform with:

1. **Scalable Backend**: Node.js/Express with PostgreSQL for persistence, Redis for caching, and Socket.IO for real-time features
2. **Modern Frontend**: React with Tailwind CSS, i18next localization, and Three.js animations
3. **Steam Integration**: Full OAuth authentication and item withdrawal via Steam Web API
4. **Real-time Features**: Live chat, case opening feed, and instant balance updates via WebSockets
5. **Security**: JWT authentication, role-based access control, and rate limiting
6. **DevOps**: Docker containerization and GitHub Actions CI/CD pipeline
7. **Multi-language Support**: English, Chinese, and Russian with i18next

All components follow industry best practices and are ready for immediate development.

