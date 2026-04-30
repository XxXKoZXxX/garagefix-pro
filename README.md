# GarageFix Pro — Auto Repair Shop Management Software

> Free, open-source auto repair shop management software built with React + Vite. Run it yourself or buy the ready-to-deploy package.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-garagefix--pro.vercel.app-blue)](https://garagefix-pro.vercel.app)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF)](https://vitejs.dev)

**[🔗 Live Demo](https://garagefix-pro.vercel.app)** | **[💰 Get the Full Package on Gumroad →](https://gumroad.com/l/garagefix-pro)**

---

## What Is GarageFix Pro?

GarageFix Pro is a complete **auto repair shop management system** designed for independent garages and small auto repair businesses. Replace the whiteboard, paper tickets, and spreadsheets with a clean, fast web app your whole team can use.

### Who This Is For

- Independent auto repair shops
- Small/mid-size garages (1–20 bays)
- Mobile mechanics wanting a professional system
- Detailing shops tracking customers + jobs

---

## Features

### 📊 Dashboard
- At-a-glance business metrics
- Revenue summary, open tickets, pending invoices
- Recent activity feed

### 👤 Customer Management
- Full customer profiles
- Vehicle history per customer
- Contact info, notes, service records

### 🔧 Service Tickets
- Create and track repair jobs from intake to completion
- Assign to technicians
- Status tracking: Open → In Progress → Awaiting Parts → Complete
- Labor time logging

### 📦 Parts Inventory
- Track parts in stock and on order
- Link parts to specific tickets
- Low-stock alerts

### 🧾 Invoice Generation
- Auto-generate invoices from completed tickets
- Labor + parts line items
- Print-ready layout

### 🔐 Authentication
- Secure login system
- Role-based access (Owner / Technician / Service Advisor)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS |
| Routing | React Router 6 |
| Container | Docker + nginx |
| Deploy | Vercel / Netlify / Docker |

---

## Quick Start

```bash
git clone https://github.com/XxXKoZXxX/garagefix-pro
cd garagefix-pro
npm install
npm run dev
```

Open [http://localhost:5174](http://localhost:5174)

---

## Deploy

### Vercel (Recommended — free)
```bash
npx vercel --prod
```

### Docker
```bash
docker build -t garagefix-pro .
docker run -p 80:80 garagefix-pro
```

### Netlify
Drag the `dist/` folder to [netlify.com/drop](https://app.netlify.com/drop)

---

## Get the Full Package

The **[Gumroad package ($49)](https://gumroad.com/l/garagefix-pro)** includes:

- ✅ Full source code (this repo)
- ✅ Backend API starter (Node.js + Express)
- ✅ PostgreSQL schema + migrations
- ✅ Docker Compose for one-command local setup
- ✅ Deployment guide (Vercel + Railway)
- ✅ 6 months of email support

---

## SEO Keywords

auto repair shop management software · garage management system · auto shop software free · repair shop invoicing software · mechanic shop management app · automotive shop management software open source

---

## License

MIT — free to use, modify, and deploy.

---

*Built by [XxXKoZXxX](https://github.com/XxXKoZXxX)*
