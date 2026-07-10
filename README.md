# Madariz Admission Management System

Admission management application built for **Madariz International School (Al Khobar, KSA)**. The platform facilitates a multi-step student admission workflow (registration, fee payment, entrance exam booking, grading, and course assignment) with a fully responsive layout.

---

##  Getting Started

### 1. Configure Environment Variables

#### Backend (`backend/.env`):
Create a `.env` file inside the `backend/` directory:
```env
PORT=3001
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/school-admission?retryWrites=true&w=majority
JWT_SECRET=your_jwt_access_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
FRONTEND_URL=http://localhost:3000
```

#### Frontend (`frontend/.env.local`):
Create a `.env.local` file inside the `frontend/` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id_here
```
*(Leave `NEXT_PUBLIC_RAZORPAY_KEY_ID` blank if you wish to run in sandbox mockup payment mode).*

---

##  Running Locally

### 1. Start the NestJS Backend
```bash
cd backend
npm install
npm run start:dev
```
The backend service will run at `http://localhost:3001`.

### 2. Start the Next.js Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
The frontend portal will run at `http://localhost:3000`.

---

##  Production Deployments
*   **Backend**: Deployed on Render: [https://madariz-backend.onrender.com](https://madariz-backend.onrender.com)
*   **Frontend**: Deployed on Vercel: [https://madariz-admission-management.vercel.app](https://madariz-admission-management.vercel.app) (uses `--legacy-peer-deps` flag for React 19 dependencies).
