# EventsForU – Plan Smarter Together

EventsForU is a collaborative event management platform designed to simplify how individuals, organisations and event planners organise, coordinate and manage events.

The platform brings essential event management activities together in one place, allowing organisers to manage events, coordinate teams, assign tasks, monitor budgets, manage vendors, register guests and handle ticket purchases.

## Project Overview

Organising an event often involves managing multiple activities across different platforms. EventsForU aims to simplify this process by providing a centralised platform for planning, coordination and event management.

The platform supports event organisers throughout the event lifecycle, from initial planning to guest registration and ticket management.

## Key Features

### 1. User Authentication

- User registration and login.
- JWT-based authentication.
- Protected dashboard access.
- User profile management.

### 2. Event Management

- Create, view, update and delete events.
- Manage event descriptions, dates, times and locations.
- Control event visibility.
- Open or close public registration.
- Set registration deadlines and event capacity.

### 3. Task Management

- Create and assign event tasks.
- Update task progress.
- Organise tasks into To Do, In Progress and Completed categories.
- Track task completion.

### 4. Team Management

- Add team members to events.
- Manage event team membership.
- Support collaborative event planning through organiser and member roles.

### 5. Financial Management

- Create event budgets.
- Record and manage expenses.
- Categorise event expenditure.
- Monitor planned budgets and remaining balances.

### 6. Vendor Management

- Register and manage event vendors.
- Store vendor contact and business information.
- Manage vendor booking records.

### 7. Guest Management and Registration

- Discover publicly available events.
- View individual event details.
- Register for public events.
- Collect guest names, email addresses and phone numbers.
- Allow organisers to view registered guests.
- Track registration and payment statuses.

### 8. Ticket Management and Purchasing

- Create different ticket types for events.
- Set ticket prices and available quantities.
- Display available tickets on public event pages.
- Allow guests to select ticket types and quantities.
- Calculate ticket purchase totals.
- Track ticket purchases and payment status.
- Validate ticket availability before confirming a purchase.

**Note:** Ticket purchases currently support pending payment records. M-Pesa payment processing is planned as the next development phase.

## Technology Stack

| Component                   | Technology                  |
| --------------------------- | --------------------------- |
| Frontend                    | React.js                    |
| Build Tool                  | Vite                        |
| Styling                     | Bootstrap 5, CSS            |
| HTTP Requests               | Axios                       |
| Routing                     | React Router                |
| Backend                     | Python, Django              |
| API Development             | Django REST Framework       |
| Authentication              | JWT (JSON Web Tokens)       |
| Database                    | SQLite                      |
| Version Control             | Git and GitHub              |
| Planned Payment Integration | Safaricom M-Pesa Daraja API |

## System Architecture

EventsForU follows a frontend-backend architecture.

### Frontend

The React application provides the user interface through which organisers and guests interact with the platform.

It communicates with the backend through HTTP requests using Axios.

### Backend

The Django REST Framework backend handles:

- User authentication and authorisation.
- Event creation and management.
- Task and team coordination.
- Budget and expense management.
- Vendor records.
- Guest registrations.
- Ticket types and purchases.

### Database

SQLite is currently used to store application data, including users, events, tasks, team memberships, financial records, vendors, registrations and ticket purchases.

## Project Structure

The project is organised into separate frontend and backend applications.

```text
EventsForU/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── Eventsforu/
│   │   ├── accounts/
│   │   ├── events/
│   │   ├── finance/
│   │   ├── vendors/
│   │   ├── registrations/
│   │   ├── tickets/
│   │   ├── Eventsforu/
│   │   └── manage.py
│   │
│   └── eventsforu_env/
│
├── README.md
└── .gitignore
```

*The structure above illustrates the main project organisation. Additional files and configuration folders may be present.*

## Getting Started

Follow these instructions to run EventsForU locally.

### Prerequisites

Ensure you have installed:

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/EventsForU.git
```

Navigate into the project:

```bash
cd EventsForU
```

### 2. Set Up the Backend

Navigate to the Django project:

```bash
cd backend/Eventsforu
```

Create and activate a virtual environment if you do not already have one:

```bash
python3 -m venv ../../eventsforu_env
source ../../eventsforu_env/bin/activate
```

Install the backend dependencies:

```bash
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers
```

Apply database migrations:

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the Django development server:

```bash
python manage.py runserver
```

The backend API will be available at:

```text
http://127.0.0.1:8000/
```

### 3. Set Up the Frontend

Open another terminal and navigate to the frontend:

```bash
cd EventsForU/frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173/
```

## API Endpoints

The backend exposes REST API endpoints for the different application modules.

| Module               | Endpoint                                | Method             |
| -------------------- | --------------------------------------- | ------------------ |
| Registration         | `/api/accounts/register/`               | POST               |
| Login                | `/api/accounts/login/`                  | POST               |
| Token Refresh        | `/api/accounts/token/refresh/`          | POST               |
| User Profile         | `/api/accounts/profile/`                | GET                |
| Events               | `/api/events/`                          | GET, POST          |
| Event Details        | `/api/events/<id>/`                     | GET, PATCH, DELETE |
| Public Events        | `/api/events/public/`                   | GET                |
| Public Event Details | `/api/events/public/<id>/`              | GET                |
| Event Tasks          | `/api/events/<event_id>/tasks/`         | GET, POST          |
| Team Members         | `/api/events/<event_id>/team/`          | GET, POST          |
| Budgets              | `/api/finance/budgets/`                 | GET, POST          |
| Expenses             | `/api/finance/expenses/`                | GET, POST          |
| Vendors              | `/api/vendors/`                         | GET, POST          |
| Vendor Bookings      | `/api/vendors/bookings/`                | GET, POST          |
| Public Registration  | `/api/registrations/public/`            | POST               |
| Guest Management     | `/api/registrations/events/<event_id>/` | GET                |
| Public Ticket Types  | `/api/tickets/public/<event_id>/`       | GET                |
| Ticket Purchases     | `/api/tickets/purchase/`                | POST               |

Additional detail and update endpoints are available for supported modules.

## Payment Integration – Upcoming

The next planned development phase is integrating Safaricom's M-Pesa Daraja API.

The intended payment workflow is:

1. A guest selects an event ticket.
2. The guest enters their registration details.
3. The system calculates the ticket purchase amount.
4. The guest initiates an M-Pesa STK Push payment.
5. Safaricom processes the payment.
6. A payment callback updates the purchase and registration payment status.

The integration will initially use Safaricom's sandbox environment.

## Security Considerations

- Authentication is handled using JWT.
- Protected endpoints require appropriate authentication.
- Organisers access their own event-related records.
- Public event discovery and registration use dedicated public endpoints.
- Payment credentials and other sensitive configuration values should be stored outside source control.
- Production deployment should use secure HTTPS connections and production-ready database configuration.

## Current Development Status

| Feature                       | Status      |
| ----------------------------- | ----------- |
| User Authentication           | Implemented |
| Event Management              | Implemented |
| Task Management               | Implemented |
| Team Management               | Implemented |
| Budget and Expense Management | Implemented |
| Vendor Management             | Implemented |
| Public Event Discovery        | Implemented |
| Guest Registration            | Implemented |
| Guest Management              | Implemented |
| Ticket Management             | Implemented |
| Ticket Purchasing             | Implemented |
| M-Pesa Daraja Integration     | Upcoming    |
| Production Deployment         | Upcoming    |

## Future Improvements

- M-Pesa Daraja payment integration.
- Automated email and SMS notifications.
- Digital ticket generation and verification.
- Enhanced event analytics and reporting.
- Improved team invitation and collaboration workflows.
- AI-assisted event planning and recommendations.
- Production deployment and scalability improvements.

## Project Vision

EventsForU aims to make event planning more accessible, organised and collaborative by bringing event management activities into one platform.

**Plan Smarter Together.**

---

## Author

Isaac Mutiga

