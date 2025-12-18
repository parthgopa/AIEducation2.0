from dotenv import load_dotenv
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, create_access_token, decode_token
from bson.objectid import ObjectId
from pymongo import MongoClient
import os

load_dotenv()
mongo_uri = os.environ.get('MONGO_URI')
client = MongoClient(mongo_uri)
db = client.get_database('meri_shiksha')

users_collection = db.users
verification_codes_collection = db.verification_codes
subscriptions_collection = db.subscriptions

user_features_collection = db.user_features


