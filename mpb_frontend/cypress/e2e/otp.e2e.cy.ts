import { use } from "chai";

describe('OTP Verification Flows', () => {
  const userEmail = 'u23677411@tuks.co.za';
  beforeEach(() => {
    window.localStorage.setItem("userEmail", userEmail);
    cy.intercept("POST",'**/api/users/request-otp', {
      statusCode: 200,
      body: { 
        message: "OTP sent successfully",
        expiresIn: 300
      }
    }).as("autoRequestOTP");

    cy.visit("users/otp", {
      onBeforeLoad(wind) {
          wind.localStorage.setItem("userEmail", userEmail);
      },
    });
  });

  it('Auto Request OTP on page load and checks localStorage has been clear', () => {
    // Verify Auto API call
    cy.wait('@autoRequestOTP').its('request.body').should('deep.equal', {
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
    // Wait for the initial request
    cy.wait('@autoRequestOTP');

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

  it("Displays error on invalid OTP", () => {
    cy.wait('@autoRequestOTP');

    // Intercept and force a failure response
    cy.intercept('POST', '**/api/users/verify-otp', {
      statusCode: 400,
      body: { error: "Invalid or expired OTP" }
    }).as('verifyOtpFail');

    // Type an invalid OTP
    const invalidOtp = "000000";
    cy.get('.otp-input').each(($el, index) => {
      cy.wrap($el).type(invalidOtp[index]);
    });

    cy.contains('button', 'Verify Code').click();
    cy.wait('@verifyOtpFail');

    // Assert the error is displayed securely on screen
    cy.contains('Invalid or expired OTP').should('be.visible');
  });

  it("Checks manual OTP request", () => {
    cy.wait('@autoRequestOTP');

    // Intercept the manual request
    cy.intercept('POST', '**/api/users/request-otp', {
      statusCode: 200,
      body: { 
        message: "OTP sent successfully",
        expiresIn: 300
      }
    }).as('manualRequestOtp');

    // Click Resend
    cy.contains('button', 'Resend Now').click();
    cy.wait('@manualRequestOtp');

    // Verify success
    cy.contains('A new OTP has been sent to your email.').should('be.visible');
  });

  it("Displays error if localStorage did not contain email", () => {
    cy.clearLocalStorage();
    cy.visit('/users/otp');

    // Try to click resend
    cy.contains('button', 'Resend Now').click();

    // Verify your custom client-side error logic triggers
    cy.contains('Unable to request OTP. Please register first').should('be.visible');
  })

})