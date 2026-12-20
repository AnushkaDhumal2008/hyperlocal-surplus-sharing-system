import os

from flask import Flask, jsonify
from flask_jwt_extended import JWTManager, jwt_required

from database.database import init_db, get_db_connection

from backend.users import register_user, login_user
from backend.items import get_items, add_item, update_item, delete_item
from backend.reservations import (
    reserve_item,
    get_reservations,
    update_reservation_status
)


app = Flask(__name__)

# Initialize JWT
app.config["JWT_SECRET_KEY"] = os.environ.get(
    "JWT_SECRET_KEY",
    "development-only-secret-change-before-deployment"
)

jwt = JWTManager(app)


# Initialize database
init_db()


# Home route
@app.route("/")
def home():
    return "Welcome to Hyperlocal Surplus Sharing System!"


# Test route
@app.route("/test")
def test():
    return jsonify({
        "message": "Backend is working successfully!"
    }), 200


# Get all users
@app.route("/users", methods=["GET"])
def get_users():
    conn = get_db_connection()

    try:
        users = conn.execute(
            "SELECT id, name, email, role FROM users"
        ).fetchall()

        return jsonify([dict(user) for user in users]), 200

    finally:
        conn.close()


# User registration
@app.route("/register", methods=["POST"])
def register():
    return register_user()


# User login
@app.route("/login", methods=["POST"])
def login():
    return login_user()


# Get available items
@app.route("/items", methods=["GET"])
def items_list():
    return get_items()


# Add a new item
@app.route("/items", methods=["POST"])
@jwt_required()
def items_add():
    return add_item()


# Update an item
@app.route("/items/<int:item_id>", methods=["PUT"])
@jwt_required()
def items_update(item_id):
    return update_item(item_id)


# Delete an item
@app.route("/items/<int:item_id>", methods=["DELETE"])
@jwt_required()
def items_delete(item_id):
    return delete_item(item_id)


# Reserve an item
@app.route("/items/<int:item_id>/reserve", methods=["POST"])
@jwt_required()
def items_reserve(item_id):
    return reserve_item(item_id)


# Get reservations
@app.route("/reservations", methods=["GET"])
@jwt_required()
def reservations_list():
    return get_reservations()


# Update reservation status
@app.route("/reservations/<int:reservation_id>", methods=["PUT"])
@jwt_required()
def reservations_update(reservation_id):
    return update_reservation_status(reservation_id)


if __name__ == "__main__":
    app.run(debug=True))
