from services.inventory import InventoryService
from services.warehouse import WarehouseService

# Base recommendations matching the seed dataset.ts
BASE_RECOMMENDATIONS = [
    {
        "id": "REC-4192",
        "title": "Reorder SKU-88213 before stockout in 6 days",
        "type": "Reorder",
        "priority": "Critical",
        "confidence": 96,
        "savings": 1840000,
        "roi": 4.2,
        "risk": "Low",
        "action": "Raise PO for 12,400 units with Vendor VN-221",
        "rationale": "Velocity up 31% WoW at Hyderabad while cover dropped to 6.1 days. Lead time 9 days makes a stockout near-certain without action.",
        "branch": "HYD"
    },
    {
        "id": "REC-4188",
        "title": "Transfer 3,100 units of SKU-40117 Mumbai → Bengaluru",
        "type": "Transfer",
        "priority": "High",
        "confidence": 91,
        "savings": 720000,
        "roi": 2.8,
        "risk": "Low",
        "action": "Schedule inter-branch transfer on the Aug 04 milk run",
        "rationale": "Mumbai holds 61 days of cover against a 22-day target; Bengaluru forecast shows a festive uplift of 18%.",
        "branch": "MUM"
    },
    {
        "id": "REC-4181",
        "title": "Demand spike detected in Electronics — Delhi NCR",
        "type": "Demand spike",
        "priority": "High",
        "confidence": 89,
        "savings": 2410000,
        "roi": 5.1,
        "risk": "Moderate",
        "action": "Pre-position 8,000 units and lock freight capacity",
        "rationale": "Prophet + LightGBM ensemble flags a 3-sigma uplift correlated with a regional promotion calendar entry.",
        "branch": "DEL"
    },
    {
        "id": "REC-4176",
        "title": "Liquidate dead stock across 42 SKUs at Kolkata East",
        "type": "Dead stock",
        "priority": "Medium",
        "confidence": 84,
        "savings": 560000,
        "roi": 1.9,
        "risk": "Elevated",
        "action": "Route to clearance channel with 22% markdown ceiling",
        "rationale": "Zero movement for 118 days, carrying cost ₹4.6L/quarter. Markdown elasticity model recovers 71% of book value.",
        "branch": "KOL"
    },
    {
        "id": "REC-4170",
        "title": "Re-route Chennai lane to avoid predicted 9h delay",
        "type": "Logistics",
        "priority": "High",
        "confidence": 93,
        "savings": 310000,
        "roi": 3.4,
        "risk": "Low",
        "action": "Switch TRK-4471 to NH-48 corridor via Krishnagiri",
        "rationale": "Weather + congestion model predicts a 9.2h delay on the coastal lane with 93% confidence.",
        "branch": "CHN"
    },
    {
        "id": "REC-4165",
        "title": "Reduce overstock exposure in Home category",
        "type": "Overstock",
        "priority": "Medium",
        "confidence": 87,
        "savings": 940000,
        "roi": 2.2,
        "risk": "Low",
        "action": "Cut next replenishment cycle by 34% across 19 SKUs",
        "rationale": "Forecast revision lowers Q3 demand by 12%; current cover exceeds policy by 27 days.",
        "branch": "AHM"
    }
]

class RecommendationService:
    @staticmethod
    def get_all_recommendations():
        return BASE_RECOMMENDATIONS

    @staticmethod
    def get_recommendations_by_branch(branch_id: str):
        branch_id = branch_id.upper()
        return [r for r in BASE_RECOMMENDATIONS if r["branch"] == branch_id]

    @staticmethod
    def generate_reorders():
        low_stock = InventoryService.get_low_stock_products()
        reorder_recs = []
        for p in low_stock:
            deficit = p["reorder_point"] - p["stock"]
            recommended_reorder = deficit + int(p["reorder_point"] * 0.5)
            cost_inr = recommended_reorder * p["unit_cost"]
            
            reorder_recs.append({
                "sku": p["sku"],
                "name": p["name"],
                "reorder_quantity": recommended_reorder,
                "estimated_cost_inr": cost_inr,
                "rationale": f"Stock levels fell to {p['stock']} (below reorder point {p['reorder_point']}). Lead time is {p['lead_time_days']} days."
            })
        return reorder_recs

    @staticmethod
    def generate_transfers():
        # Identify high capacity warehouses vs low capacity ones
        warehouses = WarehouseService.get_all_warehouses()
        overloaded = [w for w in warehouses if w["utilization"] > 90]
        optimal = [w for w in warehouses if w["utilization"] < 80]
        
        transfers = []
        for src in overloaded:
            for dest in optimal:
                # Suggest moving stock
                transfers.append({
                    "from_branch": src["id"],
                    "to_branch": dest["id"],
                    "quantity": 1500,
                    "roi": 2.8,
                    "savings_inr": 450000,
                    "rationale": f"Reduce load on overloaded {src['name']} ({src['utilization']}% util) and utilize free capacity at {dest['name']} ({dest['utilization']}% util)."
                })
        return transfers
