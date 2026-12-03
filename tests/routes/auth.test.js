jest.mock('../../src/auth/service');
jest.mock('../../src/auth/token');
jest.mock('../../src/common/middleware/authentication');

const request = require('supertest');
const app = require('../../src/app');
const authentication = require('../../src/common/middleware/authentication');
const AppError = require('../../src/common/utils/AppError');
const service = require('../../src/auth/service');

describe("Auth Route's", () => {
  const accessToken = 'secret-access+payload';
  const refreshToken = 'secret-refresh+payload';

  function buildOption(overide = {}) {
    return {
      username: 'random12',
      email: 'example@email.com',
      password: 'randomPass',
      ...overide,
    };
  }

  describe('Register', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 201 when registeration successful', async () => {
      // Arrange
      service.register.mockResolvedValue({
        userId: 'some_uuid',
      });

      // Act
      const res = await request(app)
        .post('/api/auth/register')
        .send(buildOption());

      // Assert
      await expect(res.status).toBe(201);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'Registration successful, check example@email.com to verify',
      });
    });

    test('should throw 400 if invalid username', async () => {
      // Act
      const res = await request(app)
        .post('/api/auth/register')
        .send(buildOption({ username: '1727-kshi' }));

      // Assert
      await expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Username must a string and number only',
      });
    });

    test('should throw 409 if email already registered', async () => {
      // Arrange
      service.register.mockRejectedValue(
        new AppError(409, 'Email already registered')
      );

      // Act
      const res = await request(app)
        .post('/api/auth/register')
        .send(buildOption());

      // Assert
      await expect(res.status).toBe(409);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Email already registered',
      });
    });
  });

  describe('Verify Email', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when verify successful', async () => {
      // Arrange
      service.verifyEmail.mockResolvedValue({
        userId: 'some_uuid',
        username: 'random12',
      });

      // Act
      const res = await request(app).get(
        '/api/auth/verify?token=96e70d810bc4c2d2375dd0e1bfaca289'
      );

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'Your email has verified',
      });
    });

    test('should throw 400 if no token', async () => {
      // Act
      const res = await request(app).get('/api/auth/verify?token=');

      // Assert
      await expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Token is required',
      });
    });

    test('should throw 400 if token expired', async () => {
      // Arrange
      service.verifyEmail.mockRejectedValue(
        new AppError(400, 'Invalid or expired token')
      );

      // Act
      const res = await request(app).get(
        '/api/auth/verify?token=96e70d810bc4c2d2375dd0e1bfaca289'
      );

      // Assert
      await expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Invalid or expired token',
      });
    });
  });

  describe('Resend Verify Email', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when resend verify success', async () => {
      // Arrange
      service.resendVerification.mockResolvedValue({
        userId: 'some_uuid',
        message: 'Verification email has been resent',
      });

      // Act
      const res = await request(app)
        .post('/api/auth/re-verify')
        .send(buildOption());

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'Verification email has been resent',
      });
    });

    test('should throw 404 if user not registered', async () => {
      // Arrange
      service.resendVerification.mockRejectedValue(
        new AppError(404, 'Username or email not registered')
      );

      // Act
      const res = await request(app)
        .post('/api/auth/re-verify')
        .send(buildOption());

      // Assert
      await expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Username or email not registered',
      });
    });
  });

  describe('Login', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when successful login', async () => {
      // Arrange
      service.login.mockResolvedValue({
        userId: 'some_uuid',
        accessToken: 'secret-access+payload',
        refreshToken: 'secret-refresh+payload',
      });

      // Act
      const input = buildOption();
      delete input.email;
      const res = await request(app).post('/api/auth/login').send(input);

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'Login successful, welcome random12',
        data: {
          accessToken: 'secret-access+payload',
          refreshToken: 'secret-refresh+payload',
        },
      });
    });

    test('should throw 400 if validation fail', async () => {
      // Arrange
      service.login.mockResolvedValue({
        userId: 'some_uuid',
        accessToken,
        refreshToken: 'secret-refresh+payload',
      });

      // Act
      const input = buildOption({ username: 'ajah-1718' });
      delete input.email;
      const res = await request(app).post('/api/auth/login').send(input);

      // Assert
      await expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Username or Email must a string and number only',
      });
    });

    test('should throw 404 if user not found', async () => {
      // Arrange
      service.login.mockRejectedValue(
        new AppError(404, 'Username or email not registered')
      );

      // Act
      const input = buildOption();
      delete input.email;
      const res = await request(app).post('/api/auth/login').send(input);

      // Assert
      await expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Username or email not registered',
      });
    });
  });

  describe('Profil', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when me loaded', async () => {
      // Arrange
      authentication.headers.mockImplementation((req, res, next) => {
        req.user = {
          id: 'some_uuid',
          role: 'other',
          emailVerified: 'some_date',
        };

        next();
      });
      service.getById.mockResolvedValue({
        user: {
          userId: 'some_uuid',
        },
      });

      // Act
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`);

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'User still onboard',
      });
    });

    test('should throw 404 if user not found', async () => {
      // Arrange
      authentication.headers.mockImplementation((req, res, next) => {
        req.user = {
          id: 'some_uuid',
          role: 'other',
          emailVerified: 'some_date',
        };

        next();
      });
      service.getById.mockRejectedValue(new AppError(404, 'User not found'));

      // Act
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`);

      // Assert
      await expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'User not found',
      });
    });
  });

  describe('Refresh', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when access loaded', async () => {
      // Arrange
      authentication.body.mockImplementation((req, res, next) => {
        req.user = {
          id: 'some_uuid',
          role: 'other',
          emailVerified: 'some_date',
        };

        next();
      });
      service.validateRefreshToken.mockResolvedValue({
        username: 'random12',
        accessToken,
      });

      // Act
      const res = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken });

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'New access token generated',
        data: {
          accessToken: 'secret-access+payload',
        },
      });
    });

    test('should throw 404 if user not found', async () => {
      // Arrange
      authentication.body.mockImplementation((req, res, next) => {
        req.user = {
          id: 'some_uuid',
          role: 'other',
          emailVerified: 'some_date',
        };

        next();
      });
      service.validateRefreshToken.mockRejectedValue(
        new AppError(404, 'User not found')
      );

      // Act
      const res = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken });

      // Assert
      await expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'User not found',
      });
    });
  });

  describe('Logout', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when logout', async () => {
      // Arrange
      authentication.headers.mockImplementation((req, res, next) => {
        req.user = {
          id: 'some_uuid',
          role: 'other',
          emailVerified: 'some_date',
        };

        next();
      });
      service.getById.mockResolvedValue();
      service.createToken.mockResolvedValue({
        username: 'random12',
      });

      // Act
      const res = await request(app)
        .get('/api/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`);

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'You has logout',
      });
    });

    test('should throw 404 if user not found', async () => {
      // Arrange
      authentication.headers.mockImplementation((req, res, next) => {
        req.user = {
          id: 'some_uuid',
          role: 'other',
          emailVerified: 'some_date',
        };

        next();
      });
      service.getById.mockRejectedValue(new AppError(404, 'User not found'));

      // Act
      const res = await request(app)
        .get('/api/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`);

      // Assert
      await expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'User not found',
      });
    });
  });

  describe('Forget Pass', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when forget pass', async () => {
      // Arrange
      service.forgotPassword.mockResolvedValue({
        userId: 'some_uuid',
        message: 'Check your email for reset password',
      });

      // Act
      const res = await request(app)
        .post('/api/auth/forgot')
        .send({ username: 'random12' });

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'Check your email for reset password',
      });
    });

    test('should throw 404 if user not found', async () => {
      // Arrange
      service.forgotPassword.mockRejectedValue(
        new AppError(404, 'Username or email not registered')
      );

      // Act
      const res = await request(app)
        .post('/api/auth/forgot')
        .send({ username: 'random12' });

      // Assert
      await expect(res.status).toBe(404);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Username or email not registered',
      });
    });

    test('should throw 400 if validation fail', async () => {
      // Act
      const res = await request(app)
        .post('/api/auth/forgot')
        .send({ username: 'random-12' });

      // Assert
      await expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Username or Email must a string and number only',
      });
    });
  });

  describe('Reset Pass', () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    test('should return 200 when reset pass', async () => {
      // Arrange
      service.resetPassword.mockResolvedValue({
        userId: 'some_uuid',
        username: 'random12',
      });

      // Act
      const res = await request(app)
        .patch('/api/auth/reset?token=c8fe7f4057c4b7be')
        .send({
          password: 'unhashpass123',
          repeatPassword: 'unhashpass123',
        });

      // Assert
      await expect(res.status).toBe(200);
      expect(res.body).toEqual({
        status: 'ok',
        message: 'Your password was changed',
      });
    });

    test('should throw 400 if invalid or expired token', async () => {
      // Arrange
      service.resetPassword.mockRejectedValue(
        new AppError(400, 'Invalid or expired token')
      );

      // Act
      const res = await request(app)
        .patch('/api/auth/reset?token=c8fe7f4057c4b7be')
        .send({
          password: 'unhashpass123',
          repeatPassword: 'unhashpass123',
        });

      // Assert
      await expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'Invalid or expired token',
      });
    });

    test('should throw 400 if validation fail', async () => {
      // Act
      const res = await request(app)
        .patch('/api/auth/reset?token=c8fe7f4057c4b7be')
        .send({
          password: 'unhashpass123',
          repeatPassword: 'unhasjhpass123',
        });

      // Assert
      await expect(res.status).toBe(400);
      expect(res.body).toEqual({
        status: 'fail',
        message: 'repeatPassword must be [ref:password]',
      });
    });
  });
});
