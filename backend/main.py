
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib
import os

# Create FastAPI application
app = FastAPI(title="Predictive Maintenance API")

# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict this before production
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Project paths
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "models")

# Load trained models
xgb_model = joblib.load(
    os.path.join(MODEL_DIR, "xgboost.pkl")
)

isolation_model = joblib.load(
    os.path.join(MODEL_DIR, "isolation_forest.pkl")
)


# Input data format
class MachineData(BaseModel):
    Type: int
    air_temperature: float
    process_temperature: float
    rotational_speed: int
    torque: float
    tool_wear: int


# Home route
@app.get("/")
def home():
    return {
        "message": "Predictive Maintenance API is running"
    }


# Prediction route
@app.post("/predict")
def predict(data: MachineData):

    # Prepare input for XGBoost
    xgb_input_data = pd.DataFrame([{
        "Type": data.Type,
        "Air temperature (K)": data.air_temperature,
        "Process temperature (K)": data.process_temperature,
        "Rotational speed (rpm)": data.rotational_speed,
        "Torque (Nm)": data.torque,
        "Tool wear (min)": data.tool_wear
    }])

    # Prepare input for Isolation Forest
    isolation_input_data = pd.DataFrame([{
        "Type": data.Type,
        "Air temperature [K]": data.air_temperature,
        "Process temperature [K]": data.process_temperature,
        "Rotational speed [rpm]": data.rotational_speed,
        "Torque [Nm]": data.torque,
        "Tool wear [min]": data.tool_wear
    }])

    # Calculate failure probability
    failure_probability = float(
        xgb_model.predict_proba(xgb_input_data)[0][1] * 100
    )

    # Determine failure risk
    if failure_probability >= 70:
        risk = "HIGH"
    elif failure_probability >= 30:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Detect anomalies
    anomaly_result = int(
        isolation_model.predict(isolation_input_data)[0]
    )

    # Determine anomaly status
    anomaly_status = (
        "ANOMALY" if anomaly_result == -1 else "NORMAL"
    )

    # Calculate anomaly score
    anomaly_score = float(
        isolation_model.decision_function(isolation_input_data)[0]
    )

    # Return prediction results
    return {
        "failure_probability": round(failure_probability, 2),
        "risk": risk,
        "anomaly_status": anomaly_status,
        "anomaly_score": round(anomaly_score, 4)
    }
