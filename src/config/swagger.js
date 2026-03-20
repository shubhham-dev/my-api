// ─────────────────────────────────────────
//  DAY 3 — Swagger / OpenAPI 3.0 Config
// ─────────────────────────────────────────
const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'E-Commerce API',
      version: '1.0.0',
      description: 'E-Commerce REST API — Auth (register, login, profile) & Product Management (CRUD + Search)',
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token: **Bearer &lt;token&gt;**',
        },
      },
      schemas: {
        RegisterInput: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'Jane Doe' },
            email: { type: 'string', format: 'email', example: 'jane@example.com' },
            password: { type: 'string', format: 'password', minLength: 6, example: 'secret123' },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'jane@example.com' },
            password: { type: 'string', format: 'password', example: 'secret123' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'User registered successfully' },
            token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
            data: {
              type: 'object',
              properties: {
                user: {
                  type: 'object',
                  properties: {
                    id: { type: 'string', example: '6601c2f4e4b0a1b2c3d4e5f6' },
                    name: { type: 'string', example: 'Jane Doe' },
                    email: { type: 'string', example: 'jane@example.com' },
                    role: { type: 'string', example: 'user' },
                  },
                },
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            status: { type: 'string', example: 'fail' },
            message: { type: 'string', example: 'Email already registered' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id:          { type: 'string',  example: '1' },
            name:        { type: 'string',  example: 'Classic T-Shirt' },
            description: { type: 'string',  example: 'Soft cotton tee' },
            price:       { type: 'number',  example: 29.99 },
            category:    { type: 'string',  example: 'clothing' },
            stock:       { type: 'integer', example: 150 },
            imageUrl:    { type: 'string',  example: 'https://example.com/tshirt.jpg' },
            createdAt:   { type: 'string',  format: 'date-time' },
            updatedAt:   { type: 'string',  format: 'date-time' },
          },
        },
        ProductInput: {
          type: 'object',
          required: ['name', 'price'],
          properties: {
            name:        { type: 'string',  example: 'Classic T-Shirt' },
            description: { type: 'string',  example: 'Soft cotton tee' },
            price:       { type: 'number',  example: 29.99 },
            category:    { type: 'string',  example: 'clothing' },
            stock:       { type: 'integer', example: 150 },
            imageUrl:    { type: 'string',  example: 'https://example.com/tshirt.jpg' },
          },
        },
        ProductResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string',  example: 'Product created' },
            data: {
              type: 'object',
              properties: {
                product: { '$ref': '#/components/schemas/Product' },
              },
            },
          },
        },
      },
    },
  },
  // Pick up JSDoc @swagger annotations from route files
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

/**
 * Registers the Swagger UI at /api-docs on the given Express app.
 */
const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'E-Commerce Auth API Docs',
    swaggerOptions: { persistAuthorization: true },
  }));

  // Expose raw spec as JSON (useful for client generators)
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
};

module.exports = setupSwagger;
