from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import get_db, init_db
import crud
from schemas import (
    CategoryCreate, CategoryUpdate, CategoryResponse,
    ProductCreate, ProductUpdate, ProductListResponse, ProductResponse,
    OrderCreate, OrderResponse, OrderListResponse,
    DashboardResponse, DashboardStats, TopProduct, RecentSale
)
from typing import List

# Initialize database
init_db()

# Create FastAPI app
app = FastAPI(title="POS System API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================== CATEGORIES ROUTES ====================
@app.get("/api/categories", response_model=List[CategoryResponse])
def get_categories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all categories"""
    categories = crud.get_categories(db, skip=skip, limit=limit)
    return categories


@app.get("/api/categories/{category_id}", response_model=CategoryResponse)
def get_category(category_id: int, db: Session = Depends(get_db)):
    """Get a specific category"""
    category = crud.get_category(db, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    return category


@app.post("/api/categories", response_model=CategoryResponse)
def create_category(category: CategoryCreate, db: Session = Depends(get_db)):
    """Create a new category"""
    try:
        return crud.create_category(db, category)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/api/categories/{category_id}", response_model=CategoryResponse)
def update_category(category_id: int, category: CategoryUpdate, db: Session = Depends(get_db)):
    """Update a category"""
    db_category = crud.update_category(db, category_id, category)
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category


@app.delete("/api/categories/{category_id}", response_model=CategoryResponse)
def delete_category(category_id: int, db: Session = Depends(get_db)):
    """Delete a category"""
    db_category = crud.delete_category(db, category_id)
    if not db_category:
        raise HTTPException(status_code=404, detail="Category not found")
    return db_category


# ==================== PRODUCTS ROUTES ====================
@app.get("/api/products", response_model=List[ProductListResponse])
def get_products(skip: int = 0, limit: int = 100, category_id: int = None, db: Session = Depends(get_db)):
    """Get all products with optional filtering"""
    products = crud.get_products(db, skip=skip, limit=limit, category_id=category_id)
    result = []
    for product in products:
        result.append({
            "id": product.id,
            "name": product.name,
            "price": product.price,
            "barcode": product.barcode,
            "stock_quantity": product.stock_quantity,
            "category_id": product.category_id,
            "category_name": product.category.name if product.category else None
        })
    return result


@app.get("/api/products/search/{query}", response_model=List[ProductListResponse])
def search_products(query: str, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Search products by name"""
    products = crud.search_products(db, query, skip=skip, limit=limit)
    result = []
    for product in products:
        result.append({
            "id": product.id,
            "name": product.name,
            "price": product.price,
            "barcode": product.barcode,
            "stock_quantity": product.stock_quantity,
            "category_id": product.category_id,
            "category_name": product.category.name if product.category else None
        })
    return result


@app.get("/api/products/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get a specific product"""
    product = crud.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@app.post("/api/products", response_model=ProductResponse)
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    """Create a new product"""
    try:
        return crud.create_product(db, product)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/api/products/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, product: ProductUpdate, db: Session = Depends(get_db)):
    """Update a product"""
    db_product = crud.update_product(db, product_id, product)
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product


@app.delete("/api/products/{product_id}", response_model=ProductResponse)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    """Delete a product"""
    db_product = crud.delete_product(db, product_id)
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    return db_product


# ==================== ORDERS ROUTES ====================
@app.get("/api/orders", response_model=List[OrderListResponse])
def get_orders(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all orders"""
    orders = crud.get_orders(db, skip=skip, limit=limit)
    result = []
    for order in orders:
        result.append({
            "id": order.id,
            "order_number": order.order_number,
            "total_amount": order.total_amount,
            "tax_amount": order.tax_amount,
            "discount_amount": order.discount_amount,
            "payment_method": order.payment_method,
            "created_at": order.created_at,
            "item_count": len(order.items)
        })
    return result


@app.get("/api/orders/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    """Get a specific order"""
    order = crud.get_order(db, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@app.post("/api/orders", response_model=OrderResponse)
def create_order(order: OrderCreate, db: Session = Depends(get_db)):
    """Create a new order"""
    try:
        return crud.create_order(db, order)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/orders/recent", response_model=List[OrderListResponse])
def get_recent_orders(limit: int = 10, db: Session = Depends(get_db)):
    """Get recent orders"""
    orders = crud.get_recent_orders(db, limit=limit)
    result = []
    for order in orders:
        result.append({
            "id": order.id,
            "order_number": order.order_number,
            "total_amount": order.total_amount,
            "tax_amount": order.tax_amount,
            "discount_amount": order.discount_amount,
            "payment_method": order.payment_method,
            "created_at": order.created_at,
            "item_count": len(order.items)
        })
    return result


# ==================== DASHBOARD ROUTES ====================
@app.get("/api/dashboard", response_model=DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    """Get dashboard data with statistics"""
    stats = crud.get_dashboard_stats(db)
    top_products = crud.get_top_products(db, limit=5)
    recent_sales = crud.get_recent_sales(db, limit=10)

    return {
        "stats": DashboardStats(**stats),
        "top_products": [TopProduct(**p) for p in top_products],
        "recent_sales": [RecentSale(**s) for s in recent_sales]
    }


@app.get("/api/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    """Get dashboard statistics"""
    stats = crud.get_dashboard_stats(db)
    top_products = crud.get_top_products(db, limit=5)
    recent_sales = crud.get_recent_sales(db, limit=10)

    return {
        "total_sales": stats.get("total_sales", 0),
        "total_orders": stats.get("total_orders", 0),
        "total_products": stats.get("total_products", 0),
        "average_order_value": stats.get("average_order_value", 0),
        "top_products": top_products,
        "recent_sales": recent_sales
    }


# ==================== HEALTH CHECK ====================
@app.get("/")
def root():
    return {
        "message": "POS Backend Running Successfully",
        "status": "ok",
        "version": "1.0.0"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "message": "POS API is running"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
