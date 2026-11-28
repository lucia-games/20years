'use strict';
const byId = id => document.getElementById(id);
const sweets = window.SWEETS;
const storageKey = 'sweet-november-anniversary-open-v1';
const visited = new Set();
const redeemed = new Set();
const couponKey = i => 'sweet-november-coupon-used-' + (i + 1);
function couponUsed(i) {
  if (!sweets[i].coupon) return false;
  try {
    if (localStorage.getItem(couponKey(i)) === '1') redeemed.add(i);
  } catch {}
  return redeemed.has(i);
}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) saved.forEach(i => {
    if (Number.isInteger(i) && i >= 0 && i < sweets.length) visited.add(i);
  });
} catch { /* Progress still works for the current visit. */ }

function make(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}
const surprise = byId('surprise');
const viewer = byId('viewer');
function setZoom(large) {
  byId('pan').classList.toggle('large', large);
  byId('zoom').textContent = large ? 'Показать целиком' : 'Увеличить ещё';
  byId('pan').scrollTo(0, 0);
}
function inspectImage(block) {
  byId('full').src = block.src;
  byId('full').alt = block.label;
  setZoom(false);
  viewer.showModal();
  byId('zoom').focus();
}
function photoGallery(slides) {
  const gallery = make('div','note-gallery');
  const frame = make('div');
  const controls = make('div','gallery-arrows');
  const prev = make('button','reading','←');
  const next = make('button','reading','→');
  prev.setAttribute('aria-label','Предыдущая фотография');
  next.setAttribute('aria-label','Следующая фотография');
  let index = 0;
  function show(offset) {
    index = (index + offset + slides.length) % slides.length;
    frame.replaceChildren(renderBlock({type:'image',...slides[index]}));
  }
  prev.onclick = () => show(-1);
  next.onclick = () => show(1);
  controls.append(prev,next);
  gallery.append(frame,controls);
  show(0);
  return gallery;
}
let commaPosition = null;
function commaGame(phrase) {
  const game = make('div','comma-game');
  const line = make('div','comma-line');
  const range = make('input','comma-range');
  range.type = 'range';
  range.min = 0;
  range.max = phrase.length;
  range.value = commaPosition ?? 0;
  range.setAttribute('aria-label','Место запятой');
  function draw() {
    line.replaceChildren();
    for (let i = 0; i <= phrase.length; i++) {
      if (i === commaPosition) line.append(make('b','inserted-comma',','));
      if (i === phrase.length) break;
      const letter = make('span','',phrase[i]);
      letter.onclick = event => {
        const box = letter.getBoundingClientRect();
        select(i + (event.clientX >= box.left + box.width / 2 ? 1 : 0));
      };
      line.append(letter);
    }
    range.setAttribute('aria-valuetext',line.textContent);
  }
  function select(position) {
    commaPosition = position;
    range.value = position;
    draw();
  }
  range.oninput = () => select(Number(range.value));
  range.onclick = () => select(Number(range.value));
  draw();
  game.append(line,range);
  return game;
}
function renderBlock(block) {
  if (block.type === 'gallery') return photoGallery(block.slides);
  if (block.type === 'comma') return commaGame(block.text);
  if (block.type === 'image') {
    const button = make('button','picture');
    button.setAttribute('aria-label','Увеличить · ' + block.label);
    const photo = make('img');
    photo.src = block.src;
    photo.alt = block.label;
    button.append(photo);
    button.onclick = () => inspectImage(block);
    return button;
  }
  if (block.type === 'letter') {
    const wrap = make('div');
    const resize = make('button','reading','Увеличить текст');
    const letter = make('div','letter',block.text);
    resize.setAttribute('aria-pressed','false');
    resize.onclick = () => {
      const large = letter.classList.toggle('bigtype');
      resize.setAttribute('aria-pressed',String(large));
      resize.textContent = large ? 'Обычный размер' : 'Увеличить текст';
    };
    wrap.append(resize, letter);
    return wrap;
  }
  if (block.type === 'link') {
    if (/\.(jpg|jpeg|png)$/i.test(block.src)) {
      const button = make('button','reading',block.label);
      button.onclick = () => inspectImage(block);
      return button;
    }
    const link = make('a','outlink',block.label);
    link.href = block.src;
    link.rel = 'noopener noreferrer';
    link.target = '_blank';
    return link;
  }
  if (block.type === 'list') {
    const list = make('ol');
    block.items.forEach(item => list.append(make('li','',item)));
    return list;
  }
  return make('p','',block.text);
}

const candyDescriptions = [
  'красная в зелёных завязках', 'в зелёную полоску', 'розовая с бантиком',
  'шоколадная в белую полоску', 'в золотой фольге', 'в сиреневом фантике',
  'красное сердечко', 'мятный треугольник', 'жёлтая с розовым бантом',
  'шоколадная с орешками', 'полосатая шоколадная трубочка', 'золотистый квадратик',
  'кремовая с ягодами', 'зелёная в горошек', 'шоколадная с розовой лентой',
  'красная в горошек', 'шоколадная с завитком', 'жёлтая в розовую полоску',
  'красная с зелёным бантом', 'шоколадная с фисташками'
];
function paintCandy(button,i) {
  if (couponUsed(i)) {
    visited.add(i);
    button.disabled = true;
    button.setAttribute('aria-label',sweets[i].title + ' · купон использован');
    button.title = 'Купон использован';
    button.replaceChildren(make('span','wrapper spent','✓'));
    return;
  }
  const opened = visited.has(i);
  const label = opened ? 'Развёрнутая конфета · ' + sweets[i].title : 'Открыть конфету · ' + candyDescriptions[i];
  button.setAttribute('aria-label', label);
  if (opened) {
    const wrapper = make('span','wrapper','♡');
    wrapper.setAttribute('aria-hidden','true');
    button.replaceChildren(wrapper);
  } else {
    const art = make('img');
    art.alt = '';
    art.src = 'Оформление/конфета-' + (i+1) + '.webp';
    button.replaceChildren(art);
  }
}
function openSweet(i,button) {
  if (couponUsed(i)) { paintCandy(button,i); return; }
  surprise.dataset.index = i;
  byId('coupon-status').textContent = '';
  byId('sweet-title').textContent = sweets[i].title;
  byId('sweet-title').classList.toggle('visually-hidden',sweets[i].blocks.some(b=>b.type==='comma'));
  byId('blocks').replaceChildren(...sweets[i].blocks.map(renderBlock));
  if (sweets[i].coupon) {
    const use = make('button','action redeem','Использовать купон');
    use.onclick = () => {
      redeemed.add(i);
      try { localStorage.setItem(couponKey(i),'1'); } catch {}
      surprise.close();
      paintCandy(button,i);
      byId('coupon-status').textContent = 'Купон использован · ' + sweets[i].title;
      byId('shut').focus({preventScroll:true});
    };
    byId('blocks').append(use);
  }
  visited.add(i);
  try { localStorage.setItem(storageKey,JSON.stringify([...visited])); } catch {}
  paintCandy(button,i);
  byId('count').textContent = 'Открыто ' + visited.size + ' из ' + sweets.length;
  surprise.showModal();
  surprise.scrollTop = 0;
  byId('close').focus({preventScroll:true});
}
sweets.forEach((_,i) => {
  const button = make('button','candy');
  paintCandy(button,i);
  button.onclick = () => openSweet(i,button);
  byId('candies').append(button);
});
window.addEventListener('storage',event => {
  const i = sweets.findIndex((s,index)=>s.coupon && couponKey(index) === event.key);
  if (i < 0 || event.newValue !== '1') return;
  if (surprise.open && Number(surprise.dataset.index) === i) surprise.close();
  paintCandy(byId('candies').children[i],i);
  byId('count').textContent = 'Открыто ' + visited.size + ' из ' + sweets.length;
});
function openBox() {
  byId('closed').hidden = true;
  byId('opened').hidden = false;
  byId('count').textContent = 'Открыто ' + visited.size + ' из ' + sweets.length;
  byId('greeting').focus({preventScroll:true});
  window.scrollTo(0,0);
}
byId('open').onclick = byId('lid').onclick = openBox;
byId('shut').onclick = () => {
  byId('opened').hidden = true;
  byId('closed').hidden = false;
  byId('lid').focus({preventScroll:true});
  window.scrollTo(0,0);
};
byId('back').onclick = byId('close').onclick = () => surprise.close();
byId('unzoom').onclick = () => viewer.close();
byId('zoom').onclick = byId('full').onclick = () => setZoom(!byId('pan').classList.contains('large'));
for (const dialog of [surprise,viewer]) {
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
