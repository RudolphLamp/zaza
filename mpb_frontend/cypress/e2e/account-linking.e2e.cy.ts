describe('Account Linking Flows', () => {
  const STORAGE_KEY = 'linked-accounts-ui-state';

  beforeEach(() => {
    // Clear local storage before each test to ensure we start with the default seeded data
    cy.clearLocalStorage();
    
    cy.visit('/users/linked-accounts'); 
  });

  it('displays the linked accounts on initial load', () => {
    // Verify loading state
    cy.contains('Loading accounts...').should('be.visible');
    
    // Verify accounts render after the artificial delay
    cy.contains('2 accounts linked', { timeout: 10000 }).should('be.visible');
    
    // Verify seeded data is visible
    cy.contains('ACC-20458193').scrollIntoView().should('be.visible');
    cy.contains('24 Acacia Street, Pretoria').scrollIntoView().should('be.visible');
    cy.contains('ACC-67210458').scrollIntoView().should('be.visible');
  });

  it('successfully links a new municipal account', () => {
    // Open the modal
    cy.contains('button', 'Link New Account').click();
    cy.contains('Start account linking').should('be.visible');

    // Fill out the form
    cy.get('input[placeholder="e.g. ACC-20458193"]').type('ACC-99999999');
    cy.get('input[placeholder="e.g. 24 Acacia Street, Pretoria"]').type('123 Cypress Ave, Sandton');

    // Submit the form
    cy.contains('button', 'Link Account').click();

    // Verify loading state on button
    cy.contains('button', 'Linking...').should('be.visible');

    // Verify success feedback and new item in the list
    cy.contains('Municipal account linked successfully.').should('be.visible');
    cy.contains('3 accounts linked').should('be.visible');
    cy.contains('ACC-99999999').scrollIntoView().should('be.visible');
    cy.contains('123 Cypress Ave, Sandton').scrollIntoView().should('be.visible');
  });

  it('shows an error when trying to link a duplicate municipal account', () => {
    cy.contains('button', 'Link New Account').click();

    // Fill out the form with an existing seeded account number
    cy.get('input[placeholder="e.g. ACC-20458193"]').type('ACC-20458193');
    cy.get('input[placeholder="e.g. 24 Acacia Street, Pretoria"]').type('Duplicate Property');

    cy.contains('button', 'Link Account').click();

    // Verify validation error
    cy.contains('That municipal account is already linked on this profile.').should('be.visible');
  });

  it('shows an error when submitting an empty form', () => {
    cy.contains('button', 'Link New Account').click();
    
    // Click submit without filling anything
    cy.contains('button', 'Link Account').click();

    cy.contains('Enter a municipal account number and property descriptor.').should('be.visible');
  });

  it('successfully unlinks and removes an account', () => {
    // Wait for initial load
    cy.contains('2 accounts linked', { timeout: 10000 }).should('be.visible');

    // Scope to the specific article card to click the correct remove button
    cy.contains('article', 'ACC-20458193')
      .contains('button', 'Unlink / Remove')
      .click();

    // Verify confirmation modal
    cy.contains('Remove linked account?').should('be.visible');
    cy.contains('This will remove ACC-20458193 from this profile.').should('be.visible');

    // Confirm removal
    cy.contains('button', 'Confirm Unlink').click();

    // Verify loading state on button
    cy.contains('button', 'Removing...').should('be.visible');

    // Verify success message and absence of account
    cy.contains('Linked account removed successfully.').should('be.visible');
    cy.contains('ACC-20458193').should('not.exist');
    cy.contains('1 account linked').scrollIntoView().should('be.visible');
  });

  it('displays the empty state when no accounts exist', () => {
    // Force an empty state in localStorage before reloading
    cy.window().then((win) => {
      win.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    });
    cy.reload();

    cy.contains('Loading accounts...').should('be.visible');
    
    // Verify empty state UI
    cy.contains('No linked accounts yet', { timeout: 10000 }).scrollIntoView().should('be.visible');
    cy.contains('Link Your First Account').should('be.visible');
  });
})