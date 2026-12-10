from .users import register_user,login_user

users={}

print("====================================")
print(" HYPERLOCAL SURPLUS SHARING SYSTEM")
print("====================================")

while True:
    print("\n1. Register")
    print("2. Login")
    print("3. Add Surplus Items")
    print("4. View Available Items")
    print("5. Exit")

    choice = input("\nEnter your choice: ")

    if choice == "1":
        register_user(users)

    elif choice == "2":
        login_user(users)

    elif choice == "3":
        print("Add Surplus Items selected")

    elif choice == "4":
        print("View Available Items selected")

    elif choice == "5":
        print("Thank you for using our system!")
        break

    else:
        print("Invalid choice. Try again.")