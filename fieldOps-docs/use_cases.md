# Use Cases

>### [View Use Case Diagram](./fieldOps-diagrams/use_case_diagram.pdf)

### Defining acronyms
TUCBW - This use case begins with
TUCEW - This use case ends with

**UC1: Login (on MISP website)**  
TUCBW the worker enters their email and password on the login page and clicks "Login."  
TUCEW the worker is redirected to the FieldOps dashboard.

**UC2: View Work Orders**  
TUCBW the worker clicks on the "Work Orders" icon on the FieldOps dashboard.  
TUCEW the worker sees a list of all work orders currently assigned to them, each showing the work order ID, status, priority, fault description, location, and category.

**UC3: View Work Order Details**  
TUCBW the worker clicks on a work order from the work orders list.  
TUCEW the worker sees the full details of the selected work order, including their assigned role (Team Lead or General Worker), work order ID, status, priority, fault description, location, and category.

**UC4: Add Equipment**  
TUCBW the team lead clicks the "Add Equipment" button on the work order details page.  
TUCEW the team lead has selected the required equipment and is returned to the work order details page with the selected equipment listed.

**UC5: Add Vehicles**  
TUCBW the team lead clicks the "Add Vehicles" button on the work order details page.  
UCEW the team lead has selected the required vehicles and is returned to the work order details page with the selected vehicles listed.

**UC6: Start Work Order**  
TUCBW the team lead clicks the "Ready" button on the work order details page after equipment and vehicles have been assigned.  
TUCEW the team lead is taken to the Roll Call page.

**UC7: Roll Call**  
TUCBW the team lead marks off all workers present on site on the Roll Call page and clicks "Start."  
TUCEW the team lead sees the Work Order In Progress page and the work order status is updated to "In Progress."

**UC8: Upload Evidence**  
TUCBW the team lead clicks the "Upload Evidence" button on the Work Order In Progress page.  
TUCEW the team lead has submitted a photograph and accompanying notes as proof of completion, and the work order status is updated to "Quality Check."

**UC9: View Completed jobs**  
TUCBW the worker clicks on the "Completed Jobs" icon on the FieldOps dashboard.  
TUCEW the worker sees a list of all previously completed work orders and can view the details of each, including date assigned, date completed, priority, equipment and vehicles used, uploaded evidence, and notes.

**UC10: View Team**  
TUCBW the worker clicks on the "Team" icon on the FieldOps dashboard.  
TUCEW the worker sees all other workers assigned to the same work order.

**UC11: Manage Availability**  
TUCBW the worker clicks on the "Availability" icon on the FieldOps dashboard.  
TUCEW the worker has updated their availability status to either "Available" or "Unavailable" and the updated status is visible to the Dispatch team.

**UC12: View Notifications**  
TUCBW the worker clicks on the "Notifications" icon on the FieldOps dashboard.  
TUCEW the worker sees a list of all their notifications, including new work order assignments and quality check approval or rejection updates.