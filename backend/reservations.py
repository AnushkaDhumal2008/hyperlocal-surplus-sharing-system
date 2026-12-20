
from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity
from database.database import get_db_connection


# Reserve a surplus item
def reserve_item(item_id):
    data = request.get_json()

    if not data or "quantity" not in data:
        return jsonify({"error": "Quantity is required"}), 400

    try:
        quantity = int(data["quantity"])
    except (ValueError, TypeError):
        return jsonify({"error": "Quantity must be a number"}), 400

    if quantity <= 0:
        return jsonify({"error": "Quantity must be greater than zero"}), 400

    receiver_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT role FROM users WHERE id = ?",
            (receiver_id,)
        ).fetchone()

        if not user or user["role"] != "receiver":
            return jsonify({"error": "Only receivers can reserve items"}), 403

        item = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if str(item["user_id"]) == str(receiver_id):
            return jsonify({"error": "You cannot reserve your own item"}), 403

        if item["status"] != "available":
            return jsonify({"error": "Item is not available"}), 400

        reserved = conn.execute("""
            SELECT COALESCE(SUM(quantity), 0)
            FROM reservations
            WHERE item_id = ? AND status IN ('pending', 'approved')
        """, (item_id,)).fetchone()[0]

        available = item["quantity"] - reserved

        if quantity > available:
            return jsonify({"error": "Requested quantity is not available"}), 400

        conn.execute("""
            INSERT INTO reservations (item_id, receiver_id, quantity)
            VALUES (?, ?, ?)
        """, (item_id, receiver_id, quantity))

        conn.commit()

        return jsonify({"message": "Reservation request submitted successfully!"}), 201

    finally:
        conn.close()

        

# Get reservations for the logged-in user
def get_reservations():
    user_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        user = conn.execute(
            "SELECT role FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

        if not user:
            return jsonify({"error": "User not found"}), 404

        if user["role"] == "receiver":
            reservations = conn.execute("""
                SELECT
                    reservations.id,
                    reservations.item_id,
                    items.item_name,
                    reservations.receiver_id,
                    reservations.quantity,
                    reservations.status,
                    reservations.created_at
                FROM reservations
                JOIN items ON reservations.item_id = items.id
                WHERE reservations.receiver_id = ?
            """, (user_id,)).fetchall()

        elif user["role"] == "donor":
            reservations = conn.execute("""
                SELECT
                    reservations.id,
                    reservations.item_id,
                    items.item_name,
                    reservations.receiver_id,
                    reservations.quantity,
                    reservations.status,
                    reservations.created_at
                FROM reservations
                JOIN items ON reservations.item_id = items.id
                WHERE items.user_id = ?
            """, (user_id,)).fetchall()

        else:
            return jsonify({"error": "Invalid user role"}), 403

        return jsonify([dict(reservation) for reservation in reservations])

    finally:
        conn.close()

        

# Approve or reject a reservation (donor only)
def update_reservation_status(reservation_id):
    data = request.get_json()

    if not data or data.get("status") not in ["approved", "rejected"]:
        return jsonify({
            "error": "Status must be approved or rejected"
        }), 400

    donor_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        reservation = conn.execute("""
            SELECT reservations.id, items.user_id, users.role
            FROM reservations
            JOIN items ON reservations.item_id = items.id
            JOIN users ON items.user_id = users.id
            WHERE reservations.id = ?
        """, (reservation_id,)).fetchone()

        if reservation is None:
            return jsonify({"error": "Reservation not found"}), 404

        if str(reservation["user_id"]) != str(donor_id) or reservation["role"] != "donor":
            return jsonify({"error": "Only the item's donor can update this reservation"}), 403

        conn.execute("""
            UPDATE reservations
            SET status = ?
            WHERE id = ?
        """, (data["status"], reservation_id))

        conn.commit()

        return jsonify({
            "message": f"Reservation {data['status']} successfully!"
        }), 200

    finally:
        conn.close()

