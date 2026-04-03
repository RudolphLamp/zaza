describe('OTP Verification Flows', () => {
  const userEmail = 'u23677411@tuks.co.za';
  beforeEach(() => {
    cy.window().then((wind) => {
      wind.localStorage.setItem("userEmail", userEmail);
    });

    cy.intercept("POST",``, {
      statusCode: 200,
      body: { 
        message: "OTP sent successfully",
        expiresIn: 300
      }
    }).as("autoRequestOTP");

    cy.visit("users/otp");
  });

  it('Auto Request OTP on page load and checks localStorage has been clear', () => {
    // Verify Auto API call
    cy.wait('@autoRequestOtp').its('request.body').should('deep.equal', {
      email: userEmail,
      type: "REGISTRATION"
    });

    // Verify the success message appears
    cy.contains('A new OTP has been sent to your email.').should('be.visible');

    // Verify the email was cleared from local storage (for security)
    cy.window().then((win) => {
      expect(win.localStorage.getItem('userEmail')).to.be.null;
    });
  })

})