import type { MediaMood } from '../config/assets';
import type { GalleryItem } from '../components/ui';
import type { Product, ProductCategory, Supplier, VndAmount } from '../types';

export type ShopShowcaseGroupId = 'dac-san' | 'nong-san' | 'thu-cong';

export interface ShopShowcaseGroup {
  id: ShopShowcaseGroupId;
  title: string;
  eyebrow: string;
  description: string;
  mood: MediaMood;
}

export interface ShopProduct extends Product {
  category: ProductCategory;
  price: VndAmount;
  stock: number;
  mood: MediaMood;
  showcaseGroup: ShopShowcaseGroupId;
  subtitle: string;
  originNote: string;
  galleryItems: GalleryItem[];
  isSimulation: true;
}

export interface DemoPaymentMethodOption {
  value: string;
  label: string;
  note: string;
}

export const PRODUCT_CATEGORY_LABELS: Readonly<Record<ProductCategory, string>> = {
  specialty: 'Đặc sản',
  agriculture: 'Nông sản',
  craft: 'Thủ công mỹ nghệ',
  souvenir: 'Quà lưu niệm',
};

export const SHOP_SHOWCASE_GROUPS: readonly ShopShowcaseGroup[] = [
  {
    id: 'dac-san',
    title: 'Đặc sản Ba Vì',
    eyebrow: 'TINH HOA SỮA & MẬT NÚI',
    description:
      'Những hương vị sữa tươi, bánh sữa và mật ong hoa rừng gắn với ký ức cao nguyên Ba Vì (danh mục mô phỏng tham khảo).',
    mood: 'craft',
  },
  {
    id: 'nong-san',
    title: 'Nông sản địa phương',
    eyebrow: 'ĐỒI CHÈ & THẢO MỘC',
    description:
      'Chè xanh Ba Trại, thảo mộc cổ truyền và nông phẩm bản địa thu hái theo mùa (danh mục mô phỏng tham khảo).',
    mood: 'tea',
  },
  {
    id: 'thu-cong',
    title: 'Tinh hoa thủ công',
    eyebrow: 'BẢN SẮC DAO – MƯỜNG',
    description:
      'Sản phẩm thổ cẩm, mây tre đan và quà lưu niệm xanh tôn vinh nghề thủ công địa phương (danh mục mô phỏng tham khảo).',
    mood: 'heritage',
  },
];

export const DEMO_PAYMENT_METHODS: readonly DemoPaymentMethodOption[] = [
  {
    value: 'Chuyển khoản QR mô phỏng',
    label: 'Chuyển khoản QR mô phỏng',
    note: 'Không phát sinh giao dịch ngân hàng thật.',
  },
  {
    value: 'Thanh toán khi nhận hàng (mô phỏng)',
    label: 'Thanh toán khi nhận hàng (mô phỏng)',
    note: 'Chỉ tạo bản ghi đơn hàng cục bộ để kiểm thử luồng.',
  },
  {
    value: 'Ví điện tử demo',
    label: 'Ví điện tử demo',
    note: 'Mô phỏng bước chọn phương thức thanh toán trên thiết bị.',
  },
];

export const SHOP_SUPPLIERS: readonly Supplier[] = [
  {
    id: 'sup-sua-bavi',
    name: 'Hợp tác xã mô phỏng Sữa Ba Vì',
    address: 'Khu vực Tản Lĩnh, Ba Vì (dữ liệu mô phỏng)',
    contactNote:
      'Thông tin đơn vị cung cấp mô phỏng phục vụ demo B06–B07; đối tác chính thức sẽ cập nhật sau.',
  },
  {
    id: 'sup-che-batrai',
    name: 'Tổ hợp tác mô phỏng Chè Ba Trại',
    address: 'Xã Ba Trại, Ba Vì (dữ liệu mô phỏng)',
    contactNote:
      'Thông tin đơn vị cung cấp mô phỏng phục vụ trình diễn giao diện; không đại diện giao dịch thương mại thực tế.',
  },
  {
    id: 'sup-thucong-yenbai',
    name: 'Tổ nghề thủ công mô phỏng Yên Bài',
    address: 'Xã Yên Bài, Ba Vì (dữ liệu mô phỏng)',
    contactNote:
      'Thông tin đơn vị thủ công mô phỏng phục vụ trình diễn danh mục Tinh hoa Ba Vì.',
  },
  {
    id: 'sup-vanhoa-bavi',
    name: 'Không gian lưu niệm mô phỏng Ba Vì Xanh',
    address: 'Cụm du lịch Ba Vì (dữ liệu mô phỏng)',
    contactNote:
      'Đơn vị lưu niệm mô phỏng cho bản xem trước trải nghiệm du lịch xanh.',
  },
];

export const SUPPLIER_BY_ID: Readonly<Record<string, Supplier>> = SHOP_SUPPLIERS.reduce(
  (acc, supplier) => {
    acc[supplier.id] = supplier;
    return acc;
  },
  {} as Record<string, Supplier>,
);

function buildProductGallery(
  slug: string,
  name: string,
  primaryMood: MediaMood,
  secondaryMood: MediaMood,
  packagingLabel: string,
): GalleryItem[] {
  return [
    {
      id: `${slug}-main`,
      label: `Ảnh sản phẩm chính — ${name}`,
      path: `images/shop-demo/${slug}.svg`,
      mood: primaryMood,
      caption: 'Ảnh minh họa mô phỏng sản vật (slot thay ảnh thật từ khách hàng).',
    },
    {
      id: `${slug}-detail`,
      label: `Cận cảnh chất liệu & kết cấu — ${name}`,
      path: null,
      mood: secondaryMood,
      caption: 'Khung ảnh cận cảnh nguyên liệu / thủ công đặc trưng vùng Ba Vì.',
    },
    {
      id: `${slug}-packaging`,
      label: `Quy cách ${packagingLabel} — ${name}`,
      path: null,
      mood: 'forest',
      caption: 'Khung ảnh bao bì gợi ý cho quà tặng du lịch xanh.',
    },
  ];
}

const RAW_PRODUCTS_CATALOG: readonly ShopProduct[] = [
  {
    id: 'sp-01',
    slug: 'banh-sua-non-ba-vi',
    name: 'Bánh sữa non Ba Vì truyền thống',
    subtitle: 'Hộp quà mô phỏng · Vị sữa tươi dịu béo, ít ngọt',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 55000,
    stock: 24,
    mood: 'craft',
    producer: 'Hợp tác xã mô phỏng Sữa Ba Vì',
    supplierId: 'sup-sua-bavi',
    originNote: 'Dòng bánh sữa gợi nhớ nông trường Ba Vì (giá và thông số mô phỏng tham khảo).',
    description:
      'Bánh sữa mềm thơm nấu cô đặc theo phong cách truyền thống vùng chân núi Tản. Giao diện dùng mức giá và quy cách mô phỏng để trình diễn luồng xem chi tiết và giỏ hàng.',
    ingredients: 'Sữa bò tươi nguyên chất, đường tinh luyện, mạch nha (thành phần mô phỏng).',
    packaging: 'Hộp giấy kraft gập gọn 12 thanh bọc riêng.',
    weight: '220g (mô phỏng)',
    storageGuide: 'Để nơi khô ráo thoáng mát, dùng ngon trong 15 ngày sau khi mở hộp.',
    certification: 'Thông tin demo B06–B07 (chứng nhận chính thức cập nhật khi khách hàng bàn giao dữ liệu).',
    featured: true,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'banh-sua-non-ba-vi',
      'Bánh sữa non Ba Vì truyền thống',
      'craft',
      'tea',
      'Hộp giấy kraft 220g',
    ),
  },
  {
    id: 'sp-02',
    slug: 'sua-chua-de-len-men-tu-nhien',
    name: 'Set sữa chua dê lên men dịu nhẹ',
    subtitle: 'Thùng mô phỏng 12 hũ · Trải nghiệm ẩm thực trang trại',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 85000,
    stock: 16,
    mood: 'lake',
    producer: 'Hợp tác xã mô phỏng Sữa Ba Vì',
    supplierId: 'sup-sua-bavi',
    originNote: 'Sản phẩm giới thiệu nhóm đặc sản sữa Ba Vì trong bản thử nghiệm.',
    description:
      'Vị sữa chua sánh mịn, thanh mát thường được du khách lựa chọn khi ghé các điểm trải nghiệm nông trại Ba Vì. Mức giá hiển thị chỉ phục vụ mô phỏng giỏ hàng.',
    ingredients: 'Sữa dê thanh trùng, men sữa chua tự nhiên, đường mía nhẹ (mô phỏng).',
    packaging: 'Khay giấy 12 hũ kèm túi giữ nhiệt gợi ý.',
    weight: '12 × 100g (mô phỏng)',
    storageGuide: 'Bảo quản lạnh ở 4–6°C (mô phỏng tham khảo).',
    certification: 'Sản phẩm mô phỏng — chưa kích hoạt bán hàng trực tuyến.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'sua-chua-de-len-men-tu-nhien',
      'Set sữa chua dê lên men dịu nhẹ',
      'lake',
      'craft',
      'Khay 12 hũ mô phỏng',
    ),
  },
  {
    id: 'sp-03',
    slug: 'mat-ong-hoa-rung-tan-vien',
    name: 'Mật ong hoa rừng Tản Viên',
    subtitle: 'Chai thủy tinh mô phỏng 500ml · Hương hoa rừng mùa xuân',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 195000,
    stock: 12,
    mood: 'forest',
    producer: 'Tổ hợp tác mô phỏng Chè Ba Trại',
    supplierId: 'sup-che-batrai',
    originNote: 'Thu hoạch theo mùa hoa rừng sườn núi Ba Vì (mô phỏng).',
    description:
      'Mật ong vàng sóng sánh, hương hoa tự nhiên vùng đệm Vườn quốc gia Ba Vì. Toàn bộ chỉ tiêu, khối lượng và giá bán trên bản demo mang tính minh họa.',
    ingredients: '100% mật ong hoa rừng tự nhiên (mô phỏng).',
    packaging: 'Chai thủy tinh nắp gỗ kèm hộp giấy tái chế.',
    weight: '500ml (mô phỏng)',
    storageGuide: 'Đậy kín nắp, đặt nơi thoáng mát, tránh ánh nắng trực tiếp.',
    certification: 'Hồ sơ sản vật mô phỏng — chờ đối chiếu thông tin từ khách hàng.',
    featured: true,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'mat-ong-hoa-rung-tan-vien',
      'Mật ong hoa rừng Tản Viên',
      'forest',
      'craft',
      'Chai thủy tinh 500ml',
    ),
  },
  {
    id: 'sp-04',
    slug: 'caramen-sua-tuoi-cao-nguyen',
    name: 'Caramen sữa tươi cao nguyên',
    subtitle: 'Hộp mô phỏng 6 hũ · Mềm mịn hương caramel dịu',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 68000,
    stock: 20,
    mood: 'craft',
    producer: 'Hợp tác xã mô phỏng Sữa Ba Vì',
    supplierId: 'sup-sua-bavi',
    originNote: 'Món tráng miệng quen thuộc tại các trạm dừng chân Ba Vì (mô phỏng).',
    description:
      'Kết cấu mềm mịn từ sữa tươi và đường thắng vàng hổ phách. Thông số và hình ảnh hiện là khung mẫu thay thế được.',
    ingredients: 'Sữa bò tươi, trứng gà, đường nâu caramel (mô phỏng).',
    packaging: 'Hộp giấy cứng 6 hũ dùng một lần thân thiện môi trường.',
    weight: '6 × 90g (mô phỏng)',
    storageGuide: 'Giữ lạnh và sử dụng trong ngày sau khi nhận hàng (mô phỏng).',
    certification: 'Dữ liệu minh họa phục vụ kiểm thử trải nghiệm người dùng.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'caramen-sua-tuoi-cao-nguyen',
      'Caramen sữa tươi cao nguyên',
      'craft',
      'lake',
      'Hộp 6 hũ mô phỏng',
    ),
  },
  {
    id: 'sp-05',
    slug: 'che-xanh-ba-trai-sao-tay',
    name: 'Chè xanh Ba Trại sao tay',
    subtitle: 'Gói thiếc hút chân không · Hương cốm dịu vùng đồi chè',
    category: 'agriculture',
    showcaseGroup: 'nong-san',
    price: 145000,
    stock: 18,
    mood: 'tea',
    producer: 'Tổ hợp tác mô phỏng Chè Ba Trại',
    supplierId: 'sup-che-batrai',
    originNote: 'Lá chè thu hái buổi sớm tại đồi chè Ba Trại (mô phỏng).',
    description:
      'Nước chè xanh vàng trong, vị chát dịu và hậu ngọt lâu. Bản demo sử dụng mức giá giả lập để minh họa danh mục Nông sản địa phương.',
    ingredients: 'Búp chè xanh Ba Trại một tôm hai lá (mô phỏng).',
    packaging: 'Túi kraft lót bạc khóa kéo giữ hương.',
    weight: '250g (mô phỏng)',
    storageGuide: 'Kéo kín miệng túi sau khi pha, tránh nơi ẩm mốc.',
    certification: 'Chưa gắn nhãn chứng nhận thực tế — dữ liệu demo B06.',
    featured: true,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'che-xanh-ba-trai-sao-tay',
      'Chè xanh Ba Trại sao tay',
      'tea',
      'forest',
      'Túi giữ hương 250g',
    ),
  },
  {
    id: 'sp-06',
    slug: 'tra-thao-moc-la-tam-co-truyen',
    name: 'Thảo mộc xông & ngâm chân Dao Ba Vì',
    subtitle: 'Hộp mô phỏng 5 gói lọc · Hương sả, quế và lá rừng',
    category: 'agriculture',
    showcaseGroup: 'nong-san',
    price: 160000,
    stock: 14,
    mood: 'forest',
    producer: 'Tổ nghề thủ công mô phỏng Yên Bài',
    supplierId: 'sup-thucong-yenbai',
    originNote: 'Lấy cảm hứng từ tri thức thảo mộc truyền thống người Dao (mô phỏng).',
    description:
      'Tổ hợp lá rừng phơi khô đóng túi lọc tiện dụng để ngâm chân thư giãn sau hành trình leo núi. Không thay thế tư vấn y tế.',
    ingredients: 'Lá sả, vỏ quế, gừng gió, thảo mộc rừng phơi khô (mô phỏng).',
    packaging: 'Hộp giấy tái chế 5 túi lọc vải không dệt.',
    weight: '5 × 40g (mô phỏng)',
    storageGuide: 'Bảo quản nơi khô thoáng, tránh ẩm.',
    certification: 'Thông tin mô phỏng du lịch trải nghiệm — không phải dược phẩm.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'tra-thao-moc-la-tam-co-truyen',
      'Thảo mộc xông & ngâm chân Dao Ba Vì',
      'forest',
      'tea',
      'Hộp 5 túi lọc mô phỏng',
    ),
  },
  {
    id: 'sp-07',
    slug: 'tinh-bot-san-day-ta-ba-vi',
    name: 'Tinh bột sắn dây ta lọc kỹ',
    subtitle: 'Hũ mô phỏng 500g · Cánh trắng giòn, dễ hòa tan',
    category: 'agriculture',
    showcaseGroup: 'nong-san',
    price: 125000,
    stock: 22,
    mood: 'tea',
    producer: 'Tổ hợp tác mô phỏng Chè Ba Trại',
    supplierId: 'sup-che-batrai',
    originNote: 'Nông sản truyền thống các xã vùng đồi Ba Vì (mô phỏng).',
    description:
      'Tinh bột sắn dây được lọc qua nhiều lượt nước suối sạch và sấy khô nhẹ. Sản phẩm hiển thị để kiểm thử phân loại Nông sản và tìm kiếm.',
    ingredients: '100% củ sắn dây ta (mô phỏng).',
    packaging: 'Hũ thủy tinh hoặc túi giấy kraft 500g.',
    weight: '500g (mô phỏng)',
    storageGuide: 'Đậy nắp kín ở nhiệt độ phòng, tránh ẩm.',
    certification: 'Dữ liệu tham khảo demo — giá thực tế do đơn vị cung cấp công bố.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'tinh-bot-san-day-ta-ba-vi',
      'Tinh bột sắn dây ta lọc kỹ',
      'tea',
      'craft',
      'Hũ mô phỏng 500g',
    ),
  },
  {
    id: 'sp-08',
    slug: 'khoai-lang-mat-doi-van-hoa',
    name: 'Khoai lang mật đồi Ba Vì sấy dẻo',
    subtitle: 'Gói mô phỏng 300g · Ngọt thanh tự nhiên, không phụ gia',
    category: 'agriculture',
    showcaseGroup: 'nong-san',
    price: 75000,
    stock: 30,
    mood: 'news',
    producer: 'Tổ hợp tác mô phỏng Chè Ba Trại',
    supplierId: 'sup-che-batrai',
    originNote: 'Nông phẩm đất đồi đỏ vàng vùng bán sơn địa Ba Vì (mô phỏng).',
    description:
      'Miếng khoai lang sấy dẻo giữ độ mềm và vị ngọt tự nhiên, thích hợp làm đồ ăn nhẹ trên các cung đường trekking.',
    ingredients: 'Khoai lang mật nguyên củ (mô phỏng).',
    packaging: 'Túi giấy sinh học phân hủy chậm 300g.',
    weight: '300g (mô phỏng)',
    storageGuide: 'Dùng trong 20 ngày kể từ ngày mở gói (mô phỏng).',
    certification: 'Sản phẩm mô phỏng — phục vụ kiểm thử bộ lọc & sắp xếp giá.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'khoai-lang-mat-doi-van-hoa',
      'Khoai lang mật đồi Ba Vì sấy dẻo',
      'news',
      'tea',
      'Túi 300g mô phỏng',
    ),
  },
  {
    id: 'sp-09',
    slug: 'khan-tho-cam-det-tay-yen-bai',
    name: 'Khăn choàng thổ cẩm họa tiết núi Tản',
    subtitle: 'Phiên bản thủ công mô phỏng · Sợi cotton nhuộm tự nhiên',
    category: 'craft',
    showcaseGroup: 'thu-cong',
    price: 290000,
    stock: 8,
    mood: 'heritage',
    producer: 'Tổ nghề thủ công mô phỏng Yên Bài',
    supplierId: 'sup-thucong-yenbai',
    originNote: 'Lấy cảm hứng từ hoa văn dệt truyền thống cộng đồng Mường – Dao (mô phỏng).',
    description:
      'Khăn dệt thủ công với họa tiết hình học mô phỏng đường nét dãy núi Ba Vì. Số lượng tồn kho giới hạn để kiểm thử bước tăng/giảm trong giỏ hàng.',
    ingredients: 'Sợi cotton thô, màu nhuộm thảo mộc tự nhiên (mô phỏng).',
    packaging: 'Bọc vải lanh kèm thẻ kể chuyện làng nghề.',
    weight: '180 × 45cm · 260g (mô phỏng)',
    storageGuide: 'Giặt tay nhẹ với nước mát, phơi bóng râm.',
    certification: 'Sản phẩm thủ công mô phỏng cho trải nghiệm số B06–B07.',
    featured: true,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'khan-tho-cam-det-tay-yen-bai',
      'Khăn choàng thổ cẩm họa tiết núi Tản',
      'heritage',
      'craft',
      'Hộp vải lanh mô phỏng',
    ),
  },
  {
    id: 'sp-10',
    slug: 'gio-tre-dan-du-lich-xanh',
    name: 'Túi tre đan thủ công đồng hành xanh',
    subtitle: 'Đồ thủ công tái sử dụng · Thay thế túi nilon khi đi dã ngoại',
    category: 'craft',
    showcaseGroup: 'thu-cong',
    price: 210000,
    stock: 10,
    mood: 'craft',
    producer: 'Tổ nghề thủ công mô phỏng Yên Bài',
    supplierId: 'sup-thucong-yenbai',
    originNote: 'Gợi ý quà tặng xanh gắn với thông điệp giảm rác thải nhựa Ba Vì (mô phỏng).',
    description:
      'Giỏ đan từ nan tre xử lý tự nhiên, gọn nhẹ để đựng bình nước cá nhân và đặc sản mang về.',
    ingredients: 'Tre nứa địa phương, quai vải canvas (mô phỏng).',
    packaging: 'Thẻ giấy tái chế kèm hướng dẫn bảo quản.',
    weight: '32 × 24 × 12cm (mô phỏng)',
    storageGuide: 'Để nơi khô ráo, lau bằng khăn ẩm khi bám bụi.',
    certification: 'Thông số mô phỏng — kiểm thử chi tiết sản phẩm & gallery.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'gio-tre-dan-du-lich-xanh',
      'Túi tre đan thủ công đồng hành xanh',
      'craft',
      'forest',
      'Thẻ giấy tái chế',
    ),
  },
  {
    id: 'sp-11',
    slug: 'bo-the-ky-uc-nui-tan',
    name: 'Bộ bưu thiếp & huy hiệu ký ức Núi Tản',
    subtitle: 'Set quà lưu niệm mô phỏng · 6 góc nhìn di sản & rừng xanh',
    category: 'souvenir',
    showcaseGroup: 'thu-cong',
    price: 95000,
    stock: 25,
    mood: 'heritage',
    producer: 'Không gian lưu niệm mô phỏng Ba Vì Xanh',
    supplierId: 'sup-vanhoa-bavi',
    originNote: 'Bộ quà lưu niệm đồng bộ với Hộ chiếu Ba Vì Xanh (mô phỏng).',
    description:
      'Bộ 6 bưu thiếp giấy mỹ thuật kèm huy hiệu kim loại nhỏ để lưu giữ hành trình chinh phục các cột mốc Ba Vì.',
    ingredients: 'Giấy mỹ thuật tái chế định lượng 300gsm, huy hiệu hợp kim nhẹ (mô phỏng).',
    packaging: 'Phong bì giấy kraft đóng dấu sáp minh họa.',
    weight: '140g (mô phỏng)',
    storageGuide: 'Tránh tiếp xúc trực tiếp với nước.',
    certification: 'Quà lưu niệm mô phỏng phục vụ mục đích demo.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'bo-the-ky-uc-nui-tan',
      'Bộ bưu thiếp & huy hiệu ký ức Núi Tản',
      'heritage',
      'lake',
      'Phong bì giấy kraft',
    ),
  },
  {
    id: 'sp-12',
    slug: 'san-pham-van-hoa-dao',
    name: 'Bộ trà gốm men rạn họa tiết lá rừng',
    subtitle: 'Phiên bản giới hạn tạm hết hàng · Kiểm thử trạng thái hết hàng',
    category: 'craft',
    showcaseGroup: 'thu-cong',
    price: 340000,
    stock: 0,
    mood: 'heritage',
    producer: 'Không gian lưu niệm mô phỏng Ba Vì Xanh',
    supplierId: 'sup-vanhoa-bavi',
    originNote: 'Mục này chủ động đặt stock = 0 để kiểm thử trạng thái Hết hàng theo đặc tả B06.',
    description:
      'Bộ ấm chén gốm thủ công men rạn tông rêu rừng dùng để thưởng trà Ba Trại. Hiện đang ở trạng thái Hết hàng tạm thời trong kho mô phỏng.',
    ingredients: 'Đất sét cao lanh tráng men rạn thủ công (mô phỏng).',
    packaging: 'Hộp gỗ thông lót rơm khô.',
    weight: '850g (mô phỏng)',
    storageGuide: 'Rửa tay bằng nước ấm sau khi thưởng trà.',
    certification: 'Trạng thái hết hàng mô phỏng phục vụ QA nút thêm giỏ.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'san-pham-van-hoa-dao',
      'Bộ trà gốm men rạn họa tiết lá rừng',
      'heritage',
      'tea',
      'Hộp gỗ thông mô phỏng',
    ),
  },
];

const CLIENT_PRODUCT_MEDIA: Partial<
  Record<
    string,
    {
      cover: string;
      gallery: ReadonlyArray<{ path: string; label: string; caption: string; mood: MediaMood }>;
    }
  >
> = {
  'sp-01': {
    cover: 'assets/images/shop/banh-sua-ba-vi.webp',
    gallery: [
      {
        path: 'assets/images/shop/banh-sua-ba-vi.webp',
        label: 'Bánh sữa Ba Vì — Hình ảnh sản phẩm tham khảo',
        caption: 'Ảnh tư liệu khách hàng cung cấp minh họa đặc sản bánh sữa Ba Vì.',
        mood: 'craft',
      },
    ],
  },
  'sp-03': {
    cover: 'assets/images/shop/mat-ong-ba-vi.webp',
    gallery: [
      {
        path: 'assets/images/shop/mat-ong-ba-vi.webp',
        label: 'Mật ong hoa rừng & hoa nhãn Tản Viên – Ba Vì',
        caption: 'Ảnh tư liệu khách hàng cung cấp minh họa đặc sản mật ong Ba Vì.',
        mood: 'forest',
      },
    ],
  },
  'sp-05': {
    cover: 'assets/images/shop/che-ba-trai-02.webp',
    gallery: [
      {
        path: 'assets/images/shop/che-ba-trai-02.webp',
        label: 'Chè xanh Ba Trại và hoa chè tươi',
        caption: 'Búp chè xanh khô và chén nước chè tham khảo từ vùng đồi chè Ba Trại.',
        mood: 'tea',
      },
      {
        path: 'assets/images/destinations/doi-che-ba-trai-02.jpg',
        label: 'Vùng nguyên liệu đồi chè Ba Trại',
        caption: 'Toàn cảnh đồi chè Ba Trại — ảnh dùng chung với thư viện điểm đến D13.',
        mood: 'tea',
      },
    ],
  },
  'sp-06': {
    cover: 'assets/images/shop/duoc-lieu-ba-vi-01.jpg',
    gallery: [
      {
        path: 'assets/images/shop/duoc-lieu-ba-vi-01.jpg',
        label: 'Sản phẩm lá tắm thảo dược truyền thống người Dao',
        caption: 'Gói dược liệu lá tắm cổ truyền do cộng đồng địa phương giới thiệu.',
        mood: 'forest',
      },
      {
        path: 'assets/images/shop/duoc-lieu-ba-vi-02.jpg',
        label: 'Sơ chế dược liệu truyền thống người Dao',
        caption: 'Công đoạn băm thái và chuẩn bị lá thuốc Nam của người dân địa phương.',
        mood: 'forest',
      },
      {
        path: 'assets/images/shop/duoc-lieu-ba-vi-03.jpg',
        label: 'Thu hái thảo dược giữa rừng Ba Vì',
        caption: 'Nguồn nguyên liệu thảo mộc gắn với tri thức bản địa người Dao Quần Chẹt.',
        mood: 'tea',
      },
    ],
  },
  'sp-09': {
    cover: 'assets/images/shop/tho-cam-nguoi-muong-02.jpg',
    gallery: [
      {
        path: 'assets/images/shop/tho-cam-nguoi-muong-02.jpg',
        label: 'Hoa văn thổ cẩm dệt tay truyền thống',
        caption: 'Ảnh tư liệu khách hàng minh họa họa tiết thổ cẩm rực rỡ của đồng bào.',
        mood: 'heritage',
      },
      {
        path: 'assets/images/shop/tho-cam-nguoi-muong-01.jpg',
        label: 'Khung cửi dệt thổ cẩm truyền thống người Mường',
        caption: 'Nghề dệt thủ công được gìn giữ trong đời sống văn hóa cộng đồng.',
        mood: 'heritage',
      },
    ],
  },
};

export interface ShopSpecialtyShowcaseItem {
  id: string;
  title: string;
  groupLabel: string;
  description: string;
  note: string;
  mood: MediaMood;
  galleryItems: GalleryItem[];
}

export const SHOP_SPECIALTY_SHOWCASE: readonly ShopSpecialtyShowcaseItem[] = [
  {
    id: 'sua-tuoi-ba-vi',
    title: 'Sữa tươi Ba Vì',
    groupLabel: 'Đặc sản Ba Vì',
    description:
      'Sản phẩm sữa thanh trùng và tiệt trùng gắn liền với vùng chăn nuôi bò sữa dưới chân núi Tản.',
    note: 'Ảnh tư liệu tham khảo (chưa gán SKU bán hàng riêng).',
    mood: 'lake',
    galleryItems: [
      {
        id: 'sua-tuoi-1',
        label: 'Sữa tươi thanh trùng & tiệt trùng Ba Vì',
        path: 'assets/images/shop/sua-tuoi-ba-vi.jpg',
        mood: 'lake',
        caption: 'Hình ảnh tham khảo sản phẩm sữa tươi Ba Vì do khách hàng cung cấp.',
      },
    ],
  },
  {
    id: 'ga-doi-ba-vi',
    title: 'Gà đồi Ba Vì',
    groupLabel: 'Đặc sản địa phương',
    description:
      'Đặc sản ẩm thực quen thuộc của các nhà hàng và điểm dừng chân dưới chân núi Ba Vì.',
    note: 'Bộ 3 ảnh tư liệu tham khảo.',
    mood: 'craft',
    galleryItems: [
      {
        id: 'ga-doi-1',
        label: 'Gà đồi Ba Vì chế biến truyền thống',
        path: 'assets/images/shop/ga-doi-ba-vi-01.jpg',
        mood: 'craft',
        caption: 'Món gà đồi thường xuất hiện trong thực đơn trải nghiệm ẩm thực Ba Vì.',
      },
      {
        id: 'ga-doi-2',
        label: 'Gà đồi Ba Vì — Góc ảnh 02',
        path: 'assets/images/shop/ga-doi-ba-vi-02.jpg',
        mood: 'craft',
        caption: 'Ảnh tư liệu khách hàng về đặc sản gà đồi Ba Vì.',
      },
      {
        id: 'ga-doi-3',
        label: 'Gà đồi Ba Vì — Góc ảnh 03',
        path: 'assets/images/shop/ga-doi-ba-vi-03.webp',
        mood: 'craft',
        caption: 'Ảnh tư liệu khách hàng về ẩm thực gà đồi địa phương.',
      },
    ],
  },
  {
    id: 'da-dieu-ba-vi',
    title: 'Chăn nuôi đà điểu Ba Vì',
    groupLabel: 'Nông sản địa phương',
    description:
      'Mô hình chăn nuôi đặc trưng tại vùng bán sơn địa Ba Vì góp phần đa dạng hóa sản vật địa phương.',
    note: 'Ảnh tư liệu tham khảo (chưa gán SKU bán hàng riêng).',
    mood: 'forest',
    galleryItems: [
      {
        id: 'da-dieu-1',
        label: 'Đàn đà điểu tại cơ sở chăn nuôi Ba Vì',
        path: 'assets/images/shop/da-dieu-ba-vi.jpg',
        mood: 'forest',
        caption: 'Ảnh tư liệu khách hàng về hoạt động chăn nuôi đà điểu Ba Vì.',
      },
    ],
  },
  {
    id: 'khoai-lang-dong-thai',
    title: 'Khoai lang Đồng Thái',
    groupLabel: 'Nông sản địa phương',
    description:
      'Nông sản củ tươi đặc trưng của vùng đất Đồng Thái, Ba Vì được đóng gói giới thiệu theo mùa vụ.',
    note: 'Ảnh tư liệu tham khảo (khác với SKU khoai sấy dẻo mô phỏng).',
    mood: 'news',
    galleryItems: [
      {
        id: 'khoai-lang-1',
        label: 'Khoai lang tươi Đồng Thái',
        path: 'assets/images/shop/khoai-lang-dong-thai.jpg',
        mood: 'news',
        caption: 'Ảnh tư liệu khách hàng giới thiệu khoai lang Đồng Thái.',
      },
    ],
  },
  {
    id: 'mien-dong-minh-hong',
    title: 'Miến dong Minh Hồng',
    groupLabel: 'Nông sản địa phương',
    description:
      'Nông sản chế biến truyền thống từ củ dong riềng vùng núi Tản, phơi nắng tự nhiên trên phên tre.',
    note: 'Bộ 2 ảnh tư liệu tham khảo.',
    mood: 'craft',
    galleryItems: [
      {
        id: 'mien-dong-1',
        label: 'Sợi miến dong Minh Hồng phơi nắng trên phên tre',
        path: 'assets/images/shop/mien-dong-minh-hong-01.jpg',
        mood: 'craft',
        caption: 'Ảnh tư liệu khách hàng về sản phẩm miến dong truyền thống.',
      },
      {
        id: 'mien-dong-2',
        label: 'Sản phẩm miến dong đóng gói giới thiệu OCOP',
        path: 'assets/images/shop/mien-dong-minh-hong-02.jpg',
        mood: 'craft',
        caption: 'Ảnh tư liệu khách hàng về quy cách đóng gói miến dong.',
      },
    ],
  },
  {
    id: 'trang-phuc-nguoi-dao',
    title: 'Trang phục thêu tay người Dao',
    groupLabel: 'Tinh hoa thủ công',
    description:
      'Nét đẹp thêu tay, dải thắt lưng và hoa văn truyền thống của cộng đồng người Dao tại Ba Vì.',
    note: 'Bộ 3 ảnh tư liệu văn hóa tham khảo.',
    mood: 'heritage',
    galleryItems: [
      {
        id: 'trang-phuc-dao-1',
        label: 'Trang phục truyền thống cộng đồng người Dao',
        path: 'assets/images/shop/trang-phuc-nguoi-dao-01.jpg',
        mood: 'heritage',
        caption: 'Ảnh tư liệu khách hàng về trang phục người Dao tại Ba Vì.',
      },
      {
        id: 'trang-phuc-dao-2',
        label: 'Cận cảnh họa tiết thêu tay trên áo người Dao',
        path: 'assets/images/shop/trang-phuc-nguoi-dao-02.jpg',
        mood: 'heritage',
        caption: 'Chi tiết thêu thủ công mang bản sắc văn hóa dân tộc Dao.',
      },
      {
        id: 'trang-phuc-dao-3',
        label: 'Đai lưng và phụ kiện truyền thống người Dao',
        path: 'assets/images/shop/trang-phuc-nguoi-dao-03.jpg',
        mood: 'heritage',
        caption: 'Cận cảnh phụ kiện và dải vải màu sắc trong trang phục người Dao.',
      },
    ],
  },
];

export const PRODUCTS_CATALOG: readonly ShopProduct[] = RAW_PRODUCTS_CATALOG.map((product) => {
  const clientMedia = CLIENT_PRODUCT_MEDIA[product.id];
  if (!clientMedia) {
    return {
      ...product,
      image_url: `images/shop-demo/${product.slug}.svg`,
    };
  }

  const realGallery: GalleryItem[] = clientMedia.gallery.map((entry, idx) => ({
    id: `${product.slug}-client-${idx + 1}`,
    label: entry.label,
    path: entry.path,
    mood: entry.mood,
    caption: entry.caption,
  }));

  const mergedGallery =
    realGallery.length >= 3
      ? realGallery
      : [...realGallery, ...product.galleryItems.slice(realGallery.length)];

  return {
    ...product,
    image_url: clientMedia.cover,
    galleryItems: mergedGallery,
  };
});

export const PRODUCT_BY_ID: Readonly<Record<string, ShopProduct>> = PRODUCTS_CATALOG.reduce(
  (acc, product) => {
    acc[product.id] = product;
    return acc;
  },
  {} as Record<string, ShopProduct>,
);

export const PRODUCT_BY_SLUG: Readonly<Record<string, ShopProduct>> = PRODUCTS_CATALOG.reduce(
  (acc, product) => {
    acc[product.slug] = product;
    return acc;
  },
  {} as Record<string, ShopProduct>,
);

export function getRelatedProducts(product: ShopProduct, limit = 3): ShopProduct[] {
  const sameCategory = PRODUCTS_CATALOG.filter(
    (item) => item.id !== product.id && item.category === product.category,
  );
  const sameGroup = PRODUCTS_CATALOG.filter(
    (item) =>
      item.id !== product.id &&
      item.category !== product.category &&
      item.showcaseGroup === product.showcaseGroup,
  );
  return [...sameCategory, ...sameGroup].slice(0, limit);
}
