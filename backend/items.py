from flask import jsonify, request
from database import get_db_connection

# Get all available surplus items
def get_items():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM items")
    items = cursor.fetchall()

    conn.close()

    return jsonify([dict(item) for item in items])


# Add a new surplus item
def add_item():
    data = request.json

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO items (user_id, item_name, description, quantity, location)
        VALUES (?, ?, ?, ?, ?)
    """, (
        data["user_id"],
        data["item_name"],
        data.get("description", ""),
        data["quantity"],
        data.get("location", "")
    ))

    conn.commit()
    conn.close()

    return jsonify({"message": "Item added successfully!"}), 201