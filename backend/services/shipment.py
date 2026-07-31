# Shipments (ground truth from dataset.ts)
SHIPMENTS = [
    {"id": "SHP-77410", "from": "Delhi NCR", "to": "Mumbai Hub", "progress": 68, "eta": "6h 20m", "delayRisk": 12, "vehicle": "TRK-1182", "health": 96, "status": "In transit"},
    {"id": "SHP-77398", "from": "Chennai Port", "to": "Bengaluru DC", "progress": 88, "eta": "1h 45m", "delayRisk": 8, "vehicle": "TRK-4471", "health": 94, "status": "In transit"},
    {"id": "SHP-77420", "from": "Mumbai Hub", "to": "Bengaluru DC", "progress": 25, "eta": "14h 10m", "delayRisk": 38, "vehicle": "TRK-2051", "health": 81, "status": "In transit"},
    {"id": "SHP-77402", "from": "Hyderabad Cross-dock", "to": "Bengaluru DC", "progress": 95, "eta": "0h 30m", "delayRisk": 5, "vehicle": "TRK-8891", "health": 99, "status": "In transit"},
    {"id": "SHP-77415", "from": "Delhi NCR", "to": "Kolkata East", "progress": 40, "eta": "18h 30m", "delayRisk": 74, "vehicle": "TRK-205", "health": 68, "status": "At risk"},
    {"id": "SHP-77405", "from": "Ahmedabad West", "to": "Mumbai Hub", "progress": 100, "eta": "Delivered", "delayRisk": 0, "vehicle": "TRK-1402", "health": 95, "status": "Delivered"},
    {"id": "SHP-77422", "from": "Kolkata East", "to": "Hyderabad Cross-dock", "progress": 10, "eta": "22h 15m", "delayRisk": 42, "vehicle": "TRK-3024", "health": 85, "status": "In transit"},
    {"id": "SHP-77425", "from": "Pune Fulfilment", "to": "Hyderabad Cross-dock", "progress": 0, "eta": "Loading", "delayRisk": 15, "vehicle": "TRK-7711", "health": 90, "status": "Loading"},
]

class ShipmentService:
    @staticmethod
    def get_all_shipments():
        return SHIPMENTS

    @staticmethod
    def get_delayed_shipments():
        # Delay risk high (> 30%) or status "At risk"
        return [s for s in SHIPMENTS if s["delayRisk"] > 30 or s["status"] == "At risk"]

    @staticmethod
    def get_shipment_by_vehicle(vehicle_id: str):
        vehicle_id = vehicle_id.upper()
        for s in SHIPMENTS:
            if s["vehicle"] == vehicle_id or vehicle_id in s["vehicle"]:
                return s
        return None
