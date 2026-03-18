import { Test, TestingModule } from '@nestjs/testing'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { UnauthorizedException } from '@nestjs/common'
import { AuthService } from './auth.service'
import { PrismaService } from '../prisma/prisma.service'

// Mock google-auth-library
const mockVerifyIdToken = jest.fn()
jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    verifyIdToken: mockVerifyIdToken,
  })),
}))

// Mock node:crypto for deterministic refresh tokens
jest.mock('node:crypto', () => ({
  randomBytes: jest.fn().mockReturnValue({
    toString: jest.fn().mockReturnValue('mock-refresh-token-hex-string'),
  }),
}))

describe('AuthService', () => {
  let service: AuthService
  let prisma: Record<string, any>
  let jwtService: { sign: jest.Mock }

  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
    googleId: 'google-123',
    role: 'USER',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const mockAdminUser = {
    ...mockUser,
    id: 'admin-1',
    email: 'castle2668@gmail.com',
    role: 'ADMIN',
  }

  const mockGooglePayload = {
    email: 'test@example.com',
    sub: 'google-123',
    name: 'Test User',
  }

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
    }

    jwtService = {
      sign: jest.fn().mockReturnValue('mock-access-token'),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('test-google-client-id'),
          },
        },
      ],
    }).compile()

    service = module.get<AuthService>(AuthService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('constructor', () => {
    it('should throw an error if GOOGLE_CLIENT_ID is not set', async () => {
      await expect(
        Test.createTestingModule({
          providers: [
            AuthService,
            { provide: PrismaService, useValue: prisma },
            { provide: JwtService, useValue: jwtService },
            {
              provide: ConfigService,
              useValue: { get: jest.fn().mockReturnValue(undefined) },
            },
          ],
        }).compile(),
      ).rejects.toThrow('GOOGLE_CLIENT_ID environment variable must be set')
    })
  })

  describe('googleOAuth', () => {
    beforeEach(() => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => mockGooglePayload,
      })
      prisma.refreshToken.create.mockResolvedValue({})
    })

    it('should create a new user when no existing user is found', async () => {
      prisma.user.findUnique.mockResolvedValue(null) // no user by googleId or email
      prisma.user.create.mockResolvedValue(mockUser)

      const result = await service.googleOAuth('valid-id-token')

      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          googleId: 'google-123',
          name: 'Test User',
          role: 'USER',
        },
      })
      expect(result.accessToken).toBe('mock-access-token')
      expect(result.refreshToken).toBe('mock-refresh-token-hex-string')
      expect(result.user).toEqual({
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER',
      })
    })

    it('should return existing user when found by googleId', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(mockUser) // found by googleId

      const result = await service.googleOAuth('valid-id-token')

      expect(prisma.user.create).not.toHaveBeenCalled()
      expect(prisma.user.update).not.toHaveBeenCalled()
      expect(result.user.id).toBe('user-1')
    })

    it('should bind googleId to existing user found by email', async () => {
      const userWithoutGoogle = { ...mockUser, googleId: null }
      prisma.user.findUnique
        .mockResolvedValueOnce(null) // not found by googleId
        .mockResolvedValueOnce(userWithoutGoogle) // found by email
      prisma.user.update.mockResolvedValue(mockUser)

      const result = await service.googleOAuth('valid-id-token')

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { googleId: 'google-123', name: 'Test User', role: 'USER' },
      })
      expect(result.user.id).toBe('user-1')
    })

    it('should update role if user role changed (admin whitelist)', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => ({
          email: 'castle2668@gmail.com',
          sub: 'google-admin-123',
          name: 'Admin User',
        }),
      })

      const existingUserAsRegular = {
        ...mockAdminUser,
        googleId: 'google-admin-123',
        role: 'USER', // was USER, should become ADMIN
      }
      prisma.user.findUnique.mockResolvedValueOnce(existingUserAsRegular)
      prisma.user.update.mockResolvedValue(mockAdminUser)

      const result = await service.googleOAuth('valid-id-token')

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'admin-1' },
        data: { role: 'ADMIN' },
      })
      expect(result.user.role).toBe('ADMIN')
    })

    it('should assign ADMIN role for admin email', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => ({
          email: 'castle2668@gmail.com',
          sub: 'google-admin-123',
          name: 'Admin User',
        }),
      })

      prisma.user.findUnique.mockResolvedValue(null)
      prisma.user.create.mockResolvedValue(mockAdminUser)

      const result = await service.googleOAuth('valid-id-token')

      expect(prisma.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ role: 'ADMIN' }),
      })
      expect(result.user.role).toBe('ADMIN')
    })

    it('should sign JWT with correct payload and 15m expiry', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(mockUser)

      await service.googleOAuth('valid-id-token')

      expect(jwtService.sign).toHaveBeenCalledWith(
        { sub: 'user-1', email: 'test@example.com', role: 'USER' },
        { expiresIn: '15m' },
      )
    })

    it('should throw UnauthorizedException when Google token is invalid', async () => {
      mockVerifyIdToken.mockRejectedValue(new Error('Invalid token'))

      await expect(service.googleOAuth('invalid-token')).rejects.toThrow(
        UnauthorizedException,
      )
    })

    it('should throw UnauthorizedException when payload is null', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => null,
      })

      await expect(service.googleOAuth('token-no-payload')).rejects.toThrow(
        UnauthorizedException,
      )
    })

    it('should throw UnauthorizedException when email is missing from payload', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => ({ sub: 'google-123', name: 'Test' }),
      })

      await expect(service.googleOAuth('token-no-email')).rejects.toThrow(
        UnauthorizedException,
      )
    })

    it('should throw UnauthorizedException when googleId (sub) is missing from payload', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => ({ email: 'test@example.com', name: 'Test' }),
      })

      await expect(service.googleOAuth('token-no-sub')).rejects.toThrow(
        UnauthorizedException,
      )
    })

    it('should generate and store a refresh token', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(mockUser)

      await service.googleOAuth('valid-id-token')

      expect(prisma.refreshToken.create).toHaveBeenCalledWith({
        data: {
          token: 'mock-refresh-token-hex-string',
          userId: 'user-1',
          expiresAt: expect.any(Date),
        },
      })
    })

    it('should preserve existing name when binding googleId to existing user', async () => {
      const userWithName = {
        ...mockUser,
        googleId: null,
        name: 'Existing Name',
      }
      prisma.user.findUnique
        .mockResolvedValueOnce(null) // not by googleId
        .mockResolvedValueOnce(userWithName) // by email
      prisma.user.update.mockResolvedValue({
        ...userWithName,
        googleId: 'google-123',
      })

      await service.googleOAuth('valid-id-token')

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: expect.objectContaining({ name: 'Existing Name' }),
      })
    })

    it('should use Google name when existing user has no name', async () => {
      const userWithoutName = { ...mockUser, googleId: null, name: null }
      prisma.user.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(userWithoutName)
      prisma.user.update.mockResolvedValue({
        ...userWithoutName,
        googleId: 'google-123',
        name: 'Test User',
      })

      await service.googleOAuth('valid-id-token')

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: expect.objectContaining({ name: 'Test User' }),
      })
    })
  })

  describe('getProfile', () => {
    it('should return user profile with selected fields', async () => {
      const profile = {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER',
        createdAt: new Date(),
      }
      prisma.user.findUnique.mockResolvedValue(profile)

      const result = await service.getProfile('user-1')

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
      })
      expect(result).toEqual(profile)
    })

    it('should return null when user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null)

      const result = await service.getProfile('non-existent')

      expect(result).toBeNull()
    })
  })

  describe('refreshAccessToken', () => {
    const mockTokenRecord = {
      id: 'token-1',
      token: 'valid-refresh-token',
      userId: 'user-1',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days in future
      user: mockUser,
    }

    beforeEach(() => {
      prisma.refreshToken.create.mockResolvedValue({})
    })

    it('should return new access token and refresh token for valid refresh token', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(mockTokenRecord)
      prisma.refreshToken.delete.mockResolvedValue({})

      const result = await service.refreshAccessToken('valid-refresh-token')

      expect(result.accessToken).toBe('mock-access-token')
      expect(result.refreshToken).toBe('mock-refresh-token-hex-string')
      expect(result.user).toEqual({
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER',
      })
    })

    it('should delete the old refresh token (token rotation)', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(mockTokenRecord)
      prisma.refreshToken.delete.mockResolvedValue({})

      await service.refreshAccessToken('valid-refresh-token')

      expect(prisma.refreshToken.delete).toHaveBeenCalledWith({
        where: { id: 'token-1' },
      })
    })

    it('should create a new refresh token after rotation', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(mockTokenRecord)
      prisma.refreshToken.delete.mockResolvedValue({})

      await service.refreshAccessToken('valid-refresh-token')

      expect(prisma.refreshToken.create).toHaveBeenCalledWith({
        data: {
          token: 'mock-refresh-token-hex-string',
          userId: 'user-1',
          expiresAt: expect.any(Date),
        },
      })
    })

    it('should sign new JWT with correct payload', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(mockTokenRecord)
      prisma.refreshToken.delete.mockResolvedValue({})

      await service.refreshAccessToken('valid-refresh-token')

      expect(jwtService.sign).toHaveBeenCalledWith(
        { sub: 'user-1', email: 'test@example.com', role: 'USER' },
        { expiresIn: '15m' },
      )
    })

    it('should throw UnauthorizedException when refresh token does not exist', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue(null)

      await expect(
        service.refreshAccessToken('non-existent-token'),
      ).rejects.toThrow(UnauthorizedException)
      await expect(
        service.refreshAccessToken('non-existent-token'),
      ).rejects.toThrow('Invalid refresh token')
    })

    it('should throw UnauthorizedException and delete expired refresh token', async () => {
      const expiredRecord = {
        ...mockTokenRecord,
        expiresAt: new Date(Date.now() - 1000), // expired 1 second ago
      }
      prisma.refreshToken.findUnique.mockResolvedValue(expiredRecord)
      prisma.refreshToken.delete.mockResolvedValue({})

      await expect(
        service.refreshAccessToken('expired-refresh-token'),
      ).rejects.toThrow(UnauthorizedException)
      await expect(
        service.refreshAccessToken('expired-refresh-token'),
      ).rejects.toThrow('Refresh token expired')

      expect(prisma.refreshToken.delete).toHaveBeenCalledWith({
        where: { id: 'token-1' },
      })
    })
  })
})
