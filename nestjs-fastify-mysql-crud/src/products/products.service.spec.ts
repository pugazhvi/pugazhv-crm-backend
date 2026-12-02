import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  const repo = {
    create: jest.fn((dto: Partial<Product>) => dto),
    save: jest.fn(async (p: Partial<Product>) => ({ id: 1, ...p })),
    findOneBy: jest.fn(),
    existsBy: jest.fn(),
    merge: jest.fn((target: Product, src: Partial<Product>) => Object.assign(target, src)),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [ProductsService, { provide: getRepositoryToken(Product), useValue: repo }],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  it('creates a product', async () => {
    repo.existsBy.mockResolvedValue(false);
    const result = await service.create({ sku: 'A1', name: 'Pen', price: 10 });
    expect(result).toMatchObject({ id: 1, sku: 'A1', name: 'Pen' });
  });

  it('rejects a duplicate sku', async () => {
    repo.existsBy.mockResolvedValue(true);
    await expect(service.create({ sku: 'A1', name: 'Pen', price: 10 })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('updates a product', async () => {
    repo.findOneBy.mockResolvedValue({ id: 1, sku: 'A1', name: 'Pen', price: 10 });
    const result = await service.update(1, { price: 12 });
    expect(result).toMatchObject({ id: 1, price: 12 });
  });

  it('throws 404 when a product is missing', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('throws 404 when deleting a missing product', async () => {
    repo.delete.mockResolvedValue({ affected: 0 });
    await expect(service.remove(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});
