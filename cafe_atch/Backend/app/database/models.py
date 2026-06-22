from sqlalchemy import Column, String, Integer, Float, Text
from app.database.connection import Base

class DBCafe(Base):
    __tablename__ = "saved_cafes"

    id = Column(String(255), primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    address = Column(String(255))
    latitude = Column(Float)
    longitude = Column(Float)
    rating = Column(Float)
    rating_count = Column(Integer)
    price_range = Column(String(50))
    maps_uri = Column(Text)
    website_uri = Column(Text, nullable=True)
    photos = Column(Text)  # stored as JSON-encoded array
    opening_hours = Column(Text)  # stored as JSON-encoded array
    saved_at = Column(Float)  # timestamp
    busyness = Column(String(50))
    busyness_percent = Column(Integer, nullable=True)
    seats_available = Column(Integer, nullable=True)
    total_seats = Column(Integer, nullable=True)
