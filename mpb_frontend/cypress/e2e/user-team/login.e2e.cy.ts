describe('Login Flows Test', () => {
  const assertRecaptchaTokenIfPresent = (body: Record<string, unknown>) => {
    if (Object.prototype.hasOwnProperty.call(body, "recaptchaToken")) {
      expect(body.recaptchaToken).to.equal("cypress-recaptcha-token");
    }
  };

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visitUserLoginWithRecaptchaStub();
  });

  const testEmail = 'admin@misp.co.za';
  const testPassword = Cypress.env("ADMIN_PASSWORD") || "StrongP@ss1";

  it('successfully logs in a user and redirects to dashboard', () => {
    cy.intercept('POST', '**/api/users/login', (req) => {
      assertRecaptchaTokenIfPresent(req.body as Record<string, unknown>);
      req.reply({
        statusCode: 200,
        body: {
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          user: {
            south_african_id: '9503155001084',
            first_name: 'Admin',
            last_name: 'User',
            email: testEmail,
          },
          roles: ['Admin'],
        },
      });
    }).as('loginSuccess');

    // Fill out the form
    cy.get('input[type="email"]').type(testEmail);
    cy.get('input[placeholder="************"]').type(testPassword);
    cy.contains('button', 'Sign in').should('not.be.disabled');

    // Submit
    cy.contains('button', 'Sign in').click();
    cy.wait('@loginSuccess');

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
    cy.intercept('POST', '**/api/users/login', (req) => {
      assertRecaptchaTokenIfPresent(req.body as Record<string, unknown>);
      req.reply({
        statusCode: 401,
        body: { error: 'Invalid credentials' },
      });
    }).as('loginFailure');

    cy.get('input[type="email"]').type('wrong@email.com');
    cy.get('input[placeholder="************"]').type('WrongPass!');
    cy.contains('button', 'Sign in').should('not.be.disabled');
    cy.contains('button', 'Sign in').click();
    cy.wait('@loginFailure');

    // Verify your custom error message from the backend
    cy.contains('Invalid credentials').should('be.visible');
  });

  it("shows rate-limit feedback after repeated failed attempts", () => {
    let attempts = 0;
    cy.intercept('POST', '**/api/users/login', (req) => {
      assertRecaptchaTokenIfPresent(req.body as Record<string, unknown>);
      attempts += 1;
      if (attempts >= 11) {
        req.reply({
          statusCode: 429,
          body: { error: 'Too many login attempts' },
        });
        return;
      }
      req.reply({
        statusCode: 401,
        body: { error: 'Invalid credentials' },
      });
    }).as('loginAttempt');

    cy.get('input[type="email"]').type('wrong@email.com');
    cy.get('input[placeholder="************"]').type('WrongPass!');
    cy.contains('button', 'Sign in').should('not.be.disabled');
    
    const clickRepeatedly = (attemptsLeft: number) => {
      if (attemptsLeft <= 0){
        return;
      } 

      cy.contains('button', 'Sign in').should('not.be.disabled');
      cy.contains('button', 'Sign in').click();
      cy.wait('@loginAttempt');
      clickRepeatedly(attemptsLeft - 1);
    };

    clickRepeatedly(11);

    // Verify your custom error message from the backend
    cy.contains('Too many login attempts').should('be.visible');
  })
})
