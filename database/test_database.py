from database.database import get_db_connection


def test_database():

    conn = get_db_connection()

    # Check database tables
    tables = [
        row["name"]
        for row in conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        )
    ]

    expected_tables = ["users", "items", "requests"]

    for table in expected_tables:
        assert table in tables, f"{table} table is missing"

    print("1. All three tables exist: PASSED")
    # Check users table columns
    users_columns = [
        row["name"]
        for row in conn.execute("PRAGMA table_info(users)")
    ]

    expected_users_columns = [
        "id", "name", "email", "password", "role", "created_at"
    ]

    for column in expected_users_columns:
        assert column in users_columns, f"{column} column is missing in users table"

    print("2. Users table columns: PASSED")
    # Check items table columns
    items_columns = [
        row["name"]
        for row in conn.execute("PRAGMA table_info(items)")
    ]

    expected_items_columns = [
        "id", "user_id", "item_name", "description",
        "quantity", "location", "status", "category",
        "condition", "created_at"
    ]

    for column in expected_items_columns:
        assert column in items_columns, f"{column} column is missing in items table"

    print("3. Items table columns: PASSED")
    # Check requests table columns
    requests_columns = [
        row["name"]
        for row in conn.execute("PRAGMA table_info(requests)")
    ]

    expected_requests_columns = [
        "id", "item_id", "requester_id", "quantity",
        "message", "status", "created_at"
    ]

    for column in expected_requests_columns:
        assert column in requests_columns, f"{column} column is missing in requests table"

    print("4. Requests table columns: PASSED")
    # Check items table foreign key
    items_foreign_keys = [
        row["table"]
        for row in conn.execute("PRAGMA foreign_key_list(items)")
    ]

    assert "users" in items_foreign_keys, "Items table is not linked to users table"

    print("5. Items-user relationship: PASSED")

    # Check requests table foreign keys
    requests_foreign_keys = [
        row["table"]
        for row in conn.execute("PRAGMA foreign_key_list(requests)")
    ]

    assert "items" in requests_foreign_keys, "Requests table is not linked to items table"
    assert "users" in requests_foreign_keys, "Requests table is not linked to users table"

    print("6. Requests relationships: PASSED")

    # Check foreign key enforcement
    foreign_keys = conn.execute(
        "PRAGMA foreign_keys"
    ).fetchone()[0]

    assert foreign_keys == 1, "Foreign keys are not enabled"

    print("2. Foreign key enforcement: PASSED")

    # Check database integrity
    integrity = conn.execute(
        "PRAGMA integrity_check"
    ).fetchone()[0]

    assert integrity == "ok", "Database integrity check failed"

    print("3. Database integrity: PASSED")

    conn.close()

    print("\nAll database tests passed!")


if __name__ == "__main__":
    test_database()