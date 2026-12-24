from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity
from database.database import get_db_connection


# Reserve a surplus item (Receiver only)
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
            return jsonify({
                "error": "Only receivers can reserve items"
            }), 403

        item = conn.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if str(item["user_id"]) == str(receiver_id):
            return jsonify({
                "error": "You cannot reserve your own item"
            }), 403

        if item["status"] != "available":
            return jsonify({"error": "Item is not available"}), 400

        reserved = conn.execute("""
            SELECT COALESCE(SUM(quantity), 0)
            FROM requests
            WHERE item_id = ?
            AND status IN ('pending', 'approved')
        """, (item_id,)).fetchone()[0]

        available = item["quantity"] - reserved

        if quantity > available:
            return jsonify({
                "error": "Requested quantity is not available"
            }), 400

        conn.execute("""
            INSERT INTO requests (item_id, requester_id, quantity)
            VALUES (?, ?, ?)
        """, (item_id, receiver_id, quantity))

        conn.commit()

        return jsonify({
            "message": "Reservation request submitted successfully!"
        }), 201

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
                    requests.id,
                    requests.item_id,
                    items.item_name,
                    requests.requester_id AS receiver_id,
                    requester.name AS requester_name,
                    requester.email AS requester_email,
                    requests.quantity,
                    requests.status,
                    requests.created_at
                FROM requests
                JOIN items ON requests.item_id = items.id
                JOIN users AS requester
                    ON requests.requester_id = requester.id
                WHERE requests.requester_id = ?
            """, (user_id,)).fetchall()

        elif user["role"] == "donor":
            reservations = conn.execute("""
                SELECT
                    requests.id,
                    requests.item_id,
                    items.item_name,
                    requests.requester_id AS receiver_id,
                    requester.name AS requester_name,
                    requester.email AS requester_email,
                    requests.quantity,
                    requests.status,
                    requests.created_at
                FROM requests
                JOIN items ON requests.item_id = items.id
                JOIN users AS requester
                    ON requests.requester_id = requester.id
                WHERE items.user_id = ?
            """, (user_id,)).fetchall()

        else:
            return jsonify({"error": "Invalid user role"}), 403

        return jsonify([
            dict(reservation) for reservation in reservations
        ]), 200

    finally:
        conn.close()


# Approve or reject a reservation (Donor only)
def update_reservation_status(reservation_id):
    data = request.get_json()

    if not data or data.get("status") not in ["approved", "rejected"]:
        return jsonify({
            "error": "Status must be approved or rejected"
        }), 400

    new_status = data["status"]
    donor_id = get_jwt_identity()
    conn = get_db_connection()

    try:
        reservation = conn.execute("""
            SELECT
                requests.id,
                requests.item_id,
                requests.quantity,
                requests.status,
                items.user_id,
                items.quantity AS item_quantity,
                items.status AS item_status,
                users.role
            FROM requests
            JOIN items ON requests.item_id = items.id
            JOIN users ON items.user_id = users.id
            WHERE requests.id = ?
        """, (reservation_id,)).fetchone()

        if reservation is None:
            return jsonify({"error": "Reservation not found"}), 404

        if (
            str(reservation["user_id"]) != str(donor_id)
            or reservation["role"] != "donor"
        ):
            return jsonify({
                "error": "Only the item's donor can update this reservation"
            }), 403

        if reservation["status"] != "pending":
            return jsonify({
                "error": "This reservation has already been processed"
            }), 400

        if new_status == "approved":
            if reservation["item_status"] != "available":
                return jsonify({
                    "error": "This item is no longer available"
                }), 400

            approved_quantity = conn.execute("""
                SELECT COALESCE(SUM(quantity), 0)
                FROM requests
                WHERE item_id = ?
                AND status = 'approved'
            """, (reservation["item_id"],)).fetchone()[0]

            if approved_quantity + reservation["quantity"] > reservation["item_quantity"]:
                return jsonify({
                    "error": "Not enough item quantity available to approve this request"
                }), 400

        conn.execute("""
            UPDATE requests
            SET status = ?
            WHERE id = ?
        """, (new_status, reservation_id))

        conn.commit()

        return jsonify({
            "message": f"Reservation {new_status} successfully!"
        }), 200

    finally:
        conn.close()