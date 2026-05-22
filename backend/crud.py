from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from models import Category, Product, Order, OrderItem
from schemas import (
    CategoryCreate, CategoryUpdate,
    ProductCreate, ProductUpdate,
    OrderCreate, OrderUpdate
)
from datetime import datetime
import random
import string


# ==================== CATEGORY CRUD ====================
def get_category(db: Session, category_id: int):
    return db.query(Category).filter(Category.id == category_id).first()


def get_categories(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Category).offset(skip).limit(limit).all()


def create_category(db: Session, category: CategoryCreate):
    db_category = Category(name=category.name)
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


def update_category(db: Session, category_id: int, category: CategoryUpdate):
    db_category = get_category(db, category_id)
    if db_category:
        if category.name:
            db_category.name = category.name
        db.commit()
        db.refresh(db_category)
    return db_category


def delete_category(db: Session, category_id: int):
    db_category = get_category(db, category_id)
    if db_category:
        db.delete(db_category)
        db.commit()
    return db_category


# ==================== PRODUCT CRUD ====================
def get_product(db: Session, product_id: int):
    return db.query(Product).filter(Product.id == product_id).first()


def get_products(db: Session, skip: int = 0, limit: int = 100, category_id: int = None):
    query = db.query(Product)
    if category_id:
        query = query.filter(Product.category_id == category_id)
    return query.offset(skip).limit(limit).all()


def get_product_by_barcode(db: Session, barcode: str):
    return db.query(Product).filter(Product.barcode == barcode).first()


def search_products(db: Session, query: str, skip: int = 0, limit: int = 100):
    return db.query(Product).filter(Product.name.ilike(f"%{query}%")).offset(skip).limit(limit).all()


def create_product(db: Session, product: ProductCreate):
    db_product = Product(
        name=product.name,
        category_id=product.category_id,
        price=product.price,
        barcode=product.barcode,
        stock_quantity=product.stock_quantity
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def update_product(db: Session, product_id: int, product: ProductUpdate):
    db_product = get_product(db, product_id)
    if db_product:
        if product.name is not None:
            db_product.name = product.name
        if product.category_id is not None:
            db_product.category_id = product.category_id
        if product.price is not None:
            db_product.price = product.price
        if product.barcode is not None:
            db_product.barcode = product.barcode
        if product.stock_quantity is not None:
            db_product.stock_quantity = product.stock_quantity
        db_product.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_product)
    return db_product


def delete_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if db_product:
        db.delete(db_product)
        db.commit()
    return db_product


# ==================== ORDER CRUD ====================
def generate_order_number(db: Session):
    """Generate unique order number"""
    while True:
        order_number = "ORD" + datetime.utcnow().strftime("%Y%m%d") + "".join(random.choices(string.digits, k=6))
        if not db.query(Order).filter(Order.order_number == order_number).first():
            return order_number


def get_order(db: Session, order_id: int):
    return db.query(Order).filter(Order.id == order_id).first()


def get_orders(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Order).order_by(desc(Order.created_at)).offset(skip).limit(limit).all()


def get_recent_orders(db: Session, days: int = 7, limit: int = 10):
    return db.query(Order).order_by(desc(Order.created_at)).limit(limit).all()


def create_order(db: Session, order: OrderCreate):
    # Create order
    order_number = generate_order_number(db)
    db_order = Order(
        order_number=order_number,
        subtotal_amount=order.subtotal_amount,
        tax_amount=order.tax_amount,
        discount_amount=order.discount_amount,
        total_amount=order.total_amount,
        payment_method=order.payment_method
    )
    db.add(db_order)
    db.flush()  # Get the order ID without committing

    # Create order items
    for item in order.items:
        product = get_product(db, item.product_id)
        if product:
            # Calculate item subtotal
            item_subtotal = item.quantity * product.price

            db_item = OrderItem(
                order_id=db_order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                unit_price=product.price,
                subtotal=item_subtotal
            )
            db.add(db_item)

            # Update product stock
            product.stock_quantity -= item.quantity

    db.commit()
    db.refresh(db_order)
    return db_order


def update_order(db: Session, order_id: int, order: OrderUpdate):
    db_order = get_order(db, order_id)
    if db_order:
        if order.payment_method:
            db_order.payment_method = order.payment_method
        db.commit()
        db.refresh(db_order)
    return db_order


def delete_order(db: Session, order_id: int):
    db_order = get_order(db, order_id)
    if db_order:
        db.delete(db_order)
        db.commit()
    return db_order


# ==================== DASHBOARD CRUD ====================
def get_dashboard_stats(db: Session):
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    total_sales = db.query(func.sum(Order.total_amount)).scalar() or 0
    total_products = db.query(func.count(Product.id)).scalar() or 0
    total_categories = db.query(func.count(Category.id)).scalar() or 0
    average_order_value = total_sales / total_orders if total_orders > 0 else 0

    return {
        "total_sales": total_sales,
        "total_orders": total_orders,
        "total_products": total_products,
        "total_categories": total_categories,
        "average_order_value": round(average_order_value, 2)
    }


def get_top_products(db: Session, limit: int = 5):
    top_products = db.query(
        Product.id,
        Product.name,
        func.sum(OrderItem.quantity).label("quantity_sold"),
        func.sum(OrderItem.subtotal).label("total_revenue")
    ).join(OrderItem).group_by(Product.id).order_by(
        desc("total_revenue")
    ).limit(limit).all()

    return [
        {
            "id": product[0],
            "name": product[1],
            "quantity_sold": product[2] or 0,
            "total_revenue": round(float(product[3] or 0), 2)
        }
        for product in top_products
    ]


def get_recent_sales(db: Session, limit: int = 10):
    orders = db.query(Order).order_by(desc(Order.created_at)).limit(limit).all()
    return [
        {
            "id": order.id,
            "order_number": order.order_number,
            "total_amount": round(order.total_amount, 2),
            "created_at": order.created_at
        }
        for order in orders
    ]
