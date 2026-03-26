import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { ProductsService } from './products.service'
import { PrismaService } from '../prisma/prisma.service'

describe('ProductsService', () => {
  let service: ProductsService
  let prisma: Record<string, any>

  const mockProduct = {
    id: 'product-1',
    title: 'Maple Staff',
    content: 'A magical staff',
    description: 'A powerful magical staff from Ellinia',
    specs: null,
    imageUrl: 'https://example.com/staff.png',
    category: 'weapon',
    unit: '個',
    originPrice: 1000,
    price: 800,
    isEnabled: true,
    createdAt: new Date('2025-01-01'),
    updatedAt: new Date('2025-01-01'),
  }

  const mockProducts = [
    mockProduct,
    {
      ...mockProduct,
      id: 'product-2',
      title: 'Red Potion',
      category: 'potion',
      originPrice: 50,
      price: 30,
    },
    {
      ...mockProduct,
      id: 'product-3',
      title: 'Blue Potion',
      category: 'potion',
      originPrice: 100,
      price: 70,
    },
  ]

  beforeEach(async () => {
    prisma = {
      product: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile()

    service = module.get<ProductsService>(ProductsService)
  })

  describe('findAll', () => {
    it('should return paginated products with default parameters', async () => {
      prisma.product.findMany.mockResolvedValue(mockProducts)
      prisma.product.count.mockResolvedValue(3)

      const result = await service.findAll({})

      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: { isEnabled: true },
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
      })
      expect(result).toEqual({
        data: mockProducts,
        meta: {
          total: 3,
          page: 1,
          limit: 20,
          totalPages: 1,
        },
      })
    })

    it('should apply pagination parameters correctly', async () => {
      prisma.product.findMany.mockResolvedValue([mockProducts[2]])
      prisma.product.count.mockResolvedValue(3)

      const result = await service.findAll({ page: 2, limit: 2 })

      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: { isEnabled: true },
        skip: 2, // (2-1) * 2
        take: 2,
        orderBy: { createdAt: 'desc' },
      })
      expect(result.meta).toEqual({
        total: 3,
        page: 2,
        limit: 2,
        totalPages: 2,
      })
    })

    it('should filter by category when provided', async () => {
      const potions = mockProducts.filter(p => p.category === 'potion')
      prisma.product.findMany.mockResolvedValue(potions)
      prisma.product.count.mockResolvedValue(2)

      const result = await service.findAll({ category: 'potion' })

      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: { isEnabled: true, category: 'potion' },
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
      })
      expect(result.data).toHaveLength(2)
    })

    it('should only return enabled products', async () => {
      prisma.product.findMany.mockResolvedValue([])
      prisma.product.count.mockResolvedValue(0)

      await service.findAll({})

      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { isEnabled: true } }),
      )
    })

    it('should calculate totalPages correctly', async () => {
      prisma.product.findMany.mockResolvedValue(mockProducts.slice(0, 2))
      prisma.product.count.mockResolvedValue(5)

      const result = await service.findAll({ limit: 2 })

      expect(result.meta.totalPages).toBe(3) // ceil(5/2)
    })

    it('should return empty data when no products exist', async () => {
      prisma.product.findMany.mockResolvedValue([])
      prisma.product.count.mockResolvedValue(0)

      const result = await service.findAll({})

      expect(result.data).toEqual([])
      expect(result.meta.total).toBe(0)
      expect(result.meta.totalPages).toBe(0)
    })
  })

  describe('findOne', () => {
    it('should return a product when it exists', async () => {
      prisma.product.findUnique.mockResolvedValue(mockProduct)

      const result = await service.findOne('product-1')

      expect(prisma.product.findUnique).toHaveBeenCalledWith({
        where: { id: 'product-1' },
      })
      expect(result).toEqual(mockProduct)
    })

    it('should throw NotFoundException when product does not exist', async () => {
      prisma.product.findUnique.mockResolvedValue(null)

      await expect(service.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('getCategories', () => {
    it('should return distinct categories from enabled products', async () => {
      prisma.product.findMany.mockResolvedValue([
        { category: 'weapon' },
        { category: 'potion' },
        { category: 'armor' },
      ])

      const result = await service.getCategories()

      expect(prisma.product.findMany).toHaveBeenCalledWith({
        where: { isEnabled: true },
        select: { category: true },
        distinct: ['category'],
      })
      expect(result).toEqual(['weapon', 'potion', 'armor'])
    })

    it('should return empty array when no enabled products exist', async () => {
      prisma.product.findMany.mockResolvedValue([])

      const result = await service.getCategories()

      expect(result).toEqual([])
    })
  })

  describe('create', () => {
    it('should create a new product', async () => {
      const createData = {
        title: 'New Sword',
        price: 500,
        originPrice: 600,
        category: 'weapon',
        imageUrl: 'https://example.com/sword.png',
        description: 'A sharp sword',
      }
      prisma.product.create.mockResolvedValue({
        id: 'product-new',
        ...createData,
        isEnabled: true,
      })

      const result = await service.create(createData)

      expect(prisma.product.create).toHaveBeenCalledWith({ data: createData })
      expect(result.id).toBe('product-new')
    })

    it('should create a product without optional description', async () => {
      const createData = {
        title: 'Basic Helmet',
        price: 200,
        originPrice: 250,
        category: 'armor',
        imageUrl: 'https://example.com/helmet.png',
      }
      prisma.product.create.mockResolvedValue({
        id: 'product-new',
        ...createData,
        isEnabled: true,
      })

      const result = await service.create(createData)

      expect(prisma.product.create).toHaveBeenCalledWith({ data: createData })
      expect(result).toBeDefined()
    })
  })

  describe('update', () => {
    it('should update an existing product', async () => {
      prisma.product.findUnique.mockResolvedValue(mockProduct) // findOne check
      const updateData = { title: 'Updated Staff', price: 900 }
      prisma.product.update.mockResolvedValue({
        ...mockProduct,
        ...updateData,
      })

      const result = await service.update('product-1', updateData)

      expect(prisma.product.update).toHaveBeenCalledWith({
        where: { id: 'product-1' },
        data: updateData,
      })
      expect(result.title).toBe('Updated Staff')
      expect(result.price).toBe(900)
    })

    it('should throw NotFoundException when updating a non-existent product', async () => {
      prisma.product.findUnique.mockResolvedValue(null)

      await expect(
        service.update('non-existent', { title: 'Nope' }),
      ).rejects.toThrow(NotFoundException)
    })

    it('should allow partial updates', async () => {
      prisma.product.findUnique.mockResolvedValue(mockProduct)
      prisma.product.update.mockResolvedValue({
        ...mockProduct,
        isEnabled: false,
      })

      const result = await service.update('product-1', { isEnabled: false })

      expect(prisma.product.update).toHaveBeenCalledWith({
        where: { id: 'product-1' },
        data: { isEnabled: false },
      })
      expect(result.isEnabled).toBe(false)
    })
  })

  describe('remove', () => {
    it('should soft-delete a product by setting isEnabled to false', async () => {
      prisma.product.findUnique.mockResolvedValue(mockProduct)
      prisma.product.update.mockResolvedValue({
        ...mockProduct,
        isEnabled: false,
      })

      const result = await service.remove('product-1')

      expect(prisma.product.update).toHaveBeenCalledWith({
        where: { id: 'product-1' },
        data: { isEnabled: false },
      })
      expect(result.isEnabled).toBe(false)
    })

    it('should throw NotFoundException when removing a non-existent product', async () => {
      prisma.product.findUnique.mockResolvedValue(null)

      await expect(service.remove('non-existent')).rejects.toThrow(
        NotFoundException,
      )
    })
  })
})
