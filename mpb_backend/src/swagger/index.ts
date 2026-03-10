import userSwagger from "../user/swagger";
import accountsSwagger from "../Accounts/swagger";
import servicesSwagger from "../Services/swagger";
import dispatchSwagger from "../Dispatch/swagger";
import fieldOpsSwagger from "../FieldOps/swagger";

const modules = [
  userSwagger,
  accountsSwagger,
  servicesSwagger,
  dispatchSwagger,
  fieldOpsSwagger
];

const mergedPaths = Object.assign({}, ...modules.map((module) => module.paths || {}));
const mergedSchemas = Object.assign(
  {},
  ...modules.map(
    (module) =>
      (module as { components?: { schemas?: Record<string, unknown> } }).components?.schemas ||
      {}
  )
);
const mergedTags = modules.flatMap((module) => (module as { tags?: unknown[] }).tags || []);

const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Backend API",
    version: "1.0.0",
    description: "API documentation for backend services"
  },
  servers: [
    {
      url: "http://localhost:3001",
      description: "Local server"
    }
  ],
  paths: mergedPaths,
  components: {
    schemas: mergedSchemas
  },
  tags: mergedTags
};

export default swaggerDocument;
