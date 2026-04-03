import { use } from "chai";

describe('OTP Verification Flows', () => {
  const userEmail = 'u23677411@tuks.co.za';
  beforeEach(() => {
    cy.window().then((wind) => {
      wind.localStorage.setItem("userEmail", userEmail);
    });

    cy.intercept("POST",'**/api/users/verify-otp', {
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
  });

  it("Successfully verifies user and sends them to login page", () => {
    // Wait for the initial request to finish so it doesn't interrupt us
    cy.wait('@autoRequestOtp');

    // Intercept the verification request to mock success
    cy.intercept('POST', '**/api/users/verify-otp', {
      statusCode: 200,
      body: { message: "Verified" }
    }).as('verifyOtp');

    // type OTP into field elements
    const otpCode = "123098";
    cy.get('.otp-input').each(($el, index) => {
      cy.wrap($el).type(otpCode[index]);
    });

    // Click Verify
    cy.contains('button', 'Verify Code').click();

    // Verify the API was called with the OTP
    cy.wait('@verifyOtp').its('request.body').should('deep.equal', {
      email: userEmail,
      otp: otpCode,
      type: "REGISTRATION"
    });

    // Verify success and redirect
    cy.contains('OTP verified successfully. Redirecting to login...').should('be.visible');
    
    // wait for the URL change then assert
    cy.url({ timeout: 2000 }).should('include', '/users/login');
  });

})