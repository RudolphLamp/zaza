### System Architecture

- **Frontend**: Built with [NextJS](https://nextjs.org/) for swift code implementation and the latest and greatest of what modern industry has to offer. Using tailwind-CSS and [DaisyUI](https://daisyui.com/) for quick, tried and tested components that do not disappoint.

- **Backend**: Built with [NodeJs](https://nodejs.org/en) in TypeScript with Express for simple server-side management and modern frameworks such as [SwaggerDocs](https://swagger.io/docs/) that allow for quick testing on endpoints as well as [JestJs](https://jestjs.io/) for CI/CD testing setups. 

- **Database**: Using [PostgreSQL](https://www.postgresql.org/) and [Prisma](https://www.prisma.io/) ORM for our database needs, simplifying and safeguarding our database. The Database is also available locally via a Docker container.

---

## Structural Design

### Domain Model
- The Domain Model illustrates the conceptual entities managed by the Dispatch Team.  
  ![Domain Model|600](images/DomainDiag.drawio.png)

### Database Design 
- [EER Diagram Group](images/Global-erd-final.drawio.pdf)

---

## User Interface Design

### Wireframes (Figma)
- Work order management  
  ![Work Order Wireframe|600](images/WF1.png)
- Logged fault center  
  ![Fault Center Wireframe|600](images/WF2.png)
- Dispatch dashboard  
  ![Dispatch Dashboard Wireframe|600](images/WF3.png)
- Fault map  
  ![Fault Map Wireframe|600](images/WF4.png)

### Designed Elements 
- (Work in progress, no selected colour scheme yet)  
- Dashboard  
  ![Dashboard 1|600](images/Pasted_image_20260304220801.png)  
  ![Dashboard 2|600](images/Pasted_image_20260304220903.png)  
- Logged fault centre  
  ![Logged Fault Centre|600](images/Pasted_image_20260304221021.png)  
- Work order management Overview  
  ![Work Order Management Overview|600](images/MovingUI.gif)  
- Work order management Specific work order  
  ![Work Order Specific 1|600](images/Pasted_image_20260304222332.png)  
  ![Work Order Specific 2|600](images/Pasted_image_20260304222354.png)

---

### State Diagram: Pending to Resolved

  ![State Diagram|600](images/StateDiag.drawio.png)

---

