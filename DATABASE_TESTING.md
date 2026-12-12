# Database Testing Report

## Project
Hyperlocal Surplus Sharing System

## Day 4 – Database Testing

### 1. CRUD Operations

| Table | Operation | Result |
|---|---|---|
| Users | CREATE | Passed |
| Users | READ | Passed |
| Items | CREATE | Passed |
| Items | READ | Passed |
| Items | UPDATE | Passed |
| Items | DELETE | Passed |
| Requests | CREATE | Passed |
| Requests | READ | Passed |
| Requests | UPDATE | Passed |
| Requests | DELETE | Passed |

### 2. Relationship Testing

- Verified JOIN between users and items.
- Verified JOIN between requests, users and items.
- All tested relationships worked correctly.

### 3. Constraint Testing

| Test | Result |
|---|---|
| Duplicate email prevention | Passed |
| Invalid user ID | Passed |
| Invalid item ID | Passed |
| Negative quantity | Improvement needed |
| Zero quantity | Improvement needed |

### 4. Database Cleanup

- Used SQLite transactions for temporary tests.
- Rolled back all temporary test records.
- Verified users count = 0.
- Verified items count = 0.
- Verified requests count = 0.

### 5. Findings and Improvements

1. UNIQUE constraint on users.email works correctly.
2. Foreign key constraints work correctly.
3. Negative item quantities are currently accepted.
4. Zero item quantities are currently accepted.
5. A CHECK constraint for quantity greater than zero is recommended.

### 6. Conclusion

CRUD operations, database relationships, foreign key constraints and duplicate email prevention were tested successfully.

Further quantity validation improvements are required before final integration.