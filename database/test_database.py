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