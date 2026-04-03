describe('Login Flows Test', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/users/login');
  });

  const testEmail = 'admin@misp.co.za';
  const testPassword = Cypress.env("ADMIN_PASSWORD");

  it('successfully logs in a user and redirects to dashboard', () => {
    // Fill out the form
    cy.get('input[type="email"]').type(testEmail);
    cy.get('input[placeholder="************"]').type(testPassword);

    // Submit
    cy.contains('button', 'Sign in').click();

    // Verify redirect
    cy.url().should('include', '/dashboard');

    // Verify local storage was populated correctly
    cy.window().then((win) => {
      expect(win.localStorage.getItem('accessToken')).to.not.be.null;
      expect(win.localStorage.getItem('refreshToken')).to.not.be.null;
      expect(win.localStorage.getItem('roles')).to.not.be.null;
    });
  });

  it('displays an error on Invalid credentials', () => {
    cy.get('input[type="email"]').type('wrong@email.com');
    cy.get('input[placeholder="************"]').type('WrongPass!');
    cy.contains('button', 'Sign in').click();

    // Verify your custom error message from the backend
    cy.contains('Invalid credentials').should('be.visible');
  });

  it("makes excessives calls to the backend", () => {
    cy.get('input[type="email"]').type('wrong@email.com');
    cy.get('input[placeholder="************"]').type('WrongPass!');
    
    const clickRepeatedly = (attemptsLeft: number) => {
      if (attemptsLeft <= 0){
        return;
      } 

      cy.contains('button', 'Sign in').click();
      // cy.wait('@loginFail');
      cy.wait(1500);
      clickRepeatedly(attemptsLeft - 1);
    };

    clickRepeatedly(11);

    // Verify your custom error message from the backend
    cy.contains('Too many login attempts').should('be.visible');
  })
})