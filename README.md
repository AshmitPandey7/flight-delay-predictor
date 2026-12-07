# Flytics • Flight Intelligence & Delay Predictor

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-000000.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-000000.svg?style=flat&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-000000.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-000000.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Anime.js](https://img.shields.io/badge/Anime.js-v4-000000.svg?style=flat&logo=javascript&logoColor=white)](https://animejs.com/)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.4+-000000.svg?style=flat&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![Python](https://img.shields.io/badge/Python-3.10+-000000.svg?style=flat&logo=python&logoColor=white)](https://python.org)
[![License](https://img.shields.io/badge/License-MIT-000000.svg)](LICENSE)

**Flytics** is a full-stack aviation intelligence platform and calibrated probabilistic engine that forecasts commercial flight disruption risk—classifying flights into **On-Time**, **Delayed** (> 15 minutes per BTS/DGCA standard), and **Cancelled**—while pairing MakeMyTrip-aligned flight timetables, dynamic advance-purchase pricing, and multi-seat aircraft cabin selection.

Designed with an executive **Pure Black & White** monochrome interface powered by **Anime.js**, Flytics bridges consumer flight booking UX with leakage-free machine learning, Bayesian updating, and Open-Meteo meteorological telemetry.

---

## Key Capabilities

### 1. MakeMyTrip-Aligned Flight Search & Booking
* **Published Trunk Timetables**: Real departure/arrival schedules, aircraft equipment, terminals, and dynamic booking lead-time yield fares across Indian domestic trunk corridors (`MAA-BOM`, `DEL-BOM`, `DEL-BLR`, `HYD-DEL`, `BOM-AMD`, and reverse legs) plus distance-calibrated global fallback routes.
* **One-Way & Round-Trip Deep Links**: Verified external redirects (`tripType=O` and `tripType=R` with `DD/MM/YYYY` itinerary parameters, passenger breakdowns, and cabin codes) to live MakeMyTrip search pages and direct airline portals.
* **Smart Flight Recommendation**: Balances fare affordability, flight duration, and disruption safety score to highlight optimal departures.
* **Multi-Flight Comparison**: Side-by-side comparison matrix for up to 4 flights across ticket price, open seat counts, travel duration, and 95% Wilson confidence intervals.

### 2. Multi-Seat Aircraft Cabin Selection
* **Per-Cabin Live Inventory**: Displays open seat counts and availability indicators across **Economy (`EC`)**, **Premium Economy (`PE`)**, and **Business (`BZ`)** tiers on every flight card.
* **Interactive Horizontal Seat Map**: Expandable aircraft cabin layout (`A-F` seat rows) allowing travellers and groups to pick **multiple seats together**, inspect seat position (`Window`, `Middle`, `Aisle`), calculate live group fares, and pass updated passenger counts to checkout.

### 3. Custom Hypothetical Flight Simulator & Delay Attribution
* **Counterfactual Risk Modeling**: Evaluate custom origin, destination, carrier, date, departure hour, and weather presets (*Live Open-Meteo Telemetry*, *Clear*, *Moderate Rain*, *Severe Storm*, *Winter Fog CAT III*, *High Crosswinds*).
* **Human-Readable Risk Drivers**: Explains operational reasons behind elevated delay risk (peak evening ATC slot congestion, low-visibility RVR flow restrictions, late inbound aircraft rotation).
* **Step-by-Step Bayes Decomposition**: Displays prior $P(Y)$, likelihood $P(W \mid Y)$, joint probability, marginal evidence $P(W)$, and posterior $P(Y \mid W)$.

### 4. Interactive Probability Lab & Statistical Audit
* **Conditional Probability Lab**: Query empirical single-variable conditional frequencies $P(Y \mid C)$ across weather severity, departure windows, and airline carriers with 95% Wilson confidence intervals.
* **Zero-Leakage Audit & Model Comparison**: Quarantines all post-departure variables (`ArrDelay`, `DepDelay`, `WeatherDelay`, `CancellationCode`) and benchmarks Platt-scaled Multinomial Logistic Regression against Gaussian Naive Bayes on forward holdout data.
* **Classical Hypothesis Testing Suite**: Welch's two-sample $t$-test, two-proportion $z$-test, Chi-Square test of independence, One-Way ANOVA, and Pearson correlation analysis.

---

## Mathematical & Statistical Formulations

### 1. Bayesian Posterior Probability
$$P(\text{Class}_i \mid \text{Weather}) = \frac{P(\text{Weather} \mid \text{Class}_i) \cdot P(\text{Class}_i)}{\sum_{j} P(\text{Weather} \mid \text{Class}_j) \cdot P(\text{Class}_j)}$$

### 2. Wilson Score Confidence Interval (95%, $z = 1.96$)
$$w = \frac{\hat{p} + \frac{z^2}{2n} \pm z \sqrt{\frac{\hat{p}(1 - \hat{p})}{n} + \frac{z^2}{4n^2}}}{1 + \frac{z^2}{n}}$$

### 3. Expected Disruption Delay
$$\mathbb{E}[\text{Delay}] = P(\text{Delayed}) \times \mathbb{E}[\text{Delay} \mid \text{Delayed}] + P(\text{On-Time}) \times 0$$
where positive delay durations follow a fitted Log-Normal distribution ($\mu = 3.65, \sigma = 0.78$).

---

## Architecture & Tech Stack

```text
flight-delay-predictor/
├── backend/
│   ├── app/
│   │   ├── main.py                       # FastAPI entry point & CORS middleware
│   │   ├── routers/                      # REST endpoints (flights, predict, weather, user, stats, lab)
│   │   └── services/
│   │       ├── bayes_engine.py           # Bayesian posterior & Wilson interval engine
│   │       ├── flight_search_service.py  # Schedules, lead-time yield fares, seat inventory & MMT URLs
│   │       ├── model_service.py          # Platt-calibrated ML inference & DGCA priors
│   │       └── weather_service.py        # Live Open-Meteo coordinate weather client
│   ├── data/processed/                   # Trained model artifacts, schedules JSON, DGCA & BTS metrics
│   ├── scripts/                          # Data download, airport parsing & anti-leakage training pipeline
│   └── tests/                            # 17-test automated pytest verification suite
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthModal.tsx             # Member sign-in & account registration
│   │   │   ├── FlightCompareModal.tsx    # Multi-flight comparison matrix
│   │   │   ├── FlightSearchWidget.tsx    # Route, calendar, passenger & fare selector
│   │   │   ├── SeatMapPanel.tsx          # Interactive multi-seat aircraft cabin selector
│   │   │   └── UserProfileDrawer.tsx     # Saved flights, search history & preferences
│   │   └── pages/
│   │       ├── LandingPage.tsx           # Monochrome hero & animated route preview
│   │       ├── Home.tsx                  # Primary flight search console
│   │       ├── FlightSearch.tsx          # Search results, cabin inventory & risk indicators
│   │       ├── Predictor.tsx             # Counterfactual simulator & risk attribution
│   │       ├── ProbabilityLab.tsx        # Conditional probability explorer
│   │       └── Stats.tsx                 # Holdout metrics, calibration & hypothesis tests
│   └── index.html
└── README.md
```

---

## Getting Started

### Prerequisites
* **Python 3.10+**
* **Node.js 18+** & **npm**

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
API docs: `http://127.0.0.1:8000/docs`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Web application: `http://localhost:5173`

---

## Running Automated Tests

```bash
cd backend
pytest -v
```
All **17 tests** pass across API endpoints, Bayesian probability invariants, multi-cabin seat inventory checks, next-day MakeMyTrip fare calibration (`₹8,473` on `MAA → BOM` `6E 5093`), and round-trip deep-link formatting.

---

## Data Sources
1. **US Bureau of Transportation Statistics (BTS)**: 538,837 verified commercial flight records.
2. **Directorate General of Civil Aviation (DGCA) India**: Official monthly domestic airline OTP & cancellation benchmarks (`6E`, `AI`, `QP`, `IX`, `SG`).
3. **Open-Meteo Weather APIs**: Live airport-coordinate atmospheric forecasts.
4. **OurAirports Worldwide Database**: Airport IATA codes and geolocation coordinates.

---

## License
This project is licensed under the [MIT License](LICENSE).
