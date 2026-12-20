from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity
from database.database import get_db_connection

# Get all available surplus items
def get_items():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM items")
    items = cursor.fetchall()

    conn.close()

    return jsonify([dict(item) for item in items])


# Add a new surplus item
# Add a new surplus item

# Add a new surplus item
def add_item():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is required"}), 400

    if not data.get("item_name") or data.get("quantity") is None:
        return jsonify({"error": "Item name and quantity are required"}), 400

    try:
        quantity = int(data["quantity"])
    except (ValueError, TypeError):
        return jsonify({"error": "Quantity must be a valid number"}), 400

    if quantity <= 0:
        return jsonify({"error": "Quantity must be greater than zero"}), 400

    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        conn.execute("""
            INSERT INTO items (
                user_id, item_name, description, quantity,
                location, category, condition
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            data["item_name"],
            data.get("description", ""),
            quantity,
            data.get("location", ""),
            data.get("category", ""),
            data.get("condition", "")
        ))

        conn.commit()
        return jsonify({"message": "Item added successfully!"}), 201

    finally:
        conn.close()
# Update an existing surplus item
def update_item(item_id):
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is required"}), 400


    if "quantity" in data:
        try:
            quantity = int(data["quantity"])
        except (ValueError, TypeError):
            return jsonify({"error": "Quantity must be a valid number"}), 400

        if quantity <= 0:
            return jsonify({"error": "Quantity must be greater than zero"}), 400

    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        item = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if str(item["user_id"]) != str(user_id):
            return jsonify({"error": "You are not allowed to update this item"}), 403

        conn.execute("""
            UPDATE items
            SET item_name = ?, description = ?, quantity = ?,
                location = ?, category = ?, condition = ?
            WHERE id = ?
        """, (
            data.get("item_name", item["item_name"]),
            data.get("description", item["description"]),
            data.get("quantity", item["quantity"]),
            data.get("location", item["location"]),
            data.get("category", item["category"]),
            data.get("condition", item["condition"]),
            item_id
        ))

        conn.commit()

        return jsonify({"message": "Item updated successfully!"}), 200

    finally:
        conn.close()
# Delete an existing surplus item
# Delete an existing surplus item
def delete_item(item_id):
    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        item = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if str(item["user_id"]) != str(user_id):
            return jsonify({"error": "You are not allowed to delete this item"}), 403

        conn.execute(
            "DELETE FROM items WHERE id = ?",
            (item_id,)
        )

        conn.commit()

        return jsonify({"message": "Item deleted successfully!"}), 200

    finally:
        conn.close()
