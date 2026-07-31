import random

# Ground truth products catalog in backend
PRODUCTS = [
    {"sku": "SKU-88213", "name": "Enterprise Laptops Pro", "category": "Electronics", "stock": 420, "reorder_point": 500, "unit_cost": 45000, "lead_time_days": 9},
    {"sku": "SKU-40117", "name": "Smartphones 5G Ultra", "category": "Electronics", "stock": 1280, "reorder_point": 800, "unit_cost": 25000, "lead_time_days": 7},
    {"sku": "SKU-30911", "name": "Premium Wireless Headsets", "category": "Electronics", "stock": 95, "reorder_point": 200, "unit_cost": 8000, "lead_time_days": 12},
    {"sku": "SKU-99012", "name": "Organic Whole Grain Oats", "category": "FMCG", "stock": 4500, "reorder_point": 3000, "unit_cost": 150, "lead_time_days": 4},
    {"sku": "SKU-99015", "name": "Fresh Dairy Milk 1L", "category": "FMCG", "stock": 180, "reorder_point": 500, "unit_cost": 65, "lead_time_days": 2},
    {"sku": "SKU-10293", "name": "Eco-friendly Detergent", "category": "FMCG", "stock": 1200, "reorder_point": 1000, "unit_cost": 320, "lead_time_days": 5},
    {"sku": "SKU-77218", "name": "Ergonomic Office Chair", "category": "Home", "stock": 85, "reorder_point": 100, "unit_cost": 7500, "lead_time_days": 14},
    {"sku": "SKU-77220", "name": "Minimalist Work Desk", "category": "Home", "stock": 240, "reorder_point": 150, "unit_cost": 12000, "lead_time_days": 18},
    {"sku": "SKU-55610", "name": "Industrial Gear Valve A", "category": "Industrial", "stock": 14, "reorder_point": 30, "unit_cost": 18000, "lead_time_days": 25},
    {"sku": "SKU-55612", "name": "High-Pressure Hose 10m", "category": "Industrial", "stock": 78, "reorder_point": 80, "unit_cost": 4500, "lead_time_days": 20}
]

class InventoryService:
    @staticmethod
    def get_all_products():
        return PRODUCTS

    @staticmethod
    def get_low_stock_products():
        return [p for p in PRODUCTS if p["stock"] <= p["reorder_point"]]

    @staticmethod
    def get_inventory_valuation():
        total_value = sum(p["stock"] * p["unit_cost"] for p in PRODUCTS)
        category_value = {}
        for p in PRODUCTS:
            category_value[p["category"]] = category_value.get(p["category"], 0) + (p["stock"] * p["unit_cost"])
        return {
            "total_value_inr": total_value,
            "category_split": category_value
        }
