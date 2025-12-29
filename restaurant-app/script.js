const menu = [
  // MAIN COURSE
  { id: 1, name: "Chicken Dum Biryani", price: 250, type: "main" },
  { id: 2, name: "Mutton Dum Biryani", price: 320, type: "main" },
  { id: 3, name: "Paneer Biryani", price: 220, type: "main" },
  { id: 4, name: "Veg Biryani", price: 200, type: "main" },
  { id: 5, name: "Egg Biryani", price: 190, type: "main" },

  // STARTERS
  { id: 6, name: "Chicken 65", price: 180, type: "starter" },
  { id: 7, name: "Chilli Chicken", price: 190, type: "starter" },
  { id: 8, name: "Gobi Manchurian", price: 140, type: "starter" },
  { id: 9, name: "Paneer Tikka", price: 200, type: "starter" },

  // BEVERAGES
  { id: 10, name: "Irani Chai", price: 40, type: "beverage" },
  { id: 11, name: "Masala Chai", price: 30, type: "beverage" },
  { id: 12, name: "Butter Milk", price: 30, type: "beverage" },

  // MOCKTAILS
  { id: 13, name: "Virgin Mojito", price: 120, type: "mocktail" },
  { id: 14, name: "Blue Lagoon", price: 130, type: "mocktail" },
  { id: 15, name: "Mint Lime Soda", price: 90, type: "mocktail" },

  // DESSERTS
  { id: 16, name: "Vanilla Ice Cream", price: 90, type: "dessert" },
  { id: 17, name: "Chocolate Ice Cream", price: 100, type: "dessert" },
  { id: 18, name: "Double Ka Meetha", price: 120, type: "dessert" },
  { id: 19, name: "Qubani Ka Meetha", price: 140, type: "dessert" }
];

const tables = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1,
  name: `Table ${i + 1}`,
  orders: []
}));



let selectedTable = null;
let draggedItemId = null;


function renderTables(list) {
  tableList.innerHTML = "";

  list.forEach(table => {
    const total = table.orders.reduce((s,o)=>s+o.price*o.qty,0);
    const count = table.orders.reduce((s,o)=>s+o.qty,0);

    const div = document.createElement("div");
    div.className = "card";
    if (count > 0) div.classList.add("occupied");
    div.innerHTML = `
      <strong>${table.name}</strong>
      <div class="summary">${count} items • ₹${total}</div>
    `;

    div.onclick = () => openOrderModal(table);
    div.ondragover = e => e.preventDefault();
    div.ondrop = () => addItem(draggedItemId, table);

    tableList.appendChild(div);
  });
}


function renderMenu(list) {
  menuList.innerHTML = "";

  list.forEach(item => {
    const div = document.createElement("div");
    div.className = "card menu-card";
    div.draggable = true;
    div.ondragstart = () => draggedItemId = item.id;

    div.innerHTML = `
      <span>${item.name}</span>
      <span class="price">₹${item.price}</span>
    `;

    menuList.appendChild(div);
  });
}

renderTables(tables);
renderMenu(menu);


function openOrderModal(table) {
  selectedTable = table;


  document.querySelectorAll(".tables .card")
    .forEach(c => c.classList.remove("active"));


  const cards = document.querySelectorAll(".tables .card");
  cards.forEach(card => {
    if (card.querySelector("strong").innerText === table.name) {
      card.classList.add("active");
    }
  });

  orderModal.style.display = "block";
  orderTableTitle.innerText = table.name;
  renderOrderDetails();
}


function renderOrderDetails() {
  orderDetails.innerHTML = "";

  if (!selectedTable.orders.length) {
    orderDetails.innerHTML = "<p class='empty'>No items ordered</p>";
    return;
  }

  let total = 0;

  selectedTable.orders.forEach(item => {
    total += item.price * item.qty;
    orderDetails.innerHTML += `
      <div class="order-row">
        <span>${item.name}</span>
        <div class="qty-controls">
          <button onclick="changeQty(${item.id},-1)">−</button>
          ${item.qty}
          <button onclick="changeQty(${item.id},1)">+</button>
        </div>
        <span class="price">₹${item.price * item.qty}</span>
      </div>
    `;
  });

  orderDetails.innerHTML += `<div class="order-total">Total ₹${total}</div>`;
}

function changeQty(id, delta) {
  const item = selectedTable.orders.find(o=>o.id===id);
  item.qty += delta;
  if (item.qty === 0)
    selectedTable.orders = selectedTable.orders.filter(o=>o.id!==id);
  renderOrderDetails();
  renderTables(tables);
}

function closeOrderModal() {
  orderModal.style.display = "none";
}


function openInvoice() {
  closeOrderModal();
  invoiceModal.style.display = "block";
  invoiceTableTitle.innerText = selectedTable.name;

  invoiceDetails.innerHTML = "";
  let total = 0;

  selectedTable.orders.forEach((item, i) => {
    total += item.price * item.qty;
    invoiceDetails.innerHTML += `
      <div class="invoice-row">
        <span>${i+1}</span>
        <span>${item.name}</span>
        <span>${item.qty}</span>
        <span>₹${item.price * item.qty}</span>
      </div>
    `;
  });

  invoiceTotal.innerText = `Total Amount : ₹${total}`;
}

function closeSession() {
  selectedTable.orders = [];
  invoiceModal.style.display = "none";
  renderTables(tables);
}


function addItem(id, table = selectedTable) {
  if (!table) return alert("Select table first");
  const item = menu.find(m=>m.id===id);
  const existing = table.orders.find(o=>o.id===id);
  existing ? existing.qty++ : table.orders.push({...item, qty:1});
  renderTables(tables);
}


menuSearch.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);

function applyFilters() {
  renderMenu(menu.filter(item =>
    (categoryFilter.value === "all" || item.type === categoryFilter.value) &&
    item.name.toLowerCase().includes(menuSearch.value.toLowerCase())
  ));
}

tableSearch.addEventListener("input", e =>
  renderTables(tables.filter(t =>
    t.name.toLowerCase().includes(e.target.value.toLowerCase())
  ))
);
