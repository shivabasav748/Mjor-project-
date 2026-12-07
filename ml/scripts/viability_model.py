from pathlib import Path

import joblib
import pandas as pd
import shap


# ---------------------------------------------------------
# Find VentureIQ project root
# ---------------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]


# ---------------------------------------------------------
# Model files
# ---------------------------------------------------------

MODEL_PATH = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "ventureiq_startup_viability_model.pkl"
)

FEATURES_PATH = (
    PROJECT_ROOT
    / "ml"
    / "models"
    / "ventureiq_feature_columns.pkl"
)


# ---------------------------------------------------------
# Load trained Random Forest model
# ---------------------------------------------------------

model = joblib.load(MODEL_PATH)
feature_columns = joblib.load(FEATURES_PATH)


# ---------------------------------------------------------
# SHAP Explainability
# ---------------------------------------------------------

explainer = shap.TreeExplainer(model)


# ---------------------------------------------------------
# Human-readable feature names
# ---------------------------------------------------------

FEATURE_LABELS = {
    "age_first_funding_year": "Age at first funding",
    "age_last_funding_year": "Age at latest funding",
    "age_first_milestone_year": "Age at first milestone",
    "age_last_milestone_year": "Age at latest milestone",
    "relationships": "Business relationships",
    "funding_rounds": "Funding rounds",
    "funding_total_usd": "Total funding",
    "milestones": "Milestones achieved",
    "has_VC": "VC investment",
    "has_angel": "Angel investment",
    "has_roundA": "Series A",
    "has_roundB": "Series B",
    "has_roundC": "Series C",
    "has_roundD": "Series D",
    "avg_participants": "Average funding participants",
    "is_top500": "Top startup recognition",
}


# ---------------------------------------------------------
# Convert technical feature names into readable names
# ---------------------------------------------------------

def get_feature_label(feature_name: str) -> str:

    if feature_name in FEATURE_LABELS:
        return FEATURE_LABELS[feature_name]

    if feature_name.startswith("category_code_"):
        category = feature_name.replace("category_code_", "")
        return f"Startup category: {category.replace('_', ' ').title()}"

    return feature_name.replace("_", " ").title()


# ---------------------------------------------------------
# Generate SHAP explanations
# ---------------------------------------------------------

def generate_explanation(input_df: pd.DataFrame):
    """
    Generate human-readable positive and negative factors
    using SHAP values from the trained Random Forest model.
    """

    shap_values = explainer.shap_values(input_df)

    # Different SHAP versions/model configurations can return
    # different structures. Handle the common cases safely.

    if isinstance(shap_values, list):

        # For binary classification, index 1 represents
        # the positive/acquired class.
        if len(shap_values) > 1:
            values = shap_values[1][0]
        else:
            values = shap_values[0][0]

    else:
        values = shap_values

        if hasattr(values, "ndim") and values.ndim == 3:
            values = values[0, :, 1]

        elif hasattr(values, "ndim") and values.ndim == 2:
            values = values[0]

    values = list(values)

    feature_influences = []

    for feature_name, shap_value in zip(feature_columns, values):

        influence = float(shap_value)

        # Ignore extremely tiny contributions.
        if abs(influence) < 0.001:
            continue

        feature_influences.append(
            {
                "feature": feature_name,
                "label": get_feature_label(feature_name),
                "impact": round(influence, 4),
            }
        )

    # Positive = pushes prediction toward positive class
    positive_factors = sorted(
        [
            item
            for item in feature_influences
            if item["impact"] > 0
        ],
        key=lambda x: x["impact"],
        reverse=True,
    )

    # Negative = pushes prediction away from positive class
    negative_factors = sorted(
        [
            item
            for item in feature_influences
            if item["impact"] < 0
        ],
        key=lambda x: abs(x["impact"]),
        reverse=True,
    )

    return {
        "positive_factors": positive_factors[:5],
        "negative_factors": negative_factors[:5],
    }


# ---------------------------------------------------------
# Main prediction function
# ---------------------------------------------------------

def predict_viability(startup_data: dict):
    """
    Predict startup viability using the trained Random Forest
    model and generate SHAP-based explanations.
    """

    # -----------------------------------------------------
    # Convert input dictionary into DataFrame
    # -----------------------------------------------------

    input_df = pd.DataFrame([startup_data])


    # -----------------------------------------------------
    # Numeric features
    # -----------------------------------------------------

    numeric_columns = [
        "age_first_funding_year",
        "age_last_funding_year",
        "age_first_milestone_year",
        "age_last_milestone_year",
        "relationships",
        "funding_rounds",
        "funding_total_usd",
        "milestones",
        "has_VC",
        "has_angel",
        "has_roundA",
        "has_roundB",
        "has_roundC",
        "has_roundD",
        "avg_participants",
        "is_top500",
    ]


    # -----------------------------------------------------
    # Convert numeric values safely
    # -----------------------------------------------------

    for column in numeric_columns:

        if column in input_df.columns:

            input_df[column] = pd.to_numeric(
                input_df[column],
                errors="coerce",
            )


    # -----------------------------------------------------
    # Replace missing milestone values
    # with training-data medians
    # -----------------------------------------------------

    input_df["age_first_milestone_year"] = input_df[
        "age_first_milestone_year"
    ].fillna(2.5205)

    input_df["age_last_milestone_year"] = input_df[
        "age_last_milestone_year"
    ].fillna(4.4767)


    # -----------------------------------------------------
    # Add any missing model features
    # -----------------------------------------------------

    for column in feature_columns:

        if column not in input_df.columns:

            input_df[column] = 0


    # -----------------------------------------------------
    # Keep exactly the same feature order
    # used during model training
    # -----------------------------------------------------

    input_df = input_df[feature_columns]


    # -----------------------------------------------------
    # ML prediction
    # -----------------------------------------------------

    probability = model.predict_proba(input_df)[0][1]


    # -----------------------------------------------------
    # Convert probability to VentureIQ score
    # -----------------------------------------------------

    score = round(
        float(probability) * 100,
        2,
    )


    # -----------------------------------------------------
    # SHAP explanation
    # -----------------------------------------------------

    explanation = generate_explanation(input_df)


    # -----------------------------------------------------
    # Return result
    # -----------------------------------------------------

    return {
        "viability_score": score,

        "success_probability": round(
            float(probability),
            4,
        ),

        "positive_factors": explanation[
            "positive_factors"
        ],

        "negative_factors": explanation[
            "negative_factors"
        ],
    }


print(
    "VentureIQ viability model loaded successfully!"
)
print(
    f"Loaded {len(feature_columns)} model features."
)
print(
    "SHAP explainability enabled."
)