/**
 * E2E tests for Completed Jobs Flow
 * Requires: npm run dev
 */

describe("Completed Jobs List Page", () => {
  beforeEach(() => {
    cy.visit("/fieldops/completed-jobs");
  });

  it("renders all three job cards", () => {
    cy.contains("Fix Leaking Pipe").should("exist");
    cy.contains("Fix Power Cable").should("exist");
    cy.contains("Road Maintenance").should("exist");
  });

  it("cards show Status: Completed and More info", () => {
    cy.contains("Status: Completed").should("exist");
    cy.contains("More info").should("exist");
  });

  it("WO-1 links to the correct detail page", () => {
    cy.get('a[href*="completed-jobs-more-info/WO-1"]').should("exist");
  });
});

describe("Completed Job Detail Page (WO-1)", () => {
  beforeEach(() => {
    cy.visit("/fieldops/completed-jobs/completed-jobs-more-info/WO-1");
  });

  it("shows job heading and title", () => {
    cy.contains("Job Information").should("exist");
    cy.contains("Potholes Fixed").should("exist");
  });

  it("shows assigned and completed dates", () => {
    cy.contains("16 Jan 2026").should("exist");
    cy.contains("20 Jan 2026").should("exist");
  });

  it("shows equipment list", () => {
    cy.contains("Jackhammer").should("exist");
    cy.contains("Asphalt Paver").should("exist");
    cy.contains("Compactor").should("exist");
    cy.contains("Truck").should("exist");
  });

  it("shows evidence and upload button", () => {
    cy.contains("Before photo").should("exist");
    cy.contains("After photo").should("exist");
    cy.contains("Upload More Evidence").should("exist");
  });

  it("back link goes to completed jobs", () => {
    cy.get('a[href="/fieldops/completed-jobs"]').should("exist");
  });
});
