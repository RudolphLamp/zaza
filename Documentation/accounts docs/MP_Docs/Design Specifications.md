# Data Design

![MBP_Accounts_ER.drawio.pdf](MBP_Accounts_ER.drawio.pdf)

# Interface Design

The Accounts API is responsible for:
-  Creating and managing municipal accounts
-  Retrieving account details and balances
-  Submitting and tracking billing disputes
-  Recording and retrieving payment history
-  Deleting accounts where applicable
Standard responses are formatted as follows:

| Success Response                                                    |
| ------------------------------------------------------------------- |
| {<br>"success": true,<br>"data": {}<br>}                            |
| Error Response                                                      |
| {<br>"success": false,<br>"error": "Error message description"<br>} |

The following basic endpoint have been added for early demonstration purposes:
1) Retrieve All Accounts
2) Create New Account
3) Retrieve Specific Account
4) Delete Specific Account
5) Retrieve Disputes for an Account
6) Create Billing Dispute
7) Retrieve Payment History

Data entered will be validated by the front-end, where it is entered/displayed. The the API will separately test and validate data, before sending it to the database which will do final minor checks.

# Component Design

The Accounts section of the system consists of the following main components
1) Database
	- A shared database will be set up to be shared by all section of the MPB project
		- The Accounts section will utilize the tables described in the above section
		- The users table is technically coded as part of the Users section of MPB and is the only table that Account interacts with outside of its section
2) API
	-  The API acts as the access point between the front end and the database system
	- API is accessed by the UI and dependent on the database for getting and storing data
3) User Interface
	- The UI is a website consisting of four main pages, namely Dashboard, Balances, Disputes, and Payments 
	- Details are described in the UI Design section
	- The UI is dependent on the API (and by extension, the database) to get all needed data


# UI Design

### Original Mock-ups for pages

*Does not include the navigation bar*
*These designs were replaced with designs that were made in collaboration with the other teams in the larger MPB project, for the sake of consistency.*

Home page:
![Home.png|534](/imports/Home.png)

Disputes page:
![Disputes.png|579](/imports/Disputes.png)

Balances page:
![Balance.png|548](/imports/Balance.png)

### Current UI designs

![Balance page](/imports/Pasted image 20260305174802.png)

![Statements page](/imports/Pasted image 20260305174609.png)

The Accounts section of the municipal site will consist of the following main pages:
1) Dashboard
	- This is the home page where the user will get a summary of their current financial status.
		- Financial Overview: Displays the users linked property accounts and addresses.
		- Transactions Graph: A visual showing spending history.
		- Expenses Breakdown: Categorizes spending into Utilities, Services, and Maintenance to give the user a clear visual on where their money is spent.
		- Navigation: The left sidebar allows the user to navigate to various pages or specific sections on a page.
2) Balances
	- When a user selects "Balance" on the sidebar, they will be directed to the balance page which contains more in-depth financial details.
		- Status Cards: provide summaries that highlight "Total Balance Due", "Last Payment", and "Upcoming Payment" date.
		- Cost Breakdown: A table that gives details on the exact service, its cost and any other relevant details (real-time billing information).
		- Actions: User is given the option to 'Pay Now' (redirect to payment page) or 'Log Dispute'(redirect to disputes page).
3) Disputes
	- If the user clicks "Log dispute" from the Balance screen, they are redirected here to handle billing disputes/errors
		- The user selects the specific account/invoice and the category of the dispute.
		- The 'Detailed explanation' field allows for the user to provide context for the dispute.
		- Dispute history is show as a table at the bottom tracks the "Status" of the dispute.
4) Payments
	- If the user clicks "Pay Now" they enter the payment gateway
		- Verification: Account number and total are displayed
		- Method Selection: choosing payment type
