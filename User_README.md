<p align="center">
  <img src="https://via.placeholder.com/150x150.png?text=MISP" alt="MISP Logo" width="150"/>
</p>

<div align="center">
<h1>Municipal Identity & Services Portal (MISP)</h1>
</div>

<p align="center">
Secure Identity & Access Management System<br>
COS 301 – Software Engineering | University of Pretoria
</p>

---

## Overview

The <strong>User Team</strong> is responsible for building the authentication and authorization infrastructure of the Municipal Services platform.

This system provides:

- Secure user registration  
- OTP-based verification (2FA)  
- JWT authentication with refresh tokens  
- Role-Based Access Control (RBAC)  
- Property account linking  
- Audit logging for traceability  

The goal of Demo 1 is to deliver a fully working authentication flow integrated with a live database and CI/CD pipeline.

---

## Key Features

### 🔐 Authentication Suite
- Password hashing using <strong>bcrypt</strong>  
- OTP verification before account activation  
- Secure login with JWT  
- Refresh token session handling  
- Logout and session invalidation  

### 🛡 Role-Based Access Control
- Database-driven Roles & Permissions  
- Many-to-Many Role–Permission mapping  
- Middleware-protected routes  

### 🏠 Account Linking
- Users can link multiple Municipal Account IDs  
- Designed for integration with the Accounts Team  

### 📊 Audit & Logging
- Logs important actions (login, verification, linking)  
- Supports compliance and traceability requirements  

---

## API Endpoints

<pre>
POST   /auth/register
POST   /auth/otp/verify
POST   /auth/login
POST   /auth/new-token
DELETE /auth/logout
GET    /profile (Protected)
</pre>

API documented using <strong>Swagger (OpenAPI)</strong>.

---

## Architecture

- <strong>Frontend:</strong> Next.js + DaisyUI  
- <strong>Backend:</strong> Node.js + Express  
- <strong>Database:</strong> Relational (ERD-based schema)  
- <strong>Authentication:</strong> JWT + Refresh Tokens  
- <strong>CI/CD:</strong> GitHub Actions  

---

## Getting Started

### Backend

<pre>
cd backend
npm install
npm run dev
</pre>

Create a <code>.env</code> file:

<pre>
ACCESS_TOKEN_SECRET=your_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
DATABASE_URL=your_database_url
</pre>

---

### Frontend

<pre>
cd frontend
npm install
npm run dev
</pre>

Set:

<pre>
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
</pre>

---

## Testing & CI/CD

- Integration tests for Registration, OTP, and Login  
- GitHub Actions pipeline for build and test validation  
- Test Traceability Matrix aligned with system requirements  

---

<h2>Team – User Module</h2>

<table>
  <tr>
    <th>Name</th>
    <th>Role</th>
  </tr>
  <tr>
    <td>Adriano</td>
    <td>Project Manager & Integration Lead</td>
  </tr>
  <tr>
    <td>Rudolph</td>
    <td>UI Engineer</td>
  </tr>
  <tr>
    <td>Byron</td>
    <td>UI Engineer</td>
  </tr>
  <tr>
    <td>Ati</td>
    <td>Services Engineer</td>
  </tr>
  <tr>
    <td>Njabulo</td>
    <td>Services Engineer</td>
  </tr>
  <tr>
    <td>Langa</td>
    <td>System Designer</td>
  </tr>
  <tr>
    <td>Rachell</td>
    <td>System Designer</td>
  </tr>
  <tr>
    <td>Sambulo</td>
    <td>Data Engineer</td>
  </tr>
  <tr>
    <td>Jasveer</td>
    <td>Data Engineer</td>
  </tr>
  <tr>
    <td>Shaun</td>
    <td>Tester</td>
  </tr>
  <tr>
    <td>Ahmed</td>
    <td>Tester</td>
  </tr>
</table>

---

## Academic Context

Developed for:

<strong>COS 301 – Software Engineering</strong><br>
University of Pretoria<br>
2026

Demo 1 Focus:
- Working authentication flow  
- Database integration  
- Clean architecture  
- CI/CD & documentation  
