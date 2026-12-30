'use strict';
// The interface is written in Vietnamese, and each text is looked up here for English.
// tests/lang.test.mjs fails if one is missing.
const EN = {
  // Header and footer
  'Danh sách bản đồ': 'Maps', 'Tên bản đồ': 'Map name', 'Công cụ': 'Tools', 'Hoàn tác (Ctrl+Z)': 'Undo (Ctrl+Z)', 'Làm lại (Ctrl+Y)': 'Redo (Ctrl+Y)',
  'Thêm chủ đề cùng cấp (Enter)': 'Add sibling topic (Enter)', 'Thêm chủ đề con (Tab)': 'Add subtopic (Tab)',
  'Thêm chủ đề tự do (nhấp đúp vào nền)': 'Add floating topic (double-click the background)', 'Nối hai chủ đề (Ctrl+L)': 'Add relationship (Ctrl+L)',
  'Khung bao nhánh (Ctrl+Shift+B)': 'Boundary (Ctrl+Shift+B)', 'Ghi chú (F4)': 'Notes (F4)', 'Xuất tệp': 'Export', 'Toàn màn hình (F11)': 'Full screen (F11)',
  'Ẩn hoặc hiện bảng bên': 'Show or hide the panel', 'Ngôn ngữ': 'Language', 'Bản đồ': 'Map', 'Nội dung chủ đề': 'Topic text', 'Kiểu': 'Style', 'Ghi chú': 'Notes',
  'Trang': 'Sheets', 'Thêm trang': 'Add sheet', 'Thu nhỏ (Ctrl+-)': 'Zoom out (Ctrl+-)', 'Vừa màn hình (Ctrl+0)': 'Fit to screen (Ctrl+0)', 'Phóng to (Ctrl+=)': 'Zoom in (Ctrl+=)',
  'Dàn ý': 'Outliner', ' chủ đề': ' topics', 'Nhấp đúp để đổi tên, nhấp phải để xem thêm': 'Double-click to rename, right-click for more',
  // Messages
  'Mất kết nối với máy chủ. Hãy chạy lại run.ps1.': 'The server is not responding. Run run.ps1 again.', 'Máy chủ trả lời sai': 'The server sent a bad answer', 'Đã lưu': 'Saved',
  'Hãy chọn một chủ đề trước': 'Select a topic first', 'Nhấp vào chủ đề cần nối tới. Esc để hủy.': 'Click the topic to connect to. Esc cancels.', 'Đã hủy': 'Cancelled',
  'Mọi thay đổi đều được lưu tự động': 'Every change is saved automatically', 'Không tạo được ảnh': 'Could not create the image',
  'Xóa "{0}"? Tệp sẽ được chuyển vào thư mục data/trash.': 'Delete "{0}"? Its file will move to the data/trash folder.',
  // Menus
  'Chủ đề mới': 'New topic', 'Chủ đề tự do': 'Floating topic', 'Thêm chủ đề con': 'Add subtopic', 'Thêm chủ đề cùng cấp': 'Add sibling topic', 'Thêm chủ đề cha': 'Add parent topic',
  'Nhân đôi': 'Duplicate', 'Sửa nội dung': 'Edit text', 'Nối tới chủ đề khác': 'Add relationship', 'Khung bao nhánh': 'Boundary', 'Thu gọn hoặc mở nhánh': 'Collapse or expand',
  'Đặt lại kiểu': 'Reset style', 'Xóa': 'Delete', 'Nhãn của đường nối': 'Relationship label', 'Bản đồ mới': 'New map', 'Nhập tệp (.json, .md, .txt)': 'Import file (.json, .md, .txt)',
  'Xóa bản đồ đang mở': 'Delete this map', 'Ảnh PNG': 'PNG image', 'Ảnh SVG': 'SVG image', 'Dàn ý Markdown': 'Markdown outline', 'Tệp bản đồ JSON': 'JSON map file',
  'Tên trang': 'Sheet name', 'Đổi tên': 'Rename', 'Xóa trang': 'Delete sheet', 'Chủ đề cấp ': 'Topic at level ',
  // Shapes, structures and lines
  'Gạch chân': 'Underline', 'Chữ nhật': 'Rectangle', 'Bo góc': 'Rounded rectangle', 'Viên thuốc': 'Pill', 'Elip': 'Ellipse', 'Hình thoi': 'Diamond', 'Lục giác': 'Hexagon',
  'Bình hành': 'Parallelogram', 'Không khung': 'No shape', 'Sơ đồ logic': 'Logic Chart', 'Sơ đồ ngoặc': 'Brace Map', 'Sơ đồ tổ chức': 'Org Chart', 'Sơ đồ cây': 'Tree Chart',
  'Dòng thời gian': 'Timeline', 'Xương cá': 'Fishbone', 'Bảng cây': 'Tree Table', 'Ma trận': 'Matrix', 'Trái sang phải': 'Left to Right', 'Phải sang trái': 'Right to Left',
  'Tỏa hai bên': 'Both Sides', 'Gấp khúc bo góc': 'Rounded elbow', 'Gấp khúc': 'Elbow', 'Thẳng': 'Straight', 'Cong': 'Curve', 'Thẳng có cuống': 'Straight with stem', 'Vòng cung': 'Arc',
  'Cong có cuống': 'Curve with stem', 'Ẩn': 'Hidden', 'Liền': 'Solid', 'Đứt': 'Dashed', 'Chấm': 'Dotted', 'Không viền': 'No border', 'Mảnh': 'Thin', 'Vừa': 'Medium', 'Dày': 'Thick',
  'Rất dày': 'Extra thick', 'Thường': 'Regular', 'Nửa đậm': 'Demibold', 'Đậm': 'Bold', 'Rất đậm': 'Extra bold', 'Giữ nguyên': 'As typed', 'CHỮ HOA': 'UPPERCASE', 'chữ thường': 'lowercase',
  'Hoa Đầu Từ': 'Capitalize Words',
  // Panel
  'Hãy chọn một chủ đề để chỉnh.': 'Select a topic to change its style.', 'Hướng cố định': 'Fixed direction', 'Hướng': 'Direction', 'Bố cục': 'Structure', 'Kiểu chữ hoa': 'Letter case',
  'Đậm (Ctrl+B)': 'Bold (Ctrl+B)', 'Nghiêng (Ctrl+I)': 'Italic (Ctrl+I)', 'Gạch ngang': 'Strikethrough', 'Gạch chân (Ctrl+U)': 'Underline (Ctrl+U)', 'Căn trái': 'Align left', 'Căn giữa': 'Align center',
  'Căn phải': 'Align right', 'Cỡ chữ': 'Font size', 'Vừa chữ': 'Fit', 'Để chiều rộng theo nội dung': 'Let the text set the width', 'Hình dạng': 'Shape', 'Nền': 'Fill', 'Không': 'None', 'Đặc': 'Solid',
  'Kiểu nền': 'Fill style', 'Màu nền': 'Fill color', 'Viền': 'Border', 'Kiểu viền': 'Border style', 'Màu viền': 'Border color', 'Độ dày viền': 'Border width', 'Chiều rộng': 'Length', 'Văn bản': 'Text',
  'Phông chữ': 'Font', 'Độ đậm': 'Font weight', 'Màu chữ': 'Text color', 'Theo nhánh cha': 'Same as parent', 'Đường nhánh': 'Branch', 'Dạng đường': 'Line shape', 'Độ dày đường': 'Line width',
  'Màu đường': 'Line color', 'Đặt lại kiểu mặc định': 'Reset to default style', 'Bảng màu': 'Color theme', 'Nền bản đồ': 'Background', 'Màu': 'Color', 'Mặc định': 'Default', 'Màu nền bản đồ': 'Background color',
  'Viết ghi chú cho chủ đề này': 'Write a note for this topic', 'Biểu tượng': 'Markers',
  'Đại dương': 'Ocean', 'Giấy sáng': 'Paper', 'Đêm': 'Night', 'Rừng': 'Forest', 'Đơn sắc': 'Mono',
  // AI chat
  'Tạo nhánh bằng AI': 'Generate branches with AI', 'Đóng': 'Close', 'Yêu cầu cho AI': 'Request for the AI', 'Gửi': 'Send', 'Dừng': 'Stop', 'Thêm vào: ': 'Add to: ',
  'Chưa có khóa API. Thêm AI_API_KEY vào file .env rồi gửi lại.': 'There is no API key. Add AI_API_KEY to the .env file and send again.',
  'Không kết nối được tới dịch vụ AI': 'Could not connect to the AI service', 'Khóa API không đúng. Hãy kiểm tra file .env.': 'The API key is wrong. Check the .env file.',
  'Dịch vụ AI báo lỗi': 'The AI service returned an error', 'AI từ chối yêu cầu này': 'The AI declined this request',
  'Câu trả lời quá dài nên bị cắt. Hãy yêu cầu ít nhánh hơn.': 'The answer was too long and got cut off. Ask for fewer branches.', 'Mất kết nối giữa chừng': 'The connection was lost midway',
  'Chủ đề đích không còn mở nên chưa thêm nhánh': 'The target topic is no longer open, so no branches were added', 'Đang suy nghĩ…': 'Thinking…', 'Số chủ đề đã thêm: ': 'Topics added: ',
  'Ctrl+Z để hoàn tác.': 'Ctrl+Z to undo.', 'Chưa thêm được nhánh vào bản đồ': 'The branches could not be added to the map',
  'Ví dụ: chia chủ đề này thành các bước thực hiện': 'For example: break this topic into steps',
  // All Maps
  'Tất cả bản đồ': 'All Maps', 'Gần đây': 'Recents', 'Gắn sao': 'Star', 'Bỏ gắn sao': 'Unstar', 'Sơ đồ tư duy': 'Mind Map', 'Chủ đề trung tâm': 'Central Topic',
  'Chủ đề chính ': 'Main Topic ', 'Chủ đề con ': 'Subtopic ', 'Mở': 'Open', 'Tác vụ': 'Actions', 'Mở gần nhất: ': 'Last opened: ', 'Sửa gần nhất: ': 'Last edited: ',
  'Không có bản đồ nào': 'No maps here', 'Tìm bản đồ': 'Search maps', 'Tạo mới': 'Create New', 'Nhập tệp': 'Import', 'Đổi kiểu hiển thị': 'Switch between grid and list',
  'Mới nhất': 'Newest', 'Theo tên': 'By name', 'Sắp xếp': 'Sort',
  // The server's errors
  'Tệp này không phải bản đồ của ứng dụng': 'This file is not one of this app\'s maps', 'Tệp JSON không hợp lệ': 'The file is not valid JSON', 'Tệp có hai trang trùng mã': 'Two sheets in the file have the same ID',
  'Tệp không có trang nào': 'The file has no sheets', 'Tệp có chủ đề trùng hoặc sai mã': 'The file has a topic with a repeated or bad ID', 'Cây chủ đề trong tệp bị hỏng': 'The topic tree in the file is damaged',
  'Tệp thiếu một chủ đề': 'The file is missing a topic', 'Tệp có chủ đề không thuộc nhánh nào': 'The file has a topic that is in no branch', 'Tệp có liên kết sai mã': 'The file has a relationship with a bad ID',
  'Tệp không có nội dung': 'The file is empty', 'Nội dung quá dài': 'The text is too long', 'Không tìm thấy chủ đề': 'Topic not found', 'Nhánh quá sâu': 'The branch is too deep',
  'Bản đồ có quá nhiều chủ đề': 'The map has too many topics', 'Tên không được để trống': 'The name can\'t be empty', 'Không tìm thấy trang': 'Sheet not found',
  'Bản đồ phải còn ít nhất một trang': 'A map needs at least one sheet', 'Giá trị không hợp lệ': 'That value isn\'t allowed', 'Chủ đề này không thể có chủ đề cha': 'This topic can\'t have a parent',
  'Không thể chuyển chủ đề vào chính nhánh của nó': 'A topic can\'t move into its own branch', 'Không thể tách chủ đề này': 'This topic can\'t be detached', 'Chưa có gì để dán': 'There is nothing to paste',
  'Không thể nhân đôi chủ đề này': 'This topic can\'t be duplicated', 'Hãy chọn hai chủ đề khác nhau': 'Select two different topics', 'Không tìm thấy liên kết': 'Relationship not found',
  'Thao tác không hợp lệ': 'Unknown action', 'Không lưu được': 'Could not save', 'Mã bản đồ không hợp lệ': 'Bad map ID', 'Không mở được bản đồ': 'Could not open the map', 'Định dạng không hợp lệ': 'Unknown format',
};
const LANGUAGES = { en: 'English', vi: 'Tiếng Việt' };
// Flags are drawn here, as Windows has no flag emoji. Their styles beat the page's own for drawings.
const flag = (color, d) => `<path style="fill:${color};stroke:none" d="${d}"/>`;
const line = (color, width, d) => `<path style="fill:none;stroke:${color};stroke-width:${width};stroke-linecap:butt" d="${d}"/>`;
const FLAGS = {
  en: flag('#012169', 'M0 0h30v18H0z') + line('#fff', 3.6, 'M0 0l30 18M30 0 0 18') + line('#c8102e', 1.4, 'M0 0l30 18M30 0 0 18') + line('#fff', 6, 'M15 0v18M0 9h30') + line('#c8102e', 3.6, 'M15 0v18M0 9h30'),
  vi: flag('#da251d', 'M0 0h30v18H0z') + flag('#ff0', 'M15 3.6l1.35 4.15h4.36l-3.53 2.56 1.35 4.15L15 11.9l-3.53 2.56 1.35-4.15-3.53-2.56h4.36z'),
};
let lang = 'en';
try { if (localStorage.getItem('lang') in LANGUAGES) lang = localStorage.getItem('lang'); } catch {}
const tr = text => lang === 'en' ? EN[text] ?? text : text;
// The server adds a detail after a colon to some errors.
const trError = text => { const at = text.indexOf(': '); return at > 0 && EN[text.slice(0, at)] ? tr(text.slice(0, at)) + text.slice(at) : tr(text); };

document.documentElement.lang = lang;
for (const e of document.querySelectorAll('[title], [aria-label]'))
  for (const name of ['title', 'aria-label']) if (e.hasAttribute(name)) e.setAttribute(name, tr(e.getAttribute(name)));
for (const b of document.querySelectorAll('button')) if (!b.children.length) b.textContent = tr(b.textContent);
