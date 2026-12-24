from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity
from database.database import get_db_connection


# Get all available surplus items (Public browsing)
def get_items():
    conn = get_db_connection()

    try:
        items = conn.execute("""
            SELECT *
            FROM items
            WHERE status = 'available'
        """).fetchall()

        return jsonify([dict(item) for item in items]), 200

    finally:
        conn.close()


# Get all items belonging to the logged-in donor
def get_my_items():
    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT role FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        if user["role"] != "donor":
            return jsonify({"error": "Only donors can view their contributions"}), 403

        items = conn.execute("""
            SELECT *
            FROM items
            WHERE user_id = ?
            ORDER BY id DESC
        """, (user_id,)).fetchall()

        return jsonify([dict(item) for item in items]), 200

    finally:
        conn.close()


# Add a new surplus item (Donor only)
def add_item():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is required"}), 400

    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT role FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        if user["role"] != "donor":
            return jsonify({"error": "Only donors can add items"}), 403

        item_name = data.get("item_name")

        if not isinstance(item_name, str) or not item_name.strip():
            return jsonify({"error": "Valid item name is required"}), 400

        try:
            quantity = int(data.get("quantity"))
        except (ValueError, TypeError):
            return jsonify({"error": "Quantity must be a valid number"}), 400

        if quantity <= 0:
            return jsonify({"error": "Quantity must be greater than zero"}), 400

        conn.execute("""
            INSERT INTO items (
                user_id, item_name, description, quantity,
                location, category, condition, status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, 'available')
        """, (
            user_id,
            item_name.strip(),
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


# Update an existing surplus item (Donor only)
def update_item(item_id):
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request data is required"}), 400

    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT role FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        if user["role"] != "donor":
            return jsonify({"error": "Only donors can edit items"}), 403

        item = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if str(item["user_id"]) != str(user_id):
            return jsonify({
                "error": "You are not allowed to update this item"
            }), 403

        item_name = data.get("item_name", item["item_name"])

        if not isinstance(item_name, str) or not item_name.strip():
            return jsonify({"error": "Valid item name is required"}), 400

        try:
            quantity = int(data.get("quantity", item["quantity"]))
        except (ValueError, TypeError):
            return jsonify({"error": "Quantity must be a valid number"}), 400

        if quantity <= 0:
            return jsonify({"error": "Quantity must be greater than zero"}), 400

        conn.execute("""
            UPDATE items
            SET item_name = ?,
                description = ?,
                quantity = ?,
                location = ?,
                category = ?,
                condition = ?
            WHERE id = ?
        """, (
            item_name.strip(),
            data.get("description", item["description"]),
            quantity,
            data.get("location", item["location"]),
            data.get("category", item["category"]),
            data.get("condition", item["condition"]),
            item_id
        ))

        conn.commit()

        return jsonify({"message": "Item updated successfully!"}), 200

    finally:
        conn.close()


# Update item availability status (Donor only)
def update_item_status(item_id):
    data = request.get_json()

    if not data or data.get("status") not in ["available", "unavailable"]:
        return jsonify({
            "error": "Status must be available or unavailable"
        }), 400

    new_status = data["status"]
    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT role FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        if user["role"] != "donor":
            return jsonify({
                "error": "Only donors can change item status"
            }), 403

        item = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if str(item["user_id"]) != str(user_id):
            return jsonify({
                "error": "You are not allowed to update this item"
            }), 403

        conn.execute("""
            UPDATE items
            SET status = ?
            WHERE id = ?
        """, (new_status, item_id))

        conn.commit()

        return jsonify({
            "message": "Item marked as " + new_status + " successfully!"
        }), 200

    finally:
        conn.close()


# Delete an existing surplus item (Donor only)
def delete_item(item_id):
    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT role FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        if user["role"] != "donor":
            return jsonify({"error": "Only donors can delete items"}), 403

        item = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if str(item["user_id"]) != str(user_id):
            return jsonify({
                "error": "You are not allowed to delete this item"
            }), 403

        existing_requests = conn.execute(
            "SELECT id FROM requests WHERE item_id = ? LIMIT 1",
            (item_id,)
        ).fetchone()

        if existing_requests:
            return jsonify({
                "error": "This item cannot be deleted because requests already exist."
            }), 409

        conn.execute(
            "DELETE FROM items WHERE id = ?",
            (item_id,)
        )

        conn.commit()

        return jsonify({"message": "Item deleted successfully!"}), 200

    finally:
        conn.close()