from datetime import date

# Main loop
def main():
    while True:
        # base rent
        rent_num = float(input("Enter the rent for Gables Town Place: "))
        total_extra_charges = 0.0

        # Keep entering extra charges until user enters 0
        while True:
            extra_charge = float(input("Enter an additional charge (Enter 0 when done): "))
            if extra_charge == 0:
                break
            total_extra_charges += extra_charge

        print("----------------------------------------------")

        # Grand total (rent + extras)
        grand_total = rent_num + total_extra_charges

        # Split logic:
        # Everyone splits (grand_total - 300) evenly, then Eli pays +300
        shared_total = grand_total - 300
        per_person = shared_total / 3

        total_caleb = per_person
        total_mason = per_person
        total_eli = per_person + 300

        print("Breakdown For Each Roommate:")
        print(f"Caleb's Total: ${total_caleb:.2f}")
        print(f"Mason's Total: ${total_mason:.2f}")
        print(f"Eli's Total: ${total_eli:.2f} (includes +$300 master)")

        if total_extra_charges != 0:
            print(f"Total additional charges: ${total_extra_charges:.2f}")

        print(f"Date: {date.today().strftime('%b %d %Y')}")

        print("----------------------------------------------")

        print("Final Totals:")
        print(f"Total for Caleb: ${total_caleb:.2f}")
        print(f"Total for Mason: ${total_mason:.2f}")
        print(f"Total for Eli: ${total_eli:.2f}")
        print(f"Total bill from Gables: ${grand_total:.2f}")

        action = input("Enter 'q' to quit or 'r' to restart: ").strip().lower()
        if action != 'r':
            break

if __name__ == "__main__":
    main()