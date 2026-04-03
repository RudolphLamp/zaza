describe('Register Flow Tests', () => {
  beforeEach(() => {
    cy.visit("/users/register");
  });
  
  const name = 'Matt'
  const surname = 'Murdock'
  const address = '123 Silver River, Pretoria'
  const email = 'u23677411@tuks.co.za'
  const phoneNumber = '078 911 8089'
  const idNumber = '0507285118083'
  const password = 'StrongP@ss2'
  
  it('Successfully Registers a users and sends them to OTP', () => {
    // Intercept the API call to mock a successful registration
    cy.intercept('POST', '**/api/users/register', {
      statusCode: 201,
      body: { user: { email: email } }
    }).as('registerSuccess');

    // --- STEP 1: Personal Details ---
    cy.get('input[placeholder="Alice"]').type(name);
    cy.get('input[placeholder="Bob"]').type(surname);
    cy.get('input[type="email"]').type(email);
    cy.get('input[placeholder="123 Silver Lakes, Pretoria"]').type(address);
    cy.get('input[type="tel"]').type(phoneNumber);
    
    cy.contains('button', 'Continue').click();

    // --- STEP 2: Secure Account ---
    // Ensure animation to Step 2 completes and elements are visible
    cy.contains('Create a password and verify your ID.').should('be.visible');

    cy.get('input[placeholder="ID Number"]').type(idNumber);
    cy.get('input[placeholder="Create a strong password"]').type(password);
    
    cy.contains('button', 'Sign up').click();

    // Wait for the mock API to be called and verify the redirect
    cy.wait('@registerSuccess');
    cy.url().should('include', '/users/otp');
    
    // Verify email was saved to local storage
    cy.window().then((win) => {
      expect(win.localStorage.getItem('userEmail')).to.eq(email);
    });
  });

  it('Attempts to continue with a missing field', () => {
    // Fill everything EXCEPT email
    cy.get('input[placeholder="Alice"]').type(name);
    cy.get('input[placeholder="Bob"]').type(surname);
    cy.get('input[placeholder="123 Silver Lakes, Pretoria"]').type(address);
    cy.get('input[type="tel"]').type(phoneNumber);

    cy.contains('button', 'Continue').click();

    // Verify your custom validation error state appears
    cy.contains('Please fill out all fields before continuing.').should('be.visible');
    
    // Ensure we are still on Step 1
    cy.contains("Let's get to know you first.").should('be.visible');
  });

  it('Attempts to Sign up with a password criteria not met', () => {
    // Complete Step 1
    cy.get('input[placeholder="Alice"]').type(name);
    cy.get('input[placeholder="Bob"]').type(surname);
    cy.get('input[type="email"]').type(email);
    cy.get('input[placeholder="123 Silver Lakes, Pretoria"]').type(address);
    cy.get('input[type="tel"]').type(phoneNumber);
    cy.contains('button', 'Continue').click();

    cy.get('input[placeholder="ID Number"]').type(idNumber);
    
    // Type a weak password (lowercase only, no symbols, no numbers)
    cy.get('input[placeholder="Create a strong password"]').type('weakpass');

    // Verify the UI indicators update correctly based on your hasMinLength/hasUppercase logic
    cy.contains('8 to 72 characters').should('have.class', 'text-success'); // Passes
    cy.contains('At least one lowercase letter').should('have.class', 'text-success'); // Passes
    cy.contains('At least one uppercase letter').should('have.class', 'text-base-content/60'); // Fails
    cy.contains('At least one number').should('have.class', 'text-base-content/60'); // Fails

    cy.contains('button', 'Sign up').click();
    
    // Verify error is displayed on screen
    cy.contains('Password must be 8-72 chars and include uppercase, lowercase, number and symbol')
    .should('be.visible');
  });

  it('Attempts to Sign up with a blank ID field', () => {
    // Complete Step 1
    cy.get('input[placeholder="Alice"]').type(name);
    cy.get('input[placeholder="Bob"]').type(surname);
    cy.get('input[type="email"]').type(email);
    cy.get('input[placeholder="123 Silver Lakes, Pretoria"]').type(address);
    cy.get('input[type="tel"]').type(phoneNumber);
    cy.contains('button', 'Continue').click();

    // Leave ID blank, only fill password
    cy.get('input[placeholder="Create a strong password"]').type(password);

    // Click Sign up
    cy.contains('button', 'Sign up').click();

    // Verify the browser's native HTML5 validation stops the submission
    cy.get('input[placeholder="ID Number"]')
      .invoke('prop', 'validationMessage')
      .should('not.be.empty'); // Ensures the input is flagged as invalid by the browser
      
    // Ensure we did not redirect
    cy.url().should('include', '/users/register');
  });
})