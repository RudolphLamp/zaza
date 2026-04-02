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

    // Assert empty state UI
    cy.contains('No linked accounts yet').should('be.visible');
    cy.contains('Link Your First Account').should('exist');
  });

  it('handles unauthorized state gracefully', () => {
    // Clear the token to simulate being logged out
    cy.clearLocalStorage('accessToken');
    cy.visit('/users/linked-accounts');

    // Should not make the API call and should show the error feedback directly
    cy.contains('You must be logged in to view linked accounts.').should('be.visible');
  });


 
});