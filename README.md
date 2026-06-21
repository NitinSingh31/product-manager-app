# Product Manager App

🚀 **Live Demo**: [https://product-manager-app-ten.vercel.app/](https://product-manager-app-ten.vercel.app/)

A full-stack, secure Product Manager Application built with React (Vite) on the frontend, Node + Express on the backend, and MongoDB (via Mongoose) as the database. It features complete JWT-based authentication and user-scoped product CRUD operations.

## Features

- 🔑 **User Authentication**: Secure Sign-up and Login using JWT and salted password hashing (bcryptjs).
- 🔒 **Data Isolation**: Users can only see, create, edit, and delete their own products. Routes are protected at the database level.
- 🎨 **Premium UI**: Glassmorphic layout using dark purple/indigo HSL colors, responsive design, custom animations, and layout grids.
- 📊 **Analytics Summary**: Real-time stats on total products, valuation, and category distribution.
- 🔍 **Real-time Search & Filter**: Search products dynamically by name/description, or filter by category.
- 🚀 **Fully Deployable**: Configured for rapid deployment to Render (backend) and Vercel (frontend).

---

## Project Structure

```text
product-manager-app/
├── backend/
│   ├── config/db.js          # MongoDB database connection configuration
│   ├── middleware/auth.js    # JWT authorization verification middleware
│   ├── models/               # Database Schemas (User, Product)
│   ├── routes/               # Express endpoints (auth, products)
│   ├── index.js              # Application entry point
│   └── package.json          # Server dependencies & scripts
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable layout elements (Navbar)
│   │   ├── context/          # Global Auth Provider (AuthContext)
│   │   ├── pages/            # View pages (Login, Register, Dashboard)
│   │   ├── utils/api.js      # Axios instance with auth token injection
│   │   ├── index.css         # Custom typography & glassmorphism theme
│   │   └── App.jsx           # Main routing & state layout
│   ├── vercel.json           # Vercel configuration for SPA routing rewrites
│   └── package.json          # Frontend dependencies & scripts
└── README.md                 # Complete documentation
```

---

## 1. Local Setup Guide

### Step 1: Clone and Enter the Directory
Ensure you are in the project folder:
```bash
cd product-manager-app
```

### Step 2: Configure the Backend Environment
1. Enter the `backend` folder:
   ```bash
   cd backend
   ```
2. Create or check the `.env` file and verify the variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/product_manager
   JWT_SECRET=secret123_change_this_in_production_123
   ```
   > [!NOTE]
   > Replace `MONGO_URI` with your connection string if you are running local MongoDB or a remote MongoDB Atlas database.

### Step 3: Run the Backend
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server (with Nodemon automatic reload):
   ```bash
   npm run dev
   ```
   The backend should now run at `http://localhost:5000`.

### Step 4: Run the Frontend
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd product-manager-app/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The app will spin up, typically at `http://localhost:5173`. Open this URL in your web browser.

---

## 2. Deployment Instructions

This app is ready to be hosted live for free using **MongoDB Atlas**, **Render**, and **Vercel**.

### Phase A: Database Deployment (MongoDB Atlas)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free account.
2. Build a new free Shared Cluster (M0). Choose your preferred region.
3. Under **Security -> Database Access**, create a user (e.g. `db_user`) and password (save this safely!).
4. Under **Network Access**, add IP `0.0.0.0/0` (allow connections from anywhere) so that Render servers can query it.
5. In **Database -> Clusters**, click **Connect** -> **Drivers** -> Copy the connection string.
6. The URI looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
   Replace `<username>` and `<password>` with your created database credentials.

---

### Phase B: Backend Deployment (Render)
1. Sign up for a free account at [Render](https://render.com/).
2. Push your project code to a GitHub repository.
3. In the Render Dashboard, click **New +** and select **Web Service**.
4. Connect your GitHub repository.
5. Configure the service settings:
   - **Name**: `product-manager-backend` (or similar)
   - **Root Directory**: `product-manager-app/backend`
   - **Environment / Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
6. Click **Advanced** and add these Environment Variables:
   - `PORT` = `10000` (Render allocates this automatically, but standard practice)
   - `MONGO_URI` = *(Paste your MongoDB Atlas connection string from Phase A)*
   - `JWT_SECRET` = *(Generate a long, random secure string)*
7. Click **Create Web Service**. After building, copy your live backend URL (e.g., `https://product-manager-backend.onrender.com`).

---

### Phase C: Frontend Deployment (Vercel)
1. Sign up for a free account at [Vercel](https://vercel.com/).
2. Click **Add New** -> **Project** -> Import your GitHub repository.
3. Configure the project settings:
   - **Framework Preset**: `Vite` (Vercel auto-detects this)
   - **Root Directory**: Click Edit and select `product-manager-app/frontend`.
4. Open the **Environment Variables** tab and add:
   - `VITE_API_URL` = *(Your live Render backend URL from Phase B, ending with `/api`, e.g., `https://product-manager-backend.onrender.com/api`)*
5. Click **Deploy**. Vercel will bundle the frontend using `npm run build` and launch it live.
6. Click the generated URL to interact with your production application.

---

## 3. Explaining Key Technical Decisions

1. **State-Based Conditional Routing (App.jsx)**
   By checking whether the global state has `user` loaded, we conditionally display the `<Dashboard />` or the `<Login />` / `<Register />` panels. This prevents unauthorized users from accessing the app dashboard and completely avoids client-side router mismatch errors when deploying to hosting platforms like Vercel.
2. **User-Scoped Database Queries (products.js)**
   When creating a product, the backend automatically attaches `req.user._id` (derived from the validated JWT token) to the model. When a user requests to view, update, or delete products, the database query is scoped strictly to search for products where `user: req.user._id`. This provides high-level security.
3. **Axios Token Interceptor (api.js)**
   Instead of appending the authentication header manually in every single Axios request, our `api` client features a custom request interceptor. It pulls the token from `localStorage` and injects the `Authorization: Bearer <token>` header automatically, minimizing request-level boilerplates.
