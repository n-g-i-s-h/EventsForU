# EventsForU – Event Management Platform

## Overview

EventsForU is a web-based event management platform designed to simplify the planning, organisation, and coordination of events. It provides a centralised system where users can create and manage events, organise tasks, coordinate teams, manage vendors, register guests, and handle ticket sales.

The platform also supports public event discovery and ticket purchases. It integrates with the Safaricom Daraja API to initiate M-Pesa STK Push payment requests, making it easier for users to pay for tickets using mobile money.

EventsForU aims to make event management more organised, efficient, and accessible by bringing essential event-planning activities together in one platform.

## Technologies Used

### Frontend
- React
- Vite
- JavaScript
- Bootstrap 5
- Axios
- React Router

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT Authentication
- SQLite (local development)

### Payment Integration
- Safaricom Daraja API
- M-Pesa STK Push
- ngrok for exposing the local backend to external callback requests

## Main Features

- **User Authentication:** User registration, login, and JWT-based authentication.
- **Event Management:** Create, view, update, and manage events.
- **Task Management:** Create and track tasks associated with events.
- **Team Management:** Coordinate people involved in organising events.
- **Finance Management:** Manage event budgets and expenses.
- **Vendor Management:** Manage vendors and vendor bookings.
- **Guest Management:** Register and manage event attendees.
- **Public Event Discovery:** Allow visitors to browse publicly available events.
- **Ticket Management:** Create ticket types and manage ticket purchases.
- **M-Pesa Integration:** Initiate M-Pesa STK Push requests through the Daraja Sandbox API.

## Project Structure

The project is organised into separate frontend and backend directories.

```text
EventsForU/
│
├── backend/
│   ├── Eventsforu/
│   │   ├── accounts/
│   │   ├── events/
│   │   ├── finance/
│   │   ├── vendors/
│   │   ├── registrations/
│   │   ├── tickets/
│   │   ├── payments/
│   │   ├── manage.py
│   │   └── ...
│   │
│   └── eventsforu_env/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
└── README.md
```

## Getting Started

Follow the instructions below to run EventsForU on your local machine.

### Prerequisites

Ensure that you have installed:

- Python 3
- Node.js and npm
- Git
- ngrok
- A Safaricom Daraja developer account for M-Pesa Sandbox testing

### 1. Run the Django Backend

Open a terminal and navigate to the Django project directory:

```bash
cd ~/Documents/eMobilis\ Programme/EventsForU/backend/Eventsforu
```

Activate the Python virtual environment:

```bash
source ../eventsforu_env/bin/activate
```

Start the Django development server:

```bash
python manage.py runserver
```

The backend will be available at:

```text
http://127.0.0.1:8000/
```

Keep this terminal running.

### 2. Run the React Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd ~/Documents/eMobilis\ Programme/EventsForU/frontend
```

Install the frontend dependencies (required for the initial setup):

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173/
```

Keep this terminal running as well.

### 3. Run the ngrok Tunnel

Open a third terminal.

Start ngrok using the configured domain:

```bash
ngrok http --domain=revert-degraded-blinker.ngrok-free.dev 8000
```

This exposes the local Django backend to external requests, allowing Safaricom's Daraja Sandbox to reach the M-Pesa callback endpoint during testing.

The ngrok public URL is:

```text
https://revert-degraded-blinker.ngrok-free.dev
```

### 4. M-Pesa Callback URL

The configured M-Pesa callback endpoint is:

```text
https://revert-degraded-blinker.ngrok-free.dev/api/payments/mpesa/callback/
```

Ensure that:
- The Django backend is running.
- The ngrok tunnel is active.
- The callback URL configured in the backend environment variables matches the active ngrok URL.
- The Daraja API credentials are correctly configured.

**Note:** The integration has been tested using the Daraja Sandbox environment. Production payments require production credentials and the appropriate Safaricom configuration.

## Running the Application

To use EventsForU locally, all three services should be running:

| Service | Address |
|---|---|
| React Frontend | http://localhost:5173/ |
| Django Backend | http://127.0.0.1:8000/ |
| ngrok Tunnel | https://revert-degraded-blinker.ngrok-free.dev |

You can then open the frontend in your browser and interact with the application.

## Environment Variables and Security

The backend uses environment variables for configuration, including sensitive information such as:

- Django secret key
- M-Pesa consumer key
- M-Pesa consumer secret
- M-Pesa shortcode
- M-Pesa passkey
- M-Pesa callback URL
- M-Pesa environment configuration

These values should be stored in a `.env` file and must not be committed to GitHub.

Ensure that `.env` is included in `.gitignore`.

Never publish API credentials, passwords, secret keys, or other sensitive configuration information in this repository.

## Database

SQLite is used for local development.

Django migrations are used to manage changes to the database models.

To apply migrations, navigate to the backend project directory, activate the virtual environment, and run:

```bash
python manage.py migrate
```

## Future Improvements

Potential improvements include:

- Production deployment and hosting.
- PostgreSQL database integration.
- Production M-Pesa payment configuration.
- Improved reporting and financial analytics.
- Additional notification functionality.
- Enhanced user experience and mobile responsiveness.

## Author

**Isaac Mutiga**

EventsForU – Event Management Platform

---

*Developed as a web application project to demonstrate the practical application of frontend development, backend development, database management, API integration, and mobile payment technology.*