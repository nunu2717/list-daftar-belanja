"use strict";

/* =========================================================
   KONFIGURASI STORAGE
   ========================================================= */
const STORAGE_KEY = "shopping-list-items";

/* =========================================================
   AMBIL ELEMEN DOM
   ========================================================= */
const shoppingForm = document.getElementById("shoppingForm");
const inputName = document.getElementById("inputName");
const inputQty = document.getElementById("inputQty");
const selectUnit = document.getElementById("selectUnit");
const currentDate = document.getElementById("currentDate");
const shoppingList = document.getElementById("shoppingList");
const emptyState = document.getElementById("emptyState");

/* =========================================================
   STATE (sumber data tunggal)
   ========================================================= */
let items = [];

/* =========================================================
   LOCAL STORAGE
   ========================================================= */
function saveItems() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error("Gagal menyimpan ke localStorage:", err);
  }
}

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      items = [];
      return;
    }
    const parsed = JSON.parse(raw);
    items = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Gagal memuat dari localStorage:", err);
    items = [];
  }
}

/* =========================================================
   UTIL
   ========================================================= */
function updateEmptyState() {
  emptyState.hidden = items.length !== 0;
}

function generateId() {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function renderDate() {
  const now = new Date();
  const formatted = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  currentDate.textContent = formatted;
}

/* =========================================================
   RENDER SATU ITEM
   ========================================================= */
function createElementList(item) {
  const li = document.createElement("li");
  li.className = "list-item";
  li.dataset.id = item.id;

  const checkbox = document.createElement("input");
  checkbox.className = "check-item";
  checkbox.type = "checkbox";
  checkbox.id = item.id;
  checkbox.checked = Boolean(item.checked);

  const label = document.createElement("label");
  label.className = "name-item";
  label.htmlFor = item.id;
  label.textContent = item.name;

  const qtySpan = document.createElement("span");
  qtySpan.className = "qty-item";
  qtySpan.textContent = item.qty;

  const unitSpan = document.createElement("span");
  unitSpan.className = "unit-item";
  unitSpan.textContent = item.unit;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-item";
  deleteButton.setAttribute("aria-label", `hapus ${item.name}`);
  deleteButton.textContent = "×";

  li.append(checkbox, label, qtySpan, unitSpan, deleteButton);
  return li;
}

function renderAllItems() {
  shoppingList.innerHTML = "";
  items.forEach((item) => {
    shoppingList.appendChild(createElementList(item));
  });
  updateEmptyState();
}

/* =========================================================
   VALIDASI
   ========================================================= */
function isValidInput(name, qty) {
  const qtyNumber = Number(qty);
  return (
    name !== "" && qty !== "" && Number.isFinite(qtyNumber) && qtyNumber >= 1
  );
}

/* =========================================================
   TAMBAH ITEM
   ========================================================= */
shoppingForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = inputName.value.trim();
  const qty = inputQty.value.trim();
  const unit = selectUnit.value;

  if (!isValidInput(name, qty)) {
    alert("nama barang dan jumlah wajib di isi (jumlah min 1)");
    return;
  }

  const newItem = {
    id: generateId(),
    name,
    qty: Number(qty),
    unit,
    checked: false,
  };

  items.push(newItem);
  saveItems();

  shoppingList.appendChild(createElementList(newItem));
  updateEmptyState();

  shoppingForm.reset();
  inputName.focus();
});

/* =========================================================
   HAPUS ITEM
   ========================================================= */
shoppingList.addEventListener("click", function (e) {
  const deleteBtn = e.target.closest(".delete-item");
  if (!deleteBtn) return;

  const listItem = deleteBtn.closest(".list-item");
  if (!listItem) return;

  const id = listItem.dataset.id;
  items = items.filter((item) => item.id !== id);
  saveItems();

  listItem.remove();
  updateEmptyState();
});

/* =========================================================
   TOGGLE CHECKBOX (status dicentang disimpan)
   ========================================================= */
shoppingList.addEventListener("change", function (e) {
  const checkbox = e.target.closest(".check-item");
  if (!checkbox) return;

  const listItem = checkbox.closest(".list-item");
  if (!listItem) return;

  const target = items.find((item) => item.id === listItem.dataset.id);
  if (target) {
    target.checked = checkbox.checked;
    saveItems();
  }
});

/* =========================================================
   INIT
   ========================================================= */
renderDate();
loadItems();
renderAllItems();
