Hyperlocal Surplus Sharing System

A web-based platform that connects donors and receivers in nearby communities to encourage reuse of surplus items and reduce unnecessary waste.

1. Problem Statement

Many useful items, such as books, clothes, stationery, electronics, and household goods, remain unused or are discarded while other people may need them.

The Hyperlocal Surplus Sharing System aims to connect people who have surplus items with people who need them.

2. Objectives

- Reduce unnecessary waste.
- Encourage reuse of useful items.
- Connect donors and receivers within local communities.
- Make surplus items easier to discover.
- Provide a simple platform for sharing and requesting items.

3. Main Features

- User registration and login.
- Separate donor and receiver roles.
- Donors can add, edit, and delete surplus items.
- Receivers can browse available items.
- Search items by name or description.
- Filter items by category.
- Display item quantity and location.
- Receivers can submit item requests.
- Donors can approve or reject requests.
- Donors can mark their items as available or unavailable.
- Separate dashboards for managing items and requests.

4. Technologies Used

- Programming Language: Python
- Backend Framework: Flask
- Frontend: HTML, CSS, JavaScript
- Database: SQLite
- Authentication: Flask-JWT-Extended
- Password Security: Werkzeug password hashing
- Frontend-Backend Communication: Fetch API
- Version Control: Git and GitHub

5. Project Structure

hyperlocal-surplus-sharing-system/
│
├── backend/
│   ├── app.py
│   ├── users.py
│   ├── items.py
│   ├── reservations.py
│   ├── main.py
│   └── __init__.py
│
├── database/
│   ├── database.py
│   ├── README.md
│   ├── test_database.py
│   └── test_operations.py
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── forgot-password.html
│   ├── style.css
│   ├── dashboard.css
│   ├── dashboard.js
│   ├── script.js
│   ├── login.css
│   ├── login.js
│   ├── register.css
│   ├── register.js
│   └── forgot-password.css
│
├── .gitignore
├── DATABASE_SCHEMA.md
├── DATABASE_TESTING.md
├── PROJECT_ROADMAP.md
├── README.md
└── requirements.txt

Note: Local SQLite database files and virtual environment folders are excluded from Git using ".gitignore".

6. Team Contributions

Member 1 – Database Development (Anushka)

- Designed and implemented the SQLite database schema.
- Created database tables and relationships.
- Implemented database connection and operations.
- Developed database testing scripts.
- Prepared database documentation and testing reports.
- Contributed to backend integration and fixes.

Member 2 – Frontend Development (anushka12613810-cell)

- Designed and styled the homepage.
- Developed frontend pages for login and registration.
- Implemented item browsing and request interactions.
- Developed dashboard interfaces.
- Integrated frontend interactions with backend APIs.

Member 3 – Backend Development (DracoXapurvsupe)

- Developed the initial Flask backend API.
- Implemented backend application functionality.
- Contributed to reservation and item management functionality.

Additional Integration Contributions

The team collaborated on merging development branches, resolving integration issues, improving backend functionality, and testing the complete application.

7. How to Run the Project

Step 1: Clone the repository

git clone https://github.com/AnushkaDhumal2008/hyperlocal-surplus-sharing-system.git

Step 2: Open the project directory

cd hyperlocal-surplus-sharing-system

Step 3: Create and activate a virtual environment

python -m venv .venv

Windows PowerShell:

.\.venv\Scripts\Activate.ps1

Step 4: Install dependencies

pip install -r requirements.txt

Step 5: Start the Flask backend

python -m backend.app

The backend runs locally at:

"http://127.0.0.1:5000"

Step 6: Open the frontend

Open "frontend/index.html" using the VS Code Live Server extension.

8. Project Status

Core frontend, backend, database, authentication, item management, availability management, and reservation functionality have been implemented.

Database tests and key application workflows have been tested.

9. Future Enhancements

- Secure password-reset functionality.
- Location-based item discovery.
- Improved user interface and experience.
- Deployment to a production server.