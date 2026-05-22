from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ==================== CATEGORY SCHEMAS ====================
class CategoryBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)


class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== PRODUCT SCHEMAS ====================
class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    category_id: int
    price: float = Field(..., gt=0)
    barcode: Optional[str] = Field(None, max_length=100)
    stock_quantity: int = Field(default=0, ge=0)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    category_id: Optional[int] = None
    price: Optional[float] = Field(None, gt=0)
    barcode: Optional[str] = Field(None, max_length=100)
    stock_quantity: Optional[int] = Field(None, ge=0)


class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime
    category: CategoryResponse

    class Config:
        from_attributes = True


class ProductListResponse(BaseModel):
    id: int
    name: str
    price: float
    barcode: Optional[str]
    stock_quantity: int
    category_id: int
    category_name: Optional[str] = None

    class Config:
        from_attributes = True


# ==================== ORDER ITEM SCHEMAS ====================
class OrderItemBase(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)
    unit_price: float = Field(..., gt=0)
    subtotal: float = Field(..., ge=0)


class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0)


class OrderItemResponse(OrderItemBase):
    id: int
    order_id: int
    product: Optional[ProductResponse] = None

    class Config:
        from_attributes = True


# ==================== ORDER SCHEMAS ====================
class OrderBase(BaseModel):
    subtotal_amount: float = Field(default=0, ge=0)
    tax_amount: float = Field(default=0, ge=0)
    discount_amount: float = Field(default=0, ge=0)
    total_amount: float = Field(..., ge=0)
    payment_method: str = Field(default="cash", max_length=50)


class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    subtotal_amount: float = Field(ge=0)
    tax_amount: float = Field(default=0, ge=0)
    discount_amount: float = Field(default=0, ge=0)
    total_amount: float = Field(ge=0)
    payment_method: str = Field(default="cash", max_length=50)


class OrderUpdate(BaseModel):
    payment_method: Optional[str] = None


class OrderResponse(OrderBase):
    id: int
    order_number: str
    created_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True


class OrderListResponse(BaseModel):
    id: int
    order_number: str
    total_amount: float
    tax_amount: float
    discount_amount: float
    payment_method: str
    created_at: datetime
    item_count: Optional[int] = None

    class Config:
        from_attributes = True


# ==================== DASHBOARD SCHEMAS ====================
class DashboardStats(BaseModel):
    total_sales: float
    total_orders: int
    total_products: int
    total_categories: int
    average_order_value: float


class TopProduct(BaseModel):
    id: int
    name: str
    quantity_sold: int
    total_revenue: float


class RecentSale(BaseModel):
    id: int
    order_number: str
    total_amount: float
    created_at: datetime


class DashboardResponse(BaseModel):
    stats: DashboardStats
    top_products: List[TopProduct]
    recent_sales: List[RecentSale]
