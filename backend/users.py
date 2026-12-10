def register_user(users):
    print("\n===== USER REGISTRATION =====")

    name = input("Enter your name: ")
    email = input("Enter your email: ")
    password = input("Create a password: ")

    users[email] = password

    print("\nRegistration successful!")
    print("Welcome,", name)


def login_user(users):
    print("\n===== USER LOGIN =====")

    email = input("Enter your email: ")
    password = input("Enter your password: ")

    if email in users and users[email] == password:
        print("Login successful!")
    else:
        print("Invalid email or password.")