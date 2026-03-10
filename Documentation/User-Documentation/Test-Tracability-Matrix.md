| Requirement Code | Test Case                                                                    | Expected Result                                                                |
| :--------------- | :--------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| FR1.1            | Register a new user with valid personal details (ID, email, etc.)            | User is successfully registered as Resident, Artisan, Worker, or Administrator |
| FR1.2            | Attempt registration with a duplicate email or ID number                     | Registration is rejected with an appropriate error message                     |
| FR1.3            | Verify identity via OTP sent by email or SMS during registration             | OTP is received and, upon correct entry, identity is verified                  |
| FR1.4            | Link a property account to a registered user profile                         | Property account is successfully linked and visible on the profile             |
| FR2.1            | Log in with valid email and password                                         | User is authenticated and redirected to the dashboard                          |
| FR2.2            | Complete two-factor authentication via OTP during login                      | OTP is validated and login is completed successfully                           |
| FR2.3            | Attempt login with incorrect credentials multiple consecutive times          | Account is temporarily locked after the defined number of failed attempts      |
| FR2.4            | Use "Forgot Password" to reset password with OTP verification                | Password is reset successfully after OTP verification                          |
| FR3.1            | Select a role (Resident, Artisan, Worker, Administrator) during registration | Selected role is assigned and role-specific features are accessible            |
| FR3.2            | Verify that non-Resident roles also have access to Resident features         | Users with Artisan/Worker/Admin roles can access all Resident features         |
| FR4.1            | View and update personal details on user profile                             | Profile details are updated and saved correctly                                |
| FR4.2            | Link and unlink property accounts from the profile                           | Accounts are linked/unlinked and the profile reflects the changes              |
| FR4.3            | View all linked property accounts on the profile                             | All linked accounts are displayed accurately                                   |
| FR5.1            | Enter a valid OTP within the time limit                                      | OTP is accepted and the action (login/registration) proceeds                   |
| FR5.2            | Attempt to use an expired OTP                                                | OTP is rejected and user is prompted to request a new one                      |
| FR5.3            | Request a new OTP after the previous one has expired                         | A new OTP is generated and sent successfully                                   |
| FR5.4            | Attempt to reuse a previously consumed OTP                                   | OTP is rejected as invalid                                                     |
| FR6.1            | Verify a session token is issued upon successful login                       | A secure session token is created and returned                                 |
| FR6.2            | Leave the session idle beyond the timeout period                             | Session expires automatically and user is redirected to login                  |
| FR6.3            | Log out of the system                                                        | Session is terminated immediately and token is invalidated                     |
| FR7.1            | Access a protected route without authentication                              | Access is denied and user is redirected to login                               |
| FR7.2            | Access a role-restricted resource with an unauthorized role                  | Access is denied with a 403 Forbidden response                                 |
| FR7.3            | Trigger an access control violation                                          | The violation is logged with user ID, timestamp, and resource details          |
| NFR1.1           | Inspect stored passwords in the database                                     | Passwords are hashed with a salted algorithm; no plaintext is found            |
| NFR1.2           | Inspect network traffic between client and server                            | All communication is encrypted (HTTPS/TLS)                                     |
| NFR1.3           | Search logs and URLs for OTP values                                          | No OTP values are exposed in logs or URLs                                      |
| NFR1.4           | Perform brute force and session hijacking attempts                           | The system resists common attacks; accounts lock and sessions are secure       |
| NFR2.1           | Measure response time of login and registration requests                     | Responses are returned within 2 seconds                                        |
| NFR2.2           | Measure OTP delivery time via email and SMS                                  | OTP is delivered within 30 seconds                                             |
| NFR3.1           | Trigger validation errors during registration and login                      | Error messages are clear, specific, and actionable                             |
| NFR3.2           | Complete registration and login on web and mobile without assistance         | Users can complete flows unaided on both platforms                             |
| NFR4.1           | Simulate a growing number of concurrent users                                | System handles increased load without architectural changes or degradation     |
| NFR5.1           | Monitor system uptime over a defined period                                  | System maintains a minimum uptime of 99.5%                                     |
| NFR6.1           | Audit personal data storage and processing practices                         | Data handling complies with applicable laws (e.g., POPIA)                      |
| NFR6.2           | Check user notifications regarding data collection and usage                 | Users are informed of all data collection and its purpose                      |
| NFR7.1           | Review audit logs for authentication events                                  | Logs contain timestamps, user identifiers, and event details                   |
| NFR7.2           | Attempt to access audit logs as a non-Administrator                          | Access is denied; logs are only accessible to Administrators                   |
