# Database Schema
## Hyperlocal Surplus Sharing System

Our project uses SQLite as its database.

The database contains three main tables:

1. users
2. items
3. requests

## 1. Users Table

Stores registered user information.

| Column | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary Key |
| name | TEXT | User name |
| email | TEXT | Unique email |
| password | TEXT | Password field |
| role | TEXT | User role |
| created_at | TEXT | Registration timestamp |

## 2. Items Table

Stores surplus items donated by users.

| Column | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary Key |
| user_id | INTEGER | Foreign Key referencing users |
| item_name | TEXT | Name of item |
| description | TEXT | Item description |
| quantity | INTEGER | Available quantity |
| location | TEXT | Item location |
| status | TEXT | Availability status |
| category | TEXT | Item category |
| condition | TEXT | Item condition |
| created_at | TEXT | Creation timestamp |

## 3. Requests Table

Stores requests made by users for available items.

| Column | Data Type | Description |
|---|---|---|
| id | INTEGER | Primary Key |
| item_id | INTEGER | Foreign Key referencing items |
| requester_id | INTEGER | Foreign Key referencing users |
| quantity | INTEGER | Requested quantity |
| message | TEXT | Request message |
| status | TEXT | Request status |
| created_at | TEXT | Request timestamp |

## Database Relationships

1. One user can donate multiple items.
2. One user can make multiple requests.
3. One item can receive multiple requests.

## Foreign Key Constraints

### Items Table
- user_id references users(id)
- ON UPDATE: NO ACTION
- ON DELETE: NO ACTION

### Requests Table
- requester_id references users(id)
- item_id references items(id)
- ON UPDATE: NO ACTION
- ON DELETE: NO ACTION

Foreign key enforcement is enabled using:
PRAGMA foreign_keys = ON

## Database Configuration

- Database: SQLite
- Connection: Python sqlite3
- Foreign key enforcement: Enabled

## Testing Results

- CREATE: Passed
- READ: Passed
- UPDATE: Passed
- DELETE: Passed
- Users-Items relationship: Passed
- Users-Requests relationship: Passed
- Items-Requests relationship: Passed
- Foreign key constraint: Passed

All temporary test records were rolled back.