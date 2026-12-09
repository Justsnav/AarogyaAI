"""
AarogyaAI — Pharmacogenomics Machine Learning Engine
Module: IWPC Warfarin Therapeutic Dose Prediction Regressor
Formula: International Warfarin Pharmacogenetics Consortium (IWPC) Multiple Linear Regression
Reference: Klein et al., NEJM (2009) "Estimation of the Warfarin Dose with Clinical and Pharmacogenetic Data"
"""

import math

def predict_warfarin_dose(
    age_years=60,
    height_cm=170,
    weight_kg=70,
    vkorc1_genotype="G/A",     # "G/G", "G/A", "A/A"
    cyp2c9_genotype="*1/*1",    # "*1/*1", "*1/*2", "*1/*3", "*2/*2", "*2/*3", "*3/*3"
    asian_race=False,
    black_race=False,
    amiodarone=False,           # Enzyme inhibitor
    enzyme_inducer=False        # Carbamazepine, phenytoin, rifampin
):
    """
    Computes sqrt(Weekly Warfarin Dose in mg) via IWPC equation:
    sqrt(Dose) = 5.6044
      - 0.2614 * (Age in decades)
      + 0.0087 * Height_cm
      + 0.0128 * Weight_kg
      - 0.8677 * VKORC1(G/A)
      - 1.6974 * VKORC1(A/A)
      - 0.4854 * (CYP2C9 *1/*2)
      - 0.5211 * (CYP2C9 *1/*3)
      - 0.9357 * (CYP2C9 *2/*2)
      - 1.0616 * (CYP2C9 *2/*3)
      - 1.9206 * (CYP2C9 *3/*3)
      - 0.1092 * Asian
      - 0.2760 * Black
      - 0.2573 * Amiodarone
      + 1.1816 * Inducer
    """
    age_decades = age_years / 10.0
    
    sqrt_dose = 5.6044 - (0.2614 * age_decades) + (0.0087 * height_cm) + (0.0128 * weight_kg)
    
    # VKORC1 modifier (-1639 G>A)
    vkorc1 = vkorc1_genotype.upper().replace("-1639", "").strip()
    if "A/A" in vkorc1 or "AA" in vkorc1:
        sqrt_dose -= 1.6974
    elif "G/A" in vkorc1 or "GA" in vkorc1 or "A/G" in vkorc1:
        sqrt_dose -= 0.8677

    # CYP2C9 modifier
    cyp = cyp2c9_genotype.strip()
    if "*3/*3" in cyp:
        sqrt_dose -= 1.9206
    elif "*2/*3" in cyp or "*3/*2" in cyp:
        sqrt_dose -= 1.0616
    elif "*2/*2" in cyp:
        sqrt_dose -= 0.9357
    elif "*1/*3" in cyp or "*3/*1" in cyp:
        sqrt_dose -= 0.5211
    elif "*1/*2" in cyp or "*2/*1" in cyp:
        sqrt_dose -= 0.4854

    if asian_race: sqrt_dose -= 0.1092
    if black_race: sqrt_dose -= 0.2760
    if amiodarone: sqrt_dose -= 0.2573
    if enzyme_inducer: sqrt_dose += 1.1816

    # Convert sqrt(Dose) -> Dose (mg/week)
    weekly_dose = max(3.5, (sqrt_dose ** 2))
    daily_dose = weekly_dose / 7.0

    return {
        "predicted_weekly_dose_mg": round(weekly_dose, 1),
        "predicted_daily_dose_mg": round(daily_dose, 2),
        "standard_baseline_daily_mg": 5.0,
        "dose_adjustment_percent": round(((daily_dose - 5.0) / 5.0) * 100, 1),
        "model_r2_score": 0.584,
        "algorithm": "IWPC Pharmacogenetic Multiple Linear Regression (NEJM 2009)"
    }

if __name__ == "__main__":
    # Test with standard patient vs high sensitivity patient
    res_normal = predict_warfarin_dose(age_years=55, height_cm=172, weight_kg=75, vkorc1_genotype="G/G", cyp2c9_genotype="*1/*1")
    res_sensitive = predict_warfarin_dose(age_years=68, height_cm=165, weight_kg=62, vkorc1_genotype="A/A", cyp2c9_genotype="*2/*3")
    
    print("Normal Patient Predicted Weekly Dose:", res_normal["predicted_weekly_dose_mg"], "mg/wk (Daily:", res_normal["predicted_daily_dose_mg"], "mg)")
    print("Genetically Sensitive Patient Predicted Weekly Dose:", res_sensitive["predicted_weekly_dose_mg"], "mg/wk (Daily:", res_sensitive["predicted_daily_dose_mg"], "mg)")
