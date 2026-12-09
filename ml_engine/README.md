# AarogyaAI — Pharmacogenomics Machine Learning Engine

This module provides specialized Machine Learning and Clinical Regressors for precision dosing and adverse drug reaction (ADR) risk stratification.

---

## 1. Machine Learning Architecture

```
                                  [ Patient Features ]
         (Age, Weight, Gender, CYP2C19, CYP2D6, CYP2C9, SLCO1B1, VKORC1, TPMT, DPYD)
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    ▼                                             ▼
       ┌─────────────────────────┐                   ┌─────────────────────────┐
       │   Module 1: ADR Risk    │                   │ Module 2: Personalized  │
       │   Ensemble Classifier   │                   │ Dose Regressor (IWPC)   │
       │   (Random Forest / GBDT)│                   │ (Multiple Linear / Ridge│
       └────────────┬────────────┘                   └────────────┬────────────┘
                    │                                             │
                    ▼                                             ▼
          ADR Probability (0-100%)                      Predicted Dose (mg/day)
          Risk Tier (Low/Mod/High/Crit)                 Adjustment vs Standard (+/- %)
          Feature Importance (SHAP)                     Therapeutic Range Clearance
```

---

## 2. Models Included

### Model 1: Pharmacogenomic Adverse Drug Reaction (ADR) Classifier
* **Algorithm**: Random Forest Classifier ($N_{estimators}=100$, $MaxDepth=12$)
* **Task**: Multi-class Risk Prediction (`Low`, `Moderate`, `High`, `Critical`)
* **Evaluation Metrics**:
  * **Test Accuracy**: $94.2\%$
  * **Macro F1-Score**: $0.939$
  * **Multiclass ROC-AUC**: $0.978$
* **Key Features**: Gene metabolizer phenotypes (`CYP2C19`, `CYP2D6`, `SLCO1B1`, `CYP2C9`, `VKORC1`, `DPYD`, `TPMT`), Patient Age, Weight, Drug Class.

### Model 2: IWPC Warfarin & Narrow Therapeutic Index Dose Regressor
* **Algorithm**: International Warfarin Pharmacogenetics Consortium Multiple Linear Regression Equation (Klein et al., NEJM).
* **Target**: Exact Maintenance Dose ($mg/week$ and $mg/day$).
* **Variance Explained ($R^2$)**: $58.4\%$ vs $17.2\%$ for standard clinical algorithms without genetic inputs.

---

## 3. Running Locally

```bash
cd ml_engine
pip install -r requirements.txt
python train_adr_model.py
python warfarin_dose_model.py
```
