# Mini CRM Application - MERN Stack

A comprehensive Customer Relationship Management (CRM) application built with MongoDB, Express.js, React.js, and Node.js.

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Role-based access control (Admin vs User)

### Customer Management
- Add, view, edit, and delete customers
- Search customers by name or email
- Pagination for large customer lists
- Customer details with associated leads

### Lead Management
- Create and manage leads for each customer
- Lead status tracking (New, Contacted, Converted, Lost)
- Lead value tracking
- Filter leads by status

### Dashboard & Reporting
- Customer overview dashboard
- Lead analytics with charts
- Status distribution visualization
- Value-based reporting

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Joi** - Request validation
- **Jest** - Testing framework

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Chart.js** - Data visualization
- **Bootstrap** - CSS framework
- **Context API** - State management

## Project Structure

```
mini-crm-mern/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── utils/
└── README.md
```

## Database Schema

### Entity Relationship Diagram
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│      Users      │    │    Customers    │    │      Leads      │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ _id (ObjectId)  │    │ _id (ObjectId)  │    │ _id (ObjectId)  │
│ name (String)   │    │ name (String)   │    │ customerId (FK) │
│ email (String)  │    │ email (String)  │    │ title (String)  │
│ passwordHash    │    │ phone (String)  │    │ description     │
│ role (Enum)     │    │ company (String)│    │ status (Enum)   │
│ isActive (Bool) │    │ ownerId (FK)    │    │ value (Number)  │
│ createdAt       │    │ address (Object)│    │ priority (Enum) │
│ updatedAt       │    │ notes (String)  │    │ source (String) │
└─────────────────┘    │ isActive (Bool) │    │ expectedClose   │
                       │ createdAt       │    │ actualClose     │
                       │ updatedAt       │    │ notes (String)  │
                       └─────────────────┘    │ isActive (Bool) │
                              │                │ createdAt       │
                              │                │ updatedAt       │
                              └────────────────┘                │
                                        │                       │
                                        └───────────────────────┘
```

### Collections Details

#### Users Collection
```javascript
{
  _id: ObjectId,
  name: String (required, 2-50 chars),
  email: String (required, unique, valid email),
  passwordHash: String (required, min 6 chars),
  role: String (enum: ['admin', 'user'], default: 'user'),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

#### Customers Collection
```javascript
{
  _id: ObjectId,
  name: String (required, 2-100 chars),
  email: String (required, valid email),
  phone: String (optional, valid phone format),
  company: String (optional, max 100 chars),
  ownerId: ObjectId (required, ref: 'User'),
  address: {
    street: String (optional, max 100 chars),
    city: String (optional, max 50 chars),
    state: String (optional, max 50 chars),
    zipCode: String (optional, max 20 chars),
    country: String (optional, max 50 chars)
  },
  notes: String (optional, max 1000 chars),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

#### Leads Collection
```javascript
{
  _id: ObjectId,
  customerId: ObjectId (required, ref: 'Customer'),
  title: String (required, 3-100 chars),
  description: String (optional, max 1000 chars),
  status: String (enum: ['New', 'Contacted', 'Converted', 'Lost'], default: 'New'),
  value: Number (required, min: 0, max: 10,000,000),
  source: String (optional, max 50 chars),
  priority: String (enum: ['Low', 'Medium', 'High'], default: 'Medium'),
  expectedCloseDate: Date (optional),
  actualCloseDate: Date (auto-set when status changes),
  notes: String (optional, max 1000 chars),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mini-crm-mern
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   
   Create a `.env` file in the backend directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/mini-crm
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Start the application**
   ```bash
   npm run dev
   ```

   This will start both the backend server (port 5000) and frontend development server (port 3000).

### Individual Server Setup

**Backend only:**
```bash
cd backend
npm install
npm run dev
```

**Frontend only:**
```bash
cd frontend
npm install
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Customers
- `GET /api/customers` - Get all customers (with pagination & search)
- `POST /api/customers` - Create new customer
- `GET /api/customers/:id` - Get customer by ID
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Leads
- `GET /api/customers/:customerId/leads` - Get leads for a customer
- `POST /api/customers/:customerId/leads` - Create new lead
- `PUT /api/leads/:id` - Update lead
- `DELETE /api/leads/:id` - Delete lead

## Testing

Run tests for the backend:
```bash
cd backend
npm test
```

## Deployment

### Backend Deployment (Render/Heroku)
1. Create a new web service
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### Frontend Deployment (Netlify/Vercel)
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `frontend/build`
4. Deploy

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Bonus Features Implemented

### Backend Features
- ✅ **Role-based Access Control**: Admin vs User roles with different permissions
- ✅ **Request Validation**: Comprehensive validation using Joi for all API endpoints
- ✅ **Unit Testing**: Jest tests for authentication endpoints
- ✅ **Security Middleware**: Helmet, CORS, rate limiting, and password hashing
- ✅ **Soft Delete**: Customers and leads are soft-deleted (marked as inactive)
- ✅ **Advanced Search**: Full-text search across customer fields
- ✅ **Pagination**: Efficient pagination for large datasets
- ✅ **Error Handling**: Comprehensive error handling and logging

### Frontend Features
- ✅ **State Management**: Context API for authentication state
- ✅ **Responsive Design**: Mobile-first responsive design for all screen sizes
- ✅ **Form Validation**: Client-side validation using React Hook Form
- ✅ **Data Visualization**: Charts for lead analytics using Chart.js
- ✅ **Real-time Feedback**: Toast notifications for user actions
- ✅ **Loading States**: Proper loading indicators throughout the app
- ✅ **Error Boundaries**: Graceful error handling and user feedback

### Additional Features
- ✅ **Modern UI**: Bootstrap 5 with custom styling and icons
- ✅ **Accessibility**: ARIA labels and keyboard navigation support
- ✅ **Performance**: Optimized API calls and efficient rendering
- ✅ **Code Quality**: Clean, well-documented, and maintainable code
- ✅ **Type Safety**: PropTypes and comprehensive validation

## API Documentation

### Authentication Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | User login | No |
| GET | `/api/auth/profile` | Get user profile | Yes |
| PUT | `/api/auth/profile` | Update user profile | Yes |
| PUT | `/api/auth/change-password` | Change password | Yes |

### Customer Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/customers` | Get all customers (paginated) | Yes |
| GET | `/api/customers/:id` | Get customer by ID | Yes |
| POST | `/api/customers` | Create new customer | Yes |
| PUT | `/api/customers/:id` | Update customer | Yes |
| DELETE | `/api/customers/:id` | Delete customer | Yes |
| GET | `/api/customers/stats` | Get customer statistics | Yes |

### Lead Endpoints
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/leads` | Get all leads (paginated) | Yes |
| GET | `/api/leads/:id` | Get lead by ID | Yes |
| POST | `/api/leads` | Create new lead | Yes |
| POST | `/api/leads/customer/:customerId` | Create lead for customer | Yes |
| PUT | `/api/leads/:id` | Update lead | Yes |
| DELETE | `/api/leads/:id` | Delete lead | Yes |
| GET | `/api/leads/stats` | Get lead statistics | Yes |

## Development

### Running Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests (if implemented)
cd frontend
npm test
```

### Code Quality
- ESLint for code linting
- Prettier for code formatting
- Jest for unit testing
- Comprehensive error handling

## Deployment

### Environment Variables
Create a `.env` file in the backend directory:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mini-crm
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
```

### Production Build
```bash
# Build frontend
cd frontend
npm run build

# Start backend
cd backend
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

For questions or support, please contact [your-email@example.com]
