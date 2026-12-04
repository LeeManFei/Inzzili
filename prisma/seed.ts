// Fills an empty database with the first admin account, categories and demo products.
// Run with: npm run db:seed   (safe to run again; it never overwrites existing data)
// Set SEED_DEMO=false to skip the 12 demo products (e.g. for the live database).
import "dotenv/config";
import { randomBytes } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const categories = [
  { slug: "sofas", icon: "sofa", nameEn: "Sofas", nameMs: "Sofa", nameZh: "沙发" },
  { slug: "beds", icon: "bed", nameEn: "Beds", nameMs: "Katil", nameZh: "床" },
  { slug: "dining", icon: "dining", nameEn: "Dining sets", nameMs: "Set makan", nameZh: "餐桌椅" },
  { slug: "wardrobes", icon: "wardrobe", nameEn: "Wardrobes", nameMs: "Almari", nameZh: "衣柜" },
  { slug: "tv-cabinets", icon: "tv", nameEn: "TV cabinets", nameMs: "Kabinet TV", nameZh: "电视柜" },
  { slug: "office", icon: "office", nameEn: "Study and office", nameMs: "Belajar dan pejabat", nameZh: "书桌与办公" },
];

type Demo = {
  category: string;
  slug: string;
  sku: string;
  nameEn: string;
  nameMs: string;
  nameZh: string;
  descriptionEn: string;
  descriptionMs: string;
  descriptionZh: string;
  price: number | null;
  sale?: number;
  material: string;
  dimensions: string;
  colors: string;
  stockStatus?: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "PRE_ORDER";
  featured?: boolean;
};

const products: Demo[] = [
  {
    category: "sofas", slug: "lorenzo-3-seater-fabric-sofa", sku: "SF-101",
    nameEn: "Lorenzo 3-seater fabric sofa", nameMs: "Sofa fabrik 3 tempat duduk Lorenzo", nameZh: "Lorenzo 三人布艺沙发",
    descriptionEn: "A deep, comfortable sofa for everyday family use. Removable seat covers make cleaning easy.",
    descriptionMs: "Sofa yang dalam dan selesa untuk kegunaan harian keluarga. Sarung kusyen boleh ditanggalkan supaya mudah dibersihkan.",
    descriptionZh: "坐深舒适，适合一家人日常使用。坐垫套可拆洗，清洁方便。",
    price: 1899, sale: 1599, material: "Linen-look fabric, solid wood frame", dimensions: "210 × 88 × 86 cm", colors: "Grey, Beige, Navy", featured: true,
  },
  {
    category: "sofas", slug: "mila-l-shape-sofa", sku: "SF-118",
    nameEn: "Mila L-shape sofa with chaise", nameMs: "Sofa bentuk L Mila dengan chaise", nameZh: "Mila L 型贵妃沙发",
    descriptionEn: "Room for the whole family. The chaise can be placed on the left or right side.",
    descriptionMs: "Muat untuk seisi keluarga. Bahagian chaise boleh diletakkan di sebelah kiri atau kanan.",
    descriptionZh: "全家人都坐得下。贵妃位可放左边或右边。",
    price: 2899, material: "Performance fabric, pocket spring seats", dimensions: "280 × 165 × 85 cm", colors: "Charcoal, Sand", featured: true,
  },
  {
    category: "sofas", slug: "aria-2-seater-leather-sofa", sku: "SF-124",
    nameEn: "Aria 2-seater leather sofa", nameMs: "Sofa kulit 2 tempat duduk Aria", nameZh: "Aria 双人真皮沙发",
    descriptionEn: "Compact and easy to wipe clean, a good fit for apartments and condos.",
    descriptionMs: "Padat dan mudah dilap, sesuai untuk apartmen dan kondominium.",
    descriptionZh: "小巧易打理，适合公寓和高楼单位。",
    price: 2199, material: "Top-grain leather, steel legs", dimensions: "160 × 85 × 80 cm", colors: "Cognac, Black", stockStatus: "LOW_STOCK",
  },
  {
    category: "beds", slug: "hana-queen-bed-frame", sku: "BD-201",
    nameEn: "Hana queen bed frame", nameMs: "Rangka katil queen Hana", nameZh: "Hana 双人床架（Queen）",
    descriptionEn: "Solid rubberwood bed frame with a padded headboard. Mattress sold separately.",
    descriptionMs: "Rangka katil kayu getah tulen dengan kepala katil berkusyen. Tilam dijual berasingan.",
    descriptionZh: "实心橡胶木床架，配软包床头。床褥另售。",
    price: 1299, material: "Solid rubberwood, fabric headboard", dimensions: "Fits 152 × 190 cm mattress", colors: "Walnut, Natural", featured: true,
  },
  {
    category: "beds", slug: "kayu-king-storage-bed", sku: "BD-215",
    nameEn: "Kayu king storage bed", nameMs: "Katil king berstoran Kayu", nameZh: "Kayu 储物大床（King）",
    descriptionEn: "Lift-up base with a large storage space underneath for bedding and luggage.",
    descriptionMs: "Tapak boleh diangkat dengan ruang simpanan besar di bawah untuk cadar dan beg.",
    descriptionZh: "床板可掀起，下方有大储物空间，可放被褥和行李箱。",
    price: 2499, material: "Engineered wood, gas lift", dimensions: "Fits 183 × 190 cm mattress", colors: "Oak, White", stockStatus: "PRE_ORDER",
  },
  {
    category: "beds", slug: "sora-single-bed", sku: "BD-230",
    nameEn: "Sora single bed", nameMs: "Katil bujang Sora", nameZh: "Sora 单人床",
    descriptionEn: "A sturdy single bed for kids and guest rooms, with rounded corners.",
    descriptionMs: "Katil bujang yang kukuh untuk bilik anak dan bilik tetamu, dengan bucu bulat.",
    descriptionZh: "坚固的单人床，圆角设计，适合儿童房和客房。",
    price: 699, material: "Solid pine", dimensions: "Fits 91 × 190 cm mattress", colors: "White, Natural",
  },
  {
    category: "dining", slug: "meja-6-seater-dining-set", sku: "DN-301",
    nameEn: "Meja 6-seater dining set", nameMs: "Set makan 6 kerusi Meja", nameZh: "Meja 六人餐桌椅组",
    descriptionEn: "Marble-look table top that resists heat and stains, with six cushioned chairs.",
    descriptionMs: "Permukaan meja corak marmar yang tahan panas dan kotoran, dengan enam kerusi berkusyen.",
    descriptionZh: "仿大理石桌面，耐热防污，配六张软垫餐椅。",
    price: 2799, material: "Sintered stone top, metal base", dimensions: "Table 180 × 90 × 75 cm", colors: "White marble, Grey marble", featured: true,
  },
  {
    category: "dining", slug: "bistro-4-seater-dining-set", sku: "DN-312",
    nameEn: "Bistro 4-seater dining set", nameMs: "Set makan 4 kerusi Bistro", nameZh: "Bistro 四人餐桌椅组",
    descriptionEn: "A round table that fits small kitchens and dining corners.",
    descriptionMs: "Meja bulat yang muat di dapur kecil dan sudut makan.",
    descriptionZh: "圆形餐桌，适合小厨房和用餐角落。",
    price: 1199, material: "Rubberwood", dimensions: "Table Ø 100 × 75 cm", colors: "Walnut", stockStatus: "OUT_OF_STOCK",
  },
  {
    category: "wardrobes", slug: "lumi-3-door-wardrobe", sku: "WR-401",
    nameEn: "Lumi 3-door wardrobe", nameMs: "Almari 3 pintu Lumi", nameZh: "Lumi 三门衣柜",
    descriptionEn: "Hanging space, shelves and two drawers. Mirror on the centre door.",
    descriptionMs: "Ruang gantung, rak dan dua laci. Cermin pada pintu tengah.",
    descriptionZh: "挂衣区、层板和两个抽屉，中门带镜子。",
    price: 1599, material: "Engineered wood, soft-close hinges", dimensions: "135 × 55 × 200 cm", colors: "White, Oak", featured: true,
  },
  {
    category: "wardrobes", slug: "sliding-door-wardrobe", sku: "WR-415",
    nameEn: "Made-to-measure sliding wardrobe", nameMs: "Almari pintu gelongsor ikut ukuran", nameZh: "订制推拉门衣柜",
    descriptionEn: "Built to fit your wall. Send us your room size for a quote.",
    descriptionMs: "Dibina mengikut saiz dinding anda. Hantar saiz bilik anda untuk sebut harga.",
    descriptionZh: "按您的墙面尺寸订做。发房间尺寸给我们，即可报价。",
    price: null, material: "Engineered wood, aluminium tracks", dimensions: "Made to measure", colors: "Any colour from our catalogue",
  },
  {
    category: "tv-cabinets", slug: "nova-tv-cabinet-180", sku: "TV-501",
    nameEn: "Nova TV cabinet 180 cm", nameMs: "Kabinet TV Nova 180 cm", nameZh: "Nova 电视柜 180 cm",
    descriptionEn: "Low cabinet with cable holes and push-to-open drawers. Fits TVs up to 75 inches.",
    descriptionMs: "Kabinet rendah dengan lubang kabel dan laci tekan-buka. Muat TV sehingga 75 inci.",
    descriptionZh: "矮柜设计，有走线孔和按压式抽屉，可放 75 寸以内电视。",
    price: 899, sale: 799, material: "Engineered wood, fluted panels", dimensions: "180 × 40 × 50 cm", colors: "Walnut, Black", featured: true,
  },
  {
    category: "office", slug: "kerja-study-desk", sku: "OF-601",
    nameEn: "Kerja study desk with drawers", nameMs: "Meja belajar Kerja dengan laci", nameZh: "Kerja 抽屉书桌",
    descriptionEn: "A simple desk for homework or working from home, with three drawers.",
    descriptionMs: "Meja ringkas untuk kerja sekolah atau bekerja dari rumah, dengan tiga laci.",
    descriptionZh: "简约书桌，适合做功课或在家办公，附三个抽屉。",
    price: 459, material: "Engineered wood, steel frame", dimensions: "120 × 60 × 75 cm", colors: "Oak, White",
  },
];

async function main() {
  // First admin account
  const email = (process.env.ADMIN_EMAIL || "admin@inzzili.local").toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (!existing) {
    const password = process.env.ADMIN_PASSWORD || randomBytes(9).toString("base64url");
    await db.user.create({
      data: { email, name: "Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) },
    });
    console.log(`Created admin account: ${email}`);
    if (!process.env.ADMIN_PASSWORD) console.log(`Generated password: ${password}  (change it after logging in)`);
  } else {
    console.log(`Admin account ${email} already exists, left unchanged.`);
  }

  if ((await db.category.count()) === 0) {
    for (const [i, c] of categories.entries()) {
      await db.category.create({ data: { ...c, sortOrder: (i + 1) * 10 } });
    }
    console.log(`Created ${categories.length} categories.`);
  }

  if (process.env.SEED_DEMO !== "false" && (await db.product.count()) === 0) {
    const bySlug = new Map((await db.category.findMany()).map((c) => [c.slug, c.id]));
    for (const p of products) {
      const { category, price, sale, ...rest } = p;
      const categoryId = bySlug.get(category);
      if (!categoryId) continue;
      await db.product.create({
        data: {
          ...rest,
          categoryId,
          priceSen: price == null ? null : price * 100,
          salePriceSen: sale == null ? null : sale * 100,
        },
      });
    }
    console.log(`Created ${products.length} demo products.`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
