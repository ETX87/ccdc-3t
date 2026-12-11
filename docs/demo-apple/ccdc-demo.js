/* =====================================================================
   DEMO GIAO DIỆN APPLE · CCDC 3T (khung 3 cột) — DỮ LIỆU GIẢ, sinh cố định theo hạt giống
   Lõi bảng Excel / bộ lọc cột / tấm trượt chép nguyên từ demo EO Mua hàng (skill giao-dien-apple) — chèn ở các dấu @@...@@
   ===================================================================== */
let SEED=11;const R=()=>(SEED=(SEED*16807)%2147483647)/2147483647;
const pick=a=>a[Math.floor(R()*a.length)], rint=(a,b)=>a+Math.floor(R()*(b-a+1));
const $=s=>document.querySelector(s);
const vn=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
const sl=n=>Number(n||0).toLocaleString('vi-VN'), money=n=>sl(n)+' đ', pct=(a,b)=>b?Math.round(a/b*100):0;
const trieu=n=>(n/1e6).toLocaleString('vi-VN',{maximumFractionDigits:1})+' tr';
const TODAY=new Date(2026,11,11);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fmt=s=>{if(!s)return '—';const[y,m,d]=s.split('-');return `${d}/${m}/${y}`};
const fmtN=s=>{if(!s)return '—';const[y,m,d]=s.split('-');return `${d}/${m}`};
const addD=n=>{const d=new Date(TODAY);d.setDate(d.getDate()+n);return iso(d)};
const esc=s=>String(s??'').replace(/"/g,'&quot;');

/* ---------- danh mục ---------- */
const ME='Nguyễn Hà', ME_VT='HCNS · thủ kho Kho HCNS';
const NV=['Trần Minh','Lê Thu','Phạm Hùng','Vũ Nam','Đỗ Hà','Bùi Quang','Hoàng Yến','Ngô Tuấn','Đặng Linh','Phan Việt','Mai Anh','Trịnh Long'];
const BP=['Kinh doanh','Kỹ thuật','Kế toán','HCNS','Kho vận','CSKH'];
const CT=['3T','NSKX'];
const KHO=[{id:1,ten:'Kho HCNS',loai:'HCNS',ct:'3T',tk:ME},{id:2,ten:'VP Miền Bắc',loai:'Miền',ct:'3T',tk:'Trần Minh'},{id:3,ten:'VP Miền Nam',loai:'Miền',ct:'3T',tk:'Lê Thu'},
  {id:4,ten:'Trung chuyển Đà Nẵng',loai:'Trung chuyển',ct:'3T',tk:'Phạm Hùng'},{id:5,ten:'Kho QL Vũ Nam',loai:'Quản lý',ct:'3T',tk:'Vũ Nam'},{id:6,ten:'Kho QL Đỗ Hà',loai:'Quản lý',ct:'3T',tk:'Đỗ Hà'},
  {id:7,ten:'Kho HCNS NSKX',loai:'HCNS',ct:'NSKX',tk:'Hoàng Yến'},{id:8,ten:'Văn phòng phẩm',loai:'Tiêu hao',ct:'3T',tk:ME}];
const KHO_TEN=KHO.filter(k=>k.loai!=='Tiêu hao').map(k=>k.ten);
const NHOM=[['MT','Máy tính xách tay',['Laptop Dell Latitude 5440','Laptop Lenovo ThinkPad E14','MacBook Air M2','Laptop HP ProBook 440'],[14,32]],
  ['MH','Màn hình',['Màn hình Dell 24" P2423','Màn hình LG 27" 27UP600'],[3,8]],['MI','Máy in',['Máy in HP LaserJet M211','Máy in Canon LBP2900'],[3,9]],
  ['DT','Điện thoại',['iPhone 13 128GB','Samsung Galaxy A54'],[6,18]],['BG','Bàn ghế',['Ghế xoay lưới văn phòng','Bàn làm việc 1m2'],[1,4]],
  ['MC','Máy chiếu',['Máy chiếu Epson EB-X51'],[9,14]],['DC','Dụng cụ sửa chữa',['Bộ tua vít đa năng','Đồng hồ vạn năng Fluke 17B','Máy khoan pin Bosch'],[1,6]]];
const NHOM_TEN=Object.fromEntries(NHOM.map(n=>[n[0],n[1]]));
const TS_TT={'Trong kho':'b-info','Đang sử dụng':'b-ok','Đang chuyển':'b-warn','Báo hỏng':'b-err','Chờ thanh lý':'b-vio','Đã thanh lý':''};
const bTS=t=>`<span class="badge ${TS_TT[t]||''}">${t}</span>`;
const ma=(v,o)=>`<span class="ma"><b class="mono ${o?'lk':''}">${v}</b><button class="cpy" data-cp="${v}" title="Sao chép ${v}" aria-label="Sao chép">⧉</button></span>`;
const cty=c=>`<span class="ctg">${c}</span>`;

/* ---------- tài sản ---------- */
const TS=[];const TSW=['Đang sử dụng','Đang sử dụng','Đang sử dụng','Đang sử dụng','Trong kho','Trong kho','Đang chuyển','Báo hỏng','Chờ thanh lý','Đã thanh lý'];
let dong=120;
for(let i=0;i<78;i++){const n=pick(NHOM),ten=pick(n[2]),ct=i%9===4?'NSKX':'3T',tt=pick(TSW),giu=tt==='Đang sử dụng'||tt==='Báo hỏng'?(i%7===0?ME:pick(NV)):'';
  const kho=tt==='Trong kho'||tt==='Chờ thanh lý'||tt==='Đã thanh lý'?(ct==='NSKX'?'Kho HCNS NSKX':pick(['Kho HCNS','Kho HCNS','VP Miền Bắc','VP Miền Nam','Trung chuyển Đà Nẵng'])):tt==='Đang chuyển'?'Đang chuyển':pick(KHO_TEN.slice(1,6));
  const mua=addD(-rint(40,1300)),bh=(()=>{const d=new Date(mua);d.setMonth(d.getMonth()+pick([12,24,36]));return iso(d)})();
  TS.push({id:i+1,ma:`TS${ct}-${String(dong+(i%23)).padStart(6,'0')}-${String(1+Math.floor(i/23)).padStart(3,'0')}`,ten,nhom:n[0],ct,tt,giu,kho:giu?pick(KHO_TEN.slice(1,6)):kho,bp:giu?pick(BP):'',
    ng:rint(n[3][0],n[3][1])*1e6+rint(0,9)*1e5,mua,bh,serial:'SN'+rint(100000,999999)+String.fromCharCode(65+rint(0,25)),
    gc:R()<.35?pick(['Kèm sạc + túi','Đã thay pin 11/2026','Cấp cho NV mới','Màn hình xước nhẹ','Dùng chung phòng họp','Chờ cài lại máy']):''})}
const tsBy=id=>TS[id-1];
const sapHetBH=r=>r.tt!=='Đã thanh lý'&&r.bh>=iso(TODAY)&&r.bh<=addD(45);

/* ---------- phiếu giao nhận TSCĐ ---------- */
const GN_TT={'Chờ KT duyệt':'b-warn','Chờ nhận':'b-warn','Đã nhận':'b-ok','Bị từ chối':'b-err'};
const GN=[];
for(let i=0;i<34;i++){const loai=pick(['Cấp phát','Cấp phát','Điều chuyển','Thu hồi']),khac=i%8===3,tt=i<4?'Chờ nhận':i<6?'Chờ KT duyệt':pick(['Đã nhận','Đã nhận','Đã nhận','Chờ nhận','Bị từ chối']);
  const tu=loai==='Thu hồi'?pick(NV):pick(KHO_TEN.slice(0,5)),den=loai==='Cấp phát'?pick(NV):loai==='Thu hồi'?'Kho HCNS':(khac?'Kho HCNS NSKX':pick(KHO_TEN.slice(1,6)));
  const ts=Array.from({length:rint(1,4)},()=>pick(TS).id);
  GN.push({id:i+1,ma:`GN-2612-${String(180-i).padStart(4,'0')}`,loai,tu:i<4?pick(['VP Miền Bắc','Trung chuyển Đà Nẵng']):tu,den:i<4?'Kho HCNS':den,khac,ts:[...new Set(ts)],ngay:addD(-Math.floor(i/2)-(i<6?rint(0,3):0)),
    nguoi:i<4?pick(['Trần Minh','Phạm Hùng']):pick([ME,'Trần Minh','Lê Thu','Vũ Nam']),tt,gc:R()<.4?pick(['Cấp cho NV mới vào','Đổi máy hỏng','Thu hồi do nghỉ việc','Chuyển về kho tổng bảo dưỡng','Bàn giao dự án']):''})}
GN.forEach(p=>{p.sl=p.ts.length;p.ng=p.ts.reduce((s,id)=>s+tsBy(id).ng,0);p.choToi=p.tt==='Chờ nhận'&&p.den==='Kho HCNS';p.qua=p.tt!=='Đã nhận'&&p.tt!=='Bị từ chối'&&p.ngay<=addD(-2)});

/* ---------- vật tư tiêu hao ---------- */
const VT0=[['Giấy A4 Double A 70gsm','Ram',40],['Mực in HP 107A','Hộp',6],['Bút bi Thiên Long TL-027','Hộp',10],['Pin AA Energizer','Vỉ',12],['Nước rửa tay Lifebuoy 500ml','Chai',8],
  ['Giấy vệ sinh cuộn lớn','Cuộn',30],['Kẹp giấy 32mm','Hộp',10],['Băng keo trong 5cm','Cuộn',12],['Sổ tay A5','Quyển',20],['Túi đựng hồ sơ','Cái',50],['Cáp sạc USB-C','Sợi',10],['Chuột không dây Logitech','Cái',5],
  ['Bàn phím Dell KB216','Cái',4],['Bìa còng 7cm','Cái',15],['Nước lau sàn Sunlight','Can',4],['Khăn giấy hộp','Hộp',20],['Tem nhãn decal 50x30','Cuộn',6],['Đầu đọc mã vạch','Cái',2]];
const VT=VT0.map((v,i)=>({id:i+1,ma:`TS3T-${String(45+i).padStart(6,'0')}`,ten:v[0],dvt:v[1],tt:v[2],kho:i%5===2?'VP Miền Bắc':'Kho HCNS',ton:i===3?0:i===7?-2:Math.max(0,Math.round(v[2]*(R()*2.6))),gia:rint(5,350)*1000}));
VT.forEach(v=>{const r=v.ton/v.tt;v.muc=v.ton<0?'Tồn âm':v.ton===0?'Hết':r<1?'Dưới tối thiểu':r<=1.2?'Sắp chạm':'Đảm bảo'});
const MUC={'Tồn âm':'b-err','Hết':'b-err','Dưới tối thiểu':'b-warn','Sắp chạm':'b-vio','Đảm bảo':'b-ok'};
const PTH_TT={'Chờ KT duyệt':'b-warn','Đang chuyển':'b-info','Đã nhận':'b-ok','Bị từ chối':'b-err'};
const PTH=Array.from({length:30},(_,i)=>{const loai=pick(['Chuyển kho','Cấp phát NV','Cấp phát NV','Xuất tiêu dùng VP']);const tt=i<3?'Đang chuyển':i<5?'Chờ KT duyệt':pick(['Đã nhận','Đã nhận','Đã nhận','Bị từ chối']);
  const n=rint(1,6);return {id:i+1,ma:`${loai==='Chuyển kho'?'CK':loai==='Cấp phát NV'?'CP':'XT'}-2612-${String(260-i).padStart(4,'0')}`,loai,tu:pick(['Kho HCNS','Kho HCNS','VP Miền Bắc']),den:loai==='Cấp phát NV'?pick(NV):loai==='Xuất tiêu dùng VP'?'Văn phòng phẩm':pick(['VP Miền Nam','Trung chuyển Đà Nẵng','Kho QL Vũ Nam']),
    dong:n,sl:rint(n*2,n*25),tien:rint(n*3,n*60)*10000,ngay:addD(-Math.floor(i/2)),nguoi:pick([ME,'Trần Minh','Lê Thu']),tt,gc:R()<.3?pick(['Cấp định kỳ tháng 12','Bổ sung VPP quý IV','Theo đề xuất phòng KD']):''}});

/* ---------- báo hỏng, thanh lý, kiểm kê, cảnh báo ---------- */
const BH=TS.filter(t=>t.tt==='Báo hỏng').map((t,i)=>({id:i+1,ma:`BH-2612-${String(40-i).padStart(4,'0')}`,ts:t.id,tsma:t.ma,ten:t.ten,nguoi:t.giu||pick(NV),ngay:addD(-rint(0,9)),
  mota:pick(['Không lên nguồn','Màn hình sọc','Pin phồng','Bàn phím liệt phím','Kẹt giấy liên tục','Vỡ màn hình']),tt:i<3?'Chờ KT duyệt':pick(['Đã duyệt','Đã duyệt','Từ chối'])}));
const TL=TS.filter(t=>t.tt==='Chờ thanh lý'||t.tt==='Đã thanh lý').map((t,i)=>{const loai=i%3===1?'Tiêu hủy':'Thanh lý';return {id:i+1,ma:`${loai==='Tiêu hủy'?'TH':'TL'}-2612-${String(30-i).padStart(4,'0')}`,loai,ts:t.id,tsma:t.ma,ten:t.ten,
  eo:loai==='Tiêu hủy'?`EO-26-${rint(1100,1199)}`:'',ng:t.ng,thu:loai==='Thanh lý'?Math.round(t.ng*R()*.25/1e5)*1e5:0,ngay:addD(-rint(0,30)),nguoi:pick([ME,'Hoàng Yến']),tt:t.tt==='Đã thanh lý'?'Đã duyệt':'Chờ KT duyệt'}});
const KK_KQ={'Khớp':'b-ok','Thiếu':'b-err','Thừa':'b-vio','Sai vị trí':'b-warn','Chưa kiểm':''};
const KK=TS.filter(t=>t.tt!=='Đã thanh lý'&&t.ct==='3T').map((t,i)=>({id:i+1,ts:t.id,tsma:t.ma,ten:t.ten,noi:t.giu||t.kho,kq:i%6===0?'Chưa kiểm':pick(['Khớp','Khớp','Khớp','Khớp','Khớp','Thiếu','Thừa','Sai vị trí']),nguoi:pick([ME,'Trần Minh','Lê Thu']),gio:addD(-rint(0,3))}));
const CB_LOAI=[['qh','Quá hạn 48 giờ','b-err'],['am','Tồn âm','b-err'],['gia','Đơn giá bất thường','b-vio'],['bh','Sắp hết bảo hành','b-warn'],['min','Dưới tồn tối thiểu','b-warn']];
const CB=[...GN.filter(p=>p.qua).map(p=>({loai:'qh',ma:p.ma,nd:`${p.loai} ${p.tu} → ${p.den} chưa ${p.tt==='Chờ KT duyệt'?'được KT duyệt':'được nhận'}`,ngay:p.ngay,ai:p.tt==='Chờ KT duyệt'?'Kế toán':p.den})),
  ...VT.filter(v=>v.muc==='Tồn âm').map(v=>({loai:'am',ma:v.ma,nd:`${v.ten} tồn ${v.ton} ${v.dvt} tại ${v.kho}`,ngay:addD(-1),ai:'Kế toán'})),
  ...VT.slice(0,2).map(v=>({loai:'gia',ma:'NM-2612-00'+v.id,nd:`${v.ten} nhập ${money(v.gia*3)} — gấp 3 lần giá đa số`,ngay:addD(-2),ai:'Kế toán'})),
  ...TS.filter(sapHetBH).map(t=>({loai:'bh',ma:t.ma,nd:`${t.ten} hết bảo hành ${fmt(t.bh)}`,ngay:t.bh,ai:t.giu||t.kho})),
  ...VT.filter(v=>v.muc==='Hết'||v.muc==='Dưới tối thiểu').map(v=>({loai:'min',ma:v.ma,nd:`${v.ten}: tồn ${v.ton} / tối thiểu ${v.tt} ${v.dvt}`,ngay:addD(0),ai:ME}))].map((c,i)=>({...c,id:i+1}));

const VIEC=[
  {k:'nhan',l:'Chờ tôi nhận',c:GN.filter(p=>p.choToi).length+PTH.filter(p=>p.tt==='Đang chuyển').length,loi:GN.filter(p=>p.choToi&&p.qua).length,go:'giao-nhan:cho-nhan',sub:[['Phiếu giao nhận TSCĐ',GN.filter(p=>p.choToi).length],['Phiếu vật tư',PTH.filter(p=>p.tt==='Đang chuyển').length]]},
  {k:'kt',l:'Chờ Kế toán duyệt',c:GN.filter(p=>p.tt==='Chờ KT duyệt').length+BH.filter(b=>b.tt==='Chờ KT duyệt').length,loi:1,go:'giao-nhan:cho-kt',sub:[['Chuyển khác công ty',GN.filter(p=>p.tt==='Chờ KT duyệt').length],['Báo hỏng',BH.filter(b=>b.tt==='Chờ KT duyệt').length]]},
  {k:'tc',l:'Phiếu bị từ chối',c:GN.filter(p=>p.tt==='Bị từ chối'&&p.nguoi===ME).length+1,loi:0,go:'giao-nhan:tu-choi',sub:[['Gửi lại hoặc đánh dấu đã xử lý',GN.filter(p=>p.tt==='Bị từ chối'&&p.nguoi===ME).length+1]]},
  {k:'kk',l:'Kiểm kê đang mở',c:KK.filter(k=>k.kq==='Chưa kiểm').length,loi:0,go:'kiem-ke',sub:[['Đợt KK-2612 · còn chưa kiểm',KK.filter(k=>k.kq==='Chưa kiểm').length]]}];
const VIEC_TONG=VIEC.reduce((s,v)=>s+v.c,0);

/* ---------- MENU 3 CỘT (giữ đúng menu.ts của app) ---------- */
const LOGO='@@LOGO@@';
const IC={/* nét icon lucide (bộ icon app đang dùng: lucide-react) */
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',check:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
  bell:'<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',laptop:'<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',users:'<circle cx="9" cy="8" r="3.4"/><path d="M2.5 20c0-3.4 3-5.2 6.5-5.2S15.5 16.6 15.5 20"/><path d="M16 5.5a3 3 0 0 1 0 6M18 20c0-2.4-1-4-2.6-4.9"/>',
  swap:'<path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7"/>',wrench:'<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8-1.3-1.3a4 4 0 0 1-5-5L13 3Z"/>',
  trash:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M6 6l1 15h10l1-15"/>',list:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h4"/>',
  package:'<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="M3 8l9 5 9-5M12 13v8"/>',boxes:'<rect x="3" y="12" width="8" height="8" rx="1"/><rect x="13" y="12" width="8" height="8" rx="1"/><rect x="8" y="3" width="8" height="8" rx="1"/>',
  tag:'<path d="M3 8v4l9 9 8-8-9-9H7a4 4 0 0 0-4 4Z"/><circle cx="8" cy="9" r="1.4"/>',store:'<path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M10 20v-6h4v6"/>',
  warehouse:'<path d="M3 21V8l9-5 9 5v13"/><path d="M7 21v-8h10v8M7 17h10"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  network:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M5 16v-4h14v4M12 8v4"/>',
  shield:'<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z"/><path d="m9 12 2 2 4-4"/>',building:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .9-1 1.7M12 17h.01"/>',
  file:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/>',qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-7"/>'};
const svg=k=>`<svg viewBox="0 0 24 24">${IC[k]||IC.list}</svg>`;
const gnN=f=>GN.filter(f).length;
const NAV=[
  {id:'tq',l:'Tổng quan',ic:'home',bd:VIEC_TONG,groups:[{items:[{id:'tq',l:'Tổng quan',ic:'home'},{id:'viec',l:'Việc cần làm',ic:'check',c:VIEC_TONG,m:'red'},{id:'canh-bao',l:'Cảnh báo',ic:'bell',c:CB.length,m:'cam'}]}]},
  {id:'tscd',l:'Tài sản',ic:'laptop',bd:gnN(p=>p.choToi),groups:[
    {h:'Cần xử lý',items:[{id:'giao-nhan:cho-nhan',l:'Chờ tôi nhận',ic:'swap',c:gnN(p=>p.choToi),m:'red'},{id:'giao-nhan:cho-kt',l:'Chờ KT duyệt',ic:'shield',c:gnN(p=>p.tt==='Chờ KT duyệt'),m:'cam'},{id:'bao-hong:cho',l:'Báo hỏng chờ duyệt',ic:'wrench',c:BH.filter(b=>b.tt==='Chờ KT duyệt').length,m:'cam'}]},
    {h:'Tài sản cố định',items:[{id:'tai-san',l:'Danh mục tài sản',ic:'laptop',c:TS.length},{id:'ca-nhan',l:'Tài sản của tôi',ic:'user',c:TS.filter(t=>t.giu===ME).length},{id:'nhom',l:'Nhóm của tôi',ic:'users'},{id:'giao-nhan',l:'Cấp phát & điều chuyển',ic:'swap',c:GN.length},
      {id:'bao-hong',l:'Báo hỏng',ic:'wrench',c:BH.length},{id:'thanh-ly',l:'Thanh lý & tiêu hủy',ic:'trash',c:TL.length},{id:'kiem-ke',l:'Kiểm kê',ic:'list'}]}]},
  {id:'th',l:'Tiêu hao',ic:'package',bd:PTH.filter(p=>p.tt==='Đang chuyển').length,groups:[{h:'Vật tư tiêu hao',items:[{id:'cap-phat',l:'Phiếu cấp phát & chuyển kho',ic:'package',c:PTH.length},{id:'ton-kho',l:'Tồn kho tiêu hao',ic:'boxes',c:VT.filter(v=>v.muc!=='Đảm bảo').length,m:'cam'},{id:'danh-muc',l:'Danh mục vật tư',ic:'tag',c:VT.length}]}]},
  {id:'kho',l:'Kho',ic:'store',groups:[{items:[{id:'kho-ton',l:'Kho & tồn',ic:'store',c:KHO.length},{id:'kho-cfg',l:'Kho & thủ kho',ic:'warehouse'}]}]},
  {id:'bc',l:'Báo cáo',ic:'chart',groups:[{h:'Tài sản cố định',items:[{id:'bc-tong',l:'Tổng hợp',ic:'chart'},{id:'bc-ct',l:'Theo công ty',ic:'building'},{id:'bc-nv',l:'Theo nhân viên',ic:'user'},{id:'bc-bp',l:'Theo bộ phận',ic:'users'},
      {id:'bc-bh',l:'Sắp hết bảo hành',ic:'bell',c:TS.filter(sapHetBH).length,m:'cam'},{id:'bc-kk',l:'Chênh lệch kiểm kê',ic:'list'},{id:'bc-tl',l:'Đã thanh lý / tiêu hủy',ic:'trash'}]},
    {h:'Vật tư tiêu hao',items:[{id:'bc-td',l:'Tiêu dùng văn phòng',ic:'package'},{id:'bc-thnv',l:'Tiêu hao cấp cho NV',ic:'user'}]}]},
  {id:'cfg',l:'Cấu hình',ic:'gear',bottom:1,groups:[{items:[{id:'nhan-vien',l:'Nhân viên & sơ đồ quản lý',ic:'network'},{id:'tai-khoan',l:'Tài khoản & phân quyền',ic:'shield'},{id:'cong-ty',l:'Công ty (pháp nhân)',ic:'building'},{id:'bao-cao-email',l:'Báo cáo email định kỳ',ic:'mail'}]}]},
];
const DETAIL_ROOT={'ts-detail':'tscd','gn-detail':'tscd'};
const rootOf=id=>{if(DETAIL_ROOT[id])return DETAIL_ROOT[id];for(const n of NAV)for(const g of n.groups)if(g.items.some(x=>x.id===id))return n.id;for(const n of NAV)for(const g of n.groups)if(g.items.some(x=>x.id.split(':')[0]===id.split(':')[0]))return n.id;return 'tq'};
const labelOf=id=>{for(const n of NAV)for(const g of n.groups){const x=g.items.find(x=>x.id===id);if(x)return x.l}return ''};

/* ---------- TRẠNG THÁI + ĐIỀU HƯỚNG (hash: #màn[/id][~tab]) ---------- */
const S={scr:'tq',id:null,tab:null,q:'',moc:{},chip:{}};
const TS_={},TD={};const TSx=TS_;
const STACK=[];
function go(scr,id,tab,noPush){const h=scr+(id?'/'+id:'')+(tab?'~'+tab:'');if(!noPush)STACK.push(h);
  try{if(location.hash!=='#'+h)history.pushState(null,'','#'+h)}catch(e){}
  parse(h);closeAll();S.q='';$('#top').classList.remove('searching');render(true)}
function goBack(){if(STACK.length>1){STACK.pop();go(STACK[STACK.length-1],null,null,true)}else go('tq')}
function parse(h){h=h||decodeURIComponent(location.hash.slice(1))||'tq';const[a,tab]=h.split('~');const[scr,id]=a.split('/');S.scr=scr;S.id=id?+id:null;S.tab=tab||null}
window.addEventListener('popstate',()=>{const h=decodeURIComponent(location.hash.slice(1))||'tq';if(STACK.length>1)STACK.pop();parse(h);closeAll();S.q='';render(true)});
const isMob=()=>matchMedia('(max-width:979px)').matches;

/* ---------- BẢNG EXCEL DÙNG CHUNG ----------
   Khác demo EO (luật 03–08/12/2026): tên bảng + số dòng + ☆ Bộ lọc + Cột ▾ + ⬇ Excel của BẢNG CHÍNH nằm trên THANH TRÊN (#tb-tren),
   chip "đang lọc" ở ngay trên bảng; điện thoại: hàng chip lọc + dòng đếm ngay trên thẻ. */
let TOPTB='';
function T(id,cols,rows,o={}){const TS=TSx;TS[id]=TS[id]||{F:{},S:{k:null,d:1},sel:new Set()};TD[id]={cols,rows,o};
  const tools=`<button class="btn sm xls" data-tool="boluu|${id}" title="Bộ lọc cá nhân lưu trên máy">☆<span class="tai"> Bộ lọc</span></button><button class="btn sm xls" data-tool="cot|${id}" title="Chọn cột hiển thị">Cột ▾</button><button class="btn sm xls" onclick="toast('Xuất Excel MỌI cột, đúng các dòng đang lọc (demo)')" title="Xuất Excel">⬇<span class="tai"> Excel</span></button>`;
  const top=!TOPTB&&o.top!==false;
  if(top)TOPTB=`<div class="tb-noi"><div class="sec">${o.title||'Danh sách'}</div><span class="cnt tnum" id="cnt-${id}"></span>${tools}</div>`;
  return `<div class="tbar ${top?'tbar-gon':''}">${top?'':`<div class="sec">${o.title||'Danh sách'}</div><span class="cnt tnum" id="cnt-${id}"></span>`}<span id="chips-${id}" class="chipsx"></span>${top?'':`<div class="sp"></div>${tools}`}</div>
  <div class="mcnt tnum" id="mcnt-${id}"></div><div class="mfil" id="mf-${id}"></div><div class="tw" id="tw-${id}"></div><div class="mcards" id="mc-${id}"></div>`}
@@ENGINE_TABLE@@
/* bổ sung sau lõi: chip "Ô tìm" + dòng đếm điện thoại + ô tìm không làm mất dòng chi tiết */
const drawT0=drawT;
drawT=function(id){drawT0(id);const c=$('#cnt-'+id),m=$('#mcnt-'+id);if(c&&m)m.textContent=c.textContent;
  const ch=$('#chips-'+id);if(ch&&S.q&&!TD[id].o.noq)ch.insertAdjacentHTML('afterbegin',`<span class="chip qchip">Ô tìm: “${S.q}”<button data-clrq="1" aria-label="Xoá ô tìm">×</button></span>`);
  const tw=$('#tw-'+id);if(tw&&S.q&&!rowsT(id).length){const e=tw.querySelector('.empty');if(e)e.innerHTML=`Không có dòng nào khớp ô tìm “${S.q}” · <button class="lnk" data-clrq="1">Xoá ô tìm ×</button>`}};

/* ---------- KHỐI DÙNG CHUNG ---------- */
@@ENGINE_STRIP@@
const kpi=(l,v,s,cls,go)=>`<div class="kpi ${cls||''} ${go?'btnk':''}" ${go?`data-go="${go}"`:''}><div class="l">${l}</div><b>${v}</b>${s?`<div class="s">${s}</div>`:''}</div>`;
/* Luồng mốc chi tiết: defs [{k,l}], idx = mốc đang xử lý (=defs.length: xong hết), skip = Set các k bị bỏ qua, info(i) = {d:ngày, ai:người} */
function flowSteps(defs,idx,skip,info){return defs.map((g,i)=>{const sk=skip&&skip.has(g.k),done=!sk&&i<idx,cur=!sk&&i===idx,x=info?info(i):{};
  return `<div class="st ${sk?'skip':done?'done':cur?'cur':''}" data-tip="${g.l}|${sk?'Bỏ qua (không áp dụng)':done?'Xong '+fmt(x.d)+(x.ai?' · '+x.ai:''):cur?'Đang xử lý'+(x.ai?' · '+x.ai:''):'Chưa tới'}"><div class="dot">${sk?'–':done?'✓':i+1}</div><div class="k">${g.k}</div><div class="nm">${g.l}</div><div class="dl tnum">${sk?'Bỏ qua':done?fmtN(x.d)+(x.gap?` <span class="gap">+${x.gap}</span>`:''):cur?(x.han?'Hạn '+fmtN(x.han):'Đang chờ'):''}</div>${cur?`<span class="tg ${x.tre?'late':'wait'}">${x.tre?'Quá hạn '+x.tre+' ngày':'Đang xử lý'}</span>`:''}</div>`}).join('')}
function headFlow(title,badge,defs,idx,skip,info,sum,vlist){return `<div class="card" style="padding:16px 18px 12px"><div class="fhead"><h3>${title}</h3>${badge}<div class="sp"></div><button class="lnk" id="vbtn">▾ Xem chi tiết</button></div>
  <div class="flow">${flowSteps(defs,idx,skip,info)}</div>${sum?`<div class="fsum">${sum}</div>`:''}<div class="vdetail" id="vdetail"><ul class="vlist">${vlist}</ul></div></div>`}
@@ENGINE_SHEET@@
@@ENGINE_CHART@@

/* ---------- CỘT DÙNG LẠI ---------- */
const cTS=()=>[{k:'ma',l:'Mã tài sản',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'ten',l:'Tên tài sản',t:'text',m:'sub'},{k:'nhom',l:'Nhóm',t:'set',v:r=>NHOM_TEN[r.nhom],m:'sub'},
  {k:'kho',l:'Kho',t:'set',m:'meta'},{k:'giu',l:'Người giữ',t:'set',v:r=>r.giu||'(Trong kho)',r:r=>r.giu||'<span class="muted">—</span>',m:'meta'},{k:'tt',l:'Trạng thái',t:'set',r:r=>bTS(r.tt)+(sapHetBH(r)?' <span class="badge b-warn">Sắp hết BH</span>':''),m:'badge'},
  {k:'ng',l:'Nguyên giá',t:'num',al:'r',r:r=>sl(r.ng),m:'amt'},{k:'mua',l:'Ngày mua',t:'date'},{k:'bh',l:'Hạn BH',t:'date',m:'meta'},{k:'ct',l:'Công ty',t:'set',r:r=>cty(r.ct)},{k:'gc',l:'Ghi chú',t:'text',r:r=>r.gc?`<span class="o-gon" title="${esc(r.gc)}">${r.gc}</span>`:'—'}];
const cGN=()=>[{k:'ma',l:'Mã phiếu',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'loai',l:'Loại',t:'set',m:'sub'},{k:'ngay',l:'Ngày lập',t:'date',m:'meta'},{k:'tu',l:'Từ',t:'set',m:'sub'},{k:'den',l:'Đến',t:'set',r:r=>r.den+(r.khac?' <span class="badge b-vio" title="Chuyển giữa 2 công ty — KT công ty nguồn duyệt">Khác công ty</span>':'')},
  {k:'sl',l:'Số TS',t:'num',al:'r',m:'meta'},{k:'ng',l:'Nguyên giá',t:'num',al:'r',r:r=>sl(r.ng),m:'amt'},{k:'tt',l:'Trạng thái',t:'set',r:r=>`<span class="badge ${GN_TT[r.tt]}">${r.tt}</span>`+(r.qua?' <span class="badge b-err">Quá 48h</span>':''),m:'badge'},
  {k:'nguoi',l:'Người lập',t:'set',m:'meta'},{k:'gc',l:'Ghi chú',t:'text',r:r=>r.gc?`<span class="o-gon" title="${esc(r.gc)}">${r.gc}</span>`:'—'}];
const footSum=(n,k,cs)=>rs=>cs.map((c,i)=>i===0?`<td>Cộng ${rs.length} dòng</td>`:c.k===k?`<td class="r">${sl(rs.reduce((s,r)=>s+(r[k]||0),0))}</td>`:'<td></td>').join('');

/* =====================================================================
   CÁC MÀN HÌNH — mỗi màn {title, sub?, back?, tabs?(), body(), dock?()}
   dock → {step, role, msg, main:[nhãn, hàm], more:[[nhãn, lớp, hàm]]}
   ===================================================================== */
const SCR={};
const sub2=()=>S.scr.split(':')[1]||'';
/* ---------- TỔNG QUAN ---------- */
SCR.tq={title:'Tổng quan',sub:'Xin chào '+ME+' · '+ME_VT,body(){
  const ttC={};TS.forEach(t=>ttC[t.tt]=(ttC[t.tt]||0)+1);const defs=Object.keys(TS_TT).map(k=>({k,l:k}));
  const thang=['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'].map(l=>({l,v:[rint(3,16),rint(4,22)]}));
  const cbN=k=>CB.filter(c=>c.loai===k).length,cbMax=Math.max(1,...CB_LOAI.map(c=>cbN(c[0])));
  const gc=GN.filter(p=>p.tt!=='Đã nhận').slice(0,12);
  return `<div class="sec">Việc cần xử lý của bạn <span class="badge b-err">${VIEC_TONG}</span></div>
  <div class="g4" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">${VIEC.map(v=>`<div class="vc" data-go="${v.go}"><div class="h">${v.l}<b class="${v.loi?'':'cam'}">${v.c}</b></div>${v.sub.map(s=>`<div class="r"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div>`).join('')}</div>
  <div class="sec">Số liệu chính · công ty 3T</div>
  <div class="g4">${kpi('Tổng tài sản',sl(TS.length),`nguyên giá ${trieu(TS.reduce((s,t)=>s+t.ng,0))}`,'','tai-san')}${kpi('Đang sử dụng',sl(ttC['Đang sử dụng']),pct(ttC['Đang sử dụng'],TS.length)+'% tổng tài sản','ok')}${kpi('Sắp hết bảo hành',TS.filter(sapHetBH).length,'trong 45 ngày tới','cam','bc-bh')}${kpi('Vật tư dưới tối thiểu',VT.filter(v=>v.muc!=='Đảm bảo'&&v.muc!=='Sắp chạm').length,'gồm hết + tồn âm','red','ton-kho')}</div>
  <div style="height:14px"></div>${strip('tq',defs,ttC,{},'Tài sản theo trạng thái')}
  <div class="g2" style="margin-top:14px"><div class="card"><h3>Nhập mới & cấp phát 2026<span class="sp"></span><span class="seg"><button class="on">Tháng</button><button>Quý</button></span></h3>
    ${colChart(thang,[{c:'#007482',n:'TSCĐ nhập mới'},{c:'#7cc9d1',n:'Lượt cấp phát'}])}</div>
   <div class="card"><h3>Cảnh báo theo loại<span class="sp"></span><button class="lnk" data-go="canh-bao">Xem tất cả ›</button></h3><div class="bars">${CB_LOAI.map(([k,l])=>`<div class="bar"><span>${l}</span><span class="tr"><i style="width:${cbN(k)/cbMax*100}%;background:${k==='qh'||k==='am'?'#ff3b30':k==='gia'?'#af52de':'#ff9500'}"></i></span><span class="v">${cbN(k)}</span></div>`).join('')}</div>
    <div class="note blue" style="margin-top:14px">Cảnh báo "theo dõi" (sắp hết bảo hành, giá bất thường) bỏ qua được và hoàn tác được; loại cần hành động thì không.</div></div></div>
  ${T('tq-gn',cGN(),gc,{title:'Phiếu giao nhận đang mở',click:r=>go('gn-detail',r.id),max:12})}`},
 dock(){return {step:'Hôm nay',role:ME_VT,msg:`${VIEC[0].c} phiếu chờ bạn nhận · ${VIEC[2].c} phiếu bị từ chối cần xử lý`,main:['Xử lý việc ›',()=>go('viec')],more:[['+ Lập phiếu giao nhận','',()=>tool('lapgn')],['📷 Quét QR tài sản','',()=>tool('qr')],['⬇ Báo cáo tuần','',()=>toast('Tải báo cáo tuần (demo)')]]}}};
/* ---------- VIỆC CẦN LÀM ---------- */
const VIEC_ROWS=[...GN.filter(p=>p.choToi).map(p=>({k:'Nhận hàng',ma:p.ma,nd:`${p.loai} ${p.sl} TS từ ${p.tu}`,tu:p.nguoi,ngay:p.ngay,qua:p.qua,go:['gn-detail',p.id]})),
  ...PTH.filter(p=>p.tt==='Đang chuyển').map(p=>({k:'Nhận hàng',ma:p.ma,nd:`${p.loai} ${p.dong} mặt hàng từ ${p.tu}`,tu:p.nguoi,ngay:p.ngay,qua:false})),
  ...GN.filter(p=>p.tt==='Chờ KT duyệt').map(p=>({k:'KT duyệt',ma:p.ma,nd:`Chuyển ${p.sl} TS sang ${p.den}`,tu:p.nguoi,ngay:p.ngay,qua:p.qua,go:['gn-detail',p.id]})),
  ...BH.filter(b=>b.tt==='Chờ KT duyệt').map(b=>({k:'KT duyệt',ma:b.ma,nd:`Báo hỏng ${b.ten}: ${b.mota}`,tu:b.nguoi,ngay:b.ngay,qua:false})),
  ...GN.filter(p=>p.tt==='Bị từ chối'&&p.nguoi===ME).map(p=>({k:'Bị từ chối',ma:p.ma,nd:`${p.den} từ chối nhận — gửi lại hoặc đánh dấu đã xử lý`,tu:p.den,ngay:p.ngay,qua:false,go:['gn-detail',p.id]}))].map((r,i)=>({...r,id:i+1}));
SCR.viec={title:'Việc cần làm',sub:'việc của chính bạn, theo kho bạn được nhận',body(){
  return `<div class="g4">${VIEC.map(v=>kpi(v.l,v.c,v.sub[0][0],v.loi?'red':'',v.go)).join('')}</div>`+T('viec',[{k:'k',l:'Loại việc',t:'set',r:r=>`<span class="badge ${r.k==='Bị từ chối'?'b-err':r.k==='KT duyệt'?'b-vio':'b-warn'}">${r.k}</span>`,m:'badge'},{k:'ma',l:'Mã phiếu',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'nd',l:'Nội dung',t:'text',m:'sub'},{k:'tu',l:'Từ / người lập',t:'set',m:'meta'},{k:'ngay',l:'Ngày',t:'date',m:'meta'},{k:'qua',l:'Hạn 48h',t:'set',v:r=>r.qua?'Quá hạn':'Trong hạn',r:r=>r.qua?'<span class="badge b-err">Quá hạn</span>':'<span class="badge b-ok">Trong hạn</span>',m:'badge'}],VIEC_ROWS,{title:'Việc của tôi',sel:1,bulk:1,click:r=>r.go?go(...r.go):toast('Mở phiếu '+r.ma+' (demo)')})},
 dock(){return {step:'Việc của tôi',role:ME_VT,msg:'Tick nhiều dòng để nhận / duyệt hàng loạt — không tick: thao tác cho mọi dòng đang lọc',main:['Nhận tất cả đang lọc ›',()=>toast('Đã xác nhận nhận các phiếu đang lọc (demo)')],more:[['Duyệt tất cả đang lọc','',()=>toast('Đã duyệt (demo)')],['⬇ Excel','',()=>toast('Xuất Excel (demo)')]]}}};
/* ---------- CẢNH BÁO ---------- */
SCR['canh-bao']={title:'Cảnh báo',body(){const cnt={};CB.forEach(c=>cnt[c.loai]=(cnt[c.loai]||0)+1);const sel=S.moc.cb;
  return strip('cb',CB_LOAI.map(c=>({k:c[0],l:c[1]})),cnt,{},'Theo loại cảnh báo')+T('cb',[{k:'loai',l:'Loại',t:'set',v:r=>CB_LOAI.find(c=>c[0]===r.loai)[1],r:r=>{const c=CB_LOAI.find(c=>c[0]===r.loai);return `<span class="badge ${c[2]}">${c[1]}</span>`},m:'badge'},{k:'ma',l:'Mã',t:'text',r:r=>ma(r.ma),m:'title'},{k:'nd',l:'Nội dung',t:'text',m:'sub'},{k:'ai',l:'Ai xử lý',t:'set',m:'meta'},{k:'ngay',l:'Ngày',t:'date',m:'meta'}],CB.filter(c=>!sel||c.loai===sel),{title:'Danh sách cảnh báo',sel:1,bulk:1})},
 dock(){return {step:'Cảnh báo',role:'Admin · Kế toán · HCNS',msg:'Quá hạn / tồn âm phải xử lý; sắp hết BH, giá bất thường bỏ qua được (có hoàn tác)',main:['Mở việc cần xử lý ›',()=>go('viec')],more:[['Xem đã bỏ qua','',()=>toast('Danh sách đã bỏ qua (demo)')]]}}};
/* ---------- DANH MỤC TÀI SẢN ---------- */
SCR['tai-san']={title:'Danh mục tài sản',sub:'công ty 3T + NSKX',body(){const ttC={};TS.forEach(t=>ttC[t.tt]=(ttC[t.tt]||0)+1);const sel=S.moc.ts;
  return `<div class="g4">${kpi('Tổng tài sản',sl(TS.length),trieu(TS.reduce((s,t)=>s+t.ng,0))+' nguyên giá')}${kpi('Đang sử dụng',sl(ttC['Đang sử dụng']),'','ok')}${kpi('Báo hỏng',sl(ttC['Báo hỏng']||0),'chờ sửa / thanh lý','red','bao-hong')}${kpi('Sắp hết BH',TS.filter(sapHetBH).length,'45 ngày tới','cam','bc-bh')}</div><div style="height:12px"></div>`+
   strip('ts',Object.keys(TS_TT).map(k=>({k,l:k})),ttC,{},'Theo trạng thái')+T('ts',cTS(),TS.filter(t=>!sel||t.tt===sel),{title:'Tài sản cố định',sel:1,bulk:1,click:r=>go('ts-detail',r.id),foot:footSum(0,'ng',cTS()),sumTxt:rs=>trieu(rs.reduce((s,r)=>s+r.ng,0))})},
 dock(){return {step:'Danh mục tài sản',role:'HCNS',msg:'Nhập tài sản mới, in tem QR; tick nhiều dòng để điều chuyển / thu hồi hàng loạt',main:['+ Nhập tài sản ›',()=>tool('nhapts')],more:[['🏷 In tem QR','',()=>toast('In tem QR các dòng đang lọc (demo)')],['⇪ Import Excel','',()=>tool('import')],['Đề xuất thanh lý','warn-o',()=>go('thanh-ly')]]}}};
/* ---------- CHI TIẾT TÀI SẢN ---------- */
const TS_LUONG=[{k:'C1',l:'Nhập mua'},{k:'C2',l:'KT duyệt nhập'},{k:'C3',l:'Vào kho HCNS'},{k:'C4',l:'Cấp phát'},{k:'C5',l:'Đang sử dụng'},{k:'C6',l:'Báo hỏng'},{k:'C7',l:'Thanh lý / tiêu hủy'}];
function tsIdx(t){return {'Trong kho':2,'Đang chuyển':3,'Đang sử dụng':4,'Báo hỏng':5,'Chờ thanh lý':6,'Đã thanh lý':7}[t.tt]}
function tsLichSu(t){SEED=t.id*97;const n=rint(2,5);return Array.from({length:n},(_,i)=>({id:i+1,ma:`GN-26${String(12-Math.floor(i/2)).padStart(2,'0')}-${String(rint(10,180)).padStart(4,'0')}`,loai:i===0?'Cấp phát':pick(['Điều chuyển','Thu hồi','Cấp phát']),ngay:addD(-i*rint(20,90)-3),tu:i===0?'Kho HCNS':pick(KHO_TEN),den:i===0?(t.giu||t.kho):pick(NV),nguoi:pick([ME,'Trần Minh']),tt:'Đã nhận'}))}
SCR['ts-detail']={back:1,title:'',tabs(){const t=tsBy(S.id);return [{k:'ls',l:'Lịch sử giao nhận',c:tsLichSu(t).length},{k:'kk',l:'Kiểm kê',c:2},{k:'file',l:'Đính kèm',c:2},{k:'nk',l:'Nhật ký',c:6}]},
 body(){const t=tsBy(S.id),tab=S.tab||'ls',idx=tsIdx(t);const skip=new Set(t.tt==='Chờ thanh lý'||t.tt==='Đã thanh lý'?(t.id%2?['C6']:[]):[]);
  const info=i=>({d:i<=1?t.mua:addD(-200+i*30),ai:[ME,'Kế toán Minh',ME,ME,t.giu,t.giu,'Kế toán Minh'][i],gap:i?rint(1,9)+' ngày':'',han:i===idx?addD(2):''});
  const vlist=TS_LUONG.map((g,i)=>`<li><b>${g.k}</b><span>${g.l}</span><span class="tnum">${skip.has(g.k)?'Bỏ qua':i<idx?'Xong '+fmt(info(i).d):i===idx?'Đang xử lý':'—'}</span><span>${i<=idx&&!skip.has(g.k)?info(i).ai||'':''}</span><span></span></li>`).join('');
  const cur=TS_LUONG[Math.min(idx,6)];
  let tb='';
  if(tab==='ls')tb=T('ts-ls',[{k:'ma',l:'Mã phiếu',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'loai',l:'Loại',t:'set',m:'sub'},{k:'ngay',l:'Ngày',t:'date',m:'meta'},{k:'tu',l:'Từ',t:'text',m:'sub'},{k:'den',l:'Đến',t:'text',m:'sub'},{k:'nguoi',l:'Người lập',t:'set',m:'meta'},{k:'tt',l:'Trạng thái',t:'set',r:r=>`<span class="badge b-ok">${r.tt}</span>`,m:'badge'}],tsLichSu(t),{title:'Lịch sử giao nhận'});
  if(tab==='kk')tb=T('ts-kk',[{k:'dot',l:'Đợt kiểm kê',t:'text',r:r=>ma(r.dot),m:'title'},{k:'ngay',l:'Ngày',t:'date',m:'meta'},{k:'kq',l:'Kết quả',t:'set',r:r=>`<span class="badge ${KK_KQ[r.kq]}">${r.kq}</span>`,m:'badge'},{k:'nguoi',l:'Người kiểm',t:'set',m:'meta'}],[{id:1,dot:'KK-2612',ngay:addD(-2),kq:'Khớp',nguoi:ME},{id:2,dot:'KK-2606',ngay:addD(-180),kq:'Sai vị trí',nguoi:'Trần Minh'}],{title:'Kết quả kiểm kê'});
  if(tab==='file')tb=`<div class="sec">Đính kèm (Google Drive)</div><div class="card">${['Hoa_don_mua_'+t.ma+'.pdf','Anh_tai_san.jpg'].map((f,i)=>`<div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #f0f0f3"><span class="badge ${['b-err','b-info'][i]}">${f.split('.').pop().toUpperCase()}</span><b style="flex:1;font-weight:500">${f}</b><span class="muted" style="font-size:12px">${ME} · ${fmt(t.mua)}</span><button class="lnk">Mở</button></div>`).join('')}</div>`;
  if(tab==='nk')tb=`<div class="sec">Nhật ký</div><div class="card" style="padding:6px 18px 10px">${[['Nhập mua theo phiếu NM-'+t.mua.slice(2,4)+'01-0012',ME,t.mua],['Kế toán duyệt nhập','Kế toán Minh',t.mua],['Cấp phát cho '+(t.giu||t.kho),ME,addD(-120)],['Kiểm kê KK-2612: Khớp',ME,addD(-2)]].map(([a,b,d])=>`<div class="ev"><i style="background:#007482"></i><div><b style="font-weight:600">${a}</b><div class="w">${b} · ${fmt(d)}</div></div></div>`).reverse().join('')}</div>`;
  return headFlow('Vòng đời tài sản',`<span class="badge ${TS_TT[t.tt]||''}">${t.tt}</span>${sapHetBH(t)?'<span class="badge b-warn">Sắp hết BH '+fmt(t.bh)+'</span>':''}`,TS_LUONG,idx,skip,info,idx<7?`<b>${cur.k} · ${cur.l}</b><span>${t.giu||t.kho}</span>`:'',vlist)+
  `<div class="sec">Tổng hợp</div><div class="g3">
   <div class="box"><h4>1. Thông tin tài sản</h4><dl><dt>Mã tài sản</dt><dd>${ma(t.ma)}</dd><dt>Tên</dt><dd>${t.ten}</dd><dt>Nhóm</dt><dd>${NHOM_TEN[t.nhom]}</dd><dt>Serial</dt><dd>${ma(t.serial)}</dd><dt class="k">Công ty</dt><dd class="k">${cty(t.ct)}</dd></dl></div>
   <div class="box"><h4>2. Đang ở đâu</h4><dl><dt>Người giữ</dt><dd>${t.giu||'—'}</dd><dt>Bộ phận</dt><dd>${t.bp||'—'}</dd><dt>Kho quản lý</dt><dd>${t.kho}</dd><dt>Thủ kho</dt><dd>${(KHO.find(k=>k.ten===t.kho)||{tk:'—'}).tk}</dd><dt class="k">Ghi chú</dt><dd class="k">${t.gc||'—'}</dd></dl></div>
   <div class="box"><h4>3. Giá trị & bảo hành</h4><dl><dt>Nguyên giá</dt><dd class="big">${money(t.ng)}</dd><dt>Ngày mua</dt><dd>${fmt(t.mua)}</dd><dt>Hạn bảo hành</dt><dd class="${sapHetBH(t)?'red':''}">${fmt(t.bh)}</dd><dt class="k">Phiếu nhập</dt><dd class="k">${ma('NM-'+t.mua.slice(2,4)+'01-0012')}</dd></dl></div></div>${tb}`},
 dock(){const t=tsBy(S.id);const more=[['🏷 In tem QR','',()=>toast('In tem '+t.ma+' (demo)')],['Báo hỏng','',()=>tool('baohong',t.ma)],['Thu hồi về kho','',()=>tool('lapgn','Thu hồi')],['Đề xuất thanh lý / tiêu hủy','warn-o',()=>tool('thanhly',t.ma)]];
  if(t.tt==='Trong kho')return {step:'C3 · Trong kho',role:'HCNS · thủ kho',msg:`Đang ở ${t.kho} — sẵn sàng cấp phát`,main:['Cấp phát ›',()=>tool('lapgn','Cấp phát')],more};
  if(t.tt==='Đang chuyển')return {step:'C4 · Đang chuyển',role:'Bên nhận',msg:'Phiếu giao nhận đang chờ bên nhận xác nhận',main:['Mở phiếu ›',()=>go('gn-detail',1)],more};
  if(t.tt==='Báo hỏng')return {step:'C6 · Báo hỏng',role:'Kế toán',msg:'Chờ duyệt báo hỏng — sửa chữa hoặc chuyển thanh lý',main:['Duyệt báo hỏng ›',()=>toast('Đã duyệt (demo)')],more};
  if(t.tt==='Chờ thanh lý')return {step:'C7 · Chờ thanh lý',role:'Kế toán',msg:'Chờ Kế toán duyệt phiếu thanh lý / tiêu hủy',main:['Mở phiếu ›',()=>go('thanh-ly')],more};
  if(t.tt==='Đã thanh lý')return {step:'✓ Đã thanh lý',role:'Hoàn tất',msg:'Tài sản đã ra khỏi sổ — chỉ xem',main:['In biên bản ›',()=>toast('In (demo)')],more:[]};
  return {step:'C5 · Đang sử dụng',role:'HCNS · thủ kho',msg:`Đang giao ${t.giu} — điều chuyển, thu hồi hoặc báo hỏng`,main:['Điều chuyển ›',()=>tool('lapgn','Điều chuyển')],more}}};
/* ---------- TÀI SẢN CỦA TÔI / NHÓM ---------- */
SCR['ca-nhan']={title:'Tài sản của tôi',body(){const ds=TS.filter(t=>t.giu===ME),cho=GN.filter(p=>p.loai==='Cấp phát'&&p.tt==='Chờ nhận').slice(0,1);
  return `<div class="g4">${kpi('Đang giữ',ds.length,'tài sản')}${kpi('Tổng nguyên giá',trieu(ds.reduce((s,t)=>s+t.ng,0)),'')}${kpi('Chờ tôi xác nhận',cho.length,'phiếu cấp phát','cam')}${kpi('Đã báo hỏng',ds.filter(t=>t.tt==='Báo hỏng').length,'','red')}</div>`+
   (cho.length?`<div class="note" style="margin-top:12px">Có phiếu ${cho[0].ma} cấp cho bạn đang chờ xác nhận — bấm "Xác nhận đã nhận" ở thanh dưới.</div>`:'')+T('cn',cTS(),ds,{title:'Tài sản tôi đang giữ',sel:1,bulk:1,click:r=>go('ts-detail',r.id)})},
 dock(){return {step:'Tài sản của tôi',role:'Nhân viên',msg:'Xác nhận khi nhận tài sản; hỏng thì báo hỏng ngay để HCNS xử lý',main:['Xác nhận đã nhận ›',()=>toast('Đã xác nhận nhận (demo)')],more:[['Báo hỏng','',()=>tool('baohong')],['Từ chối nhận','warn-o',()=>toast('Đã từ chối (demo)')]]}}};
SCR.nhom={title:'Nhóm của tôi',sub:'tài sản nhân viên cấp dưới',body(){const ds=TS.filter(t=>t.giu&&t.giu!==ME).slice(0,24);return T('nhom',[{k:'giu',l:'Nhân viên',t:'set',m:'title'},...cTS().filter(c=>c.k!=='giu')],ds,{title:'Tài sản của nhóm',click:r=>go('ts-detail',r.id),sel:1,bulk:1})},
 dock(){return {step:'Nhóm của tôi',role:'Quản lý',msg:'Cấp từ kho QL của bạn cho nhân viên cấp dưới, thu hồi khi nghỉ việc',main:['+ Cấp cho nhân viên ›',()=>tool('lapgn','Cấp phát')],more:[['Thu hồi','',()=>tool('lapgn','Thu hồi')]]}}};
/* ---------- CẤP PHÁT & ĐIỀU CHUYỂN ---------- */
const GN_DEF=[{k:'Chờ KT duyệt',l:'Chờ KT duyệt'},{k:'Chờ nhận',l:'Chờ nhận'},{k:'Đã nhận',l:'Đã nhận'},{k:'Bị từ chối',l:'Bị từ chối'}];
SCR['giao-nhan']={title:'Cấp phát & điều chuyển',get sub(){return {['cho-nhan']:'chờ tôi nhận',['cho-kt']:'chờ Kế toán duyệt',['tu-choi']:'bị từ chối'}[sub2()]||'phiếu giao nhận TSCĐ'},body(){const s2=sub2();
  const pre={['cho-nhan']:p=>p.choToi,['cho-kt']:p=>p.tt==='Chờ KT duyệt',['tu-choi']:p=>p.tt==='Bị từ chối'}[s2]||(()=>true);
  const base=GN.filter(pre),cnt={},qua={};base.forEach(p=>{cnt[p.tt]=(cnt[p.tt]||0)+1;if(p.qua)qua[p.tt]=(qua[p.tt]||0)+1});const sel=S.moc['gn'+s2];
  return strip('gn'+s2,GN_DEF,cnt,qua,'Theo trạng thái phiếu')+T('gn'+s2,cGN(),base.filter(p=>!sel||p.tt===sel),{title:'Phiếu giao nhận TSCĐ',sel:1,bulk:1,click:r=>go('gn-detail',r.id),foot:footSum(0,'ng',cGN()),sumTxt:rs=>trieu(rs.reduce((s,r)=>s+r.ng,0))})},
 dock(){const n=GN.filter(p=>p.choToi).length;return {step:'Cấp phát & điều chuyển',role:ME_VT,msg:n?`${n} phiếu đang chờ bạn nhận tại Kho HCNS — tick để nhận hàng loạt`:'Lập phiếu cấp phát / điều chuyển / thu hồi',main:['+ Lập phiếu ›',()=>tool('lapgn')],more:[['⇪ Nhập Excel','',()=>tool('import')],['📷 Quét QR thêm TS','',()=>tool('qr')]]}}};
/* ---------- CHI TIẾT PHIẾU GIAO NHẬN ---------- */
const GN_LUONG=[{k:'C1',l:'Lập phiếu'},{k:'C2',l:'KT công ty nguồn duyệt'},{k:'C3',l:'Đang chuyển'},{k:'C4',l:'Bên nhận xác nhận'},{k:'C5',l:'Hoàn tất'}];
const gnIdx=p=>p.tt==='Chờ KT duyệt'?1:p.tt==='Chờ nhận'?3:p.tt==='Bị từ chối'?3:5;
SCR['gn-detail']={back:1,title:'',tabs(){const p=GN[S.id-1];return [{k:'ts',l:'Tài sản trong phiếu',c:p.sl},{k:'nk',l:'Nhật ký',c:3}]},
 body(){const p=GN[S.id-1],tab=S.tab||'ts',idx=gnIdx(p),skip=new Set(p.khac?[]:['C2']);
  const info=i=>({d:addD(-(5-i)+(p.ngay<addD(-5)?-8:0)),ai:[p.nguoi,'Kế toán Minh','',p.den,''][i],han:i===idx?addD(p.qua?-1:1):'',tre:i===idx&&p.qua?2:0,gap:i?'1 ngày':''});
  const vlist=GN_LUONG.map((g,i)=>`<li><b>${g.k}</b><span>${g.l}</span><span class="tnum">${skip.has(g.k)?'Bỏ qua (cùng công ty)':i<idx?'Xong '+fmt(info(i).d):i===idx?(p.tt==='Bị từ chối'?'Bị từ chối':'Đang chờ'):'—'}</span><span>${i<=idx&&!skip.has(g.k)?info(i).ai:''}</span><span></span></li>`).join('');
  const rows=p.ts.map(id=>tsBy(id));
  const tb=tab==='ts'?T('gnd',[{k:'ma',l:'Mã tài sản',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'ten',l:'Tên tài sản',t:'text',m:'sub'},{k:'nhom',l:'Nhóm',t:'set',v:r=>NHOM_TEN[r.nhom],m:'sub'},{k:'serial',l:'Serial',t:'text',r:r=>ma(r.serial),m:'meta'},{k:'ng',l:'Nguyên giá',t:'num',al:'r',r:r=>sl(r.ng),m:'amt'},{k:'gc',l:'Ghi chú',t:'text',r:r=>r.gc||'—'}],rows,{title:'Tài sản trong phiếu',click:r=>go('ts-detail',r.id),foot:rs=>`<td colspan="4">Cộng ${rs.length} tài sản</td><td class="r">${sl(rs.reduce((s,r)=>s+r.ng,0))}</td><td></td>`})
   :`<div class="sec">Nhật ký</div><div class="card" style="padding:6px 18px 10px">${[['Lập phiếu',p.nguoi,p.ngay],...(p.khac?[['Gửi Kế toán công ty nguồn duyệt',p.nguoi,p.ngay]]:[]),['Trừ khỏi kho nguồn — chuyển "Đang chuyển"','Hệ thống',p.ngay],...(p.tt==='Đã nhận'?[['Bên nhận xác nhận đã nhận',p.den,addD(0)]]:p.tt==='Bị từ chối'?[['Bên nhận từ chối: thiếu sạc',p.den,addD(0)]]:[])].map(([a,b,d])=>`<div class="ev"><i style="background:${a.includes('từ chối')?'#ff3b30':'#007482'}"></i><div><b style="font-weight:600">${a}</b><div class="w">${b} · ${fmt(d)}</div></div></div>`).reverse().join('')}</div>`;
  const cur=GN_LUONG[Math.min(idx,4)];
  return headFlow('Tiến trình phiếu',`<span class="badge ${GN_TT[p.tt]}">${p.tt}</span>${p.qua?'<span class="badge b-err">Quá 48 giờ</span>':''}`,GN_LUONG,idx,skip,info,idx<5?`<b>${cur.k} · ${p.tt==='Bị từ chối'?'Bị từ chối':cur.l}</b><span>${p.den}</span>${p.qua?'<span class="tg late">Quá hạn 2 ngày</span>':'<span class="tg ok">Trong hạn</span>'}`:'',vlist)+
  `<div class="sec">Tổng hợp</div><div class="g3">
   <div class="box"><h4>1. Phiếu</h4><dl><dt>Mã phiếu</dt><dd>${ma(p.ma)}</dd><dt>Loại</dt><dd>${p.loai}</dd><dt>Ngày lập</dt><dd>${fmt(p.ngay)}</dd><dt>Người lập</dt><dd>${p.nguoi}</dd><dt class="k">Ghi chú</dt><dd class="k">${p.gc||'—'}</dd></dl></div>
   <div class="box"><h4>2. Từ → Đến</h4><dl><dt>Từ</dt><dd>${p.tu}</dd><dt>Đến</dt><dd>${p.den}</dd><dt>Công ty</dt><dd>${p.khac?cty('3T')+' → '+cty('NSKX'):cty('3T')}</dd><dt class="k">KT duyệt</dt><dd class="k">${p.khac?'Bắt buộc':'Không cần (cùng công ty)'}</dd></dl></div>
   <div class="box"><h4>3. Số lượng & giá trị</h4><dl><dt>Số tài sản</dt><dd>${p.sl}</dd><dt class="k rs">Tổng nguyên giá</dt><dd class="k big rs">${money(p.ng)}</dd></dl></div></div>${tb}`},
 dock(){const p=GN[S.id-1];const more=[['🖨 In biên bản','',()=>toast('In biên bản (demo)')],['⬇ Excel','',()=>toast('Xuất Excel (demo)')]];
  if(p.tt==='Chờ KT duyệt')return {step:'C2 · KT công ty nguồn duyệt',role:'Kế toán',msg:`Chuyển ${p.sl} tài sản sang ${p.den} — người lập không tự duyệt`,main:['Duyệt phiếu ›',()=>toast('Đã duyệt — trừ kho nguồn (demo)')],more:[['Từ chối','warn-o',()=>tool('tuchoi',p.ma)],...more]};
  if(p.tt==='Chờ nhận')return {step:'C4 · Bên nhận xác nhận',role:p.choToi?'Thủ kho Kho HCNS — bạn':'Bên nhận: '+p.den,msg:`Kiểm đủ ${p.sl} tài sản rồi xác nhận — quá 48 giờ thành cảnh báo`,main:['Xác nhận đã nhận ›',()=>toast('Đã nhận — tài sản vào '+p.den+' (demo)')],more:[['Từ chối nhận','warn-o',()=>tool('tuchoi',p.ma)],...more]};
  if(p.tt==='Bị từ chối')return {step:'C4 · Bị từ chối',role:'Người lập: '+p.nguoi,msg:'Bên nhận từ chối — sửa rồi gửi lại, hoặc đánh dấu đã xử lý',main:['Gửi lại ›',()=>toast('Đã gửi lại (demo)')],more:[['Đánh dấu đã xử lý','',()=>toast('Đã đánh dấu (demo)')],...more]};
  return {step:'✓ Hoàn tất',role:'Hoàn tất',msg:`${p.den} đã nhận đủ ${p.sl} tài sản`,main:['In biên bản ›',()=>toast('In (demo)')],more:more.slice(1)}}};
/* ---------- BÁO HỎNG / THANH LÝ / KIỂM KÊ ---------- */
SCR['bao-hong']={title:'Báo hỏng',body(){const s2=sub2();const ds=BH.filter(b=>s2!=='cho'||b.tt==='Chờ KT duyệt');
  return T('bh',[{k:'ma',l:'Mã phiếu',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'tsma',l:'Mã tài sản',t:'text',r:r=>ma(r.tsma),m:'meta'},{k:'ten',l:'Tài sản',t:'text',m:'sub'},{k:'mota',l:'Mô tả hỏng',t:'text',m:'sub'},{k:'nguoi',l:'Người báo',t:'set',m:'meta'},{k:'ngay',l:'Ngày báo',t:'date',m:'meta'},{k:'tt',l:'Trạng thái',t:'set',r:r=>`<span class="badge ${r.tt==='Chờ KT duyệt'?'b-warn':r.tt==='Từ chối'?'b-err':'b-ok'}">${r.tt}</span>`,m:'badge'}],ds,{title:'Phiếu báo hỏng',sel:1,bulk:1,click:r=>go('ts-detail',r.ts)})},
 dock(){return {step:'Báo hỏng',role:'Kế toán duyệt',msg:'Nhân viên báo hỏng → Kế toán duyệt → sửa chữa hoặc đề xuất thanh lý',main:['+ Báo hỏng ›',()=>tool('baohong')],more:[['Duyệt tất cả đang lọc','',()=>toast('Đã duyệt (demo)')]]}}};
SCR['thanh-ly']={title:'Thanh lý & tiêu hủy',body(){return `<div class="note">Chỉ tài sản đang trong kho; qua Kế toán duyệt. <b>Tiêu hủy bắt buộc mã EO.</b></div>`+T('tl',[{k:'ma',l:'Mã phiếu',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'loai',l:'Loại',t:'set',r:r=>`<span class="badge ${r.loai==='Tiêu hủy'?'b-err':'b-vio'}">${r.loai}</span>`,m:'badge'},{k:'tsma',l:'Mã tài sản',t:'text',r:r=>ma(r.tsma),m:'meta'},{k:'ten',l:'Tài sản',t:'text',m:'sub'},{k:'eo',l:'Mã EO',t:'text',r:r=>r.eo?ma(r.eo):'—',m:'meta'},{k:'ng',l:'Nguyên giá',t:'num',al:'r',r:r=>sl(r.ng),m:'amt'},{k:'thu',l:'Thu hồi',t:'num',al:'r',r:r=>r.thu?sl(r.thu):'—'},{k:'ngay',l:'Ngày đề xuất',t:'date'},{k:'nguoi',l:'Người đề xuất',t:'set'},{k:'tt',l:'Trạng thái',t:'set',r:r=>`<span class="badge ${r.tt==='Đã duyệt'?'b-ok':'b-warn'}">${r.tt}</span>`,m:'badge'}],TL,{title:'Phiếu thanh lý / tiêu hủy',sel:1,bulk:1,click:r=>go('ts-detail',r.ts)})},
 dock(){return {step:'Thanh lý & tiêu hủy',role:'HCNS đề xuất · Kế toán duyệt',msg:'Tick tài sản trong kho để đề xuất; tiêu hủy phải nhập mã EO',main:['+ Đề xuất ›',()=>tool('thanhly')],more:[['Duyệt đang lọc','',()=>toast('Đã duyệt (demo)')]]}}};
SCR['kiem-ke']={title:'Kiểm kê',sub:'đợt KK-2612 · công ty 3T',tabs(){return [{k:'dot',l:'Đợt đang mở',c:KK.length},{k:'cl',l:'Chênh lệch',c:KK.filter(k=>k.kq!=='Khớp'&&k.kq!=='Chưa kiểm').length,red:1},{k:'ls',l:'Các đợt trước',c:3}]},body(){const tab=S.tab||'dot';const cnt={};KK.forEach(k=>cnt[k.kq]=(cnt[k.kq]||0)+1);const da=KK.length-(cnt['Chưa kiểm']||0);
  const head=`<div class="g4">${kpi('Đã kiểm',`${da} / ${KK.length}`,pct(da,KK.length)+'% tài sản','ok')}${kpi('Khớp',cnt['Khớp']||0,'')}${kpi('Thiếu',cnt['Thiếu']||0,'chưa tìm thấy','red')}${kpi('Thừa / sai vị trí',(cnt['Thừa']||0)+(cnt['Sai vị trí']||0),'sửa qua phiếu điều chỉnh','cam')}</div><div class="note blue" style="margin-top:12px">Kiểm kê chỉ ghi chênh lệch — không tự sửa người giữ / trạng thái. Sửa qua phiếu giao nhận điều chỉnh.</div>`;
  const ds=tab==='cl'?KK.filter(k=>k.kq!=='Khớp'&&k.kq!=='Chưa kiểm'):KK;
  if(tab==='ls')return T('kkls',[{k:'dot',l:'Đợt',t:'text',r:r=>ma(r.dot),m:'title'},{k:'ngay',l:'Ngày chốt',t:'date',m:'meta'},{k:'n',l:'Số TS',t:'num',al:'r',m:'amt'},{k:'cl',l:'Chênh lệch',t:'num',al:'r',m:'meta'},{k:'nguoi',l:'Người chốt',t:'set',m:'meta'}],[{id:1,dot:'KK-2606',ngay:addD(-180),n:71,cl:4,nguoi:ME},{id:2,dot:'KK-2512',ngay:addD(-360),n:64,cl:7,nguoi:ME},{id:3,dot:'KK-2506',ngay:addD(-540),n:52,cl:2,nguoi:'Hoàng Yến'}],{title:'Các đợt đã chốt'});
  return head+T('kk'+tab,[{k:'tsma',l:'Mã tài sản',t:'text',r:r=>ma(r.tsma,1),m:'title'},{k:'ten',l:'Tài sản',t:'text',m:'sub'},{k:'noi',l:'Vị trí sổ sách',t:'set',m:'sub'},{k:'kq',l:'Kết quả',t:'set',r:r=>`<span class="badge ${KK_KQ[r.kq]}">${r.kq}</span>`,m:'badge'},{k:'nguoi',l:'Người kiểm',t:'set',m:'meta'},{k:'gio',l:'Ngày kiểm',t:'date',m:'meta'}],ds,{title:tab==='cl'?'Chênh lệch kiểm kê':'Tài sản trong đợt',sel:1,bulk:1,click:r=>go('ts-detail',r.ts)})},
 dock(){return {step:'Đợt KK-2612',role:'Người kiểm kê',msg:'Quét QR trên tem hoặc nhập mã — điện thoại dùng camera sau',main:['📷 Quét QR ›',()=>tool('qr')],more:[['Nhập mã tay','',()=>tool('qr')],['⬇ Excel chênh lệch','',()=>toast('Xuất (demo)')],['Chốt đợt','warn-o',()=>toast('Chốt đợt (demo)')]]}}};
/* ---------- TIÊU HAO ---------- */
SCR['cap-phat']={title:'Phiếu cấp phát & chuyển kho',sub:'vật tư tiêu hao',body(){const cnt={};PTH.forEach(p=>cnt[p.tt]=(cnt[p.tt]||0)+1);const sel=S.moc.pth;
  return strip('pth',Object.keys(PTH_TT).map(k=>({k,l:k})),cnt,{},'Theo trạng thái phiếu')+T('pth',[{k:'ma',l:'Mã phiếu',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'loai',l:'Loại',t:'set',m:'sub'},{k:'ngay',l:'Ngày',t:'date',m:'meta'},{k:'tu',l:'Từ kho',t:'set',m:'sub'},{k:'den',l:'Đến',t:'set'},{k:'dong',l:'Mặt hàng',t:'num',al:'r',m:'meta'},{k:'sl',l:'Tổng SL',t:'num',al:'r'},{k:'tien',l:'Thành tiền',t:'num',al:'r',r:r=>sl(r.tien),m:'amt'},{k:'tt',l:'Trạng thái',t:'set',r:r=>`<span class="badge ${PTH_TT[r.tt]}">${r.tt}</span>`,m:'badge'},{k:'nguoi',l:'Người lập',t:'set',m:'meta'},{k:'gc',l:'Ghi chú',t:'text',r:r=>r.gc?`<span class="o-gon" title="${esc(r.gc)}">${r.gc}</span>`:'—'}],PTH.filter(p=>!sel||p.tt===sel),{title:'Phiếu vật tư tiêu hao',sel:1,bulk:1,click:r=>toast('Mở phiếu '+r.ma+' (demo — giống chi tiết phiếu giao nhận)'),sumTxt:rs=>money(rs.reduce((s,r)=>s+r.tien,0))})},
 dock(){return {step:'Vật tư tiêu hao',role:'Thủ kho · HCNS',msg:'Chuyển kho / cấp cho NV trừ tồn ngay sang "Đang chuyển"; bên nhận xác nhận',main:['+ Lập phiếu ›',()=>tool('lapth')],more:[['⇪ Nhập Excel phiếu','',()=>tool('import')],['Xuất tiêu dùng VP','',()=>tool('lapth')]]}}};
SCR['ton-kho']={title:'Tồn kho tiêu hao',body(){const cnt={};VT.forEach(v=>cnt[v.muc]=(cnt[v.muc]||0)+1);const sel=S.moc.vt;
  return strip('vt',Object.keys(MUC).map(k=>({k,l:k})),cnt,{},'Theo mức tồn tối thiểu (so tổng tồn công ty)')+T('vt',[{k:'ma',l:'Mã vật tư',t:'text',r:r=>ma(r.ma,1),m:'title'},{k:'ten',l:'Tên vật tư',t:'text',m:'sub'},{k:'kho',l:'Kho',t:'set',m:'sub'},{k:'dvt',l:'ĐVT',t:'set'},{k:'ton',l:'Tồn',t:'num',al:'r',r:r=>`<b style="color:${r.ton<0?'var(--coral-600)':'inherit'}">${sl(r.ton)}</b>`,m:'amt'},{k:'tt',l:'Tối thiểu',t:'num',al:'r',m:'meta'},{k:'muc',l:'Mức',t:'set',r:r=>`<span class="badge ${MUC[r.muc]}">${r.muc}</span>`,m:'badge'},{k:'gia',l:'Đơn giá BQ',t:'num',al:'r',r:r=>sl(r.gia),m:'meta'}],VT.filter(v=>!sel||v.muc===sel),{title:'Tồn theo vật tư',sel:1,bulk:1,click:r=>toast('Thẻ kho '+r.ma+' (demo)')})},
 dock(){return {step:'Tồn kho tiêu hao',role:'Thủ kho · Kế toán',msg:'Tồn âm sửa bằng phiếu điều chỉnh (nhập tồn thực tế → KT duyệt)',main:['+ Phiếu điều chỉnh ›',()=>toast('Lập phiếu điều chỉnh (demo)')],more:[['Đặt tồn tối thiểu','',()=>toast('(demo)')],['Nhập – xuất – tồn theo kỳ','',()=>toast('(demo)')]]}}};
SCR['danh-muc']={title:'Danh mục vật tư',body(){return T('dm',[{k:'ma',l:'Mã vật tư',t:'text',r:r=>ma(r.ma),m:'title'},{k:'ten',l:'Tên vật tư',t:'text',m:'sub'},{k:'dvt',l:'ĐVT',t:'set',m:'meta'},{k:'tt',l:'Tồn tối thiểu',t:'num',al:'r',m:'meta'},{k:'gia',l:'Đơn giá BQ',t:'num',al:'r',r:r=>sl(r.gia),m:'amt'}],VT,{title:'Danh mục vật tư · 3T',sel:1,bulk:1})},
 dock(){return {step:'Danh mục vật tư',role:'HCNS',msg:'Mỗi công ty một danh mục riêng; mã tự sinh TS<công ty>-000123',main:['+ Thêm vật tư ›',()=>toast('(demo)')],more:[['⇪ Import Excel','',()=>tool('import')]]}}};
/* ---------- KHO ---------- */
const KHO_ROWS=KHO.map(k=>({...k,nts:TS.filter(t=>t.kho===k.ten&&!t.giu).length,nvt:VT.filter(v=>v.kho===k.ten).length,gt:TS.filter(t=>t.kho===k.ten).reduce((s,t)=>s+t.ng,0)}));
SCR['kho-ton']={title:'Kho & tồn',body(){return T('kho',[{k:'ten',l:'Kho',t:'text',r:r=>`<b>${r.ten}</b>`,m:'title'},{k:'loai',l:'Loại',t:'set',r:r=>`<span class="badge ${r.loai==='HCNS'?'b-info':r.loai==='Tiêu hao'?'':'b-ok'}">${r.loai}</span>`,m:'badge'},{k:'ct',l:'Công ty',t:'set',r:r=>cty(r.ct),m:'meta'},{k:'tk',l:'Thủ kho',t:'set',m:'sub'},{k:'nts',l:'TS trong kho',t:'num',al:'r',m:'meta'},{k:'nvt',l:'Mặt hàng',t:'num',al:'r',m:'meta'},{k:'gt',l:'Giá trị TS',t:'num',al:'r',r:r=>sl(r.gt),m:'amt'}],KHO_ROWS,{title:'Danh sách kho',click:r=>toast('Tồn theo kho '+r.ten+' (demo)')})+
  `<div class="note blue" style="margin-top:12px">Chuỗi kho: Mua hàng (nguồn ảo) → HCNS → Miền / Trung chuyển → Quản lý → Nhân viên. Kho "Tiêu hao" là điểm tiêu dùng văn phòng, không tính tồn.</div>`},
 dock(){return {step:'Kho & tồn',role:'HCNS · Admin',msg:'Xem tồn từng kho, thẻ kho, nhập – xuất – tồn theo kỳ',main:['Ma trận tồn theo kho ›',()=>toast('(demo)')],more:[['Thẻ kho','',()=>toast('(demo)')]]}}};
SCR['kho-cfg']={title:'Kho & thủ kho',body(){return T('khocfg',[{k:'ten',l:'Kho',t:'text',m:'title'},{k:'loai',l:'Loại',t:'set',m:'badge'},{k:'ct',l:'Công ty',t:'set',m:'meta'},{k:'tk',l:'Thủ kho',t:'set',m:'sub'}],KHO,{title:'Cấu hình kho',sel:1,bulk:1})},
 dock(){return {step:'Kho & thủ kho',role:'HCNS · Admin',msg:'Đổi loại kho QL ↔ Miền ↔ Trung chuyển giữ nguyên tồn và lịch sử',main:['+ Thêm kho ›',()=>toast('(demo)')],more:[['Gán thủ kho','',()=>toast('(demo)')]]}}};
/* ---------- BÁO CÁO ---------- */
function bcGroup(key,lab){const m={};TS.filter(t=>t.tt!=='Đã thanh lý').forEach(t=>{const k=key(t)||'(Trống)';m[k]=m[k]||{id:k,k,n:0,ng:0,dung:0,kho:0,hong:0};const x=m[k];x.n++;x.ng+=t.ng;t.tt==='Đang sử dụng'?x.dung++:t.tt==='Báo hỏng'?x.hong++:x.kho++});
  const rows=Object.values(m).sort((a,b)=>b.ng-a.ng);const cs=[{k:'k',l:lab,t:'text',r:r=>`<b>${r.k}</b>`,m:'title'},{k:'n',l:'Số TS',t:'num',al:'r',m:'meta'},{k:'dung',l:'Đang dùng',t:'num',al:'r',m:'meta'},{k:'kho',l:'Trong kho / khác',t:'num',al:'r'},{k:'hong',l:'Báo hỏng',t:'num',al:'r',m:'meta'},{k:'ng',l:'Nguyên giá',t:'num',al:'r',r:r=>sl(r.ng),m:'amt'}];
  return `<div class="card"><h3>${lab} · nguyên giá (triệu đồng)</h3>${colChart(rows.slice(0,10).map(r=>({l:r.k.length>12?r.k.slice(0,11)+'…':r.k,v:[Math.round(r.ng/1e6)]})),[{c:'#007482',n:'Nguyên giá (tr)'}])}</div>`+T('bc'+lab,cs,rows,{title:'Bảng '+lab.toLowerCase(),foot:rs=>`<td>Cộng ${rs.length}</td><td class="r">${sl(rs.reduce((s,r)=>s+r.n,0))}</td><td class="r">${sl(rs.reduce((s,r)=>s+r.dung,0))}</td><td class="r">${sl(rs.reduce((s,r)=>s+r.kho,0))}</td><td class="r">${sl(rs.reduce((s,r)=>s+r.hong,0))}</td><td class="r">${sl(rs.reduce((s,r)=>s+r.ng,0))}</td>`})}
const bcDock=n=>()=>({step:'Báo cáo · '+n,role:'Admin · Kế toán · HCNS',msg:'Lọc trên tiêu đề cột; Excel xuất mọi cột đúng các dòng đang lọc',main:['⬇ Xuất Excel ›',()=>toast('Xuất Excel (demo)')],more:[['✉ Gửi email báo cáo','',()=>go('bao-cao-email')]]});
SCR['bc-tong']={title:'Báo cáo · Tổng hợp TSCĐ',tabs(){return [{k:'nhom',l:'Theo nhóm'},{k:'kho',l:'Theo kho'},{k:'tt',l:'Theo trạng thái'}]},body(){const t=S.tab||'nhom';return t==='kho'?bcGroup(r=>r.kho,'Kho'):t==='tt'?bcGroup(r=>r.tt,'Trạng thái'):bcGroup(r=>NHOM_TEN[r.nhom],'Nhóm tài sản')},dock:bcDock('Tổng hợp')};
SCR['bc-ct']={title:'Báo cáo · Theo công ty',body(){return bcGroup(r=>r.ct,'Công ty')},dock:bcDock('Theo công ty')};
SCR['bc-nv']={title:'Báo cáo · Theo nhân viên',body(){return bcGroup(r=>r.giu,'Nhân viên')},dock:bcDock('Theo nhân viên')};
SCR['bc-bp']={title:'Báo cáo · Theo bộ phận',body(){return bcGroup(r=>r.bp,'Bộ phận')},dock:bcDock('Theo bộ phận')};
SCR['bc-bh']={title:'Báo cáo · Sắp hết bảo hành',body(){return T('bcbh',cTS(),TS.filter(sapHetBH),{title:'Hết bảo hành trong 45 ngày',click:r=>go('ts-detail',r.id)})},dock:bcDock('Sắp hết bảo hành')};
SCR['bc-kk']={title:'Báo cáo · Chênh lệch kiểm kê',body(){return T('bckk',[{k:'tsma',l:'Mã tài sản',t:'text',r:r=>ma(r.tsma,1),m:'title'},{k:'ten',l:'Tài sản',t:'text',m:'sub'},{k:'noi',l:'Vị trí sổ sách',t:'set',m:'sub'},{k:'kq',l:'Kết quả',t:'set',r:r=>`<span class="badge ${KK_KQ[r.kq]}">${r.kq}</span>`,m:'badge'},{k:'gio',l:'Ngày kiểm',t:'date',m:'meta'}],KK.filter(k=>k.kq!=='Khớp'&&k.kq!=='Chưa kiểm'),{title:'Chênh lệch đợt KK-2612',click:r=>go('ts-detail',r.ts)})},dock:bcDock('Chênh lệch kiểm kê')};
SCR['bc-tl']={title:'Báo cáo · Đã thanh lý / tiêu hủy',body(){return T('bctl',[{k:'ma',l:'Mã phiếu',t:'text',r:r=>ma(r.ma),m:'title'},{k:'loai',l:'Loại',t:'set',m:'badge'},{k:'ten',l:'Tài sản',t:'text',m:'sub'},{k:'eo',l:'Mã EO',t:'text',r:r=>r.eo?ma(r.eo):'—',m:'meta'},{k:'ng',l:'Nguyên giá',t:'num',al:'r',r:r=>sl(r.ng),m:'amt'},{k:'thu',l:'Thu hồi',t:'num',al:'r',r:r=>sl(r.thu)},{k:'ngay',l:'Ngày',t:'date',m:'meta'}],TL.filter(t=>t.tt==='Đã duyệt'),{title:'Đã thanh lý / tiêu hủy'})},dock:bcDock('Đã thanh lý')};
SCR['bc-td']={title:'Báo cáo · Tiêu dùng văn phòng',body(){const th=['T7','T8','T9','T10','T11','T12'].map(l=>({l,v:[rint(4,14),rint(2,9)]}));const rows=VT.slice(0,12).map(v=>({id:v.id,ma:v.ma,ten:v.ten,dvt:v.dvt,sl:rint(5,80),tien:rint(20,900)*1000}));
  return `<div class="card"><h3>Tiêu dùng 6 tháng (triệu đồng)</h3>${colChart(th,[{c:'#007482',n:'Văn phòng phẩm'},{c:'#7cc9d1',n:'Vệ sinh'}])}</div>`+T('bctd',[{k:'ma',l:'Mã vật tư',t:'text',r:r=>ma(r.ma),m:'title'},{k:'ten',l:'Tên',t:'text',m:'sub'},{k:'dvt',l:'ĐVT',t:'set'},{k:'sl',l:'SL dùng',t:'num',al:'r',m:'meta'},{k:'tien',l:'Thành tiền',t:'num',al:'r',r:r=>sl(r.tien),m:'amt'}],rows,{title:'Tiêu dùng theo vật tư · tháng 12',foot:rs=>`<td colspan="3">Cộng ${rs.length}</td><td class="r">${sl(rs.reduce((s,r)=>s+r.sl,0))}</td><td class="r">${sl(rs.reduce((s,r)=>s+r.tien,0))}</td>`})},dock:bcDock('Tiêu dùng VP')};
SCR['bc-thnv']={title:'Báo cáo · Tiêu hao cấp cho NV',body(){const rows=NV.map((n,i)=>({id:i+1,nv:n,bp:BP[i%BP.length],n:rint(1,9),tien:rint(50,1500)*1000}));return T('bcthnv',[{k:'nv',l:'Nhân viên',t:'text',m:'title'},{k:'bp',l:'Bộ phận',t:'set',m:'sub'},{k:'n',l:'Số lần cấp',t:'num',al:'r',m:'meta'},{k:'tien',l:'Giá trị',t:'num',al:'r',r:r=>sl(r.tien),m:'amt'}],rows,{title:'Tiêu hao cấp cho nhân viên'})},dock:bcDock('Tiêu hao NV')};
/* ---------- CẤU HÌNH ---------- */
SCR['nhan-vien']={title:'Nhân viên & sơ đồ quản lý',body(){const rows=[ME,...NV].map((n,i)=>({id:i+1,ma:'NV0'+(120+i),ten:n,bp:BP[i%BP.length],ql:i?pick(['Vũ Nam','Đỗ Hà',ME]):'—',ct:i%9===7?'3T·NSKX':'3T',tt:i===11?'Nghỉ việc':'Đang làm'}));
  return `<div class="note blue">Đồng bộ 1 chiều từ ETX nhân sự hằng ngày 0h; nghỉ việc tự khoá tài khoản.</div>`+T('nv',[{k:'ma',l:'Mã NV',t:'text',r:r=>ma(r.ma),m:'title'},{k:'ten',l:'Họ tên',t:'text',m:'sub'},{k:'bp',l:'Bộ phận',t:'set',m:'sub'},{k:'ql',l:'Quản lý trực tiếp',t:'set',m:'meta'},{k:'ct',l:'Công ty',t:'set',r:r=>cty(r.ct),m:'meta'},{k:'tt',l:'Trạng thái',t:'set',r:r=>`<span class="badge ${r.tt==='Đang làm'?'b-ok':''}">${r.tt}</span>`,m:'badge'}],rows,{title:'Nhân viên',sel:1,bulk:1})},
 dock(){return {step:'Nhân viên',role:'Admin · HCNS',msg:'1 nhân sự = 1 tài khoản; gộp hồ sơ trùng bằng "Đổi mã / gộp hồ sơ"',main:['↻ Đồng bộ ETX ›',()=>toast('Đã đồng bộ ETX (demo)')],more:[['Đổi mã / gộp hồ sơ','',()=>toast('(demo)')]]}}};
SCR['tai-khoan']={title:'Tài khoản & phân quyền',body(){const VT_=['Admin','Ke toan','HCNS','Quan ly','Nhân viên'];const rows=[ME,...NV].map((n,i)=>({id:i+1,ten:n,vt:i===0?'HCNS':i===1?'Ke toan':i<4?'Quan ly':i===4?'Admin':'Nhân viên',kho:i<4?pick(KHO_TEN):'—',xem:i%5===2?'Có':'Không'}));
  return T('tk',[{k:'ten',l:'Người dùng',t:'text',m:'title'},{k:'vt',l:'Vai trò',t:'set',r:r=>`<span class="badge ${r.vt==='Admin'?'b-err':r.vt==='Ke toan'?'b-vio':r.vt==='HCNS'?'b-info':r.vt==='Quan ly'?'b-ok':''}">${r.vt}</span>`,m:'badge'},{k:'kho',l:'Thủ kho',t:'set',m:'sub'},{k:'xem',l:'Xem tồn toàn công ty',t:'set',m:'meta'}],rows,{title:'Tài khoản',sel:1,bulk:1})},
 dock(){return {step:'Tài khoản',role:'Admin',msg:'Quyền thật kiểm ở server theo kho — đây chỉ gán vai trò',main:['Lưu phân quyền ›',()=>toast('Đã lưu (demo)')],more:[]}}};
SCR['cong-ty']={title:'Công ty (pháp nhân)',body(){return T('ct',[{k:'ma',l:'Mã',t:'text',r:r=>ma(r.ma),m:'title'},{k:'ten',l:'Tên pháp nhân',t:'text',m:'sub'},{k:'nts',l:'Số TS',t:'num',al:'r',m:'amt'}],[{id:1,ma:'3T',ten:'Công ty 3T',nts:TS.filter(t=>t.ct==='3T').length},{id:2,ma:'NSKX',ten:'Công ty NSKX',nts:TS.filter(t=>t.ct==='NSKX').length}],{title:'Công ty'})},
 dock(){return {step:'Công ty',role:'Admin',msg:'Kho, danh mục, tài sản, nhân viên, kiểm kê riêng từng công ty',main:['+ Thêm công ty ›',()=>toast('(demo)')],more:[]}}};
SCR['bao-cao-email']={title:'Báo cáo email định kỳ',body(){return T('em',[{k:'ten',l:'Báo cáo',t:'text',m:'title'},{k:'lich',l:'Lịch gửi',t:'set',m:'sub'},{k:'nhan',l:'Người nhận',t:'text',m:'meta'},{k:'lan',l:'Gửi lần cuối',t:'date',m:'meta'}],[{id:1,ten:'Báo cáo tuần CCDC (HTML + Excel)',lich:'20h thứ 5',nhan:'Giám đốc, Kế toán trưởng',lan:addD(-1)},{id:2,ten:'Tồn tối thiểu vật tư',lich:'20h thứ 5',nhan:'HCNS',lan:addD(-1)}],{title:'Lịch gửi email'})},
 dock(){return {step:'Báo cáo email',role:'HCNS · Admin',msg:'Gửi tự động 20h tối thứ 5',main:['Gửi thử ngay ›',()=>toast('Đã gửi thử (demo)')],more:[['+ Thêm báo cáo','',()=>toast('(demo)')]]}}};

/* ---------- CÔNG CỤ (tấm trượt) ---------- */
const TOOL={
 lapgn:(loai)=>sheet('Lập phiếu giao nhận tài sản',`${g2(fld('Loại phiếu',selc([loai||'Cấp phát','Điều chuyển','Thu hồi'])),fld('Ngày',inpt(addD(0),'','date')))}${g2(fld('Từ kho',selc(KHO_TEN)),fld('Đến (kho / nhân viên)',inpt('','Tìm kho hoặc nhân viên…'),1))}
   ${fld('Tài sản',inpt('','Quét QR / gõ mã tài sản…'),1)}${mini(['Mã tài sản','Tên','Nguyên giá',''],TS.filter(t=>t.tt==='Trong kho').slice(0,2).map(t=>[ma(t.ma),t.ten,sl(t.ng),'<button class="btn sm warn-o">Bỏ</button>']))}
   <div style="margin-top:10px">${fld('Ghi chú',tarea('Ghi chú cho bên nhận…',2))}</div><div class="note blue" style="margin-top:10px">Khác công ty → Kế toán công ty nguồn duyệt trước khi trừ kho.</div>`,'Lập phiếu ›'),
 lapth:()=>sheet('Lập phiếu vật tư tiêu hao',`${g2(fld('Loại',selc(['Chuyển kho','Cấp phát NV','Xuất tiêu dùng VP'])),fld('Từ kho',selc(['Kho HCNS','VP Miền Bắc'])))}${fld('Đến',inpt('','Kho / nhân viên'),1)}${mini(['Vật tư','Tồn','SL xuất'],VT.slice(0,3).map(v=>[v.ten,sl(v.ton),`<input class="inp" style="width:80px" value="${rint(1,5)}">`]))}`,'Lập phiếu ›'),
 nhapts:()=>sheet('Nhập tài sản mới',`${g2(fld('Tên tài sản',inpt('','vd Laptop Dell Latitude 5440'),1),fld('Nhóm',selc(NHOM.map(n=>n[1]))))}${g2(fld('Số lượng',inpt('1','','number')),fld('Nguyên giá / chiếc',inpt('','','number'),1))}${g2(fld('Ngày mua',inpt(addD(0),'','date')),fld('Hạn bảo hành (tháng)',inpt('24','','number')))}<div class="note blue" style="margin-top:10px">Mã tự sinh TS3T-&lt;dòng hàng&gt;-&lt;chiếc&gt;; phiếu nhập mua chờ Kế toán duyệt.</div>`,'Lưu & gửi KT duyệt ›'),
 baohong:(m)=>sheet('Báo hỏng tài sản',`${fld('Tài sản',inpt(m||'','Quét QR / mã tài sản'),1)}${fld('Mô tả hỏng',tarea('Hiện tượng, thời điểm…'),1)}<div class="thumbs" style="margin-top:10px">${thumb('Ảnh 1')}<div class="thumb add">${svg('file')}<span>+ Ảnh</span></div></div>`,'Gửi Kế toán ›'),
 thanhly:(m)=>sheet('Đề xuất thanh lý / tiêu hủy',`${g2(fld('Loại',selc(['Thanh lý','Tiêu hủy'])),fld('Mã EO (bắt buộc khi tiêu hủy)',inpt('','EO-26-…')))}${fld('Tài sản (đang trong kho)',inpt(m||'','Mã tài sản'),1)}${fld('Lý do',tarea('Lý do đề xuất…'),1)}`,'Gửi Kế toán ›'),
 tuchoi:(m)=>sheet('Từ chối '+m,fld('Lý do từ chối',tarea('vd thiếu sạc, sai serial…'),1),'Từ chối',null,{okCls:'warn'}),
 qr:()=>sheet('Quét QR tài sản',`<div style="aspect-ratio:4/3;border-radius:16px;background:#1d1d1f;display:grid;place-items:center;color:#fff;font-size:13px">Khung camera (demo)</div><div style="margin-top:10px">${fld('Hoặc nhập mã',inpt('','TS3T-000123-001'))}</div>`,'Ghi nhận ›'),
 import:()=>sheet('Nhập từ Excel',`<div class="drop">Kéo thả tệp Excel vào đây hoặc <b>chọn tệp</b></div><div class="note" style="margin-top:10px">Có lỗi ở bất kỳ dòng nào thì không tạo phiếu nào — sửa file rồi nhập lại.</div>`,'Kiểm tra & nhập ›'),
 boloc:()=>sheet('Bộ lọc',`${fld('Công ty',`<div class="lst2">${CT.map(c=>`<label><input type="checkbox" checked> ${c}</label>`).join('')}</div>`)}<div style="height:10px"></div>${fld('Kho',`<div class="lst2">${KHO_TEN.map(k=>`<label><input type="checkbox"> ${k}</label>`).join('')}</div>`)}<div style="height:10px"></div>${g2(fld('Từ ngày',inpt('','','date')),fld('Đến ngày',inpt('','','date')))}`,'Áp dụng'),
 boluu:()=>sheet('Bộ lọc đã lưu',`<div class="alist"><button class="btn">Phiếu quá 48 giờ</button><button class="btn">Laptop đang trong kho</button></div><div style="margin-top:10px">${fld('Lưu bộ lọc hiện tại thành',inpt('','Tên bộ lọc'))}</div>`,'Lưu'),
 cot:(id)=>{const td=TD[id];sheet('Chọn cột hiển thị',`<div class="lst2">${td.cols.filter(c=>c.l).map(c=>`<label><input type="checkbox" ${TSx[id].hide&&TSx[id].hide.has(c.k)?'':'checked'} data-col="${c.k}"> ${c.l}</label>`).join('')}</div><div class="note blue" style="margin-top:10px">Excel luôn xuất mọi cột, kể cả cột đang ẩn.</div>`,'Áp dụng',()=>{const h=new Set();document.querySelectorAll('[data-col]').forEach(i=>{if(!i.checked)h.add(i.dataset.col)});TSx[id].hide=h;drawT(id)})},
 thongbao:()=>sheet('Thông báo',['Phiếu GN-2612-0180 chờ bạn nhận','Kế toán đã duyệt NM-2612-0012','Tồn âm: Băng keo trong 5cm'].map((x,i)=>`<div class="ev"><i style="background:${['#ff9500','#2fb350','#ff3b30'][i]}"></i><div><b style="font-weight:600">${x}</b><div class="w">${fmt(addD(-i))}</div></div></div>`).join('')),
 huongdan:()=>sheet('Hướng dẫn theo vai trò',`<div class="alist">${['Nhân viên — nhận, báo hỏng','Thủ kho — nhận, cấp phát, kiểm kê','HCNS — nhập, danh mục, đề xuất','Kế toán — duyệt','Quản lý — cấp cho nhóm'].map(x=>`<button class="btn">${x}</button>`).join('')}</div>`),
 taikhoan:()=>sheet(ME,`<div class="box"><dl><dt>Vai trò</dt><dd>HCNS</dd><dt>Thủ kho</dt><dd>Kho HCNS, Văn phòng phẩm</dd><dt>Công ty</dt><dd>3T, NSKX</dd><dt>Ngôn ngữ</dt><dd>Tiếng Việt · English · Bahasa</dd></dl></div>`,'Đăng xuất',null,{okCls:'warn-o'}),
 congty:()=>sheet('Chọn công ty đang xem',`<div class="alist">${CT.map((c,i)=>`<button class="btn ${i?'':'pri'}">${c}</button>`).join('')}</div><div class="note blue" style="margin-top:10px">Mọi dữ liệu (kể cả việc cần làm) theo công ty đang chọn.</div>`),
};
function tool(k,a){const f=TOOL[k];if(!f){toast('Công cụ '+k+' (demo)');return}f(a)}

/* ---------- TÌM NHANH TOÀN HỆ THỐNG ---------- */
function timNhanh(q){const box=$('#qs');if(!box)return;if(vn(q).length<2){box.classList.remove('open');return}const k=vn(q);
  const nh=[['Tài sản',TS.filter(t=>vn(t.ma+' '+t.ten+' '+t.giu+' '+t.serial).includes(k)).slice(0,6).map(t=>[t.ma,t.ten+(t.giu?' · '+t.giu:''),`ts-detail/${t.id}`])],
    ['Phiếu giao nhận',GN.filter(p=>vn(p.ma+' '+p.tu+' '+p.den).includes(k)).slice(0,6).map(p=>[p.ma,`${p.loai} ${p.tu} → ${p.den}`,`gn-detail/${p.id}`])],
    ['Vật tư',VT.filter(v=>vn(v.ma+' '+v.ten).includes(k)).slice(0,6).map(v=>[v.ma,v.ten,'ton-kho'])],
    ['Nhân viên',[ME,...NV].filter(n=>vn(n).includes(k)).slice(0,6).map(n=>[n,TS.filter(t=>t.giu===n).length+' tài sản đang giữ','bc-nv'])]].filter(g=>g[1].length);
  box.innerHTML=nh.length?nh.map(g=>`<div class="qg">${g[0]}</div>`+g[1].map(x=>`<button class="qi" data-qgo="${x[2]}"><b class="mono">${x[0]}</b><span>${x[1]}</span></button>`).join('')).join(''):'<div class="qg" style="text-transform:none">Không thấy kết quả — bảng trang này vẫn lọc theo ô tìm</div>';box.classList.add('open')}

/* ---------- VẼ KHUNG ---------- */
let DOCK=null;
function scrDef(){return SCR[S.scr.split(':')[0]]||SCR.tq}
function render(full){const sc=scrDef(),root=rootOf(S.scr),rn=NAV.find(n=>n.id===root);
  for(const k in TD)delete TD[k];TOPTB='';
  $('#nav').innerHTML=`<img class="logo" src="${LOGO}" alt="CCDC 3T" title="Quản lý CCDC 3T">`+
    NAV.filter(n=>!n.bottom).map(n=>`<a class="${n.id===root?'on':''}" data-root="${n.id}" title="${n.l}">${svg(n.ic)}${n.l}${n.bd?`<span class="bd">${n.bd}</span>`:''}</a>`).join('')+
    `<div class="sp"></div><a data-act="bell" title="Thông báo">${svg('bell')}Thông báo<span class="bd">3</span></a><a data-act="help" title="Hướng dẫn">${svg('help')}Hướng dẫn</a>`+
    NAV.filter(n=>n.bottom).map(n=>`<a class="${n.id===root?'on':''}" data-root="${n.id}">${svg(n.ic)}${n.l}</a>`).join('')+`<a data-act="acc" title="${ME}"><span class="av">NH</span>${ME.split(' ').pop()}</a>`;
  const curItem=S.scr;
  $('#side').innerHTML=`<div class="shd"><b>${rn.l}</b><button class="icb c2t" data-act="c2" title="Thu gọn cột (rộng chỗ cho bảng)">«</button></div>`+rn.groups.map(g=>(g.h?`<div class="grp">${g.h}</div>`:'')+g.items.map(x=>`<button class="it ${x.id===curItem?'on':''}" data-go="${x.id}">${svg(x.ic)}<span class="l">${x.l}</span>${x.c!=null?`<span class="n ${x.c&&x.m?x.m:''}">${x.c}</span>`:''}</button>`).join('')).join('');
  const tabs=sc.tabs?sc.tabs():null;if(tabs&&!S.tab)S.tab=tabs[0].k;
  let title=sc.title,sub=sc.sub;
  if(S.scr==='ts-detail'){const t=tsBy(S.id);title=t.ma;sub=t.ten}
  if(S.scr==='gn-detail'){const p=GN[S.id-1];title=p.ma;sub=p.loai+' · '+p.tu+' → '+p.den}
  const body=sc.body();
  $('#top').innerHTML=`${$('#app').classList.contains('c2off')?`<button class="icb c2t" data-act="c2" title="Mở cột menu">»</button>`:''}${sc.back?`<button class="icb" data-act="back" aria-label="Quay lại"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>`:''}
    <div class="ttl" title="${esc(title)}${sub?' · '+esc(sub):''}">${title}${sub?`<small>${sub}</small>`:''}</div>
    ${S.scr.endsWith('-detail')?`<button class="cpy top-cpy" data-cp="${title}" title="Sao chép ${title}">⧉</button>`:''}
    ${tabs?`<div class="tabs">${tabs.map(t=>`<button class="${S.tab===t.k?'on':''}" data-tab="${t.k}">${t.l}${t.c!==''&&t.c!=null?`<span class="c ${t.red?'red':''}">${t.c}</span>`:''}</button>`).join('')}</div>`:''}
    <div class="sp"></div><div class="tb-tren">${TOPTB}</div>
    <button class="rl" data-tool="congty" title="Công ty đang xem">🏢 3T ▾</button>
    <label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="q" placeholder="Mã TS / phiếu / tên / người…" value="${esc(S.q)}" autocomplete="off"><div class="qs" id="qs"></div></label>
    <button class="sbtn" id="sbtn" aria-label="Tìm"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>
    <button class="fbtn" id="fbtn" aria-label="Bộ lọc">≡<span>BỘ LỌC</span></button>`;
  $('#mtitle').textContent=rn.l;$('#mbd').textContent=VIEC_TONG;
  $('#scroll').innerHTML=body;
  if(full){$('#scroll').scrollTop=0;scrollTo(0,0)}
  Object.keys(TD).forEach(drawT);
  const qi=$('#q');qi.oninput=e=>{S.q=e.target.value;Object.keys(TD).forEach(drawT);timNhanh(S.q)};
  qi.onkeydown=e=>{if(e.key==='Escape'){$('#qs').classList.remove('open')}if(e.key==='Enter'){const f=$('#qs .qi');if(f)f.click()}};
  const vb=$('#vbtn');if(vb)vb.onclick=()=>{const d=$('#vdetail');d.classList.toggle('open');vb.textContent=d.classList.contains('open')?'▴ Thu gọn':'▾ Xem chi tiết'};
  $('#mgrid').innerHTML=NAV.map(n=>`<a class="${n.id===root?'on':''}" data-root="${n.id}"><span class="ic">${svg(n.ic)}</span>${n.l}${n.bd?`<span class="bd">${n.bd}</span>`:''}</a>`).join('');
  updDock()}
function updDock(){const sc=scrDef();let spec=sc.dock?sc.dock():null;
  const bt=Object.keys(TD).find(id=>TD[id].o.bulk&&TSx[id].sel.size);
  if(bt){const n=TSx[bt].sel.size,gn=/^gn|^tq-gn|^viec/.test(bt),ts=/^ts$|^cn$|^nhom$/.test(bt),kk=/^kk/.test(bt);
    spec={step:`Đã chọn ${n}`,stepCls:'blue',role:gn?'Phiếu':ts?'Tài sản':kk?'Dòng kiểm kê':'Dòng',msg:'Thao tác áp cho mọi mục đã chọn',
      main:gn?[`Xác nhận nhận ${n} phiếu ›`,()=>toast(`Đã nhận ${n} phiếu (demo)`)]:ts?[`Điều chuyển ${n} TS ›`,()=>tool('lapgn','Điều chuyển')]:kk?[`Lập phiếu điều chỉnh ›`,()=>tool('lapgn','Điều chuyển')]:[`Duyệt ${n} mục ›`,()=>toast('Đã duyệt (demo)')],
      more:[...(gn?[['Từ chối','warn-o',()=>tool('tuchoi',n+' phiếu')],['🖨 In biên bản','',()=>toast('In (demo)')]]:[]),...(ts?[['🏷 In tem QR','',()=>toast('In tem (demo)')],['Thu hồi về kho','',()=>tool('lapgn','Thu hồi')],['Đề xuất thanh lý','warn-o',()=>tool('thanhly')]]:[]),['Bỏ chọn','warn-o',()=>{TSx[bt].sel.clear();drawT(bt)}],['⬇ Excel các mục đã chọn','',()=>toast('Đã xuất (demo)')]]}}
  DOCK=spec;const dk=$('#dock');$('#main').classList.toggle('nodock',!spec);
  if(!spec){dk.classList.add('hide');return}
  dk.classList.remove('hide');
  dk.innerHTML=`<div class="dinfo"><div class="drow"><span class="stepp ${spec.stepCls||''}">${spec.step}</span><span class="role">${spec.role}</span></div><span class="msg">${spec.msg}</span></div>
   <button class="btn pri sm" id="dmain">${spec.main[0]}</button><div class="sp"></div>
   <div class="dact">${spec.more.slice(0,3).map((m,i)=>`<button class="btn sm ${m[1]}" data-more="${i}">${m[0]}</button>`).join('')}${spec.more.length>3?`<button class="btn sm" data-act="moredesk">⋯</button>`:''}</div>
   ${spec.more.length?`<button class="more" id="more" aria-label="Thao tác khác">⋯</button>`:''}`;
  $('#dmain').onclick=spec.main[1];
  dk.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>spec.more[+b.dataset.more][2]());
  $('#ash').textContent=spec.step+' — thao tác khác';
  $('#alist').innerHTML=spec.more.map((m,i)=>`<button class="btn ${m[1]}" data-am="${i}">${m[0]}</button>`).join('')+`<button class="btn" style="font-weight:600;margin-top:4px" data-am="x">Huỷ</button>`;
  $('#alist').querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>{closeAll();if(b.dataset.am!=='x')spec.more[+b.dataset.am][2]()})}

/* ---------- sự kiện ---------- */
const tip=$('#tip');
document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-tip]');if(!t){tip.style.display='none';return}const[a,b]=t.dataset.tip.split('|');tip.innerHTML=`<b>${a}</b><br>${b||''}`;tip.style.display='block';const r=t.getBoundingClientRect();tip.style.left=Math.min(r.left,innerWidth-270)+'px';tip.style.top=(r.bottom+6)+'px'});
document.addEventListener('change',e=>{const c=e.target.closest('[data-ck]');if(c){const[id,k]=c.dataset.ck.split('|');const key=isNaN(+k)?k:+k;const s=TSx[id].sel;c.checked?s.add(key):s.delete(key);drawT(id);return}
  const a=e.target.closest('[data-all]');if(a){const id=a.dataset.all,key=TD[id].o.key||(r=>r.id);const rs=rowsT(id);a.checked?rs.forEach(r=>TSx[id].sel.add(key(r))):TSx[id].sel.clear();drawT(id)}});
document.addEventListener('click',e=>{const q=s=>e.target.closest(s);let x;
  if(x=q('[data-cp]')){e.stopPropagation();const v=x.dataset.cp;try{navigator.clipboard.writeText(v)}catch(_){}x.textContent='✓';x.classList.add('ok');setTimeout(()=>{x.textContent='⧉';x.classList.remove('ok')},1200);toast('Đã chép '+v);return}
  if(x=q('[data-qgo]')){$('#qs').classList.remove('open');const[s,id]=x.dataset.qgo.split('/');go(s,id?+id:null);return}
  if(!q('.srch')){const qs=$('#qs');if(qs)qs.classList.remove('open')}
  if(q('[data-ck],[data-all]'))return;
  if(x=q('[data-clrq]')){S.q='';$('#q').value='';Object.keys(TD).forEach(drawT);return}
  if(x=q('[data-sort]')){const[id,k]=x.dataset.sort.split('|');const s=TSx[id].S;TSx[id].S=s.k===k?(s.d>0?{k,d:-1}:{k:null,d:1}):{k,d:1};drawT(id);return}
  if(x=q('[data-f]')){e.stopPropagation();const[id,k]=x.dataset.f.split('|');popK===x.dataset.f?closePop():openPop(id,k,x);return}
  if(x=q('[data-clr]')){const[id,k]=x.dataset.clr.split('|');delete TSx[id].F[k];drawT(id);return}
  if(popK&&!pop.contains(e.target)){closePop();return}
  if(x=q('[data-root]')){const n=NAV.find(n=>n.id===x.dataset.root);closeAll();go(n.groups[0].items[0].id);return}
  if(x=q('[data-go]')){closeAll();go(x.dataset.go);return}
  if(x=q('[data-tab]')){S.tab=x.dataset.tab;go(S.scr,S.id,S.tab);return}
  if(x=q('[data-moc]')){const[k,v]=x.dataset.moc.split('|');S.moc[k]=v||null;render();return}
  if(x=q('[data-act]')){const a=x.dataset.act;
    if(a==='back'){goBack();return}
    if(a==='c2'){$('#app').classList.toggle('c2off');render();return}
    if(a==='moredesk'){openSheetDesk();return}
    if(a==='bell'){tool('thongbao');return}
    if(a==='help'){tool('huongdan');return}
    if(a==='acc'){tool('taikhoan');return}}
  if(x=q('[data-tool]')){const[t,...a]=x.dataset.tool.split('|');tool(t,a.join('|'));return}
  if(x=q('[data-row]')){if(q('button,input,a,select'))return;const[id,k]=x.dataset.row.split('|');const o=TD[id]?.o;if(o?.click){const key=o.key||(r=>r.id);const r=TD[id].rows.find(r=>String(key(r))===k);if(r)o.click(r)}return}
});
function openSheetDesk(){const spec=DOCK;const rs=$('#rsheet');rs.innerHTML=`<div class="hd"><b>${spec.step} — thao tác khác</b><button class="xb" onclick="closeAll()">×</button></div><div class="bd"><div class="alist">${spec.more.map((m,i)=>`<button class="btn ${m[1]}" data-dm="${i}">${m[0]}</button>`).join('')}</div></div>`;
  rs.querySelectorAll('[data-dm]').forEach(b=>b.onclick=()=>{closeAll();spec.more[+b.dataset.dm][2]()});scrim.classList.add('open');rs.classList.add('open')}
$('#mmenu').onclick=e=>{e.stopPropagation();openSheet('msheet')};
document.addEventListener('click',e=>{if(e.target.closest('#more')){e.stopPropagation();openSheet('asheet');return}
  if(e.target.closest('#sbtn')){const t=$('#top');t.classList.toggle('searching');if(t.classList.contains('searching'))$('#q').focus()}
  if(e.target.closest('#fbtn')){e.stopPropagation();tool('boloc')}},true);
scrim.onclick=closeAll;
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
matchMedia('(max-width:979px)').addEventListener('change',()=>render());
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2000)}
parse();STACK.push(decodeURIComponent(location.hash.slice(1))||'tq');render(true);
