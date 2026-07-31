# Warehouses / Distribution Centers (ground truth from dataset.ts)
WAREHOUSES = [
    {"id": "BLR", "name": "Bengaluru DC", "city": "Bengaluru", "state": "Karnataka", "health": 94, "utilization": 82, "revenue": 48.2, "skus": 4820, "status": "optimal"},
    {"id": "MUM", "name": "Mumbai Hub", "city": "Mumbai", "state": "Maharashtra", "health": 88, "utilization": 91, "revenue": 62.7, "skus": 6140, "status": "watch"},
    {"id": "DEL", "name": "Delhi NCR Mega", "city": "Gurugram", "state": "Haryana", "health": 91, "utilization": 76, "revenue": 71.4, "skus": 7310, "status": "optimal"},
    {"id": "HYD", "name": "Hyderabad Cross-dock", "city": "Hyderabad", "state": "Telangana", "health": 73, "utilization": 95, "revenue": 33.9, "skus": 3620, "status": "critical"},
    {"id": "CHN", "name": "Chennai Port DC", "city": "Chennai", "state": "Tamil Nadu", "health": 86, "utilization": 68, "revenue": 39.5, "skus": 4180, "status": "optimal"},
    {"id": "KOL", "name": "Kolkata East", "city": "Kolkata", "state": "West Bengal", "health": 79, "utilization": 88, "revenue": 28.6, "skus": 3040, "status": "watch"},
    {"id": "AHM", "name": "Ahmedabad West", "city": "Ahmedabad", "state": "Gujarat", "health": 90, "utilization": 71, "revenue": 31.2, "skus": 3390, "status": "optimal"},
    {"id": "PNQ", "name": "Pune Fulfilment", "city": "Pune", "state": "Maharashtra", "health": 84, "utilization": 80, "revenue": 26.8, "skus": 2870, "status": "optimal"},
]

class WarehouseService:
    @staticmethod
    def get_all_warehouses():
        return WAREHOUSES

    @staticmethod
    def get_warehouse_by_id(dc_id: str):
        dc_id = dc_id.upper()
        for w in WAREHOUSES:
            if w["id"] == dc_id or w["city"].upper() == dc_id:
                return w
        return None

    @staticmethod
    def get_top_revenue_branch():
        return max(WAREHOUSES, key=lambda w: w["revenue"])

    @staticmethod
    def get_average_utilization():
        return sum(w["utilization"] for w in WAREHOUSES) / len(WAREHOUSES)
