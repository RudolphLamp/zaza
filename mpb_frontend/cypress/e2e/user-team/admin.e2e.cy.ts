type AdminApiUser = {
  south_african_id: string;
  first_name: string;
  last_name: string;
  email: string;
  roles: string[];
  account_status: string;
  created_at: string | null;
  last_login_at: string | null;
};

const seedUsers: AdminApiUser[] = [
  {
    south_african_id: "9503155001084",
    first_name: "Admin",
    last_name: "User",
    email: "admin@misp.co.za",
    roles: ["Admin"],
    account_status: "active",
    created_at: "2026-03-30T08:00:00.000Z",
    last_login_at: "2026-04-03T08:00:00.000Z",
  },
  {
    south_african_id: "7811125001089",
    first_name: "John",
    last_name: "Smith",
    email: "jsmith@pretoria.gov.za",
    roles: ["Artisan"],
    account_status: "suspended",
    created_at: "2026-04-02T00:00:00.000Z",
    last_login_at: null,
  },
  {
    south_african_id: "8401015001087",
    first_name: "Thabo",
    last_name: "Dlamini",
    email: "tdlamini@pretoria.gov.za",
    roles: ["Worker"],
    account_status: "active",
    created_at: "2026-03-28T00:00:00.000Z",
    last_login_at: "2026-04-02T07:30:00.000Z",
  },
];

describe("Test Admin Page", () => {
  const adminPassword = Cypress.env("ADMIN_PASSWORD") || "StrongP@ss1";
  let users: AdminApiUser[];

  beforeEach(() => {
    cy.session(
      "adminSession",
      () => {
        cy.intercept("POST", "**/api/users/login", (req) => {
          if (Object.prototype.hasOwnProperty.call(req.body, "recaptchaToken")) {
            expect(req.body.recaptchaToken).to.equal("cypress-recaptcha-token");
          }
          req.reply({
            statusCode: 200,
            body: {
              accessToken: "mock-admin-access-token",
              refreshToken: "mock-admin-refresh-token",
              user: {
                south_african_id: "9503155001084",
                first_name: "Admin",
                last_name: "User",
                email: "admin@misp.co.za",
              },
              roles: ["Admin"],
            },
          });
        }).as("adminLogin");

        cy.visitUserLoginWithRecaptchaStub();
        cy.get('input[type="email"]').type("admin@misp.co.za");
        cy.get('input[placeholder="************"]').type(adminPassword);
        cy.contains("button", "Sign in").click();
        cy.wait("@adminLogin");
        cy.url().should("include", "/dashboard");
      },
      {
        validate() {
          expect(window.localStorage.getItem("accessToken")).to.not.be.null;
          expect(window.localStorage.getItem("refreshToken")).to.not.be.null;
          expect(window.localStorage.getItem("user")).to.not.be.null;
          expect(window.localStorage.getItem("roles")).to.not.be.null;
        },
      },
    );

    users = seedUsers.map((user) => ({ ...user, roles: [...user.roles] }));

    cy.intercept("GET", "**/api/users/admin/list", (req) => {
      req.reply({
        statusCode: 200,
        body: { users },
      });
    }).as("getAdminUsers");

    cy.intercept("PATCH", "**/api/users/admin/*/status", (req) => {
      const match = req.url.match(/\/api\/users\/admin\/([^/]+)\/status/);
      const userId = match?.[1];
      const nextStatus = String(req.body?.status || "").toLowerCase();
      const target = users.find((user) => user.south_african_id === userId);

      if (!target) {
        req.reply({ statusCode: 404, body: { error: "User not found." } });
        return;
      }

      target.account_status = nextStatus || target.account_status;
      req.reply({ statusCode: 200, body: { message: "User status updated successfully." } });
    }).as("updateStatus");

    cy.intercept("PATCH", "**/api/users/admin/*/role", (req) => {
      const match = req.url.match(/\/api\/users\/admin\/([^/]+)\/role/);
      const userId = match?.[1];
      const nextRole = String(req.body?.role || "").trim();
      const target = users.find((user) => user.south_african_id === userId);

      if (!target) {
        req.reply({ statusCode: 404, body: { error: "User not found." } });
        return;
      }

      if (nextRole) {
        target.roles = [nextRole];
      }
      req.reply({ statusCode: 200, body: { message: "User role updated successfully." } });
    }).as("updateRole");

    cy.visit("/users/admin");
    cy.wait("@getAdminUsers");
  });

  it("Check that all users can be seen", () => {
    cy.contains("h1", "User and Role Management").should("be.visible");
    cy.contains("Registered Users").should("be.visible");
    cy.contains(/Showing \d+ of \d+ users/).should("be.visible");
    cy.contains("th", "Name").should("be.visible");
    cy.contains("th", "Email").should("be.visible");
    cy.contains("th", "User / SA ID").should("be.visible");
    cy.contains("th", "Role").should("be.visible");
    cy.contains("th", "Status").scrollIntoView().should("be.visible");
    cy.contains("th", "Created").scrollIntoView().should("be.visible");
    cy.contains("th", "Last Login").scrollIntoView().should("be.visible");
    cy.contains("th", "Actions").scrollIntoView().should("be.visible");
    cy.get("table tbody tr").should("have.length.greaterThan", 0);
    cy.contains("td", "Admin User").scrollIntoView().should("be.visible");
    cy.contains("td", "admin@misp.co.za").should("be.visible");
  });

  it("Check that users can be filtered by status", () => {
    cy.get("select, [role='combobox']").contains("All Statuses").parent().select("Suspended");
    cy.get("table tbody tr").each(($row) => {
      cy.wrap($row).contains("Suspended").should("exist");
    });

    cy.get("select, [role='combobox']").contains("All Statuses").parent().select("All Statuses");
    cy.contains(/Showing \d+ of \d+ users/).should("be.visible");

    cy.get("select, [role='combobox']").contains("All Statuses").parent().select("Active");
    cy.get("table tbody tr").each(($row) => {
      cy.wrap($row).contains("Active").should("exist");
    });
  });

  it("Check that users can be filtered by role", () => {
    cy.get("select, [role='combobox']").contains("All Roles").parent().select("Admin");
    cy.get("table tbody tr").each(($row) => {
      cy.wrap($row).contains("Admin").should("exist");
    });

    cy.get("select, [role='combobox']").contains("All Roles").parent().select("Artisan");
    cy.get("table tbody tr").each(($row) => {
      cy.wrap($row).contains("Artisan").should("exist");
    });

    cy.get("select, [role='combobox']").contains("All Roles").parent().select("All Roles");
    cy.contains(/Showing \d+ of \d+ users/).should("be.visible");
  });

  it("Check that users can be sorted", () => {
    cy.contains("Created (Newest)").should("be.visible");
    cy.get("select, [role='combobox']").contains("Created (Newest)").parent().select("Created (Oldest)");
    cy.get("table tbody tr").should("have.length.greaterThan", 0);
  });

  it("Check that users can be searched for", () => {
    cy.get("input[placeholder*='Search']").type("John");
    cy.contains("John Smith").should("be.visible");
    cy.contains("tr", "Admin User").should("not.exist");

    cy.get("input[placeholder*='Search']").clear().type("admin@misp.co.za");
    cy.contains("admin@misp.co.za").should("be.visible");
    cy.contains("John Smith").should("not.exist");

    cy.get("input[placeholder*='Search']").clear().type("7811125001089");
    cy.contains("7811125001089").should("be.visible");

    cy.get("input[placeholder*='Search']").clear();
    cy.contains(/Showing \d+ of \d+ users/).should("be.visible");
  });

  it("Check that a user's status can be changed", () => {
    cy.contains("tr", "John Smith").within(() => {
      cy.contains("button", "Activate").click();
    });

    cy.contains("Confirm Admin Action").should("be.visible");
    cy.contains("button", "Confirm").click();
    cy.wait("@updateStatus").its("response.statusCode").should("eq", 200);
    cy.wait("@getAdminUsers");

    cy.contains("tr", "John Smith").within(() => {
      cy.contains("Active").should("be.visible");
      cy.contains("button", "Suspend").should("be.visible");
    });

    cy.contains("tr", "John Smith").within(() => {
      cy.contains("button", "Suspend").click();
    });

    cy.contains("Confirm Admin Action").should("be.visible");
    cy.contains("button", "Confirm").click();
    cy.wait("@updateStatus").its("response.statusCode").should("eq", 200);
    cy.wait("@getAdminUsers");

    cy.contains("tr", "John Smith").within(() => {
      cy.contains("Suspended").should("be.visible");
      cy.contains("button", "Activate").should("be.visible");
    });
  });

  it("Check that a user's role can be changed", () => {
    cy.contains("tr", "Thabo Dlamini").within(() => {
      cy.get("select, [role='combobox']").select("Resident");
      cy.contains("button", "Change Role").click();
    });

    cy.contains("Confirm Admin Action").should("be.visible");
    cy.contains("button", "Confirm").click();
    cy.wait("@updateRole").its("response.statusCode").should("eq", 200);
    cy.wait("@getAdminUsers");

    cy.contains("tr", "Thabo Dlamini").within(() => {
      cy.contains("span", "Resident").scrollIntoView().should("be.visible");
    });

    cy.contains("tr", "Thabo Dlamini").within(() => {
      cy.get("select, [role='combobox']").select("Worker");
      cy.contains("button", "Change Role").click();
    });

    cy.contains("Confirm Admin Action").should("be.visible");
    cy.contains("button", "Confirm").click();
    cy.wait("@updateRole").its("response.statusCode").should("eq", 200);
  });

  it("Check that a user's details can be viewed", () => {
    cy.contains("tr", "John Smith").within(() => {
      cy.contains("button", "View Details").click();
    });

    cy.contains("User Details").should("be.visible");
    cy.contains("Name:").parent().should("contain", "John Smith");
    cy.contains("Email:").parent().should("contain", "jsmith@pretoria.gov.za");
    cy.contains("User ID:").parent().should("contain", "7811125001089");
    cy.contains("South African ID:").parent().should("contain", "7811125001089");
    cy.contains("Role:").parent().should("contain", "Artisan");
    cy.contains("Status:").parent().should("contain", "Suspended");
    cy.contains("Created:")
      .parent()
      .invoke("text")
      .then((text) => {
        expect(text).to.match(/Created:\s*(4\/2\/2026|2\/4\/2026|2026\/0?4\/0?2|0?2\/0?4\/2026)/);
      });
    cy.contains("Last Login:").parent().should("contain", "Never");

    cy.contains("button", "Close").click();
    cy.contains("User Details").should("not.exist");
  });
});
