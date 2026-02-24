## Functional Requirements

1) Account Management
	1) Linking and managing Municipal accounts
		- Allow user to link multiple properties accounts to their profile
		- Allow users to view linked accounts
		- Allow users to remove an account from their profile
	2) Account overview
		- Display basic information of the account including
			- Address
			- Account number
			- Current balance
			- Last payment date
			- Payment due date
		- System must update accounts in real-time as transactions are done

2) Real-Time Balance calculation and Display
	1) Balance Breakdown
		- A detailed breakdown is shown of Water, Electricity, and Rates and Taxes accounts for each account the user has linked
		- The system can display arrears, interest, and adjustments
	2) Dynamic Updates
		- Updated balances are calculated from the database each time the user opens the system
		- After a transaction, the balance value is automatically refreshed

3) Historical Statement generation
	1) Statement Access and Retrieval
		- Allow users to view monthly statements in pdf format
		- Statements can be generated for a user specified period
	2) PDF Generation
		- Statements are generated for download in pdf format
		- PDFs include the following information
			- User and Account details
			- Billing period
			- Itemized charges (dated)
			- Payments received (dated)
			- Outstanding balance

4) Online Payment Processing
	1) Payment Initiation
		- Users selects a specific account to make a payment to
		- Users enter a custom payment amount or select from
			- Full outstanding balance
			- Partial amount options (ex. Water only)
			- Arrears-only
	2) Mock Payment Gateway Behaviour
		- For demonstration purposes, a mock payment gateway is used
		- System redirects users to the Mock Payment Gateway Page
		- Mock gateway must display
			- Amount being paid
			- Account number
			- Payment Methods
		- Data entered into the system must be made secure
	3) Payment Result Handling
		- On successful payment
			- Update account balance on UI and in database
			- Generate digital receipt
			- Store payment in payment history
			- Send confirmation notification (email/popup/push notif/sms)
		- On failed payment
			- Show user a an error message
			- Allow user to retry the payment of return to Accounts page
	
5) Digital receipt generation
	1) Receipt Details
		- Receipts are generated after a successful payment 
		- Each receipt will include
			- Payment reference number
			- Date and Time
			- Amount paid
			- Payment method
			- Account number
			- User identification
	2) Receipt storage and access
		- Receipt information is stored inn the database for future access
		- Users are able to view receipts on demand on a dedicated Payment History page
		- Receipts can be downloaded in PDF format

6) Payment History Tracking
	1) History display
		- System must list all past payments linked to a user's account
		- Payments can be selected to display receipt information
		- Selected payment receipts can be downloaded as PDFs from the display page
	2) Filtering and Searching
		- Users can search for a specific payment by receipt number
		- Payments can be filtered by date range and linked account

7) Billing dispute and submission tracking
	1) Dispute submission
		- Users are able to submit billing disputes to linked accounts
		- Disputes are submitted via forms with the following details
			- Account number
			- Billing period (month)
			- Reason for dispute (selected from a list of options)
			- Additional explanation of dispute (optional)
			- Supporting documents/attachments
	2) Dispute Tracking
		- Systems displays a list of past disputes
		- Each dispute listing displays 
			- Dispute reference number
			- Submission date
			- Status (Submitted, Under Review, Resolved)
	3) Notifications
		- Users will be sent notifications of
			- A reference number to confirm submission
			- Updates of status changes
		- Notifications can be email, sms, popups, or push notifs

