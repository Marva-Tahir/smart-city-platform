# Lahore Smart City Platform

![Status](https://img.shields.io/badge/status-complete-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Node.js](https://img.shields.io/badge/Node.js-24-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## Overview

The **Lahore Smart City Platform** is a comprehensive digital governance solution designed to streamline city operations, citizen services, and department coordination for the metropolitan city of Lahore, Pakistan. This enterprise-grade platform enables government departments to manage public services, citizen requests, assets, emergencies, and city analytics through a unified full-stack application.

---

## Problem Statement

Lahore, with its 13+ million citizens, faces challenges in:
- Departmental Silos: 45+ government departments working in isolation
- Slow Complaint Resolution: 500+ daily complaints with manual processes
- No Centralized Dashboard: Lack of real-time visibility into city operations
- Poor Emergency Coordination: Delayed response to emergencies
- Manual Reporting: Inefficient data collection and analysis

---

## Solution

The Lahore Smart City Platform provides:

- Centralized Dashboard - Real-time city operations overview
- Citizen Portal - Submit complaints, book appointments, make payments
- Department Management - Track and manage all city departments
- GIS Dashboard - Visualize complaints and assets on interactive maps
- Analytics Dashboard - Performance metrics, SLA tracking, citizen satisfaction
- Emergency Alerts - Real-time emergency notifications
- Asset Management - Track city assets and health status
- Reports Generation - Export data in CSV, JSON, and PDF formats
- SLA Compliance - Track complaint resolution against SLAs

---

## Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.2.10 | React framework |
| TypeScript | Latest | Type-safe code |
| Tailwind CSS | Latest | Styling and UI |
| Leaflet | 1.9.4 | Interactive maps |
| Chart.js | Latest | Data visualization |
| jsPDF | Latest | PDF generation |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 24.x | Runtime environment |
| Express.js | Latest | API framework |
| MongoDB Atlas | Latest | Database |
| JWT | Latest | Authentication |
| bcrypt | Latest | Password hashing |
| Nodemailer | Latest | Email service |

---

## Database Schema

### Collections

| Collection | Purpose |
|------------|---------|
| users | Citizen and admin accounts |
| complaints | Citizen complaints with SLA tracking |
| appointments | Service appointments |
| payments | Payment transactions |
| emergencyalerts | Emergency notifications |
| assets | City asset management |
| servicerequests | Service requests |

### Key Relationships
