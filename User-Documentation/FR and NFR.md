**Functional Requirements**

1. **User Registration**  
- By providing personal details such as ID number and email address etc. a user will be able to register as a resident, artisan, worker or administrator.  
- The email and ID number of the new user will be validated to ensure uniqueness before completing the registration.  
- The user will then be sent an OTP via either email or SMS depending on their choice to verify their identity.  
- The user will be able to link one or more property accounts to their registered user profile.

2. **Authentication and Login**  
- A registered user will be able to login using their email address and password.  
- The system will enforce two-factor authentication using an OTP sent via either email or SMS.  
- After a certain amount of consecutive failed login attempts, the user will be blocked from retrying login for a set amount of time.   
- A “Forgot Password” button will be available for users to reset their password in a secure manner, again making use of two-factor authentication and an OTP.  
3. **Role Management**  
- The user will be able to select one of the following distinct roles; Resident, Artisan, Worker and Administrator.  
- A resident will have access to the most basic features of the system while each of the other roles will have these features as well as others unique to the specific role (meaning users who’ve taken on other roles can still be a resident as well) 


4. **Profile Management and Account Linking**  
- Users will be able to view and update their personal details on their profile.  
- Users will be able to link or unlink property accounts from their profile.  
- Users will be able to view and access all accounts linked to their profile.

5. **OTP Handling and Verification**  
- A time-limited OTP will be generated for authentication and verification.  
- If the OTP has expired, the user will be able to request a new OTP.  
- After successful use, the OTP will be invalidated to prevent reuse.

6. **Session Management**  
- A secure session token will be issued upon login.  
- After a pre-defined amount of time of inactivity, the session will automatically expire.  
- Once the user logs out the session will immediately end.

7. **Access Control Enforcement**  
- Protected routes and resources will only be accessible to authenticated users.  
- Role-based permissions on all API endpoints and UI views will be enforced.  
- Access control violations will be logged for audit purposes.

**Non-Functional Requirements**

1. **Security**   
- Plaintext passwords will not be stored, a strong, salted hashing algorithm will be used to store all passwords.  
- All communication between the client and the server will be encrypted.  
- OTPs will never be exposed in logs or URLs and will only be transmitted over secure channels.  
- The system will not be vulnerable to any common attacks such as brute force or session hijacking.

2. **Performance**   
- Requests for login and registration will be processed and return a response within 2 seconds.  
- OTPs will be sent (email/SMS) within 30 seconds.

3. **Usability**  
- Error messages will be clear and specific, allowing users to take action on them easily.  
- Registration and login will be completed without external assistance on both web and mobile platforms.

4. **Scalability**  
- The system will be able to handle a growing number of users without changing the architecture.

5. **Availability**  
- The system will target a minimum uptime of 99.5%.

6. **Compliance**  
- The storage and processing of personal data will occur in compliance with all applicable data protection laws and regulations (eg. POPIA).  
- The user will be kept informed of all collection and use of personal data.

   

7. **Auditability**  
- Audit logs will be kept of all authentication events with timestamps and user identifiers.  
- These logs will only be accessible to Administrators.   
