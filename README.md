# 💼 SkillLink - Freelance Marketplace Platform

SkillLink is a full-stack web application connecting clients with top-tier freelancers. It features real-time communication, secure payments, and comprehensive project management tools.

## 🚀 Features

* **User Roles:** Separate dashboards for **Clients** and **Freelancers**.
* **Job Management:** Post, edit, and manage job listings.
* **Application System:** Freelancers can bid on jobs; Clients can accept/reject proposals.
* **Real-Time Chat:** Integrated **Socket.io** messaging between clients and freelancers.
* **Notifications:** Real-time toast notifications for applications, messages, and job updates.
* **Secure Payments:**
    * **Stripe:** Credit/Debit card processing with secure Webhooks.
    * **M-Pesa:** Mobile money integration via Daraja API (STK Push).
* **Portfolios:** Freelancers can showcase work using **Cloudinary** image hosting.
* **Reviews:** 5-star rating system for completed jobs.
* **Admin Dashboard:** Dedicated admin panel for user and job moderation and platform statistics.

## 🛠️ Tech Stack

### Frontend
* **React.js** (Hooks, Context API)
* **Bootstrap 5** (Custom "Professional Blue" Theme)
* **Socket.io Client** (Real-time features)
* **Axios** (API requests)

### Backend
* **Node.js & Express**
* **PostgreSQL** (Relational Database)
* **Sequelize ORM**
* **Socket.io** (WebSockets)
* **Passport/JWT** (Authentication)

### Services & Tools
* **Cloudinary** (Image Storage)
* **Stripe** (Payments)
* **Safaricom Daraja** (M-Pesa Payments)
* **Nodemailer** (Transactional Emails)

---

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/skilllink.git](https://github.com/YOUR_USERNAME/skilllink.git)
cd skilllink
