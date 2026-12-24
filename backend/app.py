import os

from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, jwt_required

from database.database import init_db

from backend.users import register_user, login_user
from backend.items import (
    get_items,
    get_my_items,
    add_item,
    update_item,
    update_item_status,
    delete_item
)
from backend.reservations import (
    reserve_item,
    get_reservations,
    update_reservation_status
)

app = Flask(__name__)

# Enable frontend-backend communication
CORS(app)

# Initialize JWT
app.config["JWT_SECRET_KEY"] = os.environ.get(
    "JWT_SECRET_KEY",
    "development-only-secret-change-before-deployment"
)

jwt = JWTManager(app)

# Initialize database
init_db()


@app.route("/")
def home():
    return "Welcome to Hyperlocal Surplus Sharing System!"


@app.route("/test")
def test():
    return jsonify({
        "message": "Backend is working successfully!"
    }), 200


@app.route("/register", methods=["POST"])
def register():
    return register_user()


@app.route("/login", methods=["POST"])
def login():
    return login_user()


# Public browsing: available items only
@app.route("/items", methods=["GET"])
def items_list():
    return get_items()


# Donor: view all own items, including unavailable ones
@app.route("/my-items", methods=["GET"])
@jwt_required()
def my_items_list():
    return get_my_items()


@app.route("/items", methods=["POST"])
@jwt_required()
def items_add():
    return add_item()


@app.route("/items/<int:item_id>", methods=["PUT"])
@jwt_required()
def items_update(item_id):
    return update_item(item_id)


# Donor: change item availability
@app.route("/items/<int:item_id>/status", methods=["PUT"])
@jwt_required()
def items_status_update(item_id):
    return update_item_status(item_id)


@app.route("/items/<int:item_id>", methods=["DELETE"])
@jwt_required()
def items_delete(item_id):
    return delete_item(item_id)


@app.route("/items/<int:item_id>/reserve", methods=["POST"])
@jwt_required()
def items_reserve(item_id):
    return reserve_item(item_id)


@app.route("/reservations", methods=["GET"])
@jwt_required()
def reservations_list():
    return get_reservations()


@app.route("/reservations/<int:reservation_id>", methods=["PUT"])
@jwt_required()
def reservations_update(reservation_id):
    return update_reservation_status(reservation_id)


if __name__ == "__main__":
    app.run(debug=True)