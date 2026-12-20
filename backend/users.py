
from flask import jsonify, request
from database.database import get_db_connection
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token


# Register a new user
def register_user():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is required"}), 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    if not all([name, email, password, role]):
        return jsonify({"error": "All fields are required"}), 400

    if not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Name must be valid"}), 400

    if not isinstance(email, str) or "@" not in email or "." not in email:
        return jsonify({"error": "Enter a valid email address"}), 400

    if not isinstance(password, str) or len(password) < 8:
        return jsonify({"error": "Password must be at least 8 characters"}), 400

    if role not in ["donor", "receiver"]:
        return jsonify({"error": "Role must be donor or receiver"}), 400

    hashed_password = generate_password_hash(password)

    conn = get_db_connection()

    try:
        conn.execute(
            """
            INSERT INTO users (name, email, password, role)
            VALUES (?, ?, ?, ?)
            """,
            (name, email, hashed_password, role)
        )
        conn.commit()

        return jsonify({"message": "Registration successful!"}), 201

    except Exception as e:
        if "UNIQUE constraint failed" in str(e):
            return jsonify({"error": "Email already registered"}), 409

        return jsonify({"error": "Registration failed"}), 500

    finally:
        conn.close()


# Login an existing user
def login_user():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is required"}), 400

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT * FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if user and check_password_hash(user["password"], password):
            access_token = create_access_token(
                identity=str(user["id"]),
                additional_claims={"role": user["role"]}
            )

            return jsonify({
                "message": "Login successful!",
                "access_token": access_token,
                "user": {
                    "id": user["id"],
                    "name": user["name"],
                    "email": user["email"],
                    "role": user["role"]
                }
            }), 200

        return jsonify({"error": "Invalid email or password"}), 401

    finally:
        conn.close()
