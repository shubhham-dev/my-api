// ─────────────────────────────────────────
//  Swagger / OpenAPI 3.0 Config
// ─────────────────────────────────────────
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'E-Commerce API',
      version: '1.0.0',
      description: 'E-Commerce REST API — Auth, Product Management, Cart & Orders',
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
                    id: { type: 'string', example: '1' },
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
                product: { $ref: '#/components/schemas/Product' },
              },
            },
          },
        },
        AddToCartInput: {
          type: 'object',
          required: ['productId'],
          properties: {
            productId: { type: 'integer', example: 1 },
            quantity:  { type: 'integer', example: 2, default: 1 },
          },
        },
        UpdateCartQuantityInput: {
          type: 'object',
          required: ['quantity'],
          properties: {
            quantity: { type: 'integer', minimum: 1, example: 3 },
          },
        },
        CartItem: {
          type: 'object',
          properties: {
            id:        { type: 'integer', example: 1 },
            productId: { type: 'string',  example: '1' },
            quantity:  { type: 'integer', example: 2 },
            name:      { type: 'string',  example: 'Classic T-Shirt' },
            price:     { type: 'number',  example: 29.99 },
            category:  { type: 'string',  example: 'clothing' },
            imageUrl:  { type: 'string',  example: 'https://example.com/tshirt.jpg' },
            subtotal:  { type: 'number',  example: 59.98 },
            addedAt:   { type: 'string',  format: 'date-time' },
            updatedAt: { type: 'string',  format: 'date-time' },
          },
        },
        CartItemResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string',  example: 'Item added to cart' },
            data: {
              type: 'object',
              properties: {
                item: { $ref: '#/components/schemas/CartItem' },
              },
            },
          },
        },
        CartResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: {
              type: 'object',
              properties: {
                items:       { type: 'array', items: { $ref: '#/components/schemas/CartItem' } },
                totalAmount: { type: 'number',  example: 89.97 },
                count:       { type: 'integer', example: 3 },
              },
            },
          },
        },
        CreateOrderInput: {
          type: 'object',
          required: ['address'],
          properties: {
            address: { type: 'string', example: '123 Main St, Springfield, USA' },
          },
        },
        UpdateOrderStatusInput: {
          type: 'object',
          required: ['status'],
          properties: {
            status: {
              type: 'string',
              enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
              example: 'shipped',
            },
          },
        },
        OrderItem: {
          type: 'object',
          properties: {
            id:        { type: 'integer', example: 1 },
            productId: { type: 'string',  example: '3', nullable: true },
            quantity:  { type: 'integer', example: 2 },
            price:     { type: 'number',  example: 29.99 },
            name:      { type: 'string',  example: 'Classic T-Shirt' },
            subtotal:  { type: 'number',  example: 59.98 },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id:        { type: 'string',  example: '1' },
            userId:    { type: 'string',  example: '4' },
            status:    { type: 'string',  enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], example: 'pending' },
            total:     { type: 'number',  example: 89.97 },
            address:   { type: 'string',  example: '123 Main St, Springfield, USA' },
            items:     { type: 'array',   items: { $ref: '#/components/schemas/OrderItem' } },
            itemCount: { type: 'integer', example: 2 },
            createdAt: { type: 'string',  format: 'date-time' },
            updatedAt: { type: 'string',  format: 'date-time' },
          },
        },
        OrderResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string',  example: 'Order placed successfully' },
            data: {
              type: 'object',
              properties: {
                order: { $ref: '#/components/schemas/Order' },
              },
            },
          },
        },
        OrderListResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            results: { type: 'integer', example: 3 },
            data: {
              type: 'object',
              properties: {
                orders: { type: 'array', items: { $ref: '#/components/schemas/Order' } },
              },
            },
          },
        },
      },
    },
  },
  // Scan both .ts (dev) and .js (compiled) route files
  apis: ['./src/routes/*.ts', './src/routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

const setupSwagger = (app: Express): void => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'E-Commerce API Docs',
    swaggerOptions: { persistAuthorization: true },
  }));

  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
};

export default setupSwagger;
