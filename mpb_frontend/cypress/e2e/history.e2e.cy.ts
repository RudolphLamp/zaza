

describe('Activity History Page', () => {
  beforeEach(() =>{
  window.localStorage.setItem('accessToken', 'valid-mock-token');});

  it('should load the activity history page successfully', () => {
    cy.visit('/users/history');
    cy.contains('h1', 'Activity');
  });

});