// ano do rodapé (só se existir o elemento)
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Smooth scroll...
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', e=>{
    const id=a.getAttribute('href');
    if(id.length>1){
      e.preventDefault();
      const el=document.querySelector(id);
      if(el){ window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior:'smooth'}); }
    }
  })
});
/* =================== Carrinho =================== */
const cartModal   = document.getElementById('cartModal');
const cartListEl  = document.getElementById('cartList');
const cartTotalEl = document.getElementById('cartTotal');
const paySelect   = document.getElementById('cartPayment');
const btnClose    = document.querySelector('[data-cart-close]');
const btnCont     = document.getElementById('cartContinue');
const btnPay      = document.getElementById('cartCheckout');

let CART = []; // [{id,title,price,qty,img,desc}]

function money(n){
return n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
}
function openCart(){ cartModal.classList.add('open'); cartModal.setAttribute('aria-hidden','false'); }
function closeCart(){ cartModal.classList.remove('open'); cartModal.setAttribute('aria-hidden','true'); }

function addToCart(data){
const key = data.title + '|' + data.price;
const found = CART.find(i => i.id === key);
if(found){ found.qty += 1; }
else{
  CART.push({ id:key, title:data.title, price:parseFloat(data.price), qty:1, img:data.img, desc:data.desc || '' });
}
renderCart();
openCart();
}

function removeItem(id){
CART = CART.filter(i => i.id !== id);
renderCart();
}
function changeQty(id, delta){
const it = CART.find(i => i.id === id);
if(!it) return;
it.qty = Math.max(1, it.qty + delta);
renderCart();
}
function total(){
return CART.reduce((s,i)=> s + i.price * i.qty, 0);
}

function renderCart(){
if(CART.length === 0){
  cartListEl.innerHTML = `<div class="muted" style="padding:14px 4px;">Seu carrinho está vazio.</div>`;
}else{
  cartListEl.innerHTML = CART.map(i => `
    <div class="cart-item" data-id="${i.id}">
      <div class="cart-thumb" style="background-image:url('${i.img}')"></div>

      <div class="cart-info">
        <h4>${i.title}</h4>
        <p class="cart-desc">${i.desc || ''}</p>
        <div class="cart-remove" data-remove>
          <span>🗑</span> Remover
        </div>
      </div>

      <div class="cart-qty">
        <div>Quant.</div>
        <div class="qty-ctrl">
          <button class="qty-btn" data-dec>-</button>
          <span class="qty-val">${i.qty}</span>
          <button class="qty-btn" data-inc>+</button>
        </div>
      </div>

      <div class="cart-price">
        <small>Preço à vista no PIX:</small>
        <strong>${money(i.price)}</strong>
      </div>
    </div>
  `).join('');
}

// Atualiza total
cartTotalEl.textContent = money(total());

// Atualiza contador da sacola
updateBagBadge();
}


/* Eventos delegados dentro da lista */
cartListEl.addEventListener('click', (e)=>{
const row = e.target.closest('.cart-item');
if(!row) return;
const id = row.getAttribute('data-id');

if(e.target.matches('[data-inc]')) changeQty(id, +1);
if(e.target.matches('[data-dec]')) changeQty(id, -1);
if(e.target.closest('[data-remove]')) removeItem(id);
});

/* Abrir/fechar */
btnClose.addEventListener('click', closeCart);
btnCont.addEventListener('click', closeCart);
cartModal.addEventListener('click', e => { if(e.target === cartModal) closeCart(); });
window.addEventListener('keydown', e => { if(e.key === 'Escape' && cartModal.classList.contains('open')) closeCart(); });

/* Pagar total (placeholder) */
btnPay.addEventListener('click', ()=>{
// aqui você integra seu checkout
alert(`Pagamento (${paySelect.value}) - Total: ${cartTotalEl.textContent}`);
});

/* Botões "Adicionar ao carrinho" */
document.querySelectorAll('[data-add]').forEach(btn=>{
btn.addEventListener('click', ()=>{
  const data = {
    title: btn.dataset.title || btn.closest('.card')?.querySelector('h3')?.textContent?.trim() || 'Produto',
    price: btn.dataset.price || '0',
    img:   btn.dataset.img   || '',
    desc:  btn.dataset.desc  || ''
  };
  // pulso na sacola (animação já existente)
  const bag = document.querySelector('.i.bag');
  if(bag){
    bag.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:360});
  }
  addToCart(data);
  // feedback no botão (mantive seu comportamento)
  const old = btn.textContent;
  btn.textContent = 'Adicionado ✓';
  setTimeout(()=> btn.textContent = old, 1200);
});
});

// ===== Modal de Login =====
const userBtn   = document.querySelector('.i.user');
const modal     = document.getElementById('loginModal');
const closeBtn  = modal.querySelector('[data-login-close]');

function openLogin(){
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  const first = modal.querySelector('.input-lg');
  first && first.focus();
}
function closeLogin(){
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

userBtn && userBtn.addEventListener('click', openLogin);
closeBtn && closeBtn.addEventListener('click', closeLogin);

modal.addEventListener('click', (e)=>{ if(e.target === modal) closeLogin(); });
window.addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && modal.classList.contains('open')) closeLogin(); });

function updateBagBadge(){
const badge = document.getElementById('bagBadge');
if(!badge) return;
const totalQty = CART.reduce((s,i)=> s + i.qty, 0);
if(totalQty > 0){
  badge.textContent = totalQty;
  badge.hidden = false;
  // animação sutil ao atualizar
  badge.animate(
    [{transform:'scale(0.9)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],
    {duration:260, easing:'ease-out'}
  );
}else{
  badge.hidden = true;
}
}
/* ===== Abrir modal do Carrinho ===== */
const bagBtn = document.querySelector('.i.bag');

if(bagBtn){
bagBtn.addEventListener('click', ()=>{
  if(CART.length === 0){
    cartListEl.innerHTML = `<div class="muted" style="padding:14px 4px;">Seu carrinho está vazio.</div>`;
  }
  openCart();
});
}