import certifi
"""MongoDB database connection and session management."""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import settings

_client: AsyncIOMotorClient | None = None
_db: AsyncIOMotorDatabase | None = None


async def connect_to_mongo() -> AsyncIOMotorDatabase:
    """Create MongoDB connection."""
    global _client, _db
    if _client is None:
        _client = AsyncIOMotorClient(settings.MONGODB_URI, tlsCAFile=certifi.where()) if 'mongodb+srv' in settings.MONGODB_URI else AsyncIOMotorClient(settings.MONGODB_URI)
        _db = _client[settings.MONGODB_DB_NAME]
        # Create indexes
        await _db.negotiation_sessions.create_index("created_at")
        await _db.negotiation_sessions.create_index("scenario")
        await _db.negotiation_sessions.create_index("outcome")
    return _db


async def close_mongo_connection():
    """Close MongoDB connection."""
    global _client
    if _client:
        _client.close()
        _client = None


def get_database() -> AsyncIOMotorDatabase:
    """Get database instance."""
    if _db is None:
        raise RuntimeError("Database not initialized. Call connect_to_mongo() first.")
    return _db