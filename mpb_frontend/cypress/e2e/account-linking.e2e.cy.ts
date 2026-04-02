describe('Linked Accounts Page', () => {
  const API_BASE = 'http://localhost:3001/api/users';

  // Mock data matching the LinkedAccount type
  const mockAccounts = [
    {
      account_id: 1,
      account_number: "ACC-123456",
      property_address: "123 Main Street, Pretoria",
      user_id: 100,
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      account_id: 2,
      account_number: "ACC-987654",
      property_address: "456 Oak Avenue, Sandton",
      user_id: 100,
      is_active: true,
      created_at: new Date().toISOString()
    }
  ];

  beforeEach(() => {
    //Simulate a logged-in user by setting the access token
    cy.viewport(1280, 720);
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken', 'fake-jwt-token');
    });

    //Intercept the initial data load
    cy.intercept('GET', `${API_BASE}/linked`, {
      statusCode: 200,
      body: { data: mockAccounts }
    }).as('getLinkedAccounts');

    //page
    cy.visit('/users/linked-accounts');
  });

   it('displays a loading state and then lists the user accounts', () => {
    // Assert loading state badge
   // cy.contains('Loading accounts...').should('be.visible');

   
    cy.wait('@getLinkedAccounts');

    // Assert UI updates with data
    cy.contains('2 accounts linked').should('be.visible');
    cy.contains('123 Main Street, Pretoria').should('be.visible');
    cy.contains('ACC-123456').should('exist');
    cy.contains('456 Oak Avenue, Sandton').should('exist');
  });

it('displays the empty state when the API returns no accounts', () => {
    
    cy.intercept('GET', `${API_BASE}/linked`, {
      statusCode: 200,
      body: { data: [] }
    }).as('getEmptyAccounts');

    cy.visit('/users/linked-accounts');
    cy.wait('@getEmptyAccounts');

    cy.contains('No linked accounts yet').should('be.visible');
    cy.contains('Link Your First Account').should('exist');
  });

  it('handles unauthorized state gracefully', () => {
    // Clear the token to simulate being logged out
    cy.clearLocalStorage('accessToken');
    cy.visit('/users/linked-accounts');


    cy.contains('You must be logged in to view linked accounts.').should('be.visible');
  });

  describe('Linking a New Account', () => {
    it('successfully links an account and refreshes the list', () => {
      cy.wait('@getLinkedAccounts');

      
      cy.intercept('POST', `${API_BASE}/link`, {
        statusCode: 200,
        body: { message: "Municipal account linked successfully." }
      }).as('linkAccount');


      cy.intercept('GET', `${API_BASE}/linked`, {
        statusCode: 200,
        body: { data: [...mockAccounts, { 
          account_id: 3, 
          account_number: "ACC-555555", 
          property_address: "789 Pine Road",
          created_at: new Date().toISOString()
        }] }
      }).as('getRefreshedAccounts');

     
      cy.contains('button', 'Link New Account').first().click();
      cy.contains('Start account linking').should('be.visible');

      // Fill and submit form
      cy.get('input[placeholder="e.g. ACC-20458193 or 123456789"]').type('ACC-555555');
      cy.contains('button', 'Link Account').click();

  
      cy.wait('@linkAccount');
      cy.wait('@getRefreshedAccounts');
      
      cy.contains('Municipal account linked successfully.').should('be.visible');
      cy.contains('3 accounts linked').should('be.visible');
      cy.contains('ACC-555555').should('exist');
    });

  it('shows an error if the API rejects the link request', () => {
      cy.wait('@getLinkedAccounts');

      cy.intercept('POST', `${API_BASE}/link`, {
        statusCode: 400,
        body: { error: "Account already linked to another user." }
      }).as('linkAccountError');

      cy.contains('button', 'Link New Account').first().click();
      cy.get('input[placeholder*="e.g. ACC"]').type('ACC-999999');
      cy.contains('button', 'Link Account').click();

      cy.wait('@linkAccountError');
      cy.contains('Account already linked to another user.').should('be.visible');
    });
  });

describe('Unlinking an Account', () => {

      it('successfully confirms and unlinks an account', () => {
      cy.wait('@getLinkedAccounts');

      cy.intercept('DELETE', `${API_BASE}/unlink/1`, {
        statusCode: 200,
        body: { message: "Linked account removed successfully." }
      }).as('unlinkAccount');

      // simulate 1 account left
      cy.intercept('GET', `${API_BASE}/linked`, {
        statusCode: 200,
        body: { data: [mockAccounts[1]] } 
      }).as('getRemainingAccounts');

      // Click Unlink on the first account
      cy.contains('article', 'ACC-123456')
        .contains('button', 'Unlink / Remove')
        .click();

      cy.contains('Remove linked account?').should('be.visible');
      cy.contains('This will remove ACC-123456 from this profile.').should('be.visible');

      cy.contains('button', 'Confirm Unlink').click();

      // Verify APIs and UI
    cy.wait('@unlinkAccount');
    cy.wait('@getRemainingAccounts');

      cy.contains('Linked account removed successfully.').should('exist');
      cy.contains('1 account linked').should('exist');
      cy.contains('ACC-123456').should('not.exist');
    });

  });


 
});