from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import json
import time

from app.models.request_models import CafeSearchRequest
from app.models.response_models import CafeResponse
from app.services.recommendation import get_recommendations
from app.database.connection import SessionLocal
from app.database.models import DBCafe
from app.database.cafe_repository import CafeRepository

router = APIRouter()
repo = CafeRepository()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/search", response_model=list[CafeResponse])
def search_cafes(request: CafeSearchRequest):
    return get_recommendations(
        text_query=request.text_query,
        lat=request.latitude,
        lng=request.longitude,
        radius=request.radius,
    )


@router.get("", response_model=list[CafeResponse])
def get_saved_cafes(db: Session = Depends(get_db)):
    db_cafes = repo.get_all(db)
    results = []
    for db_cafe in db_cafes:
        try:
            photos_list = json.loads(db_cafe.photos) if db_cafe.photos else []
        except Exception:
            photos_list = db_cafe.photos.split(",") if db_cafe.photos else []

        try:
            opening_hours_list = json.loads(db_cafe.opening_hours) if db_cafe.opening_hours else []
        except Exception:
            opening_hours_list = []

        results.append(
            CafeResponse(
                id=db_cafe.id,
                name=db_cafe.name,
                address=db_cafe.address or "",
                distance_from_user=0.0,
                rating=db_cafe.rating or 0.0,
                rating_count=db_cafe.rating_count or 0,
                busyness=db_cafe.busyness or "Quiet",
                price_range=db_cafe.price_range or "N/A",
                maps_uri=db_cafe.maps_uri or "",
                website_uri=db_cafe.website_uri,
                photos=photos_list,
                opening_hours=opening_hours_list,
                latitude=db_cafe.latitude,
                longitude=db_cafe.longitude,
                busyness_percent=db_cafe.busyness_percent,
                seats_available=db_cafe.seats_available,
                total_seats=db_cafe.total_seats,
                saved_at=db_cafe.saved_at
            )
        )
    return results


@router.post("", response_model=CafeResponse)
def save_cafe(cafe: CafeResponse, db: Session = Depends(get_db)):
    # Convert Pydantic to DBCafe
    db_cafe = DBCafe(
        id=cafe.id,
        name=cafe.name,
        address=cafe.address,
        latitude=cafe.latitude,
        longitude=cafe.longitude,
        rating=cafe.rating,
        rating_count=cafe.rating_count,
        price_range=cafe.price_range,
        maps_uri=cafe.maps_uri,
        website_uri=cafe.website_uri,
        photos=json.dumps(cafe.photos),
        opening_hours=json.dumps(cafe.opening_hours),
        saved_at=cafe.saved_at or time.time(),
        busyness=cafe.busyness,
        busyness_percent=cafe.busyness_percent,
        seats_available=cafe.seats_available,
        total_seats=cafe.total_seats
    )
    repo.save(db, db_cafe)
    return cafe


@router.delete("/{cafe_id}")
def delete_cafe(cafe_id: str, db: Session = Depends(get_db)):
    success = repo.delete(db, cafe_id)
    if not success:
        raise HTTPException(status_code=404, detail="Cafe not found")
    return {"status": "success", "message": "Cafe removed"}