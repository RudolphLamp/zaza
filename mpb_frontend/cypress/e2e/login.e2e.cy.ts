describe('Login Flows Test', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/users/login');
  });

  const testEmail = 'resident@misp.co.za';
  const testPassword = 'SecurePassword123!';

  it('successfully logs in a user and redirects to dashboard', () => {
    // 1. Intercept the login API call and mock a successful response
    cy.intercept('POST', '**/api/users/login', {
      statusCode: 200,
      body: {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        user: { id: 1, email: testEmail },
        roles: ['Resident'] // Using 'Resident' to trigger the /dashboard route
      }
    }).as('loginSuccess');

    // 2. Fill out the form
    cy.get('input[type="email"]').type(testEmail);
    cy.get('input[placeholder="************"]').type(testPassword);

    // 3. Submit
    cy.contains('button', 'Sign in').click();

    // 4. Verify API was called with correct payload
    cy.wait('@loginSuccess').its('request.body').should('deep.equal', {
      email: testEmail,
      password: testPassword
    });

    // 5. Verify local storage was populated correctly
    cy.window().then((win) => {
      expect(win.localStorage.getItem('accessToken')).to.eq('mock-access-token');
      expect(win.localStorage.getItem('refreshToken')).to.eq('mock-refresh-token');
      expect(win.localStorage.getItem('roles')).to.include('Resident');
    });

    // 6. Verify redirect
    cy.url().should('include', '/dashboard');
  });

  it('displays an error on Invalid credentials', () => {
    // Mock a 401 Unauthorized response from the backend
    cy.intercept('POST', '**/api/users/login', {
      statusCode: 401,
      body: { error: 'Invalid credentials' }
    }).as('loginFail');

    cy.get('input[type="email"]').type('wrong@email.com');
    cy.get('input[placeholder="************"]').type('WrongPass!');
    cy.contains('button', 'Sign in').click();

    cy.wait('@loginFail');

    // Verify your custom error UI displays the message from the backend
    cy.contains('Invalid credentials').should('be.visible');
  });
})