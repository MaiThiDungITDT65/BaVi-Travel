import type { Article, ArticleBlock, ArticleCategory } from '../types';
import { normalizeVietnameseText } from './destinations';

export const ARTICLE_CATEGORIES: readonly ArticleCategory[] = [
  'Thiên nhiên & Trải nghiệm',
  'Tin tức du lịch',
  'Đời sống & Cộng đồng',
  'Du lịch & Phát triển',
  'Văn hóa & Lễ hội',
] as const;

export const FEATURED_ARTICLE_ID = 'bai-1';

function extractBodyParagraphs(lead: readonly string[], blocks: readonly ArticleBlock[]): string[] {
  const result = [...lead];
  for (const block of blocks) {
    if (block.type === 'paragraph') {
      result.push(block.text);
    } else if (block.type === 'list') {
      for (const item of block.items) {
        result.push(item.label ? `${item.label}: ${item.text}` : item.text);
      }
    }
  }
  return result;
}

const BAI_1_LEAD = [
  'Những ngày đầu tháng 10, biển mây trắng bồng bềnh bao phủ núi rừng Ba Vì đã thu hút hàng nghìn du khách tìm đến Vườn quốc gia Ba Vì từ khi trời còn chưa sáng. Khung cảnh thiên nhiên kỳ thú cùng khoảnh khắc bình minh trên đỉnh Tản Viên khiến nơi đây trở thành điểm săn mây hấp dẫn ngay ngoại thành Hà Nội.',
];

const BAI_1_BLOCKS: ArticleBlock[] = [
  {
    type: 'figure',
    slotId: 'news.bai-1.img-1',
    alt: 'Toàn cảnh biển mây trắng bao phủ núi rừng Ba Vì lúc bình minh',
    caption: 'Biển mây trải dài giữa những đỉnh núi xanh tạo nên khung cảnh tựa chốn bồng lai trên đỉnh Tản Viên.',
    mood: 'news',
  },
  { type: 'heading', id: 'thuc-giac-giua-bien-may', text: 'Thức giấc giữa biển mây đại ngàn' },
  {
    type: 'paragraph',
    text: 'Khi những tia nắng đầu tiên của ngày mới bắt đầu xuất hiện, từng lớp mây trắng len lỏi qua các sườn núi, phủ kín những thung lũng phía dưới. Giữa khoảng trời rộng lớn, những đỉnh núi nhấp nhô trong làn mây, tạo nên một bức tranh thiên nhiên vừa hùng vĩ, vừa thơ mộng.',
  },
  {
    type: 'paragraph',
    text: 'Ở độ cao 1.227 m, đỉnh Tản Viên là một trong những địa điểm lý tưởng để chiêm ngưỡng hiện tượng biển mây tại Ba Vì. Khoảnh khắc được nhiều du khách mong chờ nhất là khi ánh bình minh dần xuyên qua những tầng mây, nhuộm sắc vàng lên cả một vùng núi rừng.',
  },
  {
    type: 'paragraph',
    text: 'Theo chia sẻ của nhiếp ảnh gia địa phương, biển mây thường đẹp nhất vào sáng sớm và dần tan khi mặt trời lên cao. Chính khoảng thời gian ngắn ngủi ấy càng khiến trải nghiệm săn mây trở nên đặc biệt đối với những người yêu thiên nhiên và nhiếp ảnh.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-1.img-2',
    alt: 'Du khách ghi lại khoảnh khắc bình minh trên đỉnh núi',
    caption: 'Khoảnh khắc mặt trời ló dạng giữa biển mây là trải nghiệm được nhiều du khách mong đợi.',
    mood: 'forest',
  },
  { type: 'heading', id: 'hang-nghin-du-khach-len-nui', text: 'Hàng nghìn du khách lên núi từ tờ mờ sáng' },
  {
    type: 'paragraph',
    text: 'Trong hai ngày cuối tuần 03 và 04/10, ngay từ khoảng 4 giờ sáng, khu vực trước cổng Vườn quốc gia Ba Vì đã tập trung đông đảo người dân và du khách chờ đón biển mây.',
  },
  {
    type: 'paragraph',
    text: 'Dọc tuyến đường dài 11km bên trong Vườn quốc gia, lượng phương tiện tăng cao khiến nhiều đoạn đường xảy ra tình trạng ùn tắc. Nhiều nhóm bạn trẻ mang theo máy ảnh và dụng cụ dã ngoại, háo hức chờ đợi khoảnh khắc bình minh giữa đại ngàn.',
  },
  {
    type: 'paragraph',
    text: 'Theo số liệu được Báo Tiền Phong dẫn từ Vườn quốc gia Ba Vì, trong mùa săn mây từ tháng 10 đến cuối năm, lượng khách tham quan đạt khoảng 4.000 lượt mỗi ngày và có thể tăng thêm 50% vào dịp cuối tuần.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-1.img-3',
    alt: 'Dòng phương tiện nối dài trên đường lên Vườn quốc gia Ba Vì',
    caption: 'Sức hút của mùa săn mây khiến lượng du khách đến Ba Vì tăng cao vào những ngày cuối tuần.',
    mood: 'forest',
  },
  {
    type: 'heading',
    id: 'mua-san-may-diem-hen-cuoi-nam',
    text: 'Mùa săn mây - Điểm hẹn cuối năm của những người yêu thiên nhiên',
  },
  {
    type: 'paragraph',
    text: 'Nếu sắc vàng dã quỳ từ lâu đã trở thành hình ảnh đặc trưng của Ba Vì mỗi dịp cuối năm thì những biển mây trắng trên đỉnh Tản Viên lại mang đến một trải nghiệm đầy bất ngờ cho du khách.',
  },
  {
    type: 'paragraph',
    text: 'Chỉ cách trung tâm Hà Nội khoảng 60km, Ba Vì là lựa chọn phù hợp cho những chuyến đi ngắn ngày. Sau hành trình săn mây, du khách có thể tiếp tục khám phá rừng thông, ghé thăm nhà thờ cổ, tìm hiểu những câu chuyện gắn với Đền Thượng hoặc thưởng thức các món ăn đặc trưng dưới chân núi.',
  },
  {
    type: 'paragraph',
    text: 'Tuy nhiên, biển mây là hiện tượng tự nhiên phụ thuộc vào nhiều yếu tố như nhiệt độ, độ ẩm, gió và địa hình. Vì vậy, mỗi chuyến đi lại mang đến một khung cảnh khác nhau, và không phải ngày nào du khách cũng có thể bắt gặp biển mây.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-1.img-4',
    alt: 'Những tầng mây trắng đan xen cùng màu xanh của núi rừng Ba Vì',
    caption: 'Vẻ đẹp của Ba Vì thay đổi theo từng thời điểm, mang đến những trải nghiệm mới mẻ trong mỗi lần trở lại.',
    mood: 'news',
  },
  { type: 'heading', id: 'kinh-nghiem-san-may-ba-vi', text: 'Bỏ túi kinh nghiệm săn mây tại Ba Vì' },
  {
    type: 'paragraph',
    text: 'Để hành trình khám phá mùa mây thêm trọn vẹn, du khách nên lưu ý:',
  },
  {
    type: 'list',
    items: [
      {
        label: 'Thời điểm',
        text: 'Từ tháng 10 đến cuối năm, ưu tiên những ngày có điều kiện thời tiết thuận lợi.',
      },
      {
        label: 'Địa điểm',
        text: 'Khu vực đỉnh Tản Viên và các điểm ngắm cảnh được phép trong Vườn quốc gia Ba Vì.',
      },
      {
        label: 'Trang phục',
        text: 'Chuẩn bị áo khoác giữ ấm, giày thể thao có độ bám tốt và trang phục phù hợp với thời tiết vùng núi.',
      },
      {
        label: 'Di chuyển',
        text: 'Kiểm tra phương tiện, giờ mở cửa và thông báo mới nhất của Vườn quốc gia trước khi khởi hành.',
      },
      {
        label: 'Lịch trình',
        text: 'Ưu tiên các ngày trong tuần để hạn chế tình trạng đông đúc, ùn tắc.',
      },
      {
        label: 'Du lịch xanh',
        text: 'Không dừng xe tùy tiện trên đường đèo, không xả rác, không bẻ cành, hái hoa và tuân thủ hướng dẫn của ban quản lý.',
      },
    ],
  },
  {
    type: 'paragraph',
    text: 'Giữa những ngày cuối năm se lạnh, một buổi sáng đứng giữa biển mây, ngắm nhìn núi rừng dần thức giấc có lẽ là một trong những trải nghiệm đáng nhớ nhất để bắt đầu hành trình khám phá Ba Vì.',
  },
];

const BAI_2_LEAD = [
  'Với lợi thế về cảnh quan thiên nhiên, hệ sinh thái đa dạng và bản sắc văn hóa đặc trưng, Ba Vì được Hà Nội xác định là một trong ba khu vực phấn đấu hoàn thiện các điều kiện để được công nhận là khu du lịch quốc gia vào năm 2030.',
  'Theo Kế hoạch số 406 của UBND thành phố Hà Nội về phát triển du lịch giai đoạn 2026 - 2030, Ba Vì cùng với khu di tích quốc gia đặc biệt và thắng cảnh Hương Sơn, khu vực hồ Hoàn Kiếm - phụ cận và khu phố cổ Hà Nội được lựa chọn để hướng tới danh hiệu khu du lịch quốc gia.',
  'Định hướng này mở ra cơ hội mới để Ba Vì nâng cao vị thế trên bản đồ du lịch Việt Nam, thu hút đầu tư và phát huy những giá trị đặc trưng của vùng đất núi Tản - sông Đà.',
];

const BAI_2_BLOCKS: ArticleBlock[] = [
  {
    type: 'figure',
    slotId: 'news.bai-2.img-1',
    alt: 'Toàn cảnh núi Ba Vì nhìn từ trên cao',
    caption: 'Ba Vì sở hữu nhiều lợi thế để phát triển du lịch sinh thái, nghỉ dưỡng và trải nghiệm văn hóa.',
    mood: 'forest',
  },
  { type: 'heading', id: 'phat-huy-loi-the-thien-nhien-di-san', text: 'Phát huy lợi thế từ thiên nhiên và di sản' },
  {
    type: 'paragraph',
    text: 'Nằm ở phía Tây Thủ đô, Ba Vì từ lâu đã trở thành điểm đến quen thuộc của du khách nhờ cảnh quan thiên nhiên phong phú, khí hậu trong lành cùng hệ thống hồ, suối và rừng tự nhiên. Vườn quốc gia Ba Vì, hồ Suối Hai, Ao Vua, Khoang Xanh - Suối Tiên hay Thiên Sơn - Suối Ngà là những địa điểm góp phần tạo nên sức hấp dẫn của du lịch địa phương.',
  },
  {
    type: 'paragraph',
    text: 'Bên cạnh tài nguyên thiên nhiên, Ba Vì còn sở hữu hệ thống di tích lịch sử, văn hóa gắn liền với tín ngưỡng thờ Tản Viên Sơn Thánh cùng những nét văn hóa truyền thống của đồng bào Mường, Dao. Các vùng chè Ba Trại, trang trại bò sữa và nghề thuốc Nam truyền thống cũng tạo điều kiện để phát triển những sản phẩm du lịch nông nghiệp, du lịch cộng đồng mang đậm dấu ấn bản địa.',
  },
  {
    type: 'paragraph',
    text: 'Sự đa dạng về tài nguyên là nền tảng để Ba Vì mở rộng các loại hình trải nghiệm, gia tăng thời gian lưu trú và thu hút du khách trong cả bốn mùa.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-2.img-2',
    alt: 'Du khách trải nghiệm hái chè cùng người dân địa phương',
    caption: 'Du lịch gắn với hoạt động sản xuất nông nghiệp góp phần tạo nên những trải nghiệm đặc trưng của Ba Vì.',
    mood: 'tea',
  },
  { type: 'heading', id: 'huong-toi-du-lich-xanh-ben-vung', text: 'Hướng tới điểm đến du lịch xanh và bền vững' },
  {
    type: 'paragraph',
    text: 'Để tiến gần hơn tới mục tiêu trở thành khu du lịch quốc gia, Ba Vì đứng trước yêu cầu nâng cao chất lượng cơ sở hạ tầng, hoàn thiện hệ thống dịch vụ, tăng cường liên kết giữa các điểm tham quan và đẩy mạnh ứng dụng công nghệ số trong hoạt động du lịch.',
  },
  {
    type: 'paragraph',
    text: 'Đặc biệt, việc phát triển các sản phẩm du lịch gắn với bảo tồn thiên nhiên, gìn giữ di sản và phát huy vai trò của cộng đồng địa phương sẽ góp phần tạo dựng lợi thế cạnh tranh lâu dài cho điểm đến.',
  },
  {
    type: 'paragraph',
    text: 'Trong giai đoạn 2026 - 2030, Hà Nội đặt mục tiêu đến năm 2030 đón từ 47 đến 50,5 triệu lượt khách du lịch, với tổng thu từ du lịch đạt khoảng 295.000 - 340.000 tỷ đồng. Trong bức tranh phát triển chung của du lịch Thủ đô, Ba Vì được kỳ vọng trở thành một trong những điểm đến tiêu biểu về du lịch xanh, nơi thiên nhiên, di sản và cộng đồng cùng tạo nên sức hấp dẫn riêng biệt.',
  },
];

const BAI_3_LEAD = [
  'Nổi bật giữa những cánh đồng lúa dưới chân núi Ba Vì, Trường THCS Tản Đà gây ấn tượng với kiến trúc độc đáo, không gian xanh cùng hệ thống cơ sở vật chất hiện đại. Với tổng mức đầu tư hơn 160 tỷ đồng, ngôi trường được ví như một “du thuyền 5 sao” giữa vùng ngoại thành Hà Nội.',
];

const BAI_3_BLOCKS: ArticleBlock[] = [
  {
    type: 'figure',
    slotId: 'news.bai-3.img-1',
    alt: 'Toàn cảnh Trường THCS Tản Đà nhìn từ trên cao',
    caption: 'Ngôi trường mang dáng hình một chiếc du thuyền giữa những cánh đồng lúa dưới chân núi Ba Vì.',
    mood: 'lake',
  },
  { type: 'heading', id: 'diem-nhan-kien-truc-nui-tan', text: 'Điểm nhấn kiến trúc giữa miền quê núi Tản' },
  {
    type: 'paragraph',
    text: 'Tọa lạc tại xã Quảng Oai, Hà Nội, Trường THCS Tản Đà được khởi công vào cuối năm 2024 và chính thức khánh thành vào tháng 9/2026.',
  },
  {
    type: 'paragraph',
    text: 'Trên khuôn viên rộng hơn 10.000 m², ba khối nhà được thiết kế theo hình thức giật cấp, kết hợp những khoảng sân vườn và thảm cây xanh. Hai cầu thang ngoài trời nối các tầng giữa những tòa nhà tạo cảm giác như những tầng boong tàu.',
  },
  {
    type: 'paragraph',
    text: 'Điều tạo nên sức hấp dẫn riêng của công trình chính là sự tương phản hài hòa giữa những đường nét kiến trúc hiện đại và khung cảnh làng quê bình dị. Phía trước là những khoảng đồng ruộng rộng mở, phía xa là dáng núi Ba Vì thấp thoáng, tạo nên một không gian học đường gần gũi với thiên nhiên.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-3.img-2',
    alt: 'Hệ thống cầu thang ngoài trời kết nối các khối nhà',
    caption: 'Những lối đi đan xen cùng khoảng xanh tạo nên nét kiến trúc đặc trưng của ngôi trường.',
    mood: 'craft',
  },
  { type: 'heading', id: 'khong-gian-hoc-tap-hien-dai', text: 'Không gian học tập hiện đại, gần gũi với thiên nhiên' },
  {
    type: 'paragraph',
    text: 'Bên trong ngôi trường là hệ thống phòng học, phòng chức năng, thư viện và khu hoạt động thể chất được đầu tư đồng bộ.',
  },
  {
    type: 'paragraph',
    text: 'Thư viện rộng 150 m² với hơn 3.800 đầu sách. Phòng Mỹ thuật được trang bị bàn vẽ chuyên dụng, đồng thời là nơi giới thiệu những sản phẩm sáng tạo từ vật liệu tái chế của học sinh. Nhà trường còn có khu thể thao đa năng và bể bơi rộng hơn 300 m² đang trong quá trình hoàn thiện tại thời điểm bài báo gốc được đăng tải.',
  },
  {
    type: 'paragraph',
    text: 'Với thiết kế chú trọng sự kết nối giữa các không gian trong nhà và ngoài trời, học sinh có thêm nhiều lựa chọn để đọc sách, vận động, giao lưu và phát triển sở thích cá nhân ngay trong khuôn viên trường.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-3.img-3',
    alt: 'Không gian thư viện và phòng học chức năng của nhà trường',
    caption: 'Các không gian học tập và sáng tạo góp phần mang đến những trải nghiệm giáo dục đa dạng cho học sinh địa phương.',
    mood: 'craft',
  },
  { type: 'heading', id: 'dien-mao-moi-duoi-chan-nui-ba-vi', text: 'Một diện mạo mới dưới chân núi Ba Vì' },
  {
    type: 'paragraph',
    text: 'Nhắc đến Ba Vì, nhiều người thường nhớ tới những cánh rừng xanh ngát, những đồi chè trải dài, những trang trại bò sữa hay các khu nghỉ dưỡng giữa thiên nhiên. Thế nhưng, bên cạnh những hình ảnh quen thuộc ấy, vùng đất phía Tây Thủ đô cũng đang từng ngày đổi thay qua những công trình phục vụ đời sống cộng đồng.',
  },
  {
    type: 'paragraph',
    text: 'Sự hiện diện của Trường THCS Tản Đà mang đến một góc nhìn khác về Ba Vì hôm nay, nơi những giá trị truyền thống của làng quê cùng tồn tại với những công trình hiện đại và khát vọng phát triển của thế hệ trẻ.',
  },
  {
    type: 'paragraph',
    text: 'Giữa màu xanh của đồng ruộng và núi rừng, hình ảnh ngôi trường mang dáng hình chiếc du thuyền cũng gợi lên một ý nghĩa đẹp về hành trình chắp cánh tri thức, đưa những thế hệ học sinh vùng đất núi Tản vươn xa.',
  },
];

const BAI_4_LEAD = [
  'Sở hữu cảnh quan thiên nhiên đặc sắc, hệ sinh thái phong phú cùng những giá trị lịch sử, văn hóa lâu đời, Ba Vì đang đứng trước cơ hội trở thành một không gian phát triển quan trọng phía Tây Thủ đô, với định hướng gắn kết bảo tồn thiên nhiên, phát triển du lịch và nâng cao đời sống cộng đồng địa phương.',
  'Nằm ở vị trí chuyển tiếp giữa đồng bằng châu thổ sông Hồng và vùng trung du, miền núi phía Bắc, Ba Vì mang trong mình những đặc trưng địa lý hiếm có của Hà Nội. Giữa nhịp phát triển ngày càng mạnh mẽ của Thủ đô, vùng đất núi Tản - sông Đà vẫn gìn giữ được những nét đẹp nguyên bản của thiên nhiên cùng chiều sâu văn hóa được bồi đắp qua nhiều thế hệ.',
  'Những giá trị đặc biệt ấy cũng là chủ đề được giới thiệu trong bộ phim tài liệu “Ba Vì - Không gian phát triển mới của Thủ đô” do Báo và Phát thanh, Truyền hình Hà Nội phát sóng ngày 9/12/2026.',
];

const BAI_4_BLOCKS: ArticleBlock[] = [
  {
    type: 'figure',
    slotId: 'news.bai-4.img-1',
    alt: 'Toàn cảnh dãy núi Ba Vì nhìn từ trên cao',
    caption: 'Không gian thiên nhiên đặc trưng của Ba Vì tạo nên dấu ấn riêng trong bức tranh phát triển phía Tây Thủ đô.',
    mood: 'forest',
  },
  { type: 'heading', id: 'la-phoi-xanh-phia-tay-ha-noi', text: 'Lá phổi xanh phía Tây Hà Nội' },
  {
    type: 'paragraph',
    text: 'Với những cánh rừng trải dài trên sườn núi, hệ thống hồ nước, suối tự nhiên và cảnh quan đồi núi đa dạng, Ba Vì từ lâu đã giữ vai trò quan trọng trong việc duy trì không gian sinh thái của Thủ đô.',
  },
  {
    type: 'paragraph',
    text: 'Trong đó, Vườn quốc gia Ba Vì là một trong những điểm nhấn nổi bật, vừa có giá trị bảo tồn đa dạng sinh học, vừa là điểm đến quen thuộc của du khách yêu thiên nhiên. Những cung đường xuyên rừng, rừng thông, dấu tích kiến trúc Pháp cổ và sắc vàng của hoa dã quỳ mỗi dịp cuối năm đã trở thành những hình ảnh đặc trưng của du lịch Ba Vì.',
  },
  {
    type: 'paragraph',
    text: 'Cùng với hồ Suối Hai, Ao Vua, Thiên Sơn - Suối Ngà và nhiều điểm nghỉ dưỡng sinh thái khác, Ba Vì sở hữu điều kiện thuận lợi để phát triển các loại hình du lịch trải nghiệm thiên nhiên, nghỉ dưỡng, giáo dục môi trường và chăm sóc sức khỏe.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-4.img-2',
    alt: 'Cung đường xuyên rừng tại Vườn quốc gia Ba Vì',
    caption: 'Vườn quốc gia Ba Vì là điểm đến tiêu biểu cho loại hình du lịch sinh thái và khám phá thiên nhiên của Hà Nội.',
    mood: 'forest',
  },
  {
    type: 'heading',
    id: 'danh-thuc-tiem-nang-van-hoa-cong-dong',
    text: 'Đánh thức tiềm năng từ văn hóa và cộng đồng bản địa',
  },
  {
    type: 'paragraph',
    text: 'Bên cạnh những lợi thế về cảnh quan, Ba Vì còn là vùng đất lưu giữ nhiều giá trị văn hóa đặc sắc của xứ Đoài. Từ truyền thuyết Sơn Tinh - Thủy Tinh, tín ngưỡng thờ Tản Viên Sơn Thánh đến những phong tục, tập quán của đồng bào Mường, Dao, mỗi di sản đều góp phần tạo nên bản sắc riêng cho vùng đất dưới chân núi Tản.',
  },
  {
    type: 'paragraph',
    text: 'Những năm gần đây, các mô hình du lịch cộng đồng, du lịch nông nghiệp từng bước mở ra hướng phát triển kinh tế mới cho người dân địa phương. Tiêu biểu là mô hình du lịch cộng đồng Bản Miền tại thôn Hợp Sơn, nơi du khách có cơ hội tìm hiểu văn hóa người Dao, khám phá vườn dược liệu và trải nghiệm những phương thức chăm sóc sức khỏe truyền thống từ cây thuốc Nam. Những tri thức bản địa được trao truyền qua nhiều thế hệ đang trở thành nguồn lực phục vụ phát triển du lịch và cải thiện sinh kế của người dân. Cùng với đó, những đồi chè Ba Trại, trang trại bò sữa và các sản phẩm đặc trưng như bánh sữa, mật ong, chè xanh cũng mở ra cơ hội kết nối hoạt động sản xuất nông nghiệp với tham quan, trải nghiệm và tiêu dùng tại chỗ.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-4.img-3',
    alt: 'Du khách tìm hiểu nghề thuốc Nam truyền thống của đồng bào Dao tại Bản Miền',
    caption: 'Người dân địa phương trở thành những chủ thể trực tiếp gìn giữ, giới thiệu và lan tỏa giá trị văn hóa bản địa.',
    mood: 'craft',
  },
  {
    type: 'heading',
    id: 'mo-ra-khong-gian-phat-trien-moi',
    text: 'Mở ra không gian phát triển mới cho du lịch Thủ đô',
  },
  {
    type: 'paragraph',
    text: 'Trong bối cảnh Hà Nội hướng tới phát triển đô thị xanh và bền vững, Ba Vì có nhiều cơ hội để khẳng định vai trò của mình trên bản đồ du lịch Thủ đô. Việc tăng cường kết nối hạ tầng, nâng cao chất lượng dịch vụ, ứng dụng công nghệ số và xây dựng các tuyến du lịch liên kết giữa thiên nhiên, di sản và cộng đồng sẽ góp phần khai thác hiệu quả hơn những tiềm năng sẵn có của địa phương. Từ những chuyến nghỉ dưỡng ngắn ngày đến hành trình khám phá văn hóa, trải nghiệm nông nghiệp và tìm hiểu đời sống bản địa, Ba Vì có thể từng bước đa dạng hóa sản phẩm du lịch, kéo dài thời gian lưu trú và tạo thêm động lực để du khách quay trở lại.',
  },
  {
    type: 'paragraph',
    text: 'Giữa một Thủ đô đang từng ngày đổi mới, Ba Vì mang đến một hướng phát triển giàu bản sắc, nơi những cánh rừng được gìn giữ, những giá trị di sản được tiếp nối và cộng đồng địa phương cùng tham gia kiến tạo tương lai du lịch quê hương.',
  },
  { type: 'heading', id: 'kham-pha-ba-vi-qua-thuoc-phim', text: 'Khám phá Ba Vì qua những thước phim' },
  {
    type: 'paragraph',
    text: 'Mời bạn cùng khám phá vẻ đẹp thiên nhiên, chiều sâu văn hóa và những tiềm năng phát triển của vùng đất núi Tản - sông Đà qua bộ phim tài liệu “Ba Vì - Không gian phát triển mới của Thủ đô”.',
  },
  {
    type: 'video',
    slotId: 'news.bai-4.video',
    title: 'Phim tài liệu “Ba Vì - Không gian phát triển mới của Thủ đô”',
    caption: 'Vị trí nhúng video phim tài liệu · Tư liệu video chính thức sẽ được cập nhật khi khách hàng bàn giao.',
    actionLabel: '▶ Xem phim tài liệu tại đây (chờ video chính thức)',
  },
];

const BAI_5_LEAD = [
  'Sáng ngày 13/12/2026, tại di tích đền Thượng, xã Ba Vì, Hà Nội đã long trọng tổ chức Lễ dâng hương tưởng niệm ngày hóa Đức Thánh Tản Viên Sơn. Sự kiện thu hút đông đảo người dân địa phương và du khách thập phương về hành hương, tưởng nhớ công đức của vị Thánh đứng đầu trong “Tứ bất tử” của tín ngưỡng dân gian Việt Nam.',
  'Tham dự buổi lễ có Thứ trưởng Bộ Văn hóa, Thể thao và Du lịch Trịnh Thị Thủy, Phó Bí thư Thành ủy, Chủ tịch HĐND thành phố Hà Nội Phùng Thị Hồng Hà cùng đại diện các sở, ban, ngành và đông đảo nhân dân.',
  'Trong không khí trang nghiêm giữa núi rừng Ba Vì, các đại biểu, người dân và du khách đã cùng dâng hương, bày tỏ lòng thành kính và tri ân những công lao của Đức Thánh Tản Viên Sơn trong đời sống văn hóa, tinh thần của dân tộc.',
];

const BAI_5_BLOCKS: ArticleBlock[] = [
  {
    type: 'figure',
    slotId: 'news.bai-5.img-1',
    alt: 'Toàn cảnh lễ dâng hương tại di tích đền Thượng',
    caption: 'Đông đảo đại biểu, người dân và du khách tham dự lễ tưởng niệm Đức Thánh Tản Viên Sơn năm 2026.',
    mood: 'heritage',
  },
  { type: 'heading', id: 'hanh-trinh-ve-mien-dat-thieng', text: 'Hành trình về miền đất thiêng núi Tản' },
  {
    type: 'paragraph',
    text: 'Từ bao đời nay, núi Ba Vì đã gắn liền với truyền thuyết Sơn Tinh – Thủy Tinh và tín ngưỡng thờ Tản Viên Sơn Thánh. Trong tâm thức dân gian, Đức Thánh Tản là biểu tượng cho sức mạnh, trí tuệ và khát vọng chinh phục thiên nhiên, phòng chống thiên tai của cư dân Việt cổ.',
  },
  {
    type: 'paragraph',
    text: 'Theo truyền thuyết, Đức Thánh Tản Viên Sơn sinh vào ngày Rằm tháng Giêng và hóa Thánh vào ngày mùng 6 tháng 11 âm lịch trên đỉnh núi Tản Viên. Để tưởng nhớ công đức của Ngài, nhân dân đã lập đền thờ tại nơi đây, ngày nay chính là di tích đền Thượng.',
  },
  {
    type: 'paragraph',
    text: 'Lễ tưởng niệm năm nay diễn ra với nhiều nghi thức truyền thống như rước kiệu lên đền Thượng, tấu chúc và dâng hương. Các hoạt động văn nghệ mở màn cũng góp phần tạo nên không gian văn hóa đặc trưng của vùng đất Ba Vì.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-5.img-2',
    alt: 'Đoàn rước kiệu lên đền Thượng giữa núi rừng Ba Vì',
    caption: 'Nghi thức rước kiệu truyền thống thể hiện lòng thành kính của người dân đối với Đức Thánh Tản Viên Sơn.',
    mood: 'heritage',
  },
  { type: 'heading', id: 'gin-giu-di-san-giua-dai-ngan', text: 'Gìn giữ di sản văn hóa giữa đại ngàn Ba Vì' },
  {
    type: 'paragraph',
    text: 'Tín ngưỡng thờ Đức Thánh Tản đã trở thành một phần quan trọng trong đời sống tinh thần của cộng đồng dân cư vùng núi Ba Vì. Mỗi dịp tưởng niệm, người dân lại chuẩn bị những sản vật do chính mình làm ra để dâng lên Đức Thánh, gửi gắm mong ước về một năm mưa thuận gió hòa, mùa màng bội thu và cuộc sống bình an.',
  },
  {
    type: 'paragraph',
    text: 'Năm 2018, tục thờ Tản Viên Sơn Thánh được công nhận là Di sản văn hóa phi vật thể quốc gia. Đây là dấu mốc quan trọng trong công tác bảo tồn và phát huy những giá trị văn hóa truyền thống của địa phương.',
  },
  {
    type: 'paragraph',
    text: 'Trong những năm qua, cụm di tích đền Thượng – đền Trung – đền Hạ tiếp tục được quan tâm đầu tư, tu bổ và tôn tạo, góp phần gìn giữ không gian tín ngưỡng và tạo điều kiện phát triển du lịch văn hóa, tâm linh tại Ba Vì.',
  },
  {
    type: 'figure',
    slotId: 'news.bai-5.img-3',
    alt: 'Người dân và du khách thành kính dâng hương tại đền Thượng',
    caption: 'Tín ngưỡng thờ Tản Viên Sơn Thánh được gìn giữ và trao truyền qua nhiều thế hệ.',
    mood: 'heritage',
  },
  { type: 'heading', id: 'ket-noi-di-san-du-lich-dia-phuong', text: 'Kết nối di sản và du lịch địa phương' },
  {
    type: 'paragraph',
    text: 'Với sự kết hợp giữa cảnh quan thiên nhiên hùng vĩ và chiều sâu văn hóa, Ba Vì đang sở hữu những điều kiện thuận lợi để phát triển các hành trình du lịch gắn với di sản và cộng đồng.',
  },
  {
    type: 'paragraph',
    text: 'Đối với du khách, hành trình tìm về đền Thượng là dịp để khám phá những câu chuyện huyền tích của núi Tản, tìm hiểu các phong tục truyền thống và cảm nhận sự gắn bó giữa con người với thiên nhiên trong đời sống văn hóa bản địa.',
  },
  {
    type: 'paragraph',
    text: 'Việc duy trì những nghi lễ truyền thống như Lễ dâng hương tưởng niệm Đức Thánh Tản Viên Sơn góp phần đưa di sản đến gần hơn với công chúng, đồng thời làm phong phú thêm những trải nghiệm dành cho du khách khi đến với Ba Vì – miền đất của thiên nhiên, di sản và cộng đồng.',
  },
];

export const ARTICLES: readonly Article[] = [
  {
    id: 'bai-1',
    slug: 'ba-vi-vao-mua-san-may-don-binh-minh-dinh-tan-vien',
    title: 'Ba Vì vào mùa săn mây, hàng nghìn du khách đổ về đón bình minh trên đỉnh Tản Viên',
    date: '04/10/2026',
    category: 'Thiên nhiên & Trải nghiệm',
    featured: true,
    coverSlotId: 'news.bai-1.cover',
    excerpt:
      'Những ngày đầu tháng 10, biển mây trắng bồng bềnh bao phủ núi rừng Ba Vì thu hút hàng nghìn du khách tìm đến Vườn quốc gia Ba Vì đón bình minh ở độ cao 1.227 m trên đỉnh Tản Viên.',
    lead: BAI_1_LEAD,
    blocks: BAI_1_BLOCKS,
    body: extractBodyParagraphs(BAI_1_LEAD, BAI_1_BLOCKS),
    relatedDestinationIds: ['D01', 'D02', 'D03', 'D04', 'D10'],
  },
  {
    id: 'bai-2',
    slug: 'ba-vi-huong-toi-khu-du-lich-quoc-gia-2030',
    title: 'Ba Vì hướng tới trở thành khu du lịch quốc gia vào năm 2030',
    date: '19/10/2026',
    category: 'Tin tức du lịch',
    coverSlotId: 'news.bai-2.cover',
    excerpt:
      'Theo Kế hoạch số 406 của UBND thành phố Hà Nội giai đoạn 2026 - 2030, Ba Vì được xác định là một trong ba khu vực phấn đấu hoàn thiện điều kiện trở thành khu du lịch quốc gia vào năm 2030.',
    lead: BAI_2_LEAD,
    blocks: BAI_2_BLOCKS,
    body: extractBodyParagraphs(BAI_2_LEAD, BAI_2_BLOCKS),
    relatedDestinationIds: ['D01', 'D08', 'D07', 'D06', 'D05', 'D13', 'D15'],
  },
  {
    id: 'bai-3',
    slug: 'ngoi-truong-cong-lap-du-thuyen-5-sao-duoi-chan-nui-ba-vi',
    title: 'Dưới chân núi Ba Vì, ngôi trường công lập mang dáng hình “du thuyền 5 sao”',
    date: '23/11/2026',
    category: 'Đời sống & Cộng đồng',
    coverSlotId: 'news.bai-3.cover',
    excerpt:
      'Tọa lạc giữa những cánh đồng lúa xã Quảng Oai với tổng mức đầu tư hơn 160 tỷ đồng, Trường THCS Tản Đà gây ấn tượng bởi kiến trúc ba khối giật cấp hòa cùng không gian học tập xanh.',
    lead: BAI_3_LEAD,
    blocks: BAI_3_BLOCKS,
    body: extractBodyParagraphs(BAI_3_LEAD, BAI_3_BLOCKS),
    relatedDestinationIds: ['D01', 'D13', 'D15', 'D20'],
  },
  {
    id: 'bai-4',
    slug: 'ba-vi-khong-gian-phat-trien-moi-phia-tay-thu-do',
    title: 'Ba Vì – Không gian phát triển mới phía Tây Thủ đô',
    date: '09/12/2026',
    category: 'Du lịch & Phát triển',
    coverSlotId: 'news.bai-4.cover',
    excerpt:
      'Vùng đất núi Tản - sông Đà gìn giữ không gian sinh thái phía Tây Hà Nội, đồng thời đánh thức tiềm năng từ du lịch cộng đồng Bản Miền, đồi chè Ba Trại và giá trị di sản xứ Đoài.',
    lead: BAI_4_LEAD,
    blocks: BAI_4_BLOCKS,
    body: extractBodyParagraphs(BAI_4_LEAD, BAI_4_BLOCKS),
    relatedDestinationIds: ['D01', 'D02', 'D04', 'D08', 'D07', 'D05', 'D14', 'D13', 'D15'],
  },
  {
    id: 'bai-5',
    slug: 'le-dang-huong-tuong-niem-duc-thanh-tan-vien-son-2026',
    title: 'Ba Vì tổ chức lễ dâng hương tưởng niệm Đức Thánh Tản Viên Sơn năm 2026',
    date: '13/12/2026',
    category: 'Văn hóa & Lễ hội',
    coverSlotId: 'news.bai-5.cover',
    excerpt:
      'Sáng 13/12/2026 tại di tích đền Thượng, lễ dâng hương và nghi thức rước kiệu truyền thống tiếp nối mạch nguồn Di sản văn hóa phi vật thể quốc gia tục thờ Tản Viên Sơn Thánh.',
    lead: BAI_5_LEAD,
    blocks: BAI_5_BLOCKS,
    body: extractBodyParagraphs(BAI_5_LEAD, BAI_5_BLOCKS),
    relatedDestinationIds: ['D10', 'D11', 'D12'],
    sourceNote: 'Báo Hà Nội Mới',
  },
] as const;

export function findArticleBySlugOrId(slugOrId?: string): Article | undefined {
  if (!slugOrId) return undefined;
  const decoded = decodeURIComponent(slugOrId).trim().toLowerCase();
  if (!decoded) return undefined;
  return ARTICLES.find(
    (item) => item.id.toLowerCase() === decoded || item.slug.toLowerCase() === decoded,
  );
}

export function filterArticles(
  list: readonly Article[],
  criteria: { query?: string; category?: string },
): Article[] {
  const normalizedQuery = normalizeVietnameseText(criteria.query ?? '');
  const category = criteria.category?.trim();

  return list.filter((article) => {
    if (category && category !== 'all' && article.category !== category) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = normalizeVietnameseText(
        [article.title, article.category ?? '', article.excerpt ?? '', ...article.body].join(' '),
      );
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function getRelatedArticles(articleId: string, limit = 3): Article[] {
  return ARTICLES.filter((item) => item.id !== articleId).slice(0, limit);
}

export function getArticleHeadings(article: Article): Array<{ id: string; text: string }> {
  if (!article.blocks) return [];
  return article.blocks
    .filter((block): block is Extract<ArticleBlock, { type: 'heading' }> => block.type === 'heading')
    .map(({ id, text }) => ({ id, text }));
}
