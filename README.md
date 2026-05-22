# 🎯 Complete Modern POS (Point of Sale) System

> A **production-ready**, full-featured Point of Sale system built with React, FastAPI, and SQLite.

![Status](https://img.shields.io/badge/Status-Complete-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

---

## 📸 Features at a Glance

✅ **Dashboard** - Real-time sales analytics and statistics  
✅ **Product Management** - Complete inventory management system  
✅ **POS Billing** - Fast and efficient checkout interface  
✅ **Order Management** - Order creation, tracking, and history  
✅ **Receipt System** - Professional invoice generation  
✅ **Analytics** - Top products, recent sales, revenue metrics  
✅ **Responsive Design** - Works on desktop, tablet, and mobile  
✅ **Modern UI** - Clean, professional interface with Tailwind CSS  

---

## 🚀 Quick Start

### Prerequisites
- Python 3.8+ installed
- Node.js 16+ installed
- npm installed

### Step 1: Start Backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

✅ Backend running at: **http://127.0.0.1:8000**

### Step 2: Start Frontend

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend running at: **http://localhost:5173**

### Step 3: Create Test Data

```bash
# Create a category
curl -X POST http://127.0.0.1:8000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"name":"Electronics"}'

# Create products
curl -X POST http://127.0.0.1:8000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","category_id":1,"price":999.99,"barcode":"123456789","stock_quantity":50}'
```

---

## 📂 Project Structure

### Backend Architecture

```
backend/
├── main.py              # FastAPI application with all routes
├── database.py          # SQLAlchemy setup and configuration
├── models.py            # SQLAlchemy ORM models
├── schemas.py           # Pydantic validation schemas
├── crud.py              # Database CRUD operations
├── requirements.txt     # Python dependencies
└── pos.db              # SQLite database (auto-created)
```

### Frontend Architecture

```
frontend/
├── src/
│   ├── App.jsx         # Complete React application
│   ├── index.css       # Tailwind CSS configuration
│   ├── App.css         # Component styles
│   ├── main.jsx        # React entry point
│   └── assets/         # Images and icons
├── index.html          # HTML template
├── package.json        # Node dependencies
├── vite.config.js      # Vite configuration
└── tailwind.config.js  # Tailwind configuration
```

---

## 📊 Database Schema

### Products Table
- `id` - Primary key
- `name` - Product name
- `category_id` - Category reference
- `price` - Unit price
- `barcode` - Product barcode
- `stock_quantity` - Available inventory
- `created_at`, `updated_at` - Timestamps

### Orders Table
- `id` - Primary key
- `order_number` - Unique order ID
- `subtotal_amount` - Before tax and discount
- `tax_amount` - Calculated tax
- `discount_amount` - Applied discount
- `total_amount` - Final total
- `payment_method` - Cash, Card, Cheque
- `created_at` - Transaction timestamp

### OrderItems Table
- Links orders to products
- Tracks quantity and pricing
- Maintains historical pricing

---

## 🔌 API Endpoints

### Categories
```
GET    /api/categories           # List categories
POST   /api/categories           # Create category
PUT    /api/categories/{id}      # Update category
DELETE /api/categories/{id}      # Delete category
```

### Products
```
GET    /api/products             # List all products
GET    /api/products/{id}        # Get single product
GET    /api/products/search/{q}  # Search products
POST   /api/products             # Create product
PUT    /api/products/{id}        # Update product
DELETE /api/products/{id}        # Delete product
```

### Orders
```
GET    /api/orders               # List all orders
GET    /api/orders/{id}          # Get single order
POST   /api/orders               # Create order
GET    /api/orders/recent        # Get recent orders
```

### Dashboard
```
GET    /api/dashboard            # Get analytics and statistics
```

---

## 🎨 Key Features Explained

### 1. Dashboard Page
- Total sales revenue
- Total orders count
- Product inventory count
- Average order value
- Top 5 best-selling products
- Most recent 10 transactions

### 2. Product Management
- **Add Products** - With category, price, barcode, stock
- **Edit Products** - Update any product details
- **Delete Products** - Remove products from inventory
- **Search Products** - Find products by name
- **Stock Tracking** - Real-time inventory levels
- **Barcode Support** - For quick entry

### 3. POS Billing System
- **Product Selection** - Browse and search products
- **Add to Cart** - Click to add any product
- **Quantity Control** - Adjust quantities on the fly
- **Real-time Totals** - Automatic calculations
- **Tax Application** - Configurable tax rate (default 10%)
- **Discount Support** - Apply percentage discounts
- **Cart Management** - Remove items easily

### 4. Checkout Process
- **Payment Methods** - Cash, Card, Cheque
- **Discount Application** - Before tax calculation
- **Tax Calculation** - Automatic and accurate
- **Order Creation** - Saved to database
- **Stock Update** - Automatic inventory reduction
- **Order Confirmation** - With order number

---

## 💻 Tech Stack

### Backend
- **Framework**: FastAPI 0.104.1
- **Server**: Uvicorn 0.24.0
- **ORM**: SQLAlchemy 2.0.23
- **Validation**: Pydantic 2.5.0
- **Database**: SQLite

### Frontend
- **Library**: React 19.2.6
- **Build Tool**: Vite 8.0.12
- **Styling**: Tailwind CSS 4.3.0
- **Routing**: React Router 6.26.0
- **Icons**: Lucide Icons 0.368.0
- **HTTP**: Axios 1.7.2

---

## 🎯 Use Cases

1. **Retail Stores** - Product sales and inventory
2. **Restaurants** - Food ordering and payment
3. **Pharmacies** - Medication sales tracking
4. **Salons** - Service and product sales
5. **Warehouses** - Inventory management
6. **Markets** - Multi-product checkout

---

## 🔒 Security Features

- [x] CORS middleware for API security
- [x] Input validation with Pydantic
- [x] SQL injection prevention (ORM)
- [x] Error handling and logging
- [x] Secure database transactions

---

## 📈 Performance

- **Fast API Response** - Milliseconds
- **Optimized Queries** - With database indexes
- **Frontend Optimization** - Vite bundle optimization
- **Responsive UI** - Instant user feedback
- **Scalable Database** - Proper normalization

---

## 🛠️ Customization

### Change Tax Rate
Edit `App.jsx` in frontend, modify `taxRate` state:
```javascript
const [taxRate, setTaxRate] = useState(0.15); // 15% tax
```

### Add New Payment Methods
Update the select options in checkout modal:
```javascript
<option value="paypal">PayPal</option>
<option value="crypto">Cryptocurrency</option>
```

### Customize Styling
Modify Tailwind classes throughout `App.jsx` or update `index.css`

---

## 📚 Documentation

- **QUICK_START.md** - 2-minute setup guide
- **COMPLETE_SETUP.md** - Detailed installation and configuration
- **IMPLEMENTATION_COMPLETE.md** - Technical implementation details

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Backend won't connect | Ensure port 8000 is available |
| Frontend shows errors | Check browser console (F12) |
| Database errors | Delete `pos.db` and restart |
| CORS errors | Verify backend CORS config |
| Slow queries | Check database has proper indexes |

---

## 📊 Sample Data

The system comes with:
- Auto-created SQLite database
- Pre-configured schema
- Ready-to-use API endpoints
- Example curl commands for testing

---

## 🚀 Deployment

### Backend Deployment
```bash
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### Frontend Build
```bash
npm run build
# Creates optimized build in dist/ folder
```

---

## 📝 License

MIT License - Feel free to use for personal or commercial projects

---

## 🤝 Contributing

Contributions welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

---

## 💡 Future Enhancements

- [ ] User authentication
- [ ] Multi-location support
- [ ] Advanced reporting
- [ ] Mobile app
- [ ] Real barcode scanning
- [ ] Thermal printer support
- [ ] Email receipts
- [ ] Customer database
- [ ] Loyalty programs
- [ ] Inventory forecasting

---

## ✨ Credits

Built with modern technologies and best practices for production-ready POS systems.

---

## 📞 Support

For issues or questions:
1. Check the documentation files
2. Review browser console (F12)
3. Check backend logs in terminal
4. Verify all services are running

---

## 🎉 Ready to Use!

Your complete POS system is ready. 

**Start now:**
```bash
# Terminal 1
cd backend && python -m uvicorn main:app --reload

# Terminal 2
cd frontend && npm run dev
```

Visit **http://localhost:5173** and start selling! 🚀

---

**Made with ❤️ for modern retail operations**
