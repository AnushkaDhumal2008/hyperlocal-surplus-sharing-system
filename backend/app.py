import os
from flask import Flask, jsonify, request
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity, get_jwt


from database.database import init_db, get_db_connection
from users import register_user, login_user
from items import get_items, add_item, update_item, delete_item
from reservations import reserve_item, get_reservations, update_reservation_status

app = Flask(__name__)

# Initialize JWT
app.config["JWT_SECRET_KEY"] = os.environ.get("JWT_SECRET_KEY")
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
    })


@app.route("/users", methods=["GET"])
def get_users():
    conn = get_db_connection()
    users = conn.execute("SELECT id, name, email, role FROM users").fetchall()
    conn.close()

    return jsonify([dict(user) for user in users])

@app.route("/register", methods=["POST"])
def register():
    return register_user()


@app.route("/login", methods=["POST"])
def login():
    return login_user()


@app.route("/items", methods=["GET"])
def items_list():
    return get_items()


@app.route("/items", methods=["POST"])
@jwt_required()
def items_add():
    return add_item()

@app.route("/items/<int:item_id>", methods=["PUT"])
@jwt_required()
def items_update(item_id):
    return update_item(item_id)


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
