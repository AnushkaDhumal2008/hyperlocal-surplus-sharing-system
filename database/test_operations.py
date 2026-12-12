from database.database import get_db_connection


def test_insert_user():

    conn = get_db_connection()

    conn.execute("""
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    """, ("Test User", "test@example.com", "test123", "donor"))

    user = conn.execute(
        "SELECT * FROM users WHERE email = ?",
        ("test@example.com",)
    ).fetchone()

    assert user is not None, "User was not inserted"

    print("User insertion: PASSED")

    conn.rollback()
    conn.close()


def test_insert_item():

    conn = get_db_connection()

    # Create a temporary donor
    conn.execute("""
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    """, ("Item Test User", "itemtest@example.com", "test123", "donor"))

    user = conn.execute(
        "SELECT id FROM users WHERE email = ?",
        ("itemtest@example.com",)
    ).fetchone()

    assert user is not None, "Test user is missing"

    # Insert an item
    conn.execute("""
        INSERT INTO items (
            user_id, item_name, description,
            quantity, location, category, condition
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        user["id"],
        "Physics Book",
        "Engineering physics textbook",
        2,
        "Pune",
        "Books",
        "Good"
    ))

    item = conn.execute(
        "SELECT * FROM items WHERE item_name = ?",
        ("Physics Book",)
    ).fetchone()

    assert item is not None, "Item was not inserted"

    print("Item insertion: PASSED")

    conn.rollback()
    conn.close()


def test_insert_request():

    conn = get_db_connection()

    # Create donor
    conn.execute("""
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    """, ("Donor", "donor_request@example.com", "test123", "donor"))

    # Create requester
    conn.execute("""
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
    """, ("Requester", "requester@example.com", "test123", "requester"))

    # Get user IDs
    donor = conn.execute(
        "SELECT id FROM users WHERE email = ?",
        ("donor_request@example.com",)
    ).fetchone()

    requester = conn.execute(
        "SELECT id FROM users WHERE email = ?",
        ("requester@example.com",)
    ).fetchone()

    # Insert item
    conn.execute("""
        INSERT INTO items (user_id, item_name, quantity)
        VALUES (?, ?, ?)
    """, (donor["id"], "Test Laptop", 1))

    item = conn.execute(
        "SELECT id FROM items WHERE item_name = ?",
        ("Test Laptop",)
    ).fetchone()

    # Insert request
    conn.execute("""
        INSERT INTO requests (
            item_id, requester_id, quantity, message
        )
        VALUES (?, ?, ?, ?)
    """, (item["id"], requester["id"], 1, "I need this item"))

    request = conn.execute(
        "SELECT * FROM requests WHERE item_id = ?",
        (item["id"],)
    ).fetchone()

    assert request is not None, "Request was not inserted"

    print("Request insertion: PASSED")

    conn.rollback()
    conn.close()
def test_invalid_item_user():

    conn = get_db_connection()
    print("Foreign keys enabled:", conn.execute(
    "PRAGMA foreign_keys"
).fetchone()[0])

    try:
        conn.execute("""
            INSERT INTO items (user_id, item_name, quantity)
            VALUES (?, ?, ?)
        """, (99999, "Invalid Test Item", 1))

        conn.commit()

        print("Foreign key test: FAILED")

    except Exception:
        print("Foreign key test: PASSED")

    finally:
        conn.rollback()
        conn.close()

def test_invalid_request_item():

    conn = get_db_connection()

    try:
        conn.execute("""
            INSERT INTO requests (
                item_id, requester_id, quantity
            )
            VALUES (?, ?, ?)
        """, (99999, 1, 1))

        conn.commit()

        print("Invalid request item test: FAILED")

    except Exception:
        print("Invalid request item test: PASSED")

    finally:
        conn.rollback()
        conn.close()

def test_invalid_requester():

    conn = get_db_connection()

    try:
        conn.execute("""
            INSERT INTO requests (
                item_id, requester_id, quantity
            )
            VALUES (?, ?, ?)
        """, (1, 99999, 1))

        conn.commit()

        print("Invalid requester test: FAILED")

    except Exception:
        print("Invalid requester test: PASSED")

    finally:
        conn.rollback()
        conn.close()
if __name__ == "__main__":
    test_insert_user()
    test_insert_item()
    test_insert_request()
    test_invalid_item_user()
    test_invalid_request_item()
    test_invalid_requester()