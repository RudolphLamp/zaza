

describe('Activity History Page', () => {
  beforeEach(() =>{
    window.localStorage.setItem('accessToken', 'valid-mock-token');});

    it('should load the activity history page successfully', () => {
      cy.visit('/users/history');
      cy.contains('h1', 'Activity');
    });

    it('should successfully fetch and display user activity history', () => {
  const mockHistory = {
    status: "success",
    data: [
      {id: 1, 
        action: 'USER_LOGIN', 
        description: 'Test Login Entry',
        performedAt: '2024-01-01T12:00:00Z'},

    ]
  };
  cy.intercept('GET', '**/api/users/activity-history*', {
    statusCode: 200,
    body: mockHistory
  }).as('getHistory');

  cy.visit('/users/history');
  cy.wait('@getHistory');

  cy.contains('Login').should('be.visible');
    cy.contains('Test Login Entry').should('be.visible');
    
    //at least one activity row exists
    cy.get('.rounded-2xl').should('have.length.at.least', 1);
  
});
});