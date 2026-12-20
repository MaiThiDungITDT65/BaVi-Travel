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
      'Những hương vị sữa tươi, bánh sữa và mật ong hoa rừng gắn với ký ức cao nguyên Ba Vì (thông tin tham khảo).',
    mood: 'craft',
  },
  {
    id: 'nong-san',
    title: 'Nông sản địa phương',
    eyebrow: 'ĐỒI CHÈ & THẢO MỘC',
    description:
      'Chè xanh Ba Trại, thảo mộc cổ truyền và nông phẩm bản địa thu hái theo mùa (thông tin tham khảo).',
    mood: 'tea',
  },
  {
    id: 'thu-cong',
    title: 'Tinh hoa thủ công',
    eyebrow: 'BẢN SẮC DAO – MƯỜNG',
    description:
      'Sản phẩm thổ cẩm, mây tre đan và quà lưu niệm xanh tôn vinh nghề thủ công địa phương (thông tin tham khảo).',
    mood: 'heritage',
  },
];

export const DEMO_PAYMENT_METHODS: readonly DemoPaymentMethodOption[] = [
  {
    value: 'Chuyển khoản QR mô phỏng',
    label: 'Chuyển khoản QR',
    note: 'Không phát sinh giao dịch ngân hàng thật.',
  },
  {
    value: 'Thanh toán khi nhận hàng',
    label: 'Thanh toán khi nhận hàng',
    note: 'Chỉ tạo bản ghi đơn hàng trên thiết bị.',
  },
  {
    value: 'Ví điện tử demo',
    label: 'Ví điện tử',
    note: 'Thanh toán trực tuyến đang được hoàn thiện.',
  },
];

export const SHOP_SUPPLIERS: readonly Supplier[] = [
  {
    id: 'sup-sua-bavi',
    name: 'Hợp tác xã Sữa Ba Vì (tham khảo)',
    address: 'Khu vực Tản Lĩnh, Ba Vì (địa chỉ tham khảo)',
    contactNote:
      'Thông tin đơn vị cung cấp mang tính tham khảo; đối tác chính thức sẽ được cập nhật khi xác nhận.',
  },
  {
    id: 'sup-che-batrai',
    name: 'Tổ hợp tác Chè Ba Trại (tham khảo)',
    address: 'Xã Ba Trại, Ba Vì (địa chỉ tham khảo)',
    contactNote:
      'Thông tin đơn vị cung cấp mang tính tham khảo; đối tác chính thức sẽ được cập nhật khi xác nhận.',
  },
  {
    id: 'sup-thucong-yenbai',
    name: 'Tổ nghề thủ công Yên Bài (tham khảo)',
    address: 'Xã Yên Bài, Ba Vì (địa chỉ tham khảo)',
    contactNote:
      'Thông tin đơn vị thủ công mang tính tham khảo cho danh mục Tinh hoa Ba Vì.',
  },
  {
    id: 'sup-vanhoa-bavi',
    name: 'Không gian lưu niệm Ba Vì Xanh (tham khảo)',
    address: 'Cụm du lịch Ba Vì (địa chỉ tham khảo)',
    contactNote:
      'Thông tin đơn vị lưu niệm mang tính tham khảo.',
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
      caption: 'Hình ảnh minh họa sản vật Ba Vì.',
    },
    {
      id: `${slug}-detail`,
      label: `Cận cảnh chất liệu & kết cấu — ${name}`,
      path: null,
      mood: secondaryMood,
      caption: 'Hình ảnh cận cảnh nguyên liệu đang được cập nhật.',
    },
    {
      id: `${slug}-packaging`,
      label: `Quy cách ${packagingLabel} — ${name}`,
      path: null,
      mood: 'forest',
      caption: 'Hình ảnh quy cách đóng gói đang được cập nhật.',
    },
  ];
}

const RAW_PRODUCTS_CATALOG: readonly ShopProduct[] = [
  {
    id: 'sp-01',
    slug: 'banh-sua-non-ba-vi',
    name: 'Bánh sữa non Ba Vì truyền thống',
    subtitle: 'Hộp quà · Vị sữa tươi dịu béo, ít ngọt',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 55000,
    stock: 24,
    mood: 'craft',
    producer: 'Hợp tác xã Sữa Ba Vì (tham khảo)',
    supplierId: 'sup-sua-bavi',
    originNote: 'Dòng bánh sữa gợi nhớ nông trường Ba Vì (giá và thông số tham khảo).',
    description:
      'Bánh sữa mềm thơm nấu cô đặc theo phong cách truyền thống vùng chân núi Tản. Mức giá và quy cách hiển thị mang tính tham khảo.',
    ingredients: 'Sữa bò tươi nguyên chất, đường tinh luyện, mạch nha (thành phần tham khảo).',
    packaging: 'Hộp giấy kraft gập gọn 12 thanh bọc riêng.',
    weight: '220g',
    storageGuide: 'Để nơi khô ráo thoáng mát, dùng ngon trong 15 ngày sau khi mở hộp.',
    certification: 'Thông tin chứng nhận chính thức sẽ được cập nhật khi đối tác xác nhận.',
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
    name: 'Sữa chua hiệu Con Dê Sữa (Chị Vàng Ba Vì)',
    subtitle: 'Sữa chua sữa bò kết hợp sữa dê · Thông tin tham khảo theo nhãn sản phẩm',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 85000,
    stock: 16,
    mood: 'lake',
    producer: 'Công ty CP Sữa Chị Vàng Ba Vì (tham khảo)',
    supplierId: 'sup-sua-bavi',
    originNote: 'Thông tin sản phẩm tham khảo theo nhãn hàng; không khẳng định quan hệ đối tác hay giá bán chính thức (Nguồn ảnh: Công ty CP Sữa Chị Vàng Ba Vì / Bình chọn hàng Việt).',
    description:
      'Sản phẩm sữa chua hiệu Con Dê Sữa kết hợp thành phần từ sữa bò và sữa dê theo thông tin trên tư liệu sản phẩm. Mức giá và số lượng hiển thị mang tính tham khảo.',
    ingredients: 'Sữa bò, sữa dê, men sữa chua và đường (tham khảo theo tư liệu nhãn sản phẩm).',
    packaging: 'Đóng hộp theo quy cách nhà sản xuất (cần xác nhận quy cách khi đặt mua thực tế).',
    weight: 'Theo quy cách thực tế của nhà sản xuất',
    storageGuide: 'Bảo quản lạnh theo hướng dẫn trên bao bì sản phẩm.',
    certification: 'Thông tin chứng nhận và đối tác phân phối chờ xác nhận chính thức.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'sua-chua-de-len-men-tu-nhien',
      'Sữa chua hiệu Con Dê Sữa (Chị Vàng Ba Vì)',
      'lake',
      'craft',
      'Hộp theo quy cách nhà sản xuất',
    ),
  },
  {
    id: 'sp-03',
    slug: 'mat-ong-hoa-rung-tan-vien',
    name: 'Mật ong hoa rừng Tản Viên',
    subtitle: 'Chai thủy tinh 500ml · Hương hoa rừng mùa xuân',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 195000,
    stock: 12,
    mood: 'forest',
    producer: 'Tổ hợp tác Chè Ba Trại (tham khảo)',
    supplierId: 'sup-che-batrai',
    originNote: 'Thu hoạch theo mùa hoa rừng sườn núi Ba Vì.',
    description:
      'Mật ong vàng sóng sánh, hương hoa tự nhiên vùng đệm Vườn quốc gia Ba Vì. Các chỉ tiêu, khối lượng và giá bán hiển thị mang tính tham khảo.',
    ingredients: '100% mật ong hoa rừng tự nhiên.',
    packaging: 'Chai thủy tinh nắp gỗ kèm hộp giấy tái chế.',
    weight: '500ml',
    storageGuide: 'Đậy kín nắp, đặt nơi thoáng mát, tránh ánh nắng trực tiếp.',
    certification: 'Thông tin chứng nhận và nguồn gốc đang chờ đối tác xác nhận.',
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
    name: 'Sữa Caramen Con Bò Vàng Ba Vì (Hộp 12 cốc)',
    subtitle: 'Hộp 12 cốc theo nhãn bao bì · Thông tin tham khảo',
    category: 'specialty',
    showcaseGroup: 'dac-san',
    price: 68000,
    stock: 20,
    mood: 'craft',
    producer: 'COBOVAMILK — Con Bò Vàng Ba Vì (tham khảo)',
    supplierId: 'sup-sua-bavi',
    originNote: 'Quy cách hộp 12 cốc hiển thị theo bao bì tư liệu; không khẳng định quan hệ đối tác hay giá bán chính thức (Nguồn ảnh: COBOVAMILK).',
    description:
      'Sản phẩm Sữa Caramen Con Bò Vàng Ba Vì đóng hộp 12 cốc theo tư liệu bao bì tham khảo. Mức giá và số lượng hiển thị trên website mang tính tham khảo.',
    ingredients: 'Sữa tươi, đường caramel và nguyên liệu theo công bố trên bao bì nhà sản xuất.',
    packaging: 'Hộp 12 cốc theo nhãn bao bì sản phẩm.',
    weight: '12 cốc / hộp (khối lượng tịnh theo bao bì thực tế)',
    storageGuide: 'Bảo quản lạnh theo hướng dẫn trên bao bì sản phẩm.',
    certification: 'Thông tin chứng nhận và đối tác phân phối chờ xác nhận chính thức.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'caramen-sua-tuoi-cao-nguyen',
      'Sữa Caramen Con Bò Vàng Ba Vì (Hộp 12 cốc)',
      'craft',
      'lake',
      'Hộp 12 cốc',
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
    producer: 'Tổ hợp tác Chè Ba Trại (tham khảo)',
    supplierId: 'sup-che-batrai',
    originNote: 'Lá chè thu hái buổi sớm tại đồi chè Ba Trại.',
    description:
      'Nước chè xanh vàng trong, vị chát dịu và hậu ngọt lâu. Mức giá hiển thị mang tính tham khảo.',
    ingredients: 'Búp chè xanh Ba Trại một tôm hai lá.',
    packaging: 'Túi kraft lót bạc khóa kéo giữ hương.',
    weight: '250g',
    storageGuide: 'Kéo kín miệng túi sau khi pha, tránh nơi ẩm mốc.',
    certification: 'Thông tin chứng nhận đang được cập nhật từ đơn vị sản xuất.',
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
    subtitle: 'Hộp 5 gói lọc · Hương sả, quế và lá rừng',
    category: 'agriculture',
    showcaseGroup: 'nong-san',
    price: 160000,
    stock: 14,
    mood: 'forest',
    producer: 'Tổ nghề thủ công Yên Bài (tham khảo)',
    supplierId: 'sup-thucong-yenbai',
    originNote: 'Lấy cảm hứng từ tri thức thảo mộc truyền thống người Dao.',
    description:
      'Tổ hợp lá rừng phơi khô đóng túi lọc tiện dụng để ngâm chân thư giãn sau hành trình leo núi. Không thay thế tư vấn y tế.',
    ingredients: 'Lá sả, vỏ quế, gừng gió, thảo mộc rừng phơi khô.',
    packaging: 'Hộp giấy tái chế 5 túi lọc vải không dệt.',
    weight: '5 × 40g',
    storageGuide: 'Bảo quản nơi khô thoáng, tránh ẩm.',
    certification: 'Thông tin du lịch trải nghiệm — không phải dược phẩm.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'tra-thao-moc-la-tam-co-truyen',
      'Thảo mộc xông & ngâm chân Dao Ba Vì',
      'forest',
      'tea',
      'Hộp 5 túi lọc',
    ),
  },
  {
    id: 'sp-07',
    slug: 'tinh-bot-san-day-ta-ba-vi',
    name: 'Tinh bột sắn dây ta lọc kỹ',
    subtitle: 'Hũ 500g · Cánh trắng giòn, dễ hòa tan',
    category: 'agriculture',
    showcaseGroup: 'nong-san',
    price: 125000,
    stock: 22,
    mood: 'tea',
    producer: 'Tổ hợp tác Chè Ba Trại (tham khảo)',
    supplierId: 'sup-che-batrai',
    originNote: 'Nông sản truyền thống các xã vùng đồi Ba Vì.',
    description:
      'Tinh bột sắn dây được lọc qua nhiều lượt nước suối sạch và sấy khô nhẹ. Sản phẩm giới thiệu thuộc nhóm Nông sản địa phương.',
    ingredients: '100% củ sắn dây ta.',
    packaging: 'Hũ thủy tinh hoặc túi giấy kraft 500g.',
    weight: '500g',
    storageGuide: 'Đậy nắp kín ở nhiệt độ phòng, tránh ẩm.',
    certification: 'Giá bán thực tế theo công bố của đơn vị cung cấp.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'tinh-bot-san-day-ta-ba-vi',
      'Tinh bột sắn dây ta lọc kỹ',
      'tea',
      'craft',
      'Hũ 500g',
    ),
  },
  {
    id: 'sp-08',
    slug: 'khoai-lang-mat-doi-van-hoa',
    name: 'Khoai lang mật đồi Ba Vì sấy dẻo',
    subtitle: 'Gói 300g · Ngọt thanh tự nhiên, không phụ gia',
    category: 'agriculture',
    showcaseGroup: 'nong-san',
    price: 75000,
    stock: 30,
    mood: 'news',
    producer: 'Tổ hợp tác Chè Ba Trại (tham khảo)',
    supplierId: 'sup-che-batrai',
    originNote: 'Nông phẩm đất đồi đỏ vàng vùng bán sơn địa Ba Vì.',
    description:
      'Miếng khoai lang sấy dẻo giữ độ mềm và vị ngọt tự nhiên, thích hợp làm đồ ăn nhẹ trên các cung đường trekking.',
    ingredients: 'Khoai lang mật nguyên củ.',
    packaging: 'Túi giấy sinh học phân hủy chậm 300g.',
    weight: '300g',
    storageGuide: 'Dùng trong 20 ngày kể từ ngày mở gói.',
    certification: 'Thông tin sản phẩm mang tính tham khảo.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'khoai-lang-mat-doi-van-hoa',
      'Khoai lang mật đồi Ba Vì sấy dẻo',
      'news',
      'tea',
      'Túi 300g',
    ),
  },
  {
    id: 'sp-09',
    slug: 'khan-tho-cam-det-tay-yen-bai',
    name: 'Khăn choàng thổ cẩm họa tiết núi Tản',
    subtitle: 'Phiên bản thủ công · Sợi cotton nhuộm tự nhiên',
    category: 'craft',
    showcaseGroup: 'thu-cong',
    price: 290000,
    stock: 8,
    mood: 'heritage',
    producer: 'Tổ nghề thủ công Yên Bài (tham khảo)',
    supplierId: 'sup-thucong-yenbai',
    originNote: 'Lấy cảm hứng từ hoa văn dệt truyền thống cộng đồng Mường – Dao.',
    description:
      'Khăn dệt thủ công với họa tiết hình học đường nét dãy núi Ba Vì. Sản phẩm thủ công số lượng giới hạn.',
    ingredients: 'Sợi cotton thô, màu nhuộm thảo mộc tự nhiên.',
    packaging: 'Bọc vải lanh kèm thẻ kể chuyện làng nghề.',
    weight: '180 × 45cm · 260g',
    storageGuide: 'Giặt tay nhẹ với nước mát, phơi bóng râm.',
    certification: 'Sản phẩm thủ công giới thiệu mang tính tham khảo.',
    featured: true,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'khan-tho-cam-det-tay-yen-bai',
      'Khăn choàng thổ cẩm họa tiết núi Tản',
      'heritage',
      'craft',
      'Hộp vải lanh',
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
    producer: 'Tổ nghề thủ công Yên Bài (tham khảo)',
    supplierId: 'sup-thucong-yenbai',
    originNote: 'Gợi ý quà tặng xanh gắn với thông điệp giảm rác thải nhựa Ba Vì.',
    description:
      'Giỏ đan từ nan tre xử lý tự nhiên, gọn nhẹ để đựng bình nước cá nhân và đặc sản mang về.',
    ingredients: 'Tre nứa địa phương, quai vải canvas.',
    packaging: 'Thẻ giấy tái chế kèm hướng dẫn bảo quản.',
    weight: '32 × 24 × 12cm',
    storageGuide: 'Để nơi khô ráo, lau bằng khăn ẩm khi bám bụi.',
    certification: 'Thông số sản phẩm mang tính tham khảo.',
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
    subtitle: 'Set quà lưu niệm · 6 góc nhìn di sản & rừng xanh',
    category: 'souvenir',
    showcaseGroup: 'thu-cong',
    price: 95000,
    stock: 25,
    mood: 'heritage',
    producer: 'Không gian lưu niệm Ba Vì Xanh (tham khảo)',
    supplierId: 'sup-vanhoa-bavi',
    originNote: 'Bộ quà lưu niệm đồng bộ với Hộ chiếu Ba Vì Xanh.',
    description:
      'Bộ 6 bưu thiếp giấy mỹ thuật kèm huy hiệu kim loại nhỏ để lưu giữ hành trình chinh phục các cột mốc Ba Vì.',
    ingredients: 'Giấy mỹ thuật tái chế định lượng 300gsm, huy hiệu hợp kim nhẹ.',
    packaging: 'Phong bì giấy kraft đóng dấu sáp minh họa.',
    weight: '140g',
    storageGuide: 'Tránh tiếp xúc trực tiếp với nước.',
    certification: 'Sản phẩm quà lưu niệm giới thiệu mang tính tham khảo.',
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
    subtitle: 'Phiên bản giới hạn · Hiện tạm hết hàng',
    category: 'craft',
    showcaseGroup: 'thu-cong',
    price: 340000,
    stock: 0,
    mood: 'heritage',
    producer: 'Không gian lưu niệm Ba Vì Xanh (tham khảo)',
    supplierId: 'sup-vanhoa-bavi',
    originNote: 'Sản phẩm hiện tạm hết hàng.',
    description:
      'Bộ ấm chén gốm thủ công men rạn tông rêu rừng dùng để thưởng trà Ba Trại. Sản phẩm hiện đang tạm hết hàng.',
    ingredients: 'Đất sét cao lanh tráng men rạn thủ công.',
    packaging: 'Hộp gỗ thông lót rơm khô.',
    weight: '850g',
    storageGuide: 'Rửa tay bằng nước ấm sau khi thưởng trà.',
    certification: 'Trạng thái hết hàng phục vụ QA nút thêm giỏ.',
    featured: false,
    isSimulation: true,
    galleryItems: buildProductGallery(
      'san-pham-van-hoa-dao',
      'Bộ trà gốm men rạn họa tiết lá rừng',
      'heritage',
      'tea',
      'Hộp gỗ thông',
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
        caption: 'Ảnh tư liệu giới thiệu đặc sản bánh sữa Ba Vì.',
        mood: 'craft',
      },
    ],
  },
  'sp-02': {
    cover: 'assets/images/shop/sua-chua-con-de-sua-chi-vang.png',
    gallery: [
      {
        path: 'assets/images/shop/sua-chua-con-de-sua-chi-vang.png',
        label: 'Sữa chua hiệu Con Dê Sữa — Công ty CP Sữa Chị Vàng Ba Vì',
        caption: 'Ảnh tư liệu sản phẩm sữa bò kết hợp sữa dê (Nguồn: Công ty CP Sữa Chị Vàng Ba Vì / Bình chọn hàng Việt).',
        mood: 'lake',
      },
    ],
  },
  'sp-03': {
    cover: 'assets/images/shop/mat-ong-ba-vi.webp',
    gallery: [
      {
        path: 'assets/images/shop/mat-ong-ba-vi.webp',
        label: 'Mật ong hoa rừng & hoa nhãn Tản Viên – Ba Vì',
        caption: 'Ảnh tư liệu giới thiệu đặc sản mật ong Ba Vì.',
        mood: 'forest',
      },
    ],
  },
  'sp-04': {
    cover: 'assets/images/shop/caramen-con-bo-vang.png',
    gallery: [
      {
        path: 'assets/images/shop/caramen-con-bo-vang.png',
        label: 'Sữa Caramen Con Bò Vàng Ba Vì — Hộp 12 cốc',
        caption: 'Ảnh bao bì hộp 12 cốc mang tính tham khảo (Nguồn: COBOVAMILK).',
        mood: 'craft',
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
        caption: 'Ảnh tư liệu giới thiệu họa tiết thổ cẩm rực rỡ của đồng bào.',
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
    note: 'Ảnh tư liệu sản vật địa phương.',
    mood: 'lake',
    galleryItems: [
      {
        id: 'sua-tuoi-1',
        label: 'Sữa tươi thanh trùng & tiệt trùng Ba Vì',
        path: 'assets/images/shop/sua-tuoi-ba-vi.jpg',
        mood: 'lake',
        caption: 'Hình ảnh tham khảo sản phẩm sữa tươi Ba Vì vùng núi Tản.',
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
        caption: 'Ảnh tư liệu giới thiệu đặc sản gà đồi Ba Vì.',
      },
      {
        id: 'ga-doi-3',
        label: 'Gà đồi Ba Vì — Góc ảnh 03',
        path: 'assets/images/shop/ga-doi-ba-vi-03.webp',
        mood: 'craft',
        caption: 'Ảnh tư liệu giới thiệu ẩm thực gà đồi địa phương.',
      },
    ],
  },
  {
    id: 'da-dieu-ba-vi',
    title: 'Chăn nuôi đà điểu Ba Vì',
    groupLabel: 'Nông sản địa phương',
    description:
      'Mô hình chăn nuôi đặc trưng tại vùng bán sơn địa Ba Vì góp phần đa dạng hóa sản vật địa phương.',
    note: 'Ảnh tư liệu sản vật địa phương.',
    mood: 'forest',
    galleryItems: [
      {
        id: 'da-dieu-1',
        label: 'Đàn đà điểu tại cơ sở chăn nuôi Ba Vì',
        path: 'assets/images/shop/da-dieu-ba-vi.jpg',
        mood: 'forest',
        caption: 'Ảnh tư liệu giới thiệu hoạt động chăn nuôi đà điểu Ba Vì.',
      },
    ],
  },
  {
    id: 'khoai-lang-dong-thai',
    title: 'Khoai lang Đồng Thái',
    groupLabel: 'Nông sản địa phương',
    description:
      'Nông sản củ tươi đặc trưng của vùng đất Đồng Thái, Ba Vì được đóng gói giới thiệu theo mùa vụ.',
    note: 'Ảnh tư liệu củ khoai lang tươi đặc sản Đồng Thái.',
    mood: 'news',
    galleryItems: [
      {
        id: 'khoai-lang-1',
        label: 'Khoai lang tươi Đồng Thái',
        path: 'assets/images/shop/khoai-lang-dong-thai.jpg',
        mood: 'news',
        caption: 'Ảnh tư liệu giới thiệu khoai lang Đồng Thái.',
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
        caption: 'Ảnh tư liệu giới thiệu sản phẩm miến dong truyền thống.',
      },
      {
        id: 'mien-dong-2',
        label: 'Sản phẩm miến dong đóng gói giới thiệu OCOP',
        path: 'assets/images/shop/mien-dong-minh-hong-02.jpg',
        mood: 'craft',
        caption: 'Ảnh tư liệu giới thiệu quy cách đóng gói miến dong.',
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
        caption: 'Ảnh tư liệu giới thiệu trang phục người Dao tại Ba Vì.',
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
  {
    id: 'con-bo-vang-ocop',
    title: 'Đặc sản sữa OCOP Con Bò Vàng Ba Vì',
    groupLabel: 'Đặc sản địa phương',
    description:
      'Hình ảnh trưng bày sản phẩm sữa OCOP Ba Vì tại sự kiện giới thiệu nông sản địa phương (không phải logo website).',
    note: 'Nguồn: COBOVAMILK / Cổng TTĐT xã Suối Hai.',
    mood: 'craft',
    galleryItems: [
      {
        id: 'con-bo-vang-ocop-1',
        label: 'Trưng bày sản phẩm sữa OCOP Con Bò Vàng Ba Vì',
        path: 'assets/images/shop/con-bo-vang-ba-vi-ocop.jpg',
        mood: 'craft',
        caption: 'Ảnh trưng bày tại sự kiện OCOP (không khẳng định quan hệ đối tác · Nguồn: COBOVAMILK / Cổng TTĐT xã Suối Hai).',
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
