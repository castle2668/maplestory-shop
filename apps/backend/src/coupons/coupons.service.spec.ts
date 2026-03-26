import { Test, TestingModule } from '@nestjs/testing'
import {
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common'
import { CouponsService } from './coupons.service'
import { PrismaService } from '../prisma/prisma.service'

describe('CouponsService', () => {
  let service: CouponsService
  let prisma: Record<string, any>

  const mockCoupon = {
    id: 'coupon-1',
    code: 'SAVE20',
    title: '20% Off',
    percent: 80,
    dueDate: new Date('2027-12-31'),
    isEnabled: true,
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
  }

  const mockExpiredCoupon = {
    ...mockCoupon,
    id: 'coupon-expired',
    code: 'EXPIRED10',
    dueDate: new Date('2020-01-01'),
  }

  const mockDisabledCoupon = {
    ...mockCoupon,
    id: 'coupon-disabled',
    code: 'DISABLED',
    isEnabled: false,
  }

  beforeEach(async () => {
    prisma = {
      coupon: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [CouponsService, { provide: PrismaService, useValue: prisma }],
    }).compile()

    service = module.get<CouponsService>(CouponsService)
  })

  describe('findAll', () => {
    it('should return all coupons ordered by createdAt desc', async () => {
      const coupons = [mockCoupon, mockExpiredCoupon]
      prisma.coupon.findMany.mockResolvedValue(coupons)

      const result = await service.findAll()

      expect(prisma.coupon.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
      })
      expect(result).toEqual(coupons)
    })

    it('should return empty array when no coupons exist', async () => {
      prisma.coupon.findMany.mockResolvedValue([])

      const result = await service.findAll()

      expect(result).toEqual([])
    })
  })

  describe('validate', () => {
    it('should return validated coupon data for a valid coupon', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)

      const result = await service.validate('save20')

      expect(prisma.coupon.findUnique).toHaveBeenCalledWith({
        where: { code: 'SAVE20' },
      })
      expect(result).toEqual({
        id: 'coupon-1',
        code: 'SAVE20',
        title: '20% Off',
        percent: 80,
        message: '折扣 80%（打 8 折）',
      })
    })

    it('should convert code to uppercase before querying', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)

      await service.validate('save20')

      expect(prisma.coupon.findUnique).toHaveBeenCalledWith({
        where: { code: 'SAVE20' },
      })
    })

    it('should throw NotFoundException when coupon does not exist', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null)

      await expect(service.validate('NONEXISTENT')).rejects.toThrow(
        NotFoundException,
      )
    })

    it('should throw BadRequestException when coupon is disabled', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockDisabledCoupon)

      await expect(service.validate('DISABLED')).rejects.toThrow(
        BadRequestException,
      )
      await expect(service.validate('DISABLED')).rejects.toThrow('優惠券已停用')
    })

    it('should throw BadRequestException when coupon is expired', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockExpiredCoupon)

      await expect(service.validate('EXPIRED10')).rejects.toThrow(
        BadRequestException,
      )
      await expect(service.validate('EXPIRED10')).rejects.toThrow(
        '優惠券已過期',
      )
    })

    it('should generate correct discount message', async () => {
      const halfPriceCoupon = { ...mockCoupon, percent: 50 }
      prisma.coupon.findUnique.mockResolvedValue(halfPriceCoupon)

      const result = await service.validate('SAVE20')

      expect(result.message).toBe('折扣 50%（打 5 折）')
    })
  })

  describe('create', () => {
    const createData = {
      code: 'newcode',
      title: 'New Year Sale',
      percent: 90,
      dueDate: '2027-06-30',
    }

    it('should create a new coupon with uppercase code', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null) // no existing
      prisma.coupon.create.mockResolvedValue({
        id: 'coupon-new',
        code: 'NEWCODE',
        title: 'New Year Sale',
        percent: 90,
        dueDate: new Date('2027-06-30'),
        isEnabled: true,
      })

      const result = await service.create(createData)

      expect(prisma.coupon.create).toHaveBeenCalledWith({
        data: {
          code: 'NEWCODE',
          title: 'New Year Sale',
          percent: 90,
          dueDate: new Date('2027-06-30'),
        },
      })
      expect(result.code).toBe('NEWCODE')
    })

    it('should throw ConflictException when coupon code already exists', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon) // existing

      await expect(service.create(createData)).rejects.toThrow(
        ConflictException,
      )
      await expect(service.create(createData)).rejects.toThrow('優惠碼已存在')
    })

    it('should check for existing coupon with uppercase code', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null)
      prisma.coupon.create.mockResolvedValue({})

      await service.create({ ...createData, code: 'lowercase' })

      expect(prisma.coupon.findUnique).toHaveBeenCalledWith({
        where: { code: 'LOWERCASE' },
      })
    })
  })

  describe('update', () => {
    it('should update an existing coupon', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)
      prisma.coupon.update.mockResolvedValue({
        ...mockCoupon,
        title: 'Updated Title',
      })

      const result = await service.update('coupon-1', {
        title: 'Updated Title',
      })

      expect(prisma.coupon.update).toHaveBeenCalledWith({
        where: { id: 'coupon-1' },
        data: {
          title: 'Updated Title',
          code: undefined,
          dueDate: undefined,
        },
      })
      expect(result.title).toBe('Updated Title')
    })

    it('should convert code to uppercase when updating', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)
      prisma.coupon.update.mockResolvedValue({
        ...mockCoupon,
        code: 'NEWCODE',
      })

      await service.update('coupon-1', { code: 'newcode' })

      expect(prisma.coupon.update).toHaveBeenCalledWith({
        where: { id: 'coupon-1' },
        data: expect.objectContaining({ code: 'NEWCODE' }),
      })
    })

    it('should convert dueDate string to Date when updating', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)
      prisma.coupon.update.mockResolvedValue({
        ...mockCoupon,
        dueDate: new Date('2028-01-01'),
      })

      await service.update('coupon-1', { dueDate: '2028-01-01' })

      expect(prisma.coupon.update).toHaveBeenCalledWith({
        where: { id: 'coupon-1' },
        data: expect.objectContaining({ dueDate: new Date('2028-01-01') }),
      })
    })

    it('should throw NotFoundException when coupon does not exist', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null)

      await expect(
        service.update('non-existent', { title: 'Nope' }),
      ).rejects.toThrow(NotFoundException)
    })

    it('should allow updating isEnabled field', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)
      prisma.coupon.update.mockResolvedValue({
        ...mockCoupon,
        isEnabled: false,
      })

      const result = await service.update('coupon-1', { isEnabled: false })

      expect(prisma.coupon.update).toHaveBeenCalledWith({
        where: { id: 'coupon-1' },
        data: expect.objectContaining({ isEnabled: false }),
      })
      expect(result.isEnabled).toBe(false)
    })

    it('should allow updating percent', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)
      prisma.coupon.update.mockResolvedValue({ ...mockCoupon, percent: 70 })

      const result = await service.update('coupon-1', { percent: 70 })

      expect(result.percent).toBe(70)
    })
  })

  describe('remove', () => {
    it('should soft delete a coupon and return success message', async () => {
      prisma.coupon.findUnique.mockResolvedValue(mockCoupon)
      prisma.coupon.update.mockResolvedValue({
        ...mockCoupon,
        isEnabled: false,
      })

      const result = await service.remove('coupon-1')

      expect(prisma.coupon.update).toHaveBeenCalledWith({
        where: { id: 'coupon-1' },
        data: { isEnabled: false },
      })
      expect(result).toEqual({ message: '優惠券已刪除' })
    })

    it('should throw NotFoundException when deleting a non-existent coupon', async () => {
      prisma.coupon.findUnique.mockResolvedValue(null)

      await expect(service.remove('non-existent')).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})
