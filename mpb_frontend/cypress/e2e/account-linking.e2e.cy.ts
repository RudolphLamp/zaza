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
})