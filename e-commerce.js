let productList = [];
let showList = [];
let cartItems = [];

const productDiv = document.querySelector("#productsList");
const cartDiv = document.querySelector("#cartList");
const searchBox = document.querySelector("#searchInput");
const categoryBox = document.querySelector("#categorySelect");
const cartCountText = document.querySelector("#cartcount");
const TotalText = document.querySelector("#totalPrice");
const loadingText = document.querySelector("#loadingText");

async function LoadProducts() {
  try {
    const response = await fetch("https://fakestoreapi.com/products");

    if (!response.ok) {
      throw new Error("API failed");
    }

    const data = await response.json();

    loadingText.style.display = "none";
    document.querySelector(".cart-section").style.display = "block";
    productList = data;
    showList = data;

    showProducts(showList);
    updateCart();
  } catch (error) {
    loadingText.innerText = "Failed to load data";
    console.error(error);
  }
}

LoadProducts();

function showProducts(list) {
  productDiv.innerHTML = "";

  if (list.length === 0) {
    productDiv.innerHTML = `
            <div class="empty">
                 No products found<br>
            </div>
        `;
    return;
  }

  list.forEach((item) => {
    let box = document.createElement("div");
    box.className = "card";

    box.innerHTML = `
        <img src="${item.image}">
        <h4>${item.title.slice(0, 50)}</h4>
        <p>${item.category}</p>
        <p class="price">$${item.price}</p>
        <p><i class="fa fa-star"></i> ${item.rating.rate}</p>
        <button onclick="addCart(${item.id})">Add to Cart</button>
        `;
    productDiv.appendChild(box);
  });
}

function showFilter() {
  const text = searchBox.value.toLowerCase();
  const category = categoryBox.value;

  showList = productList.filter(
    (p) =>
      (p.title.toLowerCase().includes(text) ||
        p.category.toLowerCase().includes(text)) &&
      (category === "all" || p.category === category),
  );

  showProducts(showList);
}

searchBox.addEventListener("input", showFilter);
categoryBox.addEventListener("change", showFilter);

document.querySelector("#btnLow").onclick = () => {
  showList.sort((a, b) => a.price - b.price);
  showProducts(showList);
};

document.querySelector("#btnHigh").onclick = () => {
  showList.sort((a, b) => b.price - a.price);
  showProducts(showList);
};

function addCart(id) {
  let product = productList.find((p) => p.id === id);
  let found = cartItems.find((c) => c.id === id);

  if (found) {
    found.qty++;
  } else {
    cartItems.push({ ...product, qty: 1 });
  }

  updateCart();
  showPopUp(" Added to cart");
}

function updateCart() {
  cartDiv.innerHTML = "";

  if (cartItems.length === 0) {
    cartDiv.innerHTML = `
        <div class="empty"><i class="fa fa-shopping-cart"></i> Your cart is empty</div>`;
    TotalText.innerHTML = "";
    cartCountText.innerText = "0";
    return;
  }

  cartItems.forEach((item) => {
    let box = document.createElement("div");
    box.className = "cart-item";

    box.innerHTML = `
        <div class="cart-left">
            <img src="${item.image}">
            <div>
                <div>${item.title.slice(0, 25)}</div>
                <div class="cart-price">$${item.price}</div>
                <div>
                    <span class="qty-btn" onclick="changeQty(${item.id}, -1)">-</span>
                    ${item.qty}
                    <span class="qty-btn" onclick="changeQty(${item.id}, 1)">+</span>
                </div>
            </div>
        </div>

        <div>
            $${(item.price * item.qty).toFixed(2)}
            <button onclick="deletecart(${item.id})"><i class="fa fa-trash"></i></button>
        </div>
        `;

    cartDiv.appendChild(box);
  });

  updateSummary();
}

function updateSummary() {
  let total = 0;
  let count = 0;
  cartItems.forEach((c) => {
    total += c.price * c.qty;
    count += c.qty;
  });
  TotalText.innerText = "Total: $" + total.toFixed(2);
  cartCountText.innerText = count;
}

function changeQty(id, value) {
  let item = cartItems.find((i) => i.id === id);

  if (!item) return;

  item.qty += value;

  if (item.qty <= 0) {
    cartItems = cartItems.filter((i) => i.id !== id);
  }

  updateCart();
}

function deletecart(id) {
  cartItems = cartItems.filter((item) => item.id !== id);
  updateCart();
}

function showPopUp(message) {
  const popUp = document.querySelector("#popUp");
  popUp.innerText = message;
  popUp.classList.add("show");

  setTimeout(() => {
    popUp.classList.remove("show");
  }, 2000);
}
