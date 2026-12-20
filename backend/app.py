from flask import Flask, jsonify, request
from database.database import init_db, get_db_connection

app = Flask(__name__)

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


if __name__ == "__main__":
    app.run(debug=True)