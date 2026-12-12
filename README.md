# 🌾 GramSetu (Rural-First Food & Local Delivery Platform)

> **A production-quality hyperlocal food & essential delivery platform engineered specifically for rural India, villages, hamlets, and semi-urban clusters.**

---

## 📌 1. Project Purpose & Rural-First Philosophy

Existing urban food delivery platforms (Zomato, Swiggy) rely heavily on high-density restaurants, formal building numbers, 5G connections, and prepaid digital transactions. In rural areas, these assumptions fail:
- **Landmark-Based Addresses**: Addresses are anchored by landmarks (e.g., *"Near Maruti Mandir, 2nd house with blue gate behind Zilla Parishad Primary School"*).
- **Cluster Coverage**: Small village restaurants and home kitchens serve multiple surrounding villages (3–10 km radius).
- **Low-Bandwidth Mobile-First**: Minimal payloads and responsive UX designed for budget smartphones on fluctuating 3G/4G networks.
- **Cash on Delivery (COD) & UPI**: Direct-to-rider payments with secure delivery verification OTPs.
- **Local Languages**: Multilingual support (मराठी, हिन्दी, English) catering to rural customers, chefs, and riders.

---

## 🏗️ 2. Architectural Overview

```
                                  +-------------------------------------------------------+
                                  |                     GramSetu UI                       |
                                  |       (React 18 + Vite + TypeScript + Tailwind)       |
                                  |  - Mobile-First & Low Bandwidth Optimized             |
                                  |  - Regional Languages (मराठी, हिन्दी, English)        |
                                  |  - Full Customer Flow: Login -> Village -> Order     |
                                  +---------------------------+---------------------------+
                                                              |  HTTP / REST (JSON)
                                                              v
                                  +-------------------------------------------------------+
                                  |                 Express API Backend                   |
                                  |               (Node.js + TypeScript)                  |
                                  |  - JWT Authentication & Role Authorization            |
                                  |  - Zod Request Validation                             |
                                  |  - Multi-Village Service Area Resolution              |
                                  |  - Single-Restaurant Cart Manager                     |
                                  |  - Server-Side Pricing Verification                   |
                                  |  - Strict Order State Machine Validator               |
                                  +---------------------------+---------------------------+
                                                              |
                                                              v  Prisma ORM 6
                                  +-------------------------------------------------------+
                                  |                 PostgreSQL Database                   |
                                  |  - 20 Normalized Relational Models                    |
                                  |  - Immutable Order Items & Landmark Addresses         |
                                  +-------------------------------------------------------+
```

---

## 📱 3. Working Customer Flow (Phase 2)

```
[ LOGIN (Mobile + OTP) ]
           │
           ▼
[ SELECT VILLAGE (e.g. Bhugaon / Pirangut / Paud) ]
           │
           ▼
[ DISCOVER RESTAURANTS (Filtered by Village Delivery Cluster) ]
           │
           ▼
[ EXPLORE MENU & ADD TO CART (Server-Side Price Validation) ]
           │
           ▼
[ SELECT / CREATE RURAL LANDMARK ADDRESS ]
           │
           ▼
[ CHECKOUT & SELECT PAYMENT (COD / UPI) ]
           │
           ▼
[ PLACE ORDER (Prisma Transaction & Snapshot Generation) ]
           │
           ▼
[ LIVE ORDER TRACKING & STATUS TIMELINE ]
```

---

## 📡 4. Available API Endpoints

### Authentication & Profiles
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/v1/auth/request-otp` | Request 6-digit OTP (Safe Dev Mode logs to console) | No |
| `POST` | `/api/v1/auth/verify-otp` | Verify OTP, upsert user profile, return JWT token | No |
| `GET` | `/api/v1/auth/me` | Fetch authenticated user profile and saved addresses | Yes (Bearer JWT) |
| `PUT` | `/api/v1/auth/profile` | Update user name, email, preferred language | Yes (Bearer JWT) |

### Rural Villages & Service Areas
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/villages` | List active villages with optional `?district=&taluka=` | No |
| `GET` | `/api/v1/villages/:id` | Get village details, linked service areas, and kitchens | No |

### Restaurant & Menu Discovery
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/restaurants` | List restaurants (supports `?villageId=&category=&search=&isVeg=`) | No |
| `GET` | `/api/v1/restaurants/:id` | Get restaurant info, categories, and available menu items | No |

### Cart Management (Single-Restaurant Rule)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/cart` | Get active cart with server-recalculated prices | Yes (Bearer JWT) |
| `POST` | `/api/v1/cart/items` | Add item (handles restaurant conflict prompt) | Yes (Bearer JWT) |
| `PATCH` | `/api/v1/cart/items/:id` | Update item quantity or instructions | Yes (Bearer JWT) |
| `DELETE` | `/api/v1/cart/items/:id` | Remove item from cart | Yes (Bearer JWT) |
| `DELETE` | `/api/v1/cart` | Clear entire cart | Yes (Bearer JWT) |

### Rural Landmark Addresses
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/addresses` | List customer's saved landmark addresses | Yes (Bearer JWT) |
| `POST` | `/api/v1/addresses` | Create new landmark address (Landmark + Directions) | Yes (Bearer JWT) |
| `PATCH` | `/api/v1/addresses/:id` | Update existing address | Yes (Bearer JWT) |
| `DELETE` | `/api/v1/addresses/:id` | Delete address | Yes (Bearer JWT) |

### Orders & Tracking
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/v1/orders` | Place order (validates service area, items, creates snapshot) | Yes (Bearer JWT) |
| `GET` | `/api/v1/orders/my` | Paginated list of customer's orders | Yes (Bearer JWT) |
| `GET` | `/api/v1/orders/:id` | Get order details with live lifecycle timeline & delivery OTP | Yes (Bearer JWT) |
| `POST` | `/api/v1/orders/calculate` | Calculate pricing breakdown (Item total, fee, commission) | No |
| `POST` | `/api/v1/orders/validate-transition` | Test order state machine transitions | No |

---

## 🔒 5. Order State Machine Rules

The backend strictly enforces the following valid transitions:
- `PLACED` $\rightarrow$ `ACCEPTED`, `REJECTED`, `CANCELLED`
- `ACCEPTED` $\rightarrow$ `PREPARING`, `CANCELLED`
- `PREPARING` $\rightarrow$ `READY_FOR_PICKUP`, `CANCELLED`
- `READY_FOR_PICKUP` $\rightarrow$ `PICKED_UP`, `CANCELLED`
- `PICKED_UP` $\rightarrow$ `OUT_FOR_DELIVERY`, `FAILED`
- `OUT_FOR_DELIVERY` $\rightarrow$ `DELIVERED`, `FAILED`
- Terminal States: `DELIVERED`, `CANCELLED`, `REJECTED`, `FAILED` (No further transitions allowed)

---

## 🚀 6. Setup & Installation Commands

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Migration & Seed
```bash
# Push schema to PostgreSQL
npm run db:push

# Seed realistic rural villages, home kitchens, and landmark addresses
npm run db:seed
```

### 3. Run Development Servers
```bash
# Concurrently start backend API on :5000 and React Vite on :5173
npm run dev
```

Or individually:
```bash
npm run dev:server  # In server directory
npm run dev:client  # In client directory
```

Open your browser at: `http://localhost:5173`

---

## 🔮 7. Phase 3 Roadmap

1. **Restaurant / Seller Dashboard**:
   - Order incoming audio alert.
   - Accept / Reject order controls.
   - Live preparation countdown timer.
   - Menu item in-stock / out-of-stock quick toggles.
   - Daily earnings & village delivery payout overview.
2. **Delivery Partner Mobile Portal**:
   - Available pickup requests in local cluster.
   - Rural landmark navigation view.
   - 4-digit Delivery Confirmation Code verification.
   - Multi-village delivery grouping/batching execution.
3. **Admin Operations Panel**:
   - Village cluster boundary configuration.
   - Restaurant approval workflows and commission overrides.
   - Platform analytics & dispute resolution.
