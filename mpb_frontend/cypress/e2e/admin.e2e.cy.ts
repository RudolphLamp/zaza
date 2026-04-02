describe('Test Admin Page', () => {
  beforeEach(() => {
    cy.session('adminSession', () =>{
      cy.request({
        method: 'POST',
        url: 'api/users/login',
        body:{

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

  it("Check that all users can be seen", () => {
    
  })

  it("Check that users can be filtered by status", () => {})

  it("Check that users can be filtered by role", () => {})
  
  it("Check that users can be sorted", () => {})

  it("Check that users can be searched for", () => {})

  it("Check that a user's status can be changed", () => {})

  it("Check that a user's role can be changed", () => {})

  it("Check that a user's details can be viewed", () => {})
})