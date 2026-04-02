describe('Reset Password Flows', () => {
  
  beforeEach(() => {
    cy.visit("/users/reset-password");
  })

  it('Resets a Users passwords successfully', () => {
    // valid user id (Sarah Mbeki)
    let validId = "9001015001081";
    let newPassword = "StrongP@ssword1"

    // verify we're on the right page
    cy.contains("div", "Account Recovery");

    // get the input and type a real
    cy.get('input[type="text"]').type(validId, {delay: 100});
    // assert the text is actually inside
    cy.get('input[type="text"]').should("have.value", validId);

    // click the submit button...
    cy.contains("Verify ID").click();

    // since this is a successful one, should go to confirm pass
    cy.url().should("include", "/confirm-new-pass");

    // enter the new password inside input
    cy.get('input[data-passIndex="first"]').type(newPassword, {delay: 100});
    
    // confirm
    cy.get('input[data-passIndex="second"]').type(newPassword, {delay: 100});

    // submit 
    cy.get('button[type="submit"]').click();

    // check that success jawn
    cy.contains("Redirecting you to login...");

    cy.url().should("include", "/login");
  })

  it('Attempts to reset the password of an non-existent id', () =>{
    let validId = "9001015001082";
    
     // verify we're on the right page
    cy.contains("div", "Account Recovery");

    // get the input and type a real
    cy.get('input[type="text"]').type(validId, {delay: 100});
    // assert the text is actually inside
    cy.get('input[type="text"]').should("have.value", validId);

    // click the submit button...
    cy.contains("Verify ID").click();

    // should show error output
    cy.get('p[id="error-display"]').should("contain", "ID not found. Please check your ID number and try again.");
  })

  // it('Attempts to reset the password of an invalid id', () =>{

  // })

  // it('Make excessive requests to reset the database', () =>{
    
  // })

})