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

  //added surnames
    it('should show validation error for short surnames', () => {
    // Ensure we are off the loading screen
    cy.get('h1').should('contain', 'Personal Information');

    cy.get('input').eq(1).clear().type('V'); 
    
    // trigger the validateForm
    cy.get('button[type="submit"]').click({ force: true });

    cy.get('p.text-error')
      .should('be.visible')
      .and('contain', 'Surname must contain only letters');
    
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


   
  it('should update the header name dynamically as the user types', () => {

  cy.get('input').eq(0).clear().type('Lady');
  cy.get('h2').should('contain', 'Lady');
  cy.get('input').eq(1).clear().type('Vakalisa');
  cy.get('h2').should('contain', 'Lady Vakalisa');
});


it('should update the user session in localStorage after success', () => {
  const newName = "Langa-Update";
  
  cy.intercept('PUT', '**/api/users/update-profile', {
    statusCode: 200,
    body: { 
      user: { 
        first_name: newName, 
        last_name: "Vakalisa", 
        email: "langavaks@gmail.com" 
      }
    }
  }).as('updateSuccess');

  const initialUser = { first_name: "Langa", last_name: "Vakalisa" };
  window.localStorage.setItem('user', JSON.stringify(initialUser));

  cy.get('input').eq(0).clear().type(newName);
  cy.get('button[type="submit"]').click();

  cy.wait('@updateSuccess');
  cy.window().should((win) => {
    const storedUser = JSON.parse(win.localStorage.getItem('user') || '{}');
    expect(storedUser.first_name).to.equal(newName);
  });
  
  cy.get('.alert-success').should('be.visible');
});


it('should validate the phone number field correctly', () => {
  cy.get('input[type="tel"]').clear().type('000');
  cy.get('button[type="submit"]').click({ force: true });
  cy.get('p.text-error').should('contain', 'Phone number must contain 7-15 digits');

  cy.get('input[type="tel"]').clear().type('+27 71 874 7630');

  cy.get('button[type="submit"]').should('not.be.disabled');
});

});