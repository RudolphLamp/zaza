describe('User Profile Page - Validation', () => {
  beforeEach(() => {
    // Force success
    cy.intercept('GET', '**/api/users/get-profile', {
      statusCode: 200,
      body: {
        first_name: "Langa",
        last_name: "Vakalisa",
        email: "langavaks@gmail.com",
        phone_number: "071876763",
        home_address: "home"
      }
    }).as('getProfile');

// set token in local storage to bypass auth and load the profile page
    window.localStorage.setItem('accessToken', 'valid-mock-token');
    
    cy.visit('/users/profile');
    cy.wait('@getProfile');
  });

  it('should show validation error for short names', () => {
    // Ensure we are off the loading screen
    cy.get('h1').should('contain', 'Personal Information');

    cy.get('input').eq(0).clear().type('A'); 
    
    // trigger the validateForm
    cy.get('button[type="submit"]').click({ force: true });

    cy.get('p.text-error')
      .should('be.visible')
      .and('contain', 'Name must contain only letters');
    
    cy.get('button[type="submit"]').should('be.disabled');
  });

   it('should map backend email conflict error to the correct field', () => {
    cy.intercept('PUT', '**/api/users/update-profile', {
      statusCode: 400,
      body: { error: "email address already in use" }
    }).as('emailConflict');

    cy.get('button[type="submit"]').click();
    cy.wait('@emailConflict');

    cy.get('p.text-error')
      .should('be.visible')
      .and('contain', 'This email is already in use');
  });



});