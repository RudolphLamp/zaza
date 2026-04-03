/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
// declare global {
//   namespace Cypress {
//     interface Chainable {
//       login(email: string, password: string): Chainable<void>
//       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
//     }
//   }
// }

declare global {
  namespace Cypress {
    interface Chainable {
      visitUserLoginWithRecaptchaStub(): Chainable<void>;
    }
  }
}

Cypress.Commands.add("visitUserLoginWithRecaptchaStub", () => {
  cy.visit("/users/login", {
    onBeforeLoad(win) {
      const fakeToken = "cypress-recaptcha-token";
      let renderCallback: ((token: string) => void) | undefined;
      const emitToken = () => {
        if (renderCallback) {
          win.setTimeout(() => renderCallback?.(fakeToken), 0);
        }
      };

      const grecaptchaStub = {
        ready(callback: () => void) {
          if (typeof callback === "function") callback();
        },
        render(_container: unknown, options?: { callback?: (token: string) => void }) {
          renderCallback = options?.callback;
          emitToken();
          return 1;
        },
        reset() {
          emitToken();
          return true;
        },
        getResponse() {
          return fakeToken;
        },
        execute() {
          return Promise.resolve(fakeToken);
        },
      };

      Object.defineProperty(win, "grecaptcha", {
        configurable: true,
        value: grecaptchaStub,
      });

      (win as Window & { ___grecaptcha_cfg?: Record<string, unknown> }).___grecaptcha_cfg =
        (win as Window & { ___grecaptcha_cfg?: Record<string, unknown> }).___grecaptcha_cfg || {};
    },
  });
});

export {};
