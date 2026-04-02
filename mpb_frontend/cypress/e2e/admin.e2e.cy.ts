describe('Test Admin Page', () => {
  beforeEach(() => {
    const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001";

    cy.session('adminSession', () =>{
      cy.request({
        method: 'POST',
        url: `${API_BASE_URL}/api/users/login`,
        body:{
          email: "admin@misp.co.za",
          password: Cypress.env('ADMIN_PASSWORD')
        }
      }).then((res) => {
        window.localStorage.setItem("accessToken", res.body.accessToken);
        window.localStorage.setItem("refreshToken", res.body.refreshToken);
        window.localStorage.setItem("user", JSON.stringify(res.body.user));
        window.localStorage.setItem("roles", JSON.stringify(res.body.roles || []));
      })
    }, {
      validate() {
          expect(window.localStorage.getItem("accessToken")).to.not.be.null;
          expect(window.localStorage.getItem("refreshToken")).to.not.be.null;
          expect(window.localStorage.getItem("user")).to.not.be.null;
          expect(window.localStorage.getItem("roles")).to.not.be.null;
      }
    })

    cy.visit('/users/admin');
  })

  it('Check that all users can be seen', () => {
    // Intercept the admin list API call
    cy.intercept('GET', '/api/users/admin/list').as('getAdminUsers');
    cy.visit('/users/admin');
    cy.wait('@getAdminUsers');
 
    // The page heading should be visible
    cy.contains('h1', 'User and Role Management').should('be.visible');
    cy.contains('Registered Users').should('be.visible');
 
    // The user count should be displayed
    cy.contains(/Showing \d+ of \d+ users/).should('be.visible');
 
    // The table headers should all be present
    cy.contains('th', 'Name').should('be.visible');
    cy.contains('th', 'Email').should('be.visible');
    cy.contains('th', 'User / SA ID').should('be.visible');
    cy.contains('th', 'Role').should('be.visible');
    cy.contains('th', 'Status').scrollIntoView().should('be.visible');
    cy.contains('th', 'Created').scrollIntoView().should('be.visible');
    cy.contains('th', 'Last Login').scrollIntoView().should('be.visible');
    cy.contains('th', 'Actions').scrollIntoView().should('be.visible');
 
    // At least one user row should be visible
    cy.get('table tbody tr').should('have.length.greaterThan', 0);
 
    // Verify a known user is displayed
    cy.contains('td', 'Admin User').scrollIntoView().should('be.visible');
    cy.contains('td', 'admin@misp.co.za').should('be.visible');
  });

  it('Check that users can be filtered by status', () => {
    // Filter by "Suspended"
    cy.get('select, [role="combobox"]').contains('All Statuses').parent().select('Suspended');
 
    // Only suspended users should be visible
    cy.get('table tbody tr').each(($row) => {
      cy.wrap($row).contains('Suspended').should('exist');
    });
 
    // Reset to all statuses
    cy.get('select, [role="combobox"]').contains('All Statuses').parent().select('All Statuses');
    cy.contains(/Showing \d+ of \d+ users/).should('be.visible');
 
    // Filter by "Active"
    cy.get('select, [role="combobox"]').contains('All Statuses').parent().select('Active');
 
    cy.get('table tbody tr').each(($row) => {
      cy.wrap($row).contains('Active').should('exist');
    });
  });

  it('Check that users can be filtered by role', () => {
    // Filter by "Admin"
    cy.get('select, [role="combobox"]').contains('All Roles').parent().select('Admin');
 
    cy.get('table tbody tr').each(($row) => {
      cy.wrap($row).contains('Admin').should('exist');
    });
 
    // Reset and filter by "Artisan"
    cy.get('select, [role="combobox"]').contains('All Roles').parent().select('Artisan');
 
    cy.get('table tbody tr').each(($row) => {
      cy.wrap($row).contains('Artisan').should('exist');
    });
 
    // Reset to all roles
    cy.get('select, [role="combobox"]').contains('All Roles').parent().select('All Roles');
    cy.contains(/Showing \d+ of \d+ users/).should('be.visible');
  });
  
  it('Check that users can be sorted', () => {
    // Default sort is Created (Newest)
    cy.contains('Created (Newest)').should('be.visible');
 
    // Change sort to Created (Oldest)
    cy.get('select, [role="combobox"]').contains('Created (Newest)').parent().select('Created (Oldest)');
 
    // The table should still be visible with rows after sorting
    cy.get('table tbody tr').should('have.length.greaterThan', 0);
  });

  it('Check that users can be searched for', () => {
    // Search by name
    cy.get('input[placeholder*="Search"]').type('John');
    cy.contains('John Smith').should('be.visible');
    cy.contains('tr','Admin User').should('not.exist');
 
    // Clear and search by email
    cy.get('input[placeholder*="Search"]').clear().type('admin@misp.co.za');
    cy.contains('admin@misp.co.za').should('be.visible');
    cy.contains('John Smith').should('not.exist');
 
    // Clear and search by SA ID
    cy.get('input[placeholder*="Search"]').clear().type('7811125001089');
    cy.contains('7811125001089').should('be.visible');
 
    // Clear search - all users should return
    cy.get('input[placeholder*="Search"]').clear();
    cy.contains(/Showing \d+ of \d+ users/).should('be.visible');
  });

  it("Check that a user's status can be changed", () => {
    cy.intercept('PATCH', '/api/users/admin/*/status').as('updateStatus');
 
    // Find John Smith who is Suspended and click Activate
    cy.contains('tr', 'John Smith').within(() => {
      cy.contains('button', 'Activate').click();
    });

    cy.contains('Confirm Admin Action').should('be.visible');
    cy.contains('button', 'Confirm').click();
 
    cy.wait('@updateStatus').its('response.statusCode').should('eq', 200);
 
    // John Smith's status should now show Active
    cy.contains('tr', 'John Smith').within(() => {
      cy.contains('Active').should('be.visible');
      cy.contains('button', 'Suspend').should('be.visible');
    });
 
    // Now suspend them again to restore state
    cy.contains('tr', 'John Smith').within(() => {
      cy.contains('button', 'Suspend').click();

    });

    cy.contains('Confirm Admin Action').should('be.visible');
    cy.contains('button', 'Confirm').click();

    cy.wait('@updateStatus').its('response.statusCode').should('eq', 200);
 
    cy.contains('tr', 'John Smith').within(() => {
      cy.contains('Suspended').should('be.visible');
      cy.contains('button', 'Activate').should('be.visible');
    });
  });

  it("Check that a user's role can be changed", () => {
    cy.intercept('PATCH', '/api/users/admin/*/role').as('updateRole');
 
    // Change Thabo Dlamini's role from Worker to Resident
    cy.contains('tr', 'Thabo Dlamini').within(() => {
      cy.get('select, [role="combobox"]').select('Resident');
      cy.contains('button', 'Change Role').click();
    });
    
    cy.contains('Confirm Admin Action').should('be.visible');
    cy.contains('button', 'Confirm').click();

    cy.wait('@updateRole').its('response.statusCode').should('eq', 200);
 
    // Verify the role updated in the table
    cy.contains('tr', 'Thabo Dlamini').within(() => {
      cy.contains('span', 'Resident').scrollIntoView().should('be.visible');
    });
 
    // Restore original role
    cy.contains('tr', 'Thabo Dlamini').within(() => {
      cy.get('select, [role="combobox"]').select('Worker');
      cy.contains('button', 'Change Role').click();
    });

    cy.contains('Confirm Admin Action').should('be.visible');
    cy.contains('button', 'Confirm').click();
    
 
    cy.wait('@updateRole').its('response.statusCode').should('eq', 200);
  });
  
  it("Check that a user's details can be viewed", () => {
    // Click View Details for John Smith
    cy.contains('tr', 'John Smith').within(() => {
      cy.contains('button', 'View Details').click();
    });
 
    // Modal should appear
    cy.contains('User Details').should('be.visible');
 
    // Verify all fields are displayed correctly
    cy.contains('Name:').parent().should('contain', 'John Smith');
    cy.contains('Email:').parent().should('contain', 'jsmith@pretoria.gov.za');
    cy.contains('User ID:').parent().should('contain', '7811125001089');
    cy.contains('South African ID:').parent().should('contain', '7811125001089');
    cy.contains('Role:').parent().should('contain', 'Artisan');
    cy.contains('Status:').parent().should('contain', 'Suspended');
    cy.contains('Created:').parent().should('contain', '4/2/2026');
    cy.contains('Last Login:').parent().should('contain', 'Never');
 
    // Close the modal
    cy.contains('button', 'Close').click();
 
    // Modal should be dismissed
    cy.contains('User Details').should('not.exist');
  });
})