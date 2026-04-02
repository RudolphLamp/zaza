describe('template spec', () => {
  beforeEach(() => {

    cy.session('adminSession', () => {
      const API_BASE_URL =
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:3001";
      cy.request({
        method: 'POST',
        url: `${API_BASE_URL}/api/users/login`,
        body: {
          username: 'admin@misp.co.za',
          password: Cypress.env('ADMIN_PASSWORD'),
        },
      }).then((res) => {
        window.localStorage.setItem('accessToken', res.body.accessToken);
        window.localStorage.setItem('refreshToken', res.body.refreshToken);
        window.localStorage.setItem('user', JSON.stringify(res.body.user));
        window.localStorage.setItem('roles', JSON.stringify(res.body.roles || []));
      });
    }, {
      validate() {
        expect(window.localStorage.getItem('accessToken')).to.not.be.null;
        expect(window.localStorage.getItem('refreshToken')).to.not.be.null;
        expect(window.localStorage.getItem('user')).to.not.be.null;
        expect(window.localStorage.getItem('roles')).to.not.be.null;
      }
    });
 
    cy.visit('/users/history');
  });

  it('Check that the activity history page loads correctly', () => {
    cy.intercept('GET', '/api/users/activity-history*').as('getActivity');
    cy.visit('/users/history');
    cy.wait('@getActivity');
 
    // Page heading
    cy.contains('h1', 'Activity').should('be.visible');
 
    // Section heading and subtitle
    cy.contains('Activity History').should('be.visible');
    cy.contains('This history focuses on user account actions').should('be.visible');
 
    // Column headers should be visible
    cy.contains('Action').should('be.visible');
    cy.contains('Description').should('be.visible');
    cy.contains('Performed At').should('be.visible');
  });

  it('Check that activity items are displayed', () => {
    cy.intercept('GET', '/api/users/activity-history*').as('getActivity');
    cy.visit('/users/history');
    cy.wait('@getActivity');
 
    // At least one activity row should be rendered
    cy.get('[class*="grid"]').not('[class*="hidden"]').should('have.length.greaterThan', 0);
 
    // Known activity entries from the admin session should be visible
    cy.contains('Login').should('be.visible');
    cy.contains('User logged in').should('be.visible');
  });

  it('Check that activity items display the correct fields', () => {
    cy.intercept('GET', '/api/users/activity-history*').as('getActivity');
    cy.visit('/users/history');
    cy.wait('@getActivity');
 
    // Each row should show: action label, description, actor badge, status badge, timestamp
    cy.contains('Login').parents('[class*="grid"]').within(() => {
      // Action label
      cy.contains('Login').should('be.visible');
 
      // Description
      cy.contains('User logged in').should('be.visible');
 
      // Actor badge
      cy.contains('Actor: Admin User').should('be.visible');
 
      // Status badge - OK Success
      cy.contains('OK Success').should('be.visible');
 
      // Timestamp should be present and formatted
      cy.contains(/\d{2} \w{3} \d{4}/).should('be.visible');
    });
  });

  it('Check that action icons are rendered for each activity row', () => {
    cy.intercept('GET', '/api/users/activity-history*').as('getActivity');
    cy.visit('/users/history');
    cy.wait('@getActivity');
 
    // Every activity row should have an icon badge (dark circle with SVG)
    cy.get('[class*="rounded-full"][class*="bg-"]').should('have.length.greaterThan', 0);
    cy.get('[class*="rounded-full"][class*="bg-"] svg').should('have.length.greaterThan', 0);
  });

  it('Check that admin-related actions are shown with correct labels', () => {
    cy.intercept('GET', '/api/users/activity-history*').as('getActivity');
    cy.visit('/users/history');
    cy.wait('@getActivity');
 
    // Role Changed entries should be visible
    cy.contains('Role Changed').should('be.visible');
    cy.contains('User role was changed by an administrator').should('be.visible');
 
    // Status Changed entries should be visible
    cy.contains('Status Changed').should('be.visible');
    cy.contains('User status was changed by an administrator').should('be.visible');
  });

  it('Check the empty state is shown when no activity exists', () => {
    // Intercept and return an empty data array
    cy.intercept('GET', '/api/users/activity-history*', {
      statusCode: 200,
      body: { status: 'success', data: [] },
    }).as('getEmptyActivity');
 
    cy.visit('/users/history');
    cy.wait('@getEmptyActivity');
 
    cy.contains('No activity recorded yet.').should('be.visible');
    cy.contains('Actions like logins, profile updates, and password changes will appear here.').should('be.visible');
  });

  it('Check the error state is shown when the session expires (401)', () => {
    cy.intercept('GET', '/api/users/activity-history*', {
      statusCode: 401,
      body: { error: 'Unauthorized' },
    }).as('getActivityUnauthorized');
 
    cy.visit('/users/history');
    cy.wait('@getActivityUnauthorized');
 
    cy.contains('Your session has expired. Please log in again.').should('be.visible');
  });

  it('Check that clicking "Try again" retries the API call', () => {
    // First call fails
    cy.intercept('GET', '/api/users/activity-history*', {
      statusCode: 500,
      body: { error: 'Internal server error' },
    }).as('getActivityFail');
 
    cy.visit('/users/history');
    cy.wait('@getActivityFail');
 
    cy.contains('Failed to load activity history. Please try again later.').should('be.visible');
 
    // Second call succeeds
    cy.intercept('GET', '/api/users/activity-history*', {
      statusCode: 200,
      body: {
        status: 'success',
        data: [
          {
            id: 1,
            action: 'USER_LOGIN',
            description: 'User logged in',
            performedAt: new Date().toISOString(),
            actor: 'Admin User',
            status: 'ok',
          },
        ],
      },
    }).as('getActivityRetry');
 
    cy.contains('button', 'Try again').click();
    cy.wait('@getActivityRetry');
 
    // Activity should now be visible
    cy.contains('Login').should('be.visible');
    cy.contains('User logged in').should('be.visible');
  });
})