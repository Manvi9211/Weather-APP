from flask import Flask, request, jsonify
import pickle
import numpy as np
import pandas as pd
import os
from datetime import datetime

app = Flask(__name__)

# Load trained models and scaler
models_dir = r'C:\Users\HP\weather-analysis\models'

try:
    with open(os.path.join(models_dir, 'model_xgb.pkl'), 'rb') as f:
        model_xgb = pickle.load(f)
    with open(os.path.join(models_dir, 'model_gb.pkl'), 'rb') as f:
        model_gb = pickle.load(f)
    with open(os.path.join(models_dir, 'model_rf.pkl'), 'rb') as f:
        model_rf = pickle.load(f)
    with open(os.path.join(models_dir, 'meta_learner.pkl'), 'rb') as f:
        meta_learner = pickle.load(f)
    with open(os.path.join(models_dir, 'scaler.pkl'), 'rb') as f:
        scaler = pickle.load(f)
    print("✅ Models loaded successfully")
except Exception as e:
    print(f"⚠️ Error loading models: {e}")
    models_loaded = False
else:
    models_loaded = True


@app.route('/api/predict', methods=['POST'])
def predict():
    """
    Predict temperature using ensemble model

    Expected JSON:
    {
        "humidity": 65,
        "pressure_mb": 1013,
        "wind_mph": 10,
        "precipitation_in": 0.5,
        "uv_index": 5,
        "latitude": 40.7128,
        "longitude": -74.0060,
        "month": 5,
        "hour": 14
    }
    """
    if not models_loaded:
        return jsonify({"error": "Models not loaded"}), 500

    try:
        data = request.json

        # Extract features
        features = np.array([[
            data.get('humidity', 50),
            data.get('pressure_mb', 1013),
            data.get('wind_mph', 5),
            data.get('precipitation_in', 0),
            data.get('uv_index', 3),
            data.get('latitude', 0),
            data.get('longitude', 0),
            np.sin(2 * np.pi * data.get('month', 6) / 12),  # month_sin
            np.cos(2 * np.pi * data.get('month', 6) / 12),  # month_cos
            np.sin(2 * np.pi * data.get('hour', 12) / 24),  # hour_sin
            np.cos(2 * np.pi * data.get('hour', 12) / 24),  # hour_cos
        ]])

        # Scale features
        features_scaled = scaler.transform(features)

        # Get predictions from base models
        pred_xgb = model_xgb.predict(features_scaled)[0]
        pred_gb = model_gb.predict(features_scaled)[0]
        pred_rf = model_rf.predict(features_scaled)[0]

        # Ensemble prediction (stacking)
        meta_features = np.array([[pred_xgb, pred_gb, pred_rf]])
        ensemble_pred = meta_learner.predict(meta_features)[0]

        # Calculate confidence (standard deviation of base models)
        base_preds = np.array([pred_xgb, pred_gb, pred_rf])
        confidence = float(1 - (np.std(base_preds) / np.mean(base_preds)))

        return jsonify({
            "timestamp": datetime.now().isoformat(),
            "location": {
                "latitude": data.get('latitude', 0),
                "longitude": data.get('longitude', 0)
            },
            "prediction": {
                "temperature_celsius": round(float(ensemble_pred), 2),
                "temperature_fahrenheit": round(float(ensemble_pred) * 9/5 + 32, 2),
                "confidence": round(confidence, 3),
                "model": "ensemble_stacking"
            },
            "base_models": {
                "xgboost": round(float(pred_xgb), 2),
                "gradient_boosting": round(float(pred_gb), 2),
                "random_forest": round(float(pred_rf), 2)
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        "status": "ok",
        "models_loaded": models_loaded,
        "timestamp": datetime.now().isoformat()
    })


@app.route('/api/models/info', methods=['GET'])
def models_info():
    """Get information about loaded models"""
    return jsonify({
        "models": [
            "XGBoost",
            "Gradient Boosting",
            "Random Forest"
        ],
        "ensemble_method": "Stacking with Linear Meta-learner",
        "input_features": 11,
        "output": "temperature_celsius"
    })


if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)
