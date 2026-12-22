import os

from dotenv import load_dotenv
from pymongo import ASCENDING, MongoClient


load_dotenv()

mongo_client = MongoClient(os.getenv("MONGODB_URI"), serverSelectionTimeoutMS=5000)
mongo_db = mongo_client[os.getenv("MONGODB_DB", "chatbot_ai")]

users_collection = mongo_db["users"]

# Chat history is intentionally not persisted. Remove legacy collections so
# MongoDB only contains application user records.
for legacy_collection in ("conversations", "messages"):
    if legacy_collection in mongo_db.list_collection_names():
        mongo_db.drop_collection(legacy_collection)

users_collection.create_index([("username", ASCENDING)], unique=True)
