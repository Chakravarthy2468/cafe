import requests

from app.config.settings import settings


def get_busyness(cafe_name: str, city: str):

    url = "https://besttime.app/api/v1/forecasts/live"

    payload = {
        "api_key_private": settings.BESTTIME_API_KEY,
        "venue_name": cafe_name,
        "venue_address": city
    }

    try:
        response = requests.post(url, params=payload, timeout=8)
        data = response.json()
        print("BestTime live occupancy data:", data)

        if "analysis" in data:
            score = data["analysis"].get("venue_live_busyness", 0)

            if score >= 70:
                return "Busy"
            elif score >= 40:
                return "Moderate"
            return "Quiet"  # Match card badge 'Quiet' instead of 'Free'
    except Exception as e:
        print(f"BestTime API request error for {cafe_name}: {e}")

    # Fallback to simulated category based on length of name
    score = (len(cafe_name) * 7) % 100
    if score >= 70:
        return "Busy"
    elif score >= 40:
        return "Moderate"
    return "Quiet"