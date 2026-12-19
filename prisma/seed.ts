import { PrismaClient } from '@prisma/client';
import { randomBytes, scryptSync } from 'node:crypto';

const prisma = new PrismaClient();

async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

async function main() {
  const adminPassword = await hashSecret('Admin@123456');
  const userPassword = await hashSecret('User@123456');

  await prisma.user.upsert({
    where: { email: 'admin@shopqr.vn' },
    update: {},
    create: {
      email: 'admin@shopqr.vn',
      passwordHash: adminPassword,
      name: 'Quản trị viên ShopQR',
      role: 'ADMIN',
      isVerified: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'khachhang@gmail.com' },
    update: {},
    create: {
      email: 'khachhang@gmail.com',
      passwordHash: userPassword,
      name: 'Trần Thị Mai',
      phone: '0912345678',
      address: '123 Nguyễn Văn Linh, Phường Hải Châu, Quận Hải Châu, Đà Nẵng',
      role: 'CUSTOMER',
      isVerified: true,
    },
  });

  const wallet = await prisma.userWallet.upsert({
    where: { userId: customer.id },
    update: { balance: BigInt(140000) },
    create: { userId: customer.id, balance: BigInt(140000) },
  });

  await prisma.walletTransaction.upsert({
    where: { idempotencyKey: 'seed-topup-nap372698' },
    update: {},
    create: {
      walletId: wallet.id,
      amount: BigInt(140000),
      type: 'TOPUP',
      idempotencyKey: 'seed-topup-nap372698',
      description: 'Nạp tiền Ví Shop qua VietQR — NAP372698',
    },
  });

  // Dọn sản phẩm/danh mục/thương hiệu cũ để khôi phục đúng bộ sản phẩm giống 3 hình mẫu
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.brand.deleteMany({});

  const [apple, samsung, sony, asus] = await Promise.all([
    prisma.brand.create({ data: { name: 'Apple', slug: 'apple' } }),
    prisma.brand.create({ data: { name: 'Samsung', slug: 'samsung' } }),
    prisma.brand.create({ data: { name: 'Sony', slug: 'sony' } }),
    prisma.brand.create({ data: { name: 'ASUS', slug: 'asus' } }),
  ]);

  const [phoneCat, watchCat, audioCat, tabletCat, laptopCat] = await Promise.all([
    prisma.category.create({ data: { name: 'Điện thoại thông minh', slug: 'dien-thoai-thong-minh' } }),
    prisma.category.create({ data: { name: 'Đồng hồ thông minh', slug: 'dong-ho-thong-minh' } }),
    prisma.category.create({ data: { name: 'Thiết bị âm thanh', slug: 'thiet-bi-am-thanh' } }),
    prisma.category.create({ data: { name: 'Máy tính bảng', slug: 'may-tinh-bang' } }),
    prisma.category.create({ data: { name: 'Laptop & MacBook', slug: 'laptop-macbook' } }),
  ]);

  // 1. iPhone 15 Pro Max — Y HỆT TRONG GIỎ HÀNG ẢNH 3 (256GB Natural Titanium - 29.990.000 đ)
  const iphone15ProMax = await prisma.product.create({
    data: {
      id: 'prod-iphone-15-pro-max',
      name: 'iPhone 15 Pro Max',
      normalizedName: 'iphone 15 pro max',
      slug: 'iphone-15-pro-max',
      description: 'Khung viền Titan chuẩn hàng không vũ trụ, chip A17 Pro, camera Telephoto 5x sắc nét.',
      price: BigInt(29990000),
      brandId: apple.id,
      categoryId: phoneCat.id,
      kind: 'PHONE',
      inventoryMode: 'VARIANT',
      stock: 45,
      onHandStock: 45,
      weightGrams: 221,
      specs: { 'Màn hình': '6.7" Super Retina XDR', Chip: 'Apple A17 Pro' },
    },
  });

  await prisma.productVariant.createMany({
    data: [
      {
        productId: iphone15ProMax.id,
        sku: 'IP15PM-256-NAT',
        title: '256GB Natural Titanium',
        price: BigInt(29990000),
        stock: 25,
        onHandStock: 25,
        optionHash: 'storage=256GB;color=Natural Titanium',
        size: '256GB',
        color: 'Natural Titanium',
      },
      {
        productId: iphone15ProMax.id,
        sku: 'IP15PM-512-BLU',
        title: '512GB Blue Titanium',
        price: BigInt(35990000),
        stock: 20,
        onHandStock: 20,
        optionHash: 'storage=512GB;color=Blue Titanium',
        size: '512GB',
        color: 'Blue Titanium',
      },
    ],
  });

  const otherProducts = [
    {
      id: 'prod-iphone-16-pro',
      name: 'iPhone 16 Pro 256GB Titan Sa Mạc',
      normalizedName: 'iphone 16 pro 256gb',
      slug: 'iphone-16-pro-256gb',
      description: 'Nút Điều Khiển Camera mới, quay video 4K120 fps Dolby Vision, chip A18 Pro.',
      price: BigInt(28990000),
      brandId: apple.id,
      categoryId: phoneCat.id,
      kind: 'PHONE' as const,
      stock: 30,
      specs: { 'Màn hình': '6.3" OLED 120Hz', Chip: 'Apple A18 Pro' },
      variantTitle: '256GB Desert Titanium',
    },
    {
      id: 'prod-samsung-s24-ultra',
      name: 'Samsung Galaxy S24 Ultra 5G 12GB/256GB',
      normalizedName: 'samsung galaxy s24 ultra',
      slug: 'samsung-galaxy-s24-ultra',
      description: 'Khung Titan bền bỉ, bút S-Pen tích hợp, Galaxy AI khoanh tròn để tìm kiếm.',
      price: BigInt(26490000),
      brandId: samsung.id,
      categoryId: phoneCat.id,
      kind: 'PHONE' as const,
      stock: 28,
      specs: { 'Màn hình': '6.8" QHD+ 120Hz', Chip: 'Snapdragon 8 Gen 3' },
      variantTitle: '256GB Titanium Gray',
    },
    {
      id: 'prod-apple-watch-s9',
      name: 'Apple Watch Series 9 GPS 41mm Viền Nhôm',
      normalizedName: 'apple watch series 9 gps 41mm',
      slug: 'apple-watch-series-9-41mm',
      description: 'Chip S9 SiP siêu mạnh với thao tác chạm hai lần Double Tap, theo dõi sức khỏe toàn diện.',
      price: BigInt(9490000),
      brandId: apple.id,
      categoryId: watchCat.id,
      kind: 'ACCESSORY' as const,
      stock: 36,
      specs: { 'Kích thước': '41mm Retina LTPO', 'Chống nước': '50m WR50' },
      variantTitle: '41mm Starlight Sport Band',
    },
    {
      id: 'prod-apple-watch-ultra-2',
      name: 'Apple Watch Ultra 2 GPS + Cellular 49mm Titan',
      normalizedName: 'apple watch ultra 2 49mm',
      slug: 'apple-watch-ultra-2-49mm',
      description: 'Vỏ Titan 49mm siêu bền, màn hình sáng nhất 3000 nits, pin 36 giờ cho thể thao chuyên nghiệp.',
      price: BigInt(20990000),
      brandId: apple.id,
      categoryId: watchCat.id,
      kind: 'ACCESSORY' as const,
      stock: 18,
      specs: { 'Vỏ': 'Titan 49mm', Pin: '36 giờ liên tục' },
      variantTitle: '49mm Alpine Loop',
    },
    {
      id: 'prod-airpods-pro-2',
      name: 'Tai nghe Apple AirPods Pro 2 USB-C (2023)',
      normalizedName: 'apple airpods pro 2 usb-c',
      slug: 'apple-airpods-pro-2-usbc',
      description: 'Chống ồn chủ động gấp 2 lần, âm thanh thích ứng Adaptive Audio, hộp sạc MagSafe USB-C.',
      price: BigInt(5790000),
      brandId: apple.id,
      categoryId: audioCat.id,
      kind: 'ACCESSORY' as const,
      stock: 50,
      specs: { Chip: 'Apple H2', 'Cổng sạc': 'MagSafe USB-C' },
      variantTitle: 'Trắng / USB-C MagSafe',
    },
    {
      id: 'prod-sony-wh1000xm5',
      name: 'Tai nghe Chụp tai Chống ồn Sony WH-1000XM5',
      normalizedName: 'sony wh-1000xm5',
      slug: 'sony-wh-1000xm5',
      description: '8 micro chống ồn đỉnh cao, âm thanh Hi-Res Audio LDAC, thời lượng pin 30 giờ.',
      price: BigInt(6990000),
      brandId: sony.id,
      categoryId: audioCat.id,
      kind: 'ACCESSORY' as const,
      stock: 22,
      specs: { Pin: '30 giờ', 'Công nghệ': 'Auto NC Optimizer' },
      variantTitle: 'Bạc Platinum',
    },
    {
      id: 'prod-ipad-pro-m4',
      name: 'iPad Pro M4 11 inch Wi-Fi 256GB Ultra Retina XDR',
      normalizedName: 'ipad pro m4 11 inch 256gb',
      slug: 'ipad-pro-m4-11-inch',
      description: 'Siêu mỏng 5.3mm, màn hình Tandem OLED hai lớp đột phá, sức mạnh chip Apple M4.',
      price: BigInt(27490000),
      brandId: apple.id,
      categoryId: tabletCat.id,
      kind: 'ACCESSORY' as const,
      stock: 20,
      specs: { 'Màn hình': '11" Tandem OLED', Chip: 'Apple M4' },
      variantTitle: '256GB Space Black',
    },
    {
      id: 'prod-macbook-pro-14-m3',
      name: 'MacBook Pro 14 inch M3 Pro 18GB/512GB',
      normalizedName: 'macbook pro 14 inch m3 pro',
      slug: 'macbook-pro-14-m3-pro',
      description: 'Màn hình Liquid Retina XDR 120Hz, thời lượng pin 18 giờ, màu Đen Không Gian sang trọng.',
      price: BigInt(46990000),
      brandId: apple.id,
      categoryId: laptopCat.id,
      kind: 'LAPTOP' as const,
      stock: 15,
      specs: { CPU: 'Apple M3 Pro', RAM: '18GB / 512GB SSD' },
      variantTitle: '18GB/512GB Space Black',
    },
    {
      id: 'prod-asus-zenbook-14',
      name: 'ASUS Zenbook 14 OLED UX3405 Core Ultra 7',
      normalizedName: 'asus zenbook 14 oled',
      slug: 'asus-zenbook-14-oled',
      description: 'Siêu mỏng nhẹ 1.2kg, màn hình Lumina OLED 3K 120Hz, RAM 16GB / SSD 1TB.',
      price: BigInt(27990000),
      brandId: asus.id,
      categoryId: laptopCat.id,
      kind: 'LAPTOP' as const,
      stock: 19,
      specs: { CPU: 'Core Ultra 7', RAM: '16GB / 1TB SSD' },
      variantTitle: '16GB/1TB Ponder Blue',
    },
  ];

  for (const item of otherProducts) {
    const created = await prisma.product.create({
      data: {
        id: item.id,
        name: item.name,
        normalizedName: item.normalizedName,
        slug: item.slug,
        description: item.description,
        price: item.price,
        brandId: item.brandId,
        categoryId: item.categoryId,
        kind: item.kind,
        inventoryMode: 'VARIANT',
        stock: item.stock,
        onHandStock: item.stock,
        weightGrams: 500,
        specs: item.specs,
      },
    });

    await prisma.productVariant.create({
      data: {
        productId: created.id,
        sku: `${item.id.toUpperCase()}-STD`,
        title: item.variantTitle,
        optionHash: `version=${item.variantTitle}`,
        price: item.price,
        stock: item.stock,
        onHandStock: item.stock,
      },
    });
  }

  console.log('Đã khôi phục toàn bộ sản phẩm (iPhone 15 Pro Max 256GB Natural Titanium, Apple Watch, AirPods Pro 2, iPad Pro, MacBook...) giống hệt 3 hình mẫu!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
