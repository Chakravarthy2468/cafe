from sqlalchemy.orm import Session
from app.database.models import DBCafe

class CafeRepository:
    def get_all(self, db: Session):
        return db.query(DBCafe).order_by(DBCafe.saved_at.desc()).all()

    def get_by_id(self, db: Session, cafe_id: str):
        return db.query(DBCafe).filter(DBCafe.id == cafe_id).first()

    def save(self, db: Session, db_cafe: DBCafe):
        db.merge(db_cafe)
        db.commit()
        return db_cafe

    def delete(self, db: Session, cafe_id: str):
        db_cafe = self.get_by_id(db, cafe_id)
        if db_cafe:
            db.delete(db_cafe)
            db.commit()
            return True
        return False
