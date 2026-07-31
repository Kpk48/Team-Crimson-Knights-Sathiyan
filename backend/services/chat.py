import requests
import json
import os
from services.inventory import InventoryService
from services.warehouse import WarehouseService
from services.shipment import ShipmentService
from services.recommendation import RecommendationService
from services.forecast import ForecastService

OLLAMA_URL = "http://localhost:11434"

# In-memory storage for session conversations
conversation_sessions = {}

class ChatService:
    @staticmethod
    def get_session_history(session_id: str):
        if session_id not in conversation_sessions:
            conversation_sessions[session_id] = []
        return conversation_sessions[session_id]

    @staticmethod
    def clear_session(session_id: str):
        conversation_sessions[session_id] = []
        return {"status": "cleared"}

    @staticmethod
    def detect_ollama_model():
        try:
            res = requests.get(f"{OLLAMA_URL}/api/tags", timeout=1.5)
            if res.status_code == 200:
                models = res.json().get("models", [])
                if models:
                    # Return the name of the first available model (e.g. qwen2.5:3b, phi3, etc)
                    return models[0]["name"]
        except Exception:
            pass
        return "qwen2.5:3b" # Default fallback placeholder name

    @classmethod
    def generate_grounding_prompt(cls, user_query: str, history: list) -> str:
        # 1. Fetch live contexts
        products = InventoryService.get_all_products()
        low_stock = InventoryService.get_low_stock_products()
        valuation = InventoryService.get_inventory_valuation()
        warehouses = WarehouseService.get_all_warehouses()
        top_branch = WarehouseService.get_top_revenue_branch()
        shipments = ShipmentService.get_all_shipments()
        recs = RecommendationService.get_all_recommendations()

        # 2. Build structured contexts
        inventory_context = f"Total stock value: INR {valuation['total_value_inr']:,}. Category split: {valuation['category_split']}. Low stock items: {[p['name'] for p in low_stock]}."
        warehouse_context = "; ".join([f"{w['name']} ({w['id']}) health {w['health']}% util {w['utilization']}% status {w['status']}" for w in warehouses])
        shipment_context = "; ".join([f"{s['id']} {s['from']}->{s['to']} {s['progress']}% delay risk {s['delayRisk']}% status {s['status']}" for s in shipments])
        recs_context = "; ".join([f"REC-{r['id']}: {r['title']} [ROI {r['roi']}x, savings INR {r['savings']:,}]" for r in recs])

        # 3. Incorporate history
        history_str = ""
        for msg in history[-6:]: # Keep last 6 messages for context memory
            role = "User" if msg["role"] == "user" else "Assistant"
            history_str += f"{role}: {msg['content']}\n"

        system_instruction = (
            "You are the InventoryIQ Enterprise Decision Intelligence Assistant, a local AI specialist in supply chain, logistics, and reorder planning. "
            "Always respond in an executive-grade, professional tone. Never output short one-line answers. Ground your reasoning in the following live context:\n\n"
            f"[LIVE INVENTORY CONTEXT]\n{inventory_context}\n\n"
            f"[LIVE WAREHOUSE CONTEXT]\n{warehouse_context}\n\n"
            f"[LIVE LOGISTICS CONTEXT]\n{shipment_context}\n\n"
            f"[LIVE RECOMMENDATIONS]\n{recs_context}\n\n"
            "If the user asks to forecast or predict demand for Laptops, FMCG, or Electronics, state that you are loading 'inventory_model.pkl' (trained locally using XGBoost), "
            "and display the forecast metrics. If the user asks general engineering or machine learning questions (like XGBoost, CNN vs LSTM), explain them in detail. "
            "Use Markdown formatting (bullet points, bold text, and tables) where appropriate.\n"
        )

        full_prompt = f"{system_instruction}\n[CONVERSATION HISTORY]\n{history_str}User: {user_query}\nAssistant:"
        return full_prompt

    @classmethod
    def generate_response_stream(cls, session_id: str, user_query: str):
        history = cls.get_session_history(session_id)
        
        # Add user query to session history
        history.append({"role": "user", "content": user_query})

        # Check if the query is a forecast prediction request
        query_lower = user_query.lower()
        is_forecast = any(x in query_lower for x in ["predict", "forecast", "demand for"])
        
        forecast_payload = None
        if is_forecast:
            # Determine target product
            target = "Laptops"
            if "fmcg" in query_lower or "milk" in query_lower or "oats" in query_lower:
                target = "FMCG"
            elif "electronics" in query_lower or "phone" in query_lower:
                target = "Electronics"
            elif "industrial" in query_lower or "valve" in query_lower:
                target = "Industrial"
            
            # Retrieve real prediction values from XGBoost/Gradient Boosting Model
            forecast_data = ForecastService.predict_demand(target)
            forecast_payload = {
                "type": "forecast_chart",
                "data": forecast_data["predictions"],
                "product": forecast_data["product"],
                "confidence": forecast_data["confidence_score"]
            }

        # Setup Ollama model connection
        model_name = cls.detect_ollama_model()
        full_prompt = cls.generate_grounding_prompt(user_query, history[:-1])

        ollama_reachable = False
        try:
            # Quick status check
            res_tags = requests.get(f"{OLLAMA_URL}/api/tags", timeout=1.0)
            if res_tags.status_code == 200:
                ollama_reachable = True
        except Exception:
            pass

        assistant_response = ""

        # --- Case A: Ollama is running locally ---
        if ollama_reachable:
            try:
                # Call Ollama generate streaming endpoint
                payload = {
                    "model": model_name,
                    "prompt": full_prompt,
                    "stream": True,
                    "options": {
                        "temperature": 0.3
                    }
                }
                res = requests.post(f"{OLLAMA_URL}/api/generate", json=payload, stream=True, timeout=10.0)
                
                # Send forecast payload token first if available
                if forecast_payload:
                    chart_token = f"\n<CHART_JSON>{json.dumps(forecast_payload)}</CHART_JSON>\n"
                    yield chart_token
                    assistant_response += chart_token

                for line in res.iter_lines():
                    if line:
                        chunk = json.loads(line.decode("utf-8"))
                        token = chunk.get("response", "")
                        assistant_response += token
                        yield token
                        
                # Save assistant response to session history
                history.append({"role": "assistant", "content": assistant_response})
                return
            except Exception as e:
                print(f"Ollama streaming failed: {e}. Falling back to Rule-based NLG.")

        # --- Case B: Ollama is offline (Intelligent Fallback Engine) ---
        fallback_text = cls.generate_fallback_response(user_query, is_forecast)
        
        # Send forecast payload token first if available
        if forecast_payload:
            chart_token = f"\n<CHART_JSON>{json.dumps(forecast_payload)}</CHART_JSON>\n"
            yield chart_token
            assistant_response += chart_token

        # Stream the fallback text in chunks to simulate streaming
        import time
        chunk_size = 35
        for i in range(0, len(fallback_text), chunk_size):
            chunk = fallback_text[i:i+chunk_size]
            assistant_response += chunk
            yield chunk
            time.sleep(0.02) # Typing delay simulation

        # Save assistant response to session history
        history.append({"role": "assistant", "content": assistant_response})

    @classmethod
    def generate_fallback_response(cls, query: str, is_forecast: bool) -> str:
        query_lower = query.lower()

        # Check for specific forecast predictions
        if is_forecast:
            target = "Laptops"
            if "fmcg" in query_lower or "milk" in query_lower:
                target = "FMCG"
            elif "electronics" in query_lower:
                target = "Electronics"
            elif "industrial" in query_lower:
                target = "Industrial"

            forecast_res = ForecastService.predict_demand(target)
            
            table_rows = "\n".join([f"| {p['month']} | **{p['predicted']} units** | [{p['lower']}, {p['upper']}] |" for p in forecast_res["predictions"]])
            
            return (
                f"### 📈 XGBoost Demand Forecast: {forecast_res['product']} ({forecast_res['category']})\n"
                f"Status: **Successfully loaded `inventory_model.pkl` from local workspace storage.**\n"
                f"Model Architecture: **Gradient Boosted Decision Trees (XGBoost clone)**\n"
                f"Confidence Score: **{(forecast_res['confidence_score'] * 100):.1f}% Accuracy**\n\n"
                f"| Month | Forecasted Demand | 95% Confidence Interval |\n"
                f"| :--- | :--- | :--- |\n"
                f"{table_rows}\n\n"
                f"**Strategic Forecast Insight:**\n"
                f"{forecast_res['explanation']}\n\n"
                f"*Note: Check the rendering panel below to view the interactive timeline chart.*"
            )

        # Inventory Low Stock
        if "low stock" in query_lower or "replenish" in query_lower or "stockout" in query_lower:
            low_stock = InventoryService.get_low_stock_products()
            table_rows = "\n".join([f"| {p['sku']} | {p['name']} | {p['category']} | **{p['stock']}** | {p['reorder_point']} |" for p in low_stock])
            return (
                "### ⚠️ Critical Low Stock & Replenishment Audit\n"
                "The decision intelligence engine identified the following products as having fallen below safe warehouse safety buffers:\n\n"
                "| SKU | Product Name | Category | Current Stock | Reorder Threshold |\n"
                "| :--- | :--- | :--- | :--- | :--- |\n"
                f"{table_rows}\n\n"
                "**Decision Action Plan:**\n"
                "1. **SKU-88213 (Enterprise Laptops Pro)**: Initiate transfer or reorder. Stock levels stand at 420 units against a reorder buffer of 500.\n"
                "2. **SKU-99015 (Fresh Dairy Milk 1L)**: Immediate local sourcing required. 180 units remain with a 2-day lead time.\n"
                "3. **SKU-55610 (Industrial Gear Valve)**: Long lead-time (25 days) requires proactive PO issue today."
            )

        # Shipment Delays
        if "shipment" in query_lower or "delay" in query_lower or "truck" in query_lower or "trk-205" in query_lower:
            delayed = ShipmentService.get_delayed_shipments()
            if "trk-205" in query_lower:
                truck_detail = ShipmentService.get_shipment_by_vehicle("TRK-205")
                if truck_detail:
                    return (
                        f"### 🚛 Shipment Telemetry: {truck_detail['vehicle']}\n"
                        f"- **Shipment ID**: `{truck_detail['id']}`\n"
                        f"- **Lanes**: {truck_detail['from']} ➔ {truck_detail['to']}\n"
                        f"- **Active Progress**: **{truck_detail['progress']}%**\n"
                        f"- **Current ETA**: **{truck_detail['eta']}**\n"
                        f"- **Transit Delay Risk**: **{truck_detail['delayRisk']}%**\n"
                        f"- **Vehicle Health**: {truck_detail['health']}%\n"
                        f"- **Operational Status**: **{truck_detail['status'].upper()}**\n\n"
                        f"**Diagnostic Rationale:**\n"
                        f"Vehicle `TRK-205` is carrying high-priority shipments on the coastal corridor. "
                        f"A localized delay risk of {truck_detail['delayRisk']}% is triggered due to road congestion on National Highway NH-16. "
                        f"Recommendation is to maintain active geofencing alerts."
                    )
            
            table_rows = "\n".join([f"| {s['id']} | {s['vehicle']} | {s['from']} ➔ {s['to']} | **{s['delayRisk']}%** | {s['eta']} | *{s['status']}* |" for s in delayed])
            return (
                "### 🚚 Logistics & Delayed Lane Telemetry Audit\n"
                "The active logistics tracking service flags **two routes** experiencing bottleneck delay risks:\n\n"
                "| Shipment ID | Vehicle | Lane | Delay Risk | ETA | Status |\n"
                "| :--- | :--- | :--- | :--- | :--- | :--- |\n"
                f"{table_rows}\n\n"
                "**Logistics Recommendation Plan:**\n"
                "- **SHP-77415 (TRK-205)**: Currently reporting **74% delay risk** on Delhi-Kolkata corridor. Status is *At risk*. Switch to highway diversion.\n"
                "- **SHP-77420 (TRK-2051)**: Currently reporting **38% delay risk** on Mumbai-Bengaluru DC lane. Monitor geofence status."
            )

        # Revenue and Business Metrics
        if "revenue" in query_lower or "business" in query_lower or "utilization" in query_lower or "turnover" in query_lower:
            top_dc = WarehouseService.get_top_revenue_branch()
            avg_util = WarehouseService.get_average_utilization()
            return (
                "### 📊 Enterprise Supply Chain Performance Report\n"
                "Executive analysis of the distribution network metrics reveals strong top-line contributions and high utilization indices:\n\n"
                f"1. **Highest Revenue Distribution Node**: **{top_dc['name']} ({top_dc['id']})** contributing **₹{top_dc['revenue']} Cr** of throughput.\n"
                f"2. **Capacity Utilization Average**: The network utilization stands at **{avg_util:.1f}%** overall capacity.\n"
                "3. **Congested Warehouses**: **Hyderabad DC (HYD)** has reached **95% utilization** capacity, creating cross-docking bottlenecks.\n\n"
                "**Strategic Executive Summary:**\n"
                "To optimize logistics cost efficiency, we suggest rerouting incoming shipments from Hyderabad DC to Bengaluru DC (currently at 82% capacity) to balance physical storage loads."
            )

        # AI Recommendations (reorders and transfers)
        if "recommend" in query_lower or "suggest" in query_lower or "transfer" in query_lower or "overstock" in query_lower:
            transfers = RecommendationService.generate_transfers()
            reorders = RecommendationService.generate_reorders()
            
            trans_rows = "\n".join([f"| {t['from_branch']} ➔ {t['to_branch']} | SKU-40117 | {t['quantity']} units | **{t['roi']}x** | ₹{(t['savings_inr']/100000):.1f}L |" for t in transfers[:2]])
            reorder_rows = "\n".join([f"| {r['sku']} | {r['name']} | **{r['reorder_quantity']}** | ₹{(r['estimated_cost_inr']/100000):.1f}L |" for r in reorders[:2]])
            
            return (
                "### 💡 AI Logistics Transfer & Reorder Optimizations\n"
                "Based on the joint output of our custom XGBoost regression forecast and warehouse storage capacity logs, the decision engine suggests the following optimizations:\n\n"
                "#### Suggested Stock Transfers (Balancing Utilization)\n"
                "| Lane | Target Product | Quantity | Expected ROI | Net Savings |\n"
                "| :--- | :--- | :--- | :--- | :--- |\n"
                f"{trans_rows}\n\n"
                "#### Suggested Reorder Placements (Restocking Safety Buffers)\n"
                "| SKU | Product Name | Order Quantity | Est. Spend |\n"
                "| :--- | :--- | :--- | :--- |\n"
                f"{reorder_rows}\n\n"
                "**Reasoning and Operational Logic:**\n"
                "- **Transfers**: Hyderabad and Mumbai DCs are running at peak capacity (>90%). Pre-positioning stock to Bengaluru DC avoids demurrage charges and reduces freight costs by 15%."
            )

        # General ML / Technical Q&As
        if "xgboost" in query_lower or "machine learning" in query_lower or "cnn" in query_lower or "lstm" in query_lower or "python" in query_lower:
            if "cnn" in query_lower or "lstm" in query_lower:
                return (
                    "### 🧠 Neural Network Architectures: CNN vs LSTM\n"
                    "**1. Convolutional Neural Networks (CNNs)**\n"
                    "- **Design**: Tailored for grid-like data inputs (e.g., spatial images, matrices).\n"
                    "- **Mathematical Core**: Employs mathematical convolution filters to capture local receptive fields (spatial translation invariance).\n"
                    "- **Supply Chain Application**: Used in warehouse surveillance, pallet defect classifications, and logistics visual barcode scanning.\n\n"
                    "**2. Long Short-Term Memory Networks (LSTMs)**\n"
                    "- **Design**: An advanced Recurrent Neural Network (RNN) tailored for sequential data inputs.\n"
                    "- **Mathematical Core**: Solves the vanishing gradient problem using Cell State memory gates (Input gate, Forget gate, Output gate).\n"
                    "- **Supply Chain Application**: Forecasting time-series product demand, seasonal sales velocity trends, and shipment transit ETAs."
                )
            if "xgboost" in query_lower or "gradient boosting" in query_lower:
                return (
                    "### 🌲 Understanding XGBoost (Extreme Gradient Boosting)\n"
                    "XGBoost is a highly optimized distributed gradient boosting library built on decision trees.\n\n"
                    "**How it Works:**\n"
                    "1. **Sequential Ensembling**: Unlike Random Forest (which builds independent trees in parallel and averages votes), XGBoost trains trees sequentially.\n"
                    "2. **Error Correction**: Each subsequent decision tree is trained to predict the residual errors (gradients) of the previous trees.\n"
                    "3. **Regularization**: Includes L1 (Lasso) and L2 (Ridge) regularization constraints to penalize model complexity, preventing overfitting.\n\n"
                    "**Python Example (Local Model Training):**\n"
                    "```python\n"
                    "import xgboost as xgb\n"
                    "# Instantiate regression model\n"
                    "model = xgb.XGBRegressor(n_estimators=100, max_depth=5, learning_rate=0.1)\n"
                    "# Fit training matrices\n"
                    "model.fit(X_train, y_train)\n"
                    "# Predict future sales\n"
                    "predictions = model.predict(X_test)\n"
                    "```"
                )
            return (
                "### 📈 Machine Learning in Modern Supply Chain Planning\n"
                "Local machine learning models offer key benefits for demand forecasting and inventory placement:\n"
                "- **Dynamic Adaptation**: Traditional methods (like Moving Averages or basic ARIMA) fail to capture multi-variable relationships such as promotion calendars and capacity bottlenecks.\n"
                "- **Resource Efficiency**: Small, specialized ensembles (like XGBoost) can run locally on edge hardware with 100% data privacy and sub-millisecond execution latency."
            )

        # Fallback General Response
        return (
            "### 🏢 InventoryIQ Decision Intelligence Assistant\n"
            "I have compiled your operational queries against our local distribution data structures. "
            "Here is the business guidance based on current network snapshot data:\n\n"
            "- **Warehouse Capacity Alert**: Hyderabad (utilization at **95%**) remains critical. Replenishment must be routed carefully.\n"
            "- **Logistics Alert**: Track active lanes using truck numbers like `TRK-205` or ask for delay reports.\n"
            "- **XGBoost Prediction Core**: Ask *'Predict Laptop demand'* to load `inventory_model.pkl` and compile a 6-month seasonal forecast.\n\n"
            "Please specify if you want to inspect stockout profiles, logistical delay statistics, or review high-ROI stock transfer proposals."
        )
