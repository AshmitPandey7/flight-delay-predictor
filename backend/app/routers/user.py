"""
User Authentication, Personalization, Preferences, and Profile Management Router.
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

router = APIRouter(prefix="/api/user", tags=["user"])

# Default session profile for immediate standalone platform usage
DEFAULT_USER_PROFILE = {
    "id": "member_default",
    "name": "Traveler",
    "email": "account@flytics.in",
    "role": "Standard Member",
    "preferences": {
        "preferred_origin": "MAA",
        "preferred_origin_city": "Chennai",
        "preferred_destination": "BOM",
        "preferred_destination_city": "Mumbai",
        "preferred_airline": "6E",
        "cabin_class": "Economy",
        "default_adults": 1,
        "special_fare": "regular",
    },
    "recent_searches": [
        {
            "origin": "MAA",
            "origin_city": "Chennai",
            "destination": "BOM",
            "destination_city": "Mumbai",
            "date": "2026-12-08",
            "searched_at": "Today",
        },
        {
            "origin": "DEL",
            "origin_city": "New Delhi",
            "destination": "BLR",
            "destination_city": "Bengaluru",
            "date": "2026-12-10",
            "searched_at": "Recent",
        },
    ],
    "saved_flights": [],
    "prediction_history": [],
}

ACTIVE_SESSIONS: Dict[str, Dict[str, Any]] = {
    "default_token": DEFAULT_USER_PROFILE
}


class LoginRequest(BaseModel):
    email: Optional[str] = None
    password: Optional[str] = None
    name: Optional[str] = None


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    preferred_origin: Optional[str] = "MAA"
    cabin_class: Optional[str] = "Economy"


class PreferencesRequest(BaseModel):
    preferred_origin: str
    preferred_origin_city: Optional[str] = ""
    preferred_destination: Optional[str] = ""
    preferred_destination_city: Optional[str] = ""
    cabin_class: str = "Economy"
    default_adults: int = 1
    preferred_airline: Optional[str] = "6E"
    special_fare: str = "regular"


class SaveSearchRequest(BaseModel):
    origin: str
    origin_city: str
    destination: str
    destination_city: str
    date: str


class SaveFlightRequest(BaseModel):
    flight_id: str
    flight_data: Dict[str, Any]


@router.post("/login")
def login(req: LoginRequest):
    email = req.email or "traveler@flytics.in"
    token = f"user_{abs(hash(email))}"
    display_name = req.name.strip() if req.name else email.split("@")[0].replace(".", " ").title()
    user_data = {
        "id": token,
        "name": display_name or "Traveler",
        "email": email,
        "role": "Registered Member",
        "preferences": {
            "preferred_origin": "MAA",
            "preferred_origin_city": "Chennai",
            "preferred_destination": "BOM",
            "preferred_destination_city": "Mumbai",
            "preferred_airline": "6E",
            "cabin_class": "Economy",
            "default_adults": 1,
            "special_fare": "regular",
        },
        "recent_searches": [],
        "saved_flights": [],
        "prediction_history": [],
    }
    ACTIVE_SESSIONS[token] = user_data
    return {
        "token": token,
        "user": user_data,
        "message": "Login successful",
    }


@router.post("/register")
def register(req: RegisterRequest):
    token = f"user_{abs(hash(req.email))}"
    user_data = {
        "id": token,
        "name": req.name.strip() or "Traveler",
        "email": req.email,
        "role": "Registered Member",
        "preferences": {
            "preferred_origin": req.preferred_origin or "MAA",
            "preferred_origin_city": "",
            "preferred_destination": "BOM",
            "preferred_destination_city": "Mumbai",
            "preferred_airline": "6E",
            "cabin_class": req.cabin_class or "Economy",
            "default_adults": 1,
            "special_fare": "regular",
        },
        "recent_searches": [],
        "saved_flights": [],
        "prediction_history": [],
    }
    ACTIVE_SESSIONS[token] = user_data
    return {
        "token": token,
        "user": user_data,
        "message": "Registration successful",
    }


@router.get("/profile")
def get_profile(token: Optional[str] = "default_token"):
    return ACTIVE_SESSIONS.get(token, DEFAULT_USER_PROFILE)


@router.post("/preferences")
def update_preferences(req: PreferencesRequest, token: Optional[str] = "default_token"):
    user = ACTIVE_SESSIONS.get(token, DEFAULT_USER_PROFILE)
    user["preferences"] = req.model_dump()
    return {"status": "success", "preferences": user["preferences"]}


@router.post("/save-search")
def save_search(req: SaveSearchRequest, token: Optional[str] = "default_token"):
    user = ACTIVE_SESSIONS.get(token, DEFAULT_USER_PROFILE)
    new_entry = {
        "origin": req.origin,
        "origin_city": req.origin_city,
        "destination": req.destination,
        "destination_city": req.destination_city,
        "date": req.date,
        "searched_at": datetime.now().strftime("%b %d, %H:%M"),
    }
    user["recent_searches"] = [new_entry] + [
        s for s in user["recent_searches"] if not (s["origin"] == req.origin and s["destination"] == req.destination)
    ][:5]
    return {"status": "success", "recent_searches": user["recent_searches"]}


@router.post("/save-flight")
def save_flight(req: SaveFlightRequest, token: Optional[str] = "default_token"):
    user = ACTIVE_SESSIONS.get(token, DEFAULT_USER_PROFILE)
    fl = req.flight_data
    saved_item = {
        "id": req.flight_id,
        "flight_number": fl.get("flight_number", "FL 100"),
        "airline": fl.get("airline", {}).get("name", "Airline"),
        "route": f"{fl.get('origin', {}).get('iata', '')} → {fl.get('destination', {}).get('iata', '')}",
        "dep_time": fl.get("dep_time", ""),
        "price_inr": fl.get("price_inr", 0),
        "ontime_pct": fl.get("prediction", {}).get("probabilities", {}).get("ontime", 75),
        "risk_level": fl.get("prediction", {}).get("risk_level", "Low"),
    }
    existing = [x for x in user["saved_flights"] if x["id"] == req.flight_id]
    if not existing:
        user["saved_flights"].append(saved_item)
    return {"status": "success", "saved_flights": user["saved_flights"]}


@router.delete("/saved-flights/{flight_id}")
def remove_saved_flight(flight_id: str, token: Optional[str] = "default_token"):
    user = ACTIVE_SESSIONS.get(token, DEFAULT_USER_PROFILE)
    user["saved_flights"] = [x for x in user["saved_flights"] if x["id"] != flight_id]
    return {"status": "success", "saved_flights": user["saved_flights"]}
