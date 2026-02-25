## Functional Requirements
### Technical requirements

1) Account Management
	1) Linking and managing Municipal accounts
		- Allow user to link multiple properties to their profile
		- Allow users to remove a property from their profile
		- Allow users to view and edit properties
	2) Account overview
		- System must update accounts in real-time as transactions are done
		- Display basic account information to user

2) Real-Time Balance calculation and Display
	1) Balance Breakdown
		- A detailed breakdown is shown of accounts for each property the user has linked
	2) Dynamic Updates
		- Updated balances are calculated from the database each time the user opens the system
		- After a transaction, the balance value is automatically refreshed	

3) Historical Statement generation
	1) Statement Access and Retrieval
		- Allow users to view monthly statements in pdf format
		- Custom statements can be generated for a specified period
	2) PDF Generation
		- Statements are generated for download in pdf format

4) Online Payment Processing
	1) Payment Initiation
		- Allow for users to make a payment for any property account at any time
	2) Mock Payment Gateway Behaviour
		- For demonstration purposes, a Mock Payment Gateway is used
		- System redirects users to the Mock Payment Gateway Page
	3) Payment Result Handling
		- System is set up to take specific actions based on whether a payment was successful or not (see use cases)

5) Digital receipt generation
	1) Receipt Details
		- Receipts are generated and displayed after a successful payment 
	2) Receipt storage and access
		- Receipt information is stored inn the database for future access
		- Users are able to view stored receipts on demand
		- Receipts can be downloaded in PDF format

6) Payment History Tracking
	1) History display
		- System must list all past payments linked to a user's account
		- Payments are able to be inspected and downloaded in PDF format
	2) Filtering and Searching
		- Users can search for a specific payment by receipt number
		- Payments can be filtered by date range and linked account	

7) Billing dispute and submission tracking
	1) Dispute submission
		- Users are able to submit billing disputes to linked accounts
	2) Dispute Tracking
		- Systems displays a list of past disputes with relevent information
	3) Notifications
		- Users will be sent notifications to confirm submission and alert them of changes to the dispute status
		- Notifications can be email, sms, popups, or push notifs

### Non-techincal requirements

1) Account Management
	1) Account overview
		- The following account information will be displayed to users
			- Address
			- Account number
			- Current balance
			- Last payment date
			- Next payment due

2) Real-Time Balance calculation and Display
	1) Balance Breakdown
		- The detailed breakdown displays arrears, interest, and adjustments, as well as the dates on which changes were made to the account 

3) Historical Statement generation
	1) PDF Generation
		- PDFs include the following information
			- User and Account details
			- Billing period
			- Itemized charges (dated)
			- Payments received (dated)
			- Outstanding balance

4) Online Payment Processing
	1) Mock Payment Gateway Behaviour
		- Mock gateway must display
			- Amount being paid
			- Account number
			- Payment Methods
		- Data entered into the system must be made secure

5) Digital receipt generation
	1) Receipt Details
		- Each receipt will include the following information
			- Payment reference number
			- Date and Time
			- Amount paid
			- Payment method
			- Account number
			- User identification

6) Billing dispute and submission tracking
	1) Dispute submission
		- Disputes are submitted via forms with the following details
			- Account number
			- Billing period (month)
			- Reason for dispute (selected from a list of options)
			- Additional explanation of dispute (optional)
			- Supporting documents/attachments
	2) Dispute Tracking
		- Each dispute listing displays 
			- Dispute reference number
			- Submission date
			- Dispute Status (Submitted, Under Review, Resolved)

### Use Cases

1) Online Payment Processing
	1) Payment initiation
		- Users can make a payment for any municipal account
		- Users can select to pay a custom amount or choose from options listed
			- Full outstanding balance
			- Partial amount options (ex. Water only)
			- Arrears-only
	2) Payment Result Handling
		- Payments are handled as either successful or unsucessful
		- On successful payment
			- Update account balance on UI and in database
			- Generate digital receipt
			- Store payment in payment history
			- Send confirmation notification (email/popup/push notif/sms)
		- On failed payment
			- Show user a an error message
			- Allow user to retry the payment of return to Accounts page


