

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


it('should show a network error message when the API fails', () => {
  cy.intercept('GET', '**/api/users/activity-history*', {
    statusCode: 500,
    body: { message: "Internal Server Error" }
  }).as('getHistoryError');

  cy.visit('/users/history');
  cy.wait('@getHistoryError');

  cy.contains('Failed to load activity history').should('be.visible');
  cy.get('button').contains('Try again').should('be.visible');
});

it('should show an empty state message when no activities exist', () => {
  cy.intercept('GET', '**/api/users/activity-history*', {
    statusCode: 200,
    body: { status: "success", data: [] }

  }).as('getEmptyHistory');
  cy.visit('/users/history');
  cy.wait('@getEmptyHistory');
  cy.contains('No activity recorded yet.').should('be.visible');
  cy.contains('Actions like logins, profile updates, and password changes').should('be.visible');
});

it('should prompt to log in again when session is expired (401)', () => {
  cy.intercept('GET', '**/api/users/activity-history*', {
    statusCode: 401
  }).as('getAuthError');
  cy.visit('/users/history');
  cy.wait('@getAuthError');
  cy.contains('Your session has expired. Please log in again.').should('be.visible');
});

it('should successfully retry fetching data after a failure', () => {
  cy.intercept('GET', '**/api/users/activity-history*', {
    statusCode: 500,
  }).as('getHistoryFail');

  cy.visit('/users/history');
  cy.wait('@getHistoryFail');
  
  cy.contains('Failed to load activity history').should('be.visible');

  cy.intercept('GET', '**/api/users/activity-history*', {
    delay: 1000,
    statusCode: 200,
    body: {
      status: "success",
      data: [{
        id: 99,
        action: 'USER_PASSWORD_RESET',
        description: 'Password changed via settings',
        performedAt: new Date().toISOString(),
        status: 'ok'
      }]
    }
  }).as('getHistoryRetry');

//try again button click
  cy.get('button').contains('Try again').click();


  cy.get('.animate-pulse').should('exist'); 
  
  cy.wait('@getHistoryRetry');

  // Verify the new data is rendered
  cy.contains('Password Reset').should('be.visible');
  cy.contains('Password changed via settings').should('be.visible');
  cy.contains('Failed to load activity history').should('not.exist');
});


});