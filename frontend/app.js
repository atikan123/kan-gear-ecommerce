const API =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api/v1'
    : 'https://kan-gear-ecommerce.onrender.com/api/v1';

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), dialog = $('#dialog');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const baht = n => '฿' + Number(n).toLocaleString('th-TH', { minimumFractionDigits: 2 });
let view = 0, observer, categories, actions = {};
const filter = { search: '', category: '', sort: '' };

// ---------- token และการเรียก API ----------
const token = () => localStorage.getItem('access');
const me = () => { // อ่าน payload ของ JWT ไว้แสดงเมนูเท่านั้น สิทธิ์จริงตรวจที่หลังบ้าน
  try { return JSON.parse(atob(token().split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { return null; }
};
const logoutLocal = () => { localStorage.removeItem('access'); localStorage.removeItem('refresh'); };

// ---------- 1. แทนที่ฟังก์ชัน api เดิม (บรรทัดที่ 21-38) ----------
async function api(path, method = 'GET', body, retry = true) {
  const isForm = body instanceof FormData;
  const headers = isForm ? {} : { 'Content-Type': 'application/json' };
  if (token()) headers.Authorization = 'Bearer ' + token();
  const res = await fetch(API + path, {
    method,
    headers,
    body: body && (isForm ? body : JSON.stringify(body))
  });
  if ([401, 403].includes(res.status) && retry && token() && !path.startsWith('/auth')) {
    const r = await fetch(API + '/auth/refreshtoken', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: localStorage.getItem('refresh') })
    });
    if (r.ok) {
      localStorage.setItem('access', (await r.json()).accessToken);
      return api(path, method, body, false);
    }
    logoutLocal(); location.hash = '#/login';
    throw new Error('หมดเวลาใช้งาน กรุณาเข้าสู่ระบบใหม่');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'ทำรายการไม่สำเร็จ');
  return data;
}


// ---------- ตัวช่วยหน้าจอ ----------
let timer;
function toast(msg) {
  $('#toast').textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => $('#toast').textContent = '', 3500);
}
const run = fn => Promise.resolve().then(fn).catch(e => toast(e.message));
const btn = (act, text, id = '', alt) => `<button type="button" data-act="${act}" data-id="${id}" class="${alt ? 'alt' : ''}">${text}</button>`;
const empty = text => `<p class="mute">${text}</p>`;
const img = p => `<img src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy">`;
const field = ([name, label, type = 'text', value = '']) =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" required ${type === 'number' ? 'min="0" step="any"' : ''}></label>`;

function form(el, title, fields, submit, onSubmit) {
  el.innerHTML = `<form><h2>${title}</h2>${fields.map(field).join('')}<button>${submit}</button></form>`;
  $('form', el).onsubmit = e => {
    e.preventDefault();
    const button = e.submitter; button.disabled = true; // กันกดซ้ำ
    run(() => onSubmit(Object.fromEntries(new FormData(e.target)))).finally(() => button.disabled = false);
  };
}
function modal(title, fields, submit, onSubmit) {
  form(dialog, title, fields, submit, async v => { await onSubmit(v); dialog.close(); });
  $('form', dialog).insertAdjacentHTML('beforeend', ' <button type="button" class="alt">ปิด</button>');
  $('.alt', dialog).onclick = () => dialog.close();
  dialog.showModal();
}
function nav() {
  $('#nav').innerHTML = me()
    ? `<a href="#/cart">ตะกร้า</a><a href="#/orders/pending">คำสั่งซื้อ</a><a href="#/coupons">คูปอง</a><a href="#/account">${esc(me().username)}</a><a href="#/logout">ออกจากระบบ</a>`
    : `<a href="#/coupons">คูปอง</a><a href="#/login">เข้าสู่ระบบ</a><a href="#/register">สมัครสมาชิก</a>`;
}
async function addToCart(id, qty = 1) {
  if (!me()) return location.hash = '#/login';
  await api('/cart/items', 'POST', { product_id: Number(id), quantity: Number(qty) });
  toast('เพิ่มสินค้าลงตะกร้าแล้ว');
}

// ---------- แบนเนอร์ ----------
// เพิ่มรูปใหม่โดยต่อชื่อไฟล์ในรายการนี้
const BANNERS = [
  '/images/banners/banner1.jpeg',
  '/images/banners/banner2.jfif',
  '/images/banners/banner3.jpg',
  '/images/banners/banner4.jpg',
];
let slideTimer;
function banner(el) {
  const many = BANNERS.length > 1;
  let index = 0;
  el.innerHTML = `<div class="track">${BANNERS.map((src, i) => `<img src="${src}" alt="โปรโมชัน ${i + 1}">`).join('')}</div>` +
    (many ? `<button type="button" class="prev" aria-label="รูปก่อนหน้า">‹</button><button type="button" class="next" aria-label="รูปถัดไป">›</button>
    <div class="dots">${BANNERS.map((_, i) => `<button type="button" aria-label="รูปที่ ${i + 1}"></button>`).join('')}</div>` : '');
  if (!many) return;
  const track = $('.track', el), dots = el.querySelectorAll('.dots button');
  const show = n => {
    index = (n + BANNERS.length) % BANNERS.length;
    track.style.transform = `translateX(-${index * 100}%)`; // เลื่อนแถวรูปไปทางซ้าย
    dots.forEach((x, i) => x.classList.toggle('on', i === index));
  };
  const restart = () => {
    clearInterval(slideTimer);
    slideTimer = setInterval(() => show(index + 1), 4000);
  };
  const go = n => { show(n); restart(); };
  $('.prev', el).onclick = () => go(index - 1);
  $('.next', el).onclick = () => go(index + 1);
  dots.forEach((x, i) => x.onclick = () => go(i));
  show(0); restart();
}

// ---------- สินค้า ----------
function productForm(p = {}) {
  modal(p.id ? 'แก้ไขสินค้า' : 'เพิ่มสินค้า', [
    ['name', 'ชื่อสินค้า', 'text', p.name], ['category_id', 'รหัสหมวดหมู่', 'number', p.category_id],
    ['price', 'ราคา', 'number', p.price], ['stock_quantity', 'จำนวนในสต็อก', 'number', p.stock_quantity],
    ['image_url', 'ลิงก์รูปภาพ', 'url', p.image_url]
  ], 'บันทึกสินค้า', async v => {
    await api('/product' + (p.id ? '/' + p.id : ''), p.id ? 'PATCH' : 'POST', v);
    toast('บันทึกสินค้าแล้ว'); route();
  });
}

async function home(current) {
  categories ||= await api('/category');
  if (current !== view) return;
  const sorts = [['', 'มาใหม่'], ['price_asc', 'ราคาต่ำไปสูง'], ['price_desc', 'ราคาสูงไปต่ำ']];
  const showBanner = !filter.category && !filter.search; // เฉพาะหน้าแรก ไม่ได้กรองหรือค้นหา
  app.innerHTML = `${showBanner ? '<div class="banner"></div>' : ''}<div class="tabs">${[{ id: '', name: 'ทั้งหมด' }, ...categories].map(c =>
    `<button type="button" data-act="category" data-id="${c.id}" class="${String(c.id) === filter.category ? 'on' : ''}">${esc(c.name)}</button>`).join('')}</div>
    <div class="tools"><select id="sort" aria-label="เรียงสินค้า">${sorts.map(([v, t]) => `<option value="${v}" ${v === filter.sort ? 'selected' : ''}>${t}</option>`).join('')}</select>
    ${me()?.role === 'ADMIN' ? btn('new', 'เพิ่มสินค้า') : ''}</div>
    <div class="grid"></div><div id="more" class="mute"></div>`;
  if (showBanner) banner($('.banner'));
  $('#sort').onchange = e => { filter.sort = e.target.value; route(); };
  actions = {
    category: id => { filter.category = id; route(); },
    new: () => productForm()
  };

  // เลื่อนลงเรื่อยๆ: โหลดหน้าถัดไปเมื่อเห็นท้ายรายการ
  let page = 1, busy = false;
  const more = $('#more'), grid = $('.grid');
  const load = async () => {
    if (busy) return;
    busy = true; more.textContent = 'กำลังโหลด';
    observer.unobserve(more);
    try {
      const { data, pagination } = await api('/product?' + new URLSearchParams({ ...filter, page, limit: 12 }));
      if (current !== view) return;
      grid.insertAdjacentHTML('beforeend', data.map(p => `<a class="card" href="#/product/${p.id}">${img(p)}
        <div>${esc(p.name)}<br><span class="price">${baht(p.price)}</span><br><small>${p.stock_quantity > 0 ? `เหลือ ${p.stock_quantity} ชิ้น` : 'สินค้าหมด'}</small></div></a>`).join(''));
      page++; busy = false;
      more.textContent = pagination.hasMore ? '' : grid.children.length ? 'แสดงครบทุกรายการแล้ว' : 'ไม่พบสินค้า ลองคำค้นหรือหมวดอื่น';
      if (pagination.hasMore) observer.observe(more);
    } catch (e) {
      busy = false;
      more.innerHTML = `${esc(e.message)} <button type="button">ลองอีกครั้ง</button>`;
      $('button', more).onclick = load;
    }
  };
  observer = new IntersectionObserver(([x]) => x.isIntersecting && load(), { rootMargin: '300px' });
  observer.observe(more);
}

async function product(current, id) {
  const p = await api('/product/' + id);
  if (current !== view) return;
  const out = p.stock_quantity < 1;
  app.innerHTML = `<div class="box detail">${img(p)}<div><h1>${esc(p.name)}</h1><p class="price">${baht(p.price)}</p>
    <p>คงเหลือ ${p.stock_quantity} ชิ้น</p>
    <label>จำนวน<input id="qty" type="number" value="1" min="1" max="${p.stock_quantity}"></label>
    <div class="row">${out ? '<b>สินค้าหมด</b>' : btn('add', 'ใส่ตะกร้า', p.id, true) + btn('buy', 'ซื้อเลย', p.id)}</div>
    ${me()?.role === 'ADMIN' ? `<div class="row">${btn('edit', 'แก้ไขสินค้า', '', true)}${btn('remove', 'ลบสินค้า', '', true)}</div>` : ''}</div></div>`;
  actions = {
    add: () => addToCart(p.id, $('#qty').value),
    buy: async () => { await addToCart(p.id, $('#qty').value); if (me()) location.hash = '#/cart'; },
    edit: () => productForm(p),
    remove: () => modal(`ลบ ${esc(p.name)}?`, [], 'ลบสินค้า', async () => {
      await api('/product/' + p.id, 'DELETE'); toast('ลบสินค้าแล้ว'); location.hash = '#/product';
    })
  };
}

// ---------- ตะกร้าและสั่งซื้อ ----------
async function cart(current) {
  const [{ result: items, totalPrice }, addresses, coupons] = await Promise.all([api('/cart'), api('/address'), api('/coupon/me')]);
  if (current !== view) return;
  if (!items.length) return app.innerHTML = empty('ตะกร้ายังว่าง <a class="btn" href="#/product">เลือกสินค้า</a>');
  app.innerHTML = `<h1>ตะกร้าสินค้า</h1><div class="box">${items.map(i => `<div class="row">${img(i)}
      <a class="grow" href="#/product/${i.product_id}">${esc(i.name)}<br><span class="price">${baht(i.price)}</span></a>
      <input type="number" min="1" max="${i.stock_quantity}" value="${i.quantity}" data-item="${i.cart_item_id}" data-product="${i.product_id}" aria-label="จำนวน">
      ${btn('remove', 'ลบ', i.cart_item_id, true)}</div>`).join('')}</div>
    <div class="box"><label>ที่อยู่จัดส่ง<select id="address">${addresses.map(a => `<option value="${a.id}">${esc(a.recipient_name)} ${esc(a.phone)} ${esc(a.full_address)}</option>`).join('')}</select></label>
      <p><a href="#/account">เพิ่มหรือแก้ไขที่อยู่</a></p>
      <label>คูปอง<select id="coupon"><option value="" data-percent="0">ไม่ใช้คูปอง</option>${coupons.map(c =>
        `<option value="${c.coupons_id}" data-percent="${c.discount_percent}" ${totalPrice < Number(c.min_order_amount) ? 'disabled' : ''}>${esc(c.code)} ลด ${Number(c.discount_percent)}% เมื่อซื้อครบ ${baht(c.min_order_amount)}</option>`).join('')}</select></label>
      <p id="sum"></p>${btn('order', 'สั่งซื้อ')}</div>`;
  const sum = () => {
    const off = totalPrice * $('#coupon').selectedOptions[0].dataset.percent / 100;
    $('#sum').innerHTML = `ยอดสินค้า ${baht(totalPrice)}<br>ส่วนลด ${baht(off)}<br><span class="price">ยอดชำระ ${baht(totalPrice - off)}</span>`;
  };
  $('#coupon').onchange = sum; sum();

  const update = async (itemId, productId, quantity) => {
    const { data } = await api('/cart/' + itemId, 'PATCH', { product_id: Number(productId), quantity });
    if (data?.warning) toast(data.warning);
    route();
  };
  app.querySelectorAll('[data-item]').forEach(input => input.onchange = () =>
    run(() => update(input.dataset.item, input.dataset.product, Math.max(1, Math.floor(input.value) || 1))));
  actions = {
    remove: id => update(id, 0, 0),
    order: async () => {
      if (!$('#address').value) throw new Error('กรุณาเพิ่มที่อยู่จัดส่งก่อน');
      await api('/orders', 'POST', { address_id: Number($('#address').value), coupon_id: Number($('#coupon').value) || null });
      toast('สั่งซื้อแล้ว รอชำระเงิน'); location.hash = '#/orders/pending';
    }
  };
}

const lines = items => items.map(i => `<div class="line">
  ${i.image_url ? img(i) : '<span></span>'}
  <div>${esc(i.name)}<br><small>${baht(i.price_at_purchase)} x ${i.quantity}</small></div>
  <b>${baht(i.price_at_purchase * i.quantity)}</b></div>`).join('');

function orderActions() {
  return {
    pay: async id => { await api(`/orders/${id}/pay`, 'PATCH'); toast('ชำระเงินแล้ว'); location.hash = '#/orders/completed'; },
    cancel: id => modal(`ยกเลิกคำสั่งซื้อ #${id}?`, [], 'ยกเลิกคำสั่งซื้อ', async () => {
      await api(`/orders/${id}/cancel`, 'PATCH'); toast('ยกเลิกคำสั่งซื้อแล้ว'); location.hash = '#/orders/cancelled';
    })
  };
}

async function orders(current, tab = 'pending') {
  const list = await api('/orders' + (tab === 'pending' ? '' : '/' + tab));
  if (current !== view) return;
  const tabs = [['pending', 'ที่ต้องชำระ'], ['completed', 'ชำระแล้ว'], ['cancelled', 'ยกเลิกแล้ว']];
  app.innerHTML = `<div class="tabs">${tabs.map(([k, t]) => `<a class="${k === tab ? 'on' : ''}" href="#/orders/${k}">${t}</a>`).join('')}</div>` +
    (list.map(o => `<div class="box"><b>คำสั่งซื้อ #${o.order_id}</b>${lines(o.items)}<div class="row total"><span>ยอดสุทธิ</span><span class="price">${baht(o.total_amount)}</span>
      ${tab === 'pending' ? `<a href="#/order/${o.order_id}">ดูรายละเอียด</a>${btn('cancel', 'ยกเลิก', o.order_id, true)}${btn('pay', 'ชำระเงิน', o.order_id)}` : ''}</div></div>`).join('') || empty('ยังไม่มีคำสั่งซื้อในหมวดนี้'));
  actions = orderActions();
}

async function order(current, id) {
  const o = await api('/orders/' + id);
  if (current !== view) return;
  app.innerHTML = `<div class="box"><h1>คำสั่งซื้อ #${o.order_id}</h1><p>รอชำระเงิน</p>${lines(o.items)}
    <p class="price">${baht(o.total_amount)}</p><div class="row">${btn('cancel', 'ยกเลิก', o.order_id, true)}${btn('pay', 'ชำระเงิน', o.order_id)}</div></div>`;
  actions = orderActions();
}

// ---------- คูปอง ----------
async function coupons(current) {
  const [all, mine] = await Promise.all([api('/coupon'), me() ? api('/coupon/me') : []]);
  if (current !== view) return;
  const have = new Set(mine.map(c => c.coupons_id));
  app.innerHTML = '<h1>คูปองส่วนลด</h1>' + (all.map(c => `<div class="box row"><span class="grow"><b>${esc(c.code)}</b><br>ลด ${Number(c.discount_percent)}% เมื่อซื้อครบ ${baht(c.min_order_amount)}</span>
    ${have.has(c.id) ? '<span>เก็บแล้ว</span>' : btn('claim', 'เก็บคูปอง', c.id)}</div>`).join('') || empty('ยังไม่มีคูปอง'));
  actions = {
    claim: async id => {
      if (!me()) return location.hash = '#/login';
      await api(`/coupon/${id}/claim`, 'POST'); toast('เก็บคูปองแล้ว'); route();
    }
  };
}

// ---------- 2. แทนที่ฟังก์ชัน account เดิม (บรรทัดที่ 220-261) ----------
async function account(current) {
  const [user, addresses] = await Promise.all([api('/user/me'), api('/address')]);
  if (current !== view) return;
  const avatarHtml = user.avatar_url
    ? `<img src="${esc(user.avatar_url)}" alt="${esc(user.username)}">`
    : esc(user.username.charAt(0).toUpperCase());

  app.innerHTML = `<div class="profile">
    <div class="box profile-head"><div class="avatar">${avatarHtml}</div>
      <div class="grow"><h1>${esc(user.username)}</h1><span>${esc(user.email)}</span></div>
      ${btn('avatar', 'เปลี่ยนรูปโปรไฟล์', '', true)}</div>
    <div class="box"><h2>ข้อมูลบัญชี</h2>
      ${[['username', 'ชื่อผู้ใช้', user.username], ['email', 'อีเมล', user.email], ['password', 'รหัสผ่าน', '••••••••']].map(([act, label, value]) =>
        `<div class="setting"><span class="label">${label}</span><span class="value">${esc(value)}</span>${btn(act, 'เปลี่ยน', '', true)}</div>`).join('')}</div>
    <div class="box"><div class="section-head"><h2>ที่อยู่จัดส่ง</h2>${btn('address', '+ เพิ่มที่อยู่')}</div>
      <div class="addresses">${addresses.map(a => `<div class="address"><b>${esc(a.recipient_name)}</b><span>${esc(a.phone)}</span>
        <p>${esc(a.full_address)}</p>${btn('address', 'แก้ไข', a.id, true)}</div>`).join('') || empty('ยังไม่มีที่อยู่ เพิ่มที่อยู่ก่อนสั่งซื้อ')}</div></div>
    <div class="section-head"><span></span>${btn('destroy', 'ลบบัญชี', '', true)}</div></div>`;
  const saved = msg => { toast(msg); route(); };
  actions = {
    avatar: () => {
      let cropper = null;
      dialog.innerHTML = `<form><h2>เปลี่ยนรูปโปรไฟล์</h2>
        <label>เลือกรูปภาพ (ไม่เกิน 5MB)<input id="avatar-input" type="file" accept="image/*" required></label>
        <div style="max-height:300px;margin:12px 0;overflow:hidden;display:none" id="crop-box">
          <img id="crop-preview" style="max-width:100%;display:block">
        </div>
        <button>อัปโหลดรูป</button> <button type="button" class="alt">ปิด</button></form>`;
      $('.alt', dialog).onclick = () => { if (cropper) cropper.destroy(); dialog.close(); };
      $('#avatar-input', dialog).onchange = e => {
        const file = e.target.files[0];
        if (!file) return;
        const img = $('#crop-preview', dialog);
        $('#crop-box', dialog).style.display = 'block';
        img.src = URL.createObjectURL(file);
        if (cropper) cropper.destroy();
        cropper = new Cropper(img, { aspectRatio: 1, viewMode: 1 });
      };
      $('form', dialog).onsubmit = e => {
        e.preventDefault();
        if (!cropper) return;
        const button = e.submitter; button.disabled = true;
        cropper.getCroppedCanvas({ width: 400, height: 400 }).toBlob(blob => {
          const fd = new FormData();
          fd.append('avatar', blob, 'avatar.jpg');
          run(async () => {
            await api('/user/me/avatar', 'PATCH', fd);
            cropper.destroy();
            dialog.close();
            saved('อัปเดตรูปโปรไฟล์แล้ว');
          }).finally(() => button.disabled = false);
        }, 'image/jpeg', 0.9);
      };
      dialog.showModal();
    },

    username: () => modal('เปลี่ยนชื่อผู้ใช้', [['username', 'ชื่อผู้ใช้ใหม่', 'text', user.username]], 'บันทึก', async v => {
      await api('/user/me', 'PATCH', v); saved('เปลี่ยนชื่อแล้ว เข้าสู่ระบบใหม่เพื่ออัปเดตชื่อบนเมนู');
    }),
    email: () => modal('เปลี่ยนอีเมล', [['email', 'อีเมลใหม่', 'email'], ['password', 'รหัสผ่านปัจจุบัน', 'password']], 'บันทึก', async v => {
      await api('/user/me', 'PATCH', v); saved('เปลี่ยนอีเมลแล้ว');
    }),
    password: () => modal('เปลี่ยนรหัสผ่าน', [['password', 'รหัสผ่านเดิม', 'password'], ['newpassword', 'รหัสผ่านใหม่', 'password'], ['confirm_password', 'ยืนยันรหัสผ่านใหม่', 'password']], 'บันทึก', async v => {
      await api('/user/me/password', 'PATCH', v); saved('เปลี่ยนรหัสผ่านแล้ว');
    }),
    address: id => {
      const a = addresses.find(x => String(x.id) === id) || {};
      modal(id ? 'แก้ไขที่อยู่' : 'เพิ่มที่อยู่', [['recipient_name', 'ชื่อผู้รับ', 'text', a.recipient_name], ['phone', 'เบอร์โทรศัพท์', 'tel', a.phone], ['full_address', 'ที่อยู่', 'text', a.full_address]], 'บันทึกที่อยู่', async v => {
        await api('/address' + (id ? '/' + id : ''), id ? 'PATCH' : 'POST', v); saved('บันทึกที่อยู่แล้ว');
      });
    },
    destroy: () => modal('ลบบัญชีถาวร', [['password', 'ยืนยันด้วยรหัสผ่าน', 'password']], 'ลบบัญชี', async v => {
      await api('/user/me', 'DELETE', v); logoutLocal(); toast('ลบบัญชีแล้ว'); location.hash = '#/product';
    })
  };
}


// ---------- เข้าสู่ระบบ ----------
function auth(isRegister) {
  app.innerHTML = '<div class="box narrow"></div>';
  const fields = [['username', 'ชื่อผู้ใช้'], ['password', 'รหัสผ่าน', 'password']];
  if (isRegister) fields.unshift(['email', 'อีเมล', 'email']);
  const title = isRegister ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ';
  form($('.box', app), title, fields, title, async v => {
    const data = await api('/auth/' + (isRegister ? 'register' : 'login'), 'POST', v);
    if (isRegister) { toast('สมัครแล้ว เข้าสู่ระบบได้เลย'); return location.hash = '#/login'; }
    localStorage.setItem('access', data.accesstoken);
    localStorage.setItem('refresh', data.refresh_token);
    location.hash = '#/product';
  });
}
async function logout() {
  await api('/auth/logout', 'POST', { refresh_token: localStorage.getItem('refresh') }).catch(() => {});
  logoutLocal(); location.hash = '#/product';
}

// ---------- เปลี่ยนหน้า ----------
function route() {
  const [, page = 'product', id] = location.hash.split('/');
  const current = ++view;
  observer?.disconnect(); clearInterval(slideTimer); actions = {}; dialog.close(); nav();
  if (['cart', 'orders', 'order', 'account'].includes(page) && !me()) return location.hash = '#/login';
  app.innerHTML = empty('กำลังโหลด');
  run(() => {
    if (page === 'product') return id ? product(current, id) : home(current);
    if (page === 'login' || page === 'register') return auth(page === 'register');
    if (page === 'logout') return logout();
    const pages = { cart, orders, order, coupons, account };
    return (pages[page] || home)(current, id);
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  const action = b && actions[b.dataset.act];
  if (!action) return;
  b.disabled = true;
  run(() => action(b.dataset.id)).finally(() => b.disabled = false);
});
$('#searchForm').onsubmit = e => {
  e.preventDefault();
  filter.search = $('#search').value.trim();
  if (location.hash === '#/product') route(); else location.hash = '#/product';
};
addEventListener('hashchange', route);
route();
