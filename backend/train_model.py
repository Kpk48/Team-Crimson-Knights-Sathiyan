import numpy as np
import pandas as pd
import pickle
import os

# Try to use xgboost, fallback to sklearn's Gradient Boosting Regressor
try:
    import xgboost as xgb
    USE_XGB = True
    print("Using native XGBoost library.")
except ImportError:
    from sklearn.ensemble import GradientBoostingRegressor
    USE_XGB = False
    print("XGBoost not installed. Using sklearn GradientBoostingRegressor fallback.")

def generate_training_data():
    np.random.seed(42)
    # Generate 1000 inventory demand records
    # Features: [month (1-12), category_id (0-3), lag_1_demand, promo_active (0 or 1)]
    records = []
    for _ in range(1000):
        month = np.random.randint(1, 13)
        category_id = np.random.randint(0, 4) # 0: Electronics, 1: FMCG, 2: Home, 3: Industrial
        promo = 1 if np.random.rand() > 0.7 else 0
        
        # Base demand based on category
        base_demand = [800, 4000, 300, 80][category_id]
        # Seasonality effect
        seasonality = 1.0 + 0.3 * np.sin(2 * np.pi * month / 12.0)
        # Promotion effect
        promo_uplift = 1.3 if promo == 1 else 1.0
        
        # Calculate lag demand
        lag_demand = base_demand * seasonality * promo_uplift * (0.9 + 0.2 * np.random.rand())
        # Current demand (target)
        current_demand = lag_demand * (0.95 + 0.1 * np.random.rand())
        
        records.append({
            "month": month,
            "category_id": category_id,
            "lag_1": int(lag_demand),
            "promo": promo,
            "demand": int(current_demand)
        })
        
    return pd.DataFrame(records)

def train_and_save_model():
    df = generate_training_data()
    X = df[["month", "category_id", "lag_1", "promo"]]
    y = df["demand"]
    
    if USE_XGB:
        model = xgb.XGBRegressor(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42)
        model.fit(X, y)
    else:
        model = GradientBoostingRegressor(n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42)
        model.fit(X, y)
        
    # Save the trained model model to file
    model_path = os.path.join(os.path.dirname(__file__), "inventory_model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(model, f)
        
    print(f"Model successfully saved to {model_path}")
    return model_path

if __name__ == "__main__":
    train_and_save_model()
