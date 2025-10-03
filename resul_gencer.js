(() => {
  const CONTAINER_SELECTOR =
    'cx-page-slot[position="Section2A"] eb-product-carousel .container';
  const PRODUCTS_KEY = "carousel-products";
  const FAVORITES_KEY = "carousel-favorites";
  const API_URL =
    "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";
  const carousel = {
    // Ana sayfa kontrolü
    isHome() {
      const path = location.pathname === "/";
      const layout = !!document.querySelector(
        "cx-page-layout.ebebekHomepagetemplate"
      );
      return path || layout;
    },

    // Fontunu ekleme
    injectFont() {
      if (!document.querySelector("link[data-carousel-font]")) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href =
          "https://fonts.googleapis.com/css2?family=Quicksand:wght@300..700&display=swap";
        link.setAttribute("data-carousel-font", "true");
        document.head.appendChild(link);
      }
    },

    // localStorage'tan veriyi oku
    readLocal(key) {
      return JSON.parse(localStorage.getItem(key));
    },

    // localStorage tan veriyi yaz
    writeLocal(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    },

    // Ürünleri önce localStorage’dan getir yoksa API den çekip localStorage a yaz
    async fetchProducts() {
      const localProducts = this.readLocal(PRODUCTS_KEY);
      if (localProducts) return localProducts;

      const response = await fetch(API_URL);
      const products = await response.json();
      this.writeLocal(PRODUCTS_KEY, products);
      return products;
    },

    // Carousel in ekleneceği kapsayıcı elementi bul
    getMountContainer() {
      return document.querySelector(CONTAINER_SELECTOR);
    },

    // LocalStorage'dan favorileri oku
    getFavorites() {
      const localFavorites = this.readLocal(FAVORITES_KEY);
      return Array.isArray(localFavorites) ? localFavorites.map(Number) : [];
    },

    // LocalStorage'a favorileri yaz
    setFavorites(favorites) {
      this.writeLocal(FAVORITES_KEY, favorites);
    },

    // Favori butonuna tıklandıgında favorileri güncelle
    btnFavorite(track) {
      track.addEventListener("click", (e) => {
        const btn = e.target.closest(".carousel-card-fav");
        if (!btn) return;
        const id = Number(btn.dataset.id);

        const favorites = this.getFavorites();
        const index = favorites.indexOf(id);
        if (index === -1) {
          favorites.push(id);
        } else {
          favorites.splice(index, 1);
        }
        this.setFavorites(favorites);

        btn.classList.toggle("is-active", index === -1);
        btn.setAttribute("aria-pressed", index === -1);
        btn.textContent = index === -1 ? "❤" : "♡";
      });
    },

    // Sayıya cevir
    toNumber(value) {
      typeof value === "number"
        ? value
        : Number(String(value).replace(",", ".")) || 0;
      return value;
    },

    // Fiyatı tam ve kuruş olarak iki parçaya böl
    splitPrice(price) {
      const pricee = this.toNumber(price);
      const [integer, decimal] = pricee.toFixed(2).split(".");
      return [integer, decimal];
    },

    // İndirim kontrolü
    isDiscounted(nowPrice, originalPrice) {
      return this.toNumber(nowPrice) < this.toNumber(originalPrice);
    },

    // İndirim oranını hesapla
    discountPercentage(nowPrice, originalPrice) {
      const now = this.toNumber(nowPrice);
      const original = this.toNumber(originalPrice);
      return Math.round(((original - now) / original) * 100);
    },

    // Ürün kartlarını kaydırma
    carouselArrows(track) {
      const root = track.closest(".carousel");
      const prev = root.querySelector(".carousel-btn.prev");
      const next = root.querySelector(".carousel-btn.next");
      const cards = [...track.querySelectorAll(".carousel-card")];
      if (!cards.length) return;

      const go = (element) =>
        track.scrollTo({
          left: Math.round(element.offsetLeft),
          behavior: "smooth",
        });

      const nextCard = () => {
        const sl = Math.round(track.scrollLeft);
        const target = cards.find((c) => c.offsetLeft > sl + 1);
        if (target) go(target);
      };

      const prevCard = () => {
        const sl = Math.round(track.scrollLeft);
        let target = null;
        for (let i = cards.length - 1; i >= 0; i--) {
          if (cards[i].offsetLeft < sl - 1) {
            target = cards[i];
            break;
          }
        }
        if (target) go(target);
      };

      const update = () => {
        const sl = Math.round(track.scrollLeft);
        prev.disabled = sl <= cards[0].offsetLeft;
        next.disabled = sl >= cards[cards.length - 1].offsetLeft;
      };

      prev.addEventListener("click", prevCard);
      next.addEventListener("click", nextCard);
      track.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      update();
    },

    buildCSS() {
      const css = `
.carousel{ 
position:relative;
font-family: 'Quicksand', sans-serif;
}

.carousel-title{
font-size: 24px;
font-family: 'Quicksand', sans-serif;
font-weight: 600;
color: #2b2f33;
margin-bottom: 16px;
line-height: 1.2;

}
.carousel-track{
  display:flex;
  gap:16px;
 padding:0 0 10px;
  overflow-x:auto;
  -ms-overflow-style:none;      
  scrollbar-width:none;  
}
.carousel-btn{
  position:absolute; 
  top:50%; 
  transform:translateY(-50%);
  width:40px;
  height:40px; 
   font-size:14px;
  border-radius:50%;
  display:flex; 
  align-items:center; 
  justify-content:center;
  border:1px solid #f2f5f7; 
  background:#fff; 
  color:#111;
  box-shadow: 0 6px 2px 0 #b0b0b003, 0 2px 9px 0 #b0b0b014, 0 2px 4px 0 #b0b0b024, 0 0 1px 0 #b0b0b03d, 0 0 1px 0 #b0b0b047;
  cursor:pointer;
  z-index:40;
}
.carousel-btn.prev{ left:-65px; }
.carousel-btn.next{ right:-65px; }

.carousel-card{
  flex: 0 0 calc((100% - (5 - 1) * 16px) / 5);
  display:flex;
  min-width: 0;
  flex-direction:column;
  overflow:hidden;
  padding:12px;
  border:1px solid #f2f5f7;
  border-radius:8px;
  background:#fff;
  text-decoration:none;
  color:inherit;
  cursor:pointer;
  box-shadow:none;
  position: relative; 
  transition:border-color .18s ease;
}

.carousel-card:hover{
  border-color:#ced0d2; 
  background:#fff;
  box-shadow:none;
}

.carousel-card-media{
  height:210px;
  display:flex;
  align-items:center;
  justify-content:center;
  position:relative;
  margin-bottom:10px;
}
.carousel-card-img{
  max-width:100%;
  max-height:100%;
  object-fit:contain;
  display:block;
}

.carousel-card-fav{
  z-index:30;
  position:absolute;
  top:-8px; right:3px;
  text-align:center;
  font-size:30px;
  border:none;
  background:#fff;
  color:#b0b0b0;
  cursor:pointer;
}
.carousel-card-fav.is-active { 
top:-4px; right:3px;
font-size:20px;
color:#ff8a00; 
}

.carousel-card-fav:hover{
  color:#ff8a00;
  border-color:#ff8a00;
}

.carousel-card-title{
     font-size: 12px;
    color: #2b2f33;
    font-weight: 500;
    text-overflow: ellipsis;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    margin-bottom: 10px;
    font-family: 'Quicksand', sans-serif;
}
.carousel-card_link{ 
position:absolute; 
inset:0; 
z-index:1; 
}


.carousel-card-rating{
  font-size:15px;
}
.carousel-card-stars{
  color:#ff8a00;
  letter-spacing:2px;
}
.carousel-card-count{
  margin-left:6px;
  font-size:10px;
  color: #a2b1bc;
  letter-spacing:0;
}

.carousel-card-footer{
  margin-top:30px;
  display:flex;
  justify-content:space-between;
  align-items:center;
}

.carousel-card-price{
display:flex;
flex-direction:column;
}

.carousel-card-price-original{
  display:flex;
  align-items:flex-end;
}
.carousel-card-price-original-integer{
 color:#2b2f33;
  font-size:20px;
  font-weight:700;
   line-height:normal;
}
.carousel-card-price-original-decimal{
  color:#2b2f33;
  font-size:14px;
   font-weight:700;
}
.carousel-card-price-now{
   display:flex;
    align-items:flex-end;
}
.carousel-card-price-now-integer{
  color:#00a365;
  font-size:20px;
  font-weight:700;
   line-height:normal;
  }
.carousel-card-price-now-decimal{
   color:#00a365;
  font-size:14px;
  font-weight:700;
  }

.carousel-card-price-discount{
  display: flex;
  align-items: flex-end;  
  gap: 8px;
}
.carousel-card-price-discount-percent{
  display:flex;
  align-items:center;
  justify-content:center;
   position: static;
  background:#00a365;
  width:30px;
  height:20px;
  border-radius:16px;
  color:#fff;
  font-size:10px;
  font-weight:700;
   transform: translateY(3px); 
}
.carousel-card-price-old{
   position: static;
  color: #a2b1bc;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  }

.carousel-card-add{
  z-index:30;
  width:40px; height:40px;
  border:1px solid #f2f5f7;
  border-radius:50%;
  background:#fff;
  color:#0091d5;
  font-size:24px;
  line-height:30px;
  text-align:center;
  cursor:pointer;
}
.carousel-card-add:hover{
  color:#fff;
  background:#0091d5;
}


@media (max-width:1440px){
  .carousel-card{ flex-basis:calc((100% - 3*16px) / 4); }
}
@media (max-width:1024px){
  .carousel-card{ flex-basis:calc((100% - 2*16px) / 3); }
}
@media (max-width:768px){
  .carousel-title{ font-size:18px; }
  .carousel-card{ flex-basis:calc((100% - 1*16px) / 2); }
  .carousel-card-media{ height:180px; }
}
@media (max-width:480px){
  .carousel-card{ flex-basis:84vw; }
  .carousel-track{ padding:0; }
}`;
      const style = document.createElement("style");
      style.className = "carousel-style";
      style.textContent = css;
      document.head.appendChild(style);
    },

    buildHTML(mountEl) {
      const html = `
    <div class="carousel">
      <h2 class="carousel-title">Beğenebileceğinizi düşündüklerimiz</h2>
       <button class="carousel-btn prev" aria-label="Önceki">🡨</button>
      <button class="carousel-btn next" aria-label="Sonraki">🡪</button>
      <div class="carousel-track" id="carousel-track"></div>
    </div>
  `;

      mountEl.insertAdjacentHTML("afterbegin", html);
      return mountEl.querySelector("#carousel-track");
    },

    buildProductCard(products, track) {
      const favorites = this.getFavorites();
      let html = "";
      products.forEach((p) => {
        const brand = p.brand || "";
        const name = p.name || "";
        const url = p.url || "";
        const img = p.img || "";
        const originalPrice = p.original_price || 0;
        const nowPrice = p.price || 0;
        const isDiscounted = this.isDiscounted(nowPrice, originalPrice);
        const discount =
          isDiscounted && this.discountPercentage(nowPrice, originalPrice);
        const [integer, decimal] = isDiscounted
          ? this.splitPrice(nowPrice)
          : this.splitPrice(originalPrice);
        const isFav = favorites.includes(p.id);

        const priceHtml = !isDiscounted
          ? `<div class="">
          <span class="carousel-card-price-original-integer">${integer}</span>
          <span class="carousel-card-price-original-decimal">,${decimal} TL</span>
          </div> `
          : `<div class="carousel-card-price-discount"> 
             <span class="carousel-card-price-old">${originalPrice} TL</span>
             <div class="carousel-card-price-discount-percent">%${discount}</div>
             </div>
             <div class="carousel-card-price-now">
          <span class="carousel-card-price-now-integer">${integer}</span>
          <span class="carousel-card-price-now-decimal">,${decimal} TL</span>
          </div> `;

        const card = `
                <div class="carousel-card">
            <div class="carousel-card-media">
                <img class="carousel-card-img" src="${img}" alt="${name}" loading="lazy">
                <button class="carousel-card-fav  ${
                  isFav && "is-active"
                }"type="button" data-id="${p.id}"> ${
          isFav ? "❤" : "♡"
        }</button>  
            </div>
            <div class="carousel-card_body">
                <h2 class="carousel-card-title">
                <b>${brand}-</b>
                <span class="carousel-card_name">${name}</span>
                </h2>
                <div class="carousel-card-rating">
                <span class="carousel-card-stars">★★★★★</span>
                <span class="carousel-card-count">(1)</span>
                </div>
            </div>
            <div class="carousel-card-footer">
                <div class="carousel-card-price">
                ${priceHtml}
                </div>
                <button class="carousel-card-add" type="button" aria-label="Sepete ekle">+</button>
            </div>
            <a class="carousel-card_link" href="${url}" target="_blank" rel="noopener" aria-label="${name}"></a>
            </div>
    `;
        html += card;
      });

      track.insertAdjacentHTML("beforeend", html);
    },
  };

  const init = async () => {
    if (!carousel.isHome()) {
      console.log("wrong page");
      return;
    }

    const mount = carousel.getMountContainer();
    if (!mount) return;

    carousel.injectFont();
    carousel.buildCSS();
    const track = carousel.buildHTML(mount);

    const products = await carousel.fetchProducts();
    carousel.buildProductCard(products, track);
    carousel.btnFavorite(track);
    carousel.carouselArrows(track);
  };
  init();
})();
