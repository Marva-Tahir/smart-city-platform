# 🏙️ Lahore Smart City Operations Platform

A full-stack smart city platform built with Next.js, TypeScript, Express, and MongoDB. The application provides a comprehensive solution for citizen services, complaint management, department coordination, asset tracking, emergency response, and city operations analytics.

## 📋 Overview

The **Lahore Smart City Platform** is designed to streamline city operations for the metropolitan city of Lahore, Pakistan. It enables government departments to manage public services, citizen requests, assets, emergencies, and city analytics through a unified full-stack application.

### Core Modules

- **Citizen Portal**: Registration, complaint submission, service requests, appointment booking, and online payments
- **Admin Dashboard**: Complaint review, user management, department coordination, and status updates
- **GIS Dashboard**: Interactive map visualization of complaints and assets
- **Analytics Dashboard**: SLA compliance, department performance, citizen satisfaction, and asset health
- **Emergency Alerts**: Real-time emergency notifications and resolution tracking
- **Asset Management**: Track city assets (roads, lights, parks, vehicles, water pipelines)
- **Reports Generation**: Export data in CSV, JSON, and PDF formats
- **Department Workflows**: Centralized handling of public service issues

## 🛠️ Tech Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe code
- **Tailwind CSS** - Styling and responsive UI
- **Leaflet** - Interactive maps for GIS Dashboard
- **Chart.js** - Data visualization and analytics charts
- **jsPDF** - PDF report generation

### Backend
- **Node.js 24** - Runtime environment
- **Express.js** - API framework
- **MongoDB Atlas** - NoSQL database
- **JWT** - Authentication and authorization
- **bcrypt** - Password hashing
- **Nodemailer** - Email service for notifications

## 📊 Database Schema

### Collections

| Collection | Purpose |
|------------|---------|
| `users` | Citizen and admin accounts with roles |
| `complaints` | Citizen complaints with SLA tracking |
| `appointments` | Service appointments |
| `payments` | Payment transactions |
| `emergencyalerts` | Emergency notifications |
| `assets` | City asset management |
| `servicerequests` | Service requests |

## 🚀 Getting Started

### Prerequisites

- Node.js 24.x or higher
- MongoDB Atlas account
- Git

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/smart-city-platform.git
cd smart-city-platform
