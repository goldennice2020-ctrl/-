const STORAGE_KEYS = {
  selectedColor: "sock-shop:selected-color",
  currentOrder: "sock-shop:current-order",
  savedAddress: "sock-shop:saved-address",
};

const PRODUCT_NAME = "通用基础袜";
const UNIT_PRICE = 15;
const QUANTITY_LABEL = "5 双";

const COLOR_MAP = {
  black: {
    label: "黑",
    note: "黑色，像默认答案一样稳妥。",
  },
  white: {
    label: "白",
    note: "白色，更轻一点，也更清爽一点。",
  },
  gray: {
    label: "灰",
    note: "灰色，介于存在感与低调之间。",
  },
};

const PAYMENT_MAP = {
  wechat: "微信支付",
  alipay: "支付宝",
};

function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function getSelectedColor() {
  return readStorage(STORAGE_KEYS.selectedColor, "black");
}

function setSelectedColor(color) {
  writeStorage(STORAGE_KEYS.selectedColor, color);
}

function getCurrentOrder() {
  return readStorage(STORAGE_KEYS.currentOrder, null);
}

function saveCurrentOrder(order) {
  writeStorage(STORAGE_KEYS.currentOrder, order);
}

function getSavedAddress() {
  return readStorage(STORAGE_KEYS.savedAddress, null);
}

function colorLabel(color) {
  return COLOR_MAP[color]?.label ?? COLOR_MAP.black.label;
}

function colorNote(color) {
  return COLOR_MAP[color]?.note ?? COLOR_MAP.black.note;
}

function paymentLabel(method) {
  return PAYMENT_MAP[method] ?? PAYMENT_MAP.wechat;
}

function generateOrderNumber() {
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
    String(now.getHours()).padStart(2, "0"),
    String(now.getMinutes()).padStart(2, "0"),
    String(now.getSeconds()).padStart(2, "0"),
  ].join("");
  const random = Math.floor(Math.random() * 9000 + 1000);
  return `SOCK${stamp}${random}`;
}

function formatDateTime(isoString) {
  if (!isoString) {
    return "-";
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function updateSockDisplays(color) {
  document.querySelectorAll("[data-sock-display]").forEach((element) => {
    element.setAttribute("data-color", color);
  });
}

function updateColorSelection(container, color) {
  container?.querySelectorAll("[data-color]").forEach((button) => {
    const isActive = button.dataset.color === color;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-checked", String(isActive));
  });
}

function goTo(path) {
  window.location.href = path;
}

function ensureOrder(redirectPath = "./index.html") {
  const order = getCurrentOrder();
  if (!order) {
    goTo(redirectPath);
    return null;
  }
  return order;
}

function createFreshOrder(color) {
  return {
    orderNo: generateOrderNumber(),
    productName: PRODUCT_NAME,
    color,
    quantity: QUANTITY_LABEL,
    price: UNIT_PRICE,
    paymentMethod: "wechat",
    paymentStatus: "pending",
    orderStatus: "待支付",
    logisticsStatus: "未开始",
    address: null,
    createdAt: new Date().toISOString(),
  };
}

function initProductPage() {
  const colorOptions = document.getElementById("color-options");
  const buyNowButton = document.getElementById("buy-now");
  const sceneColorNote = document.getElementById("scene-color-note");
  const initialColor = getSelectedColor();

  updateColorSelection(colorOptions, initialColor);
  updateSockDisplays(initialColor);
  if (sceneColorNote) {
    sceneColorNote.textContent = colorNote(initialColor);
  }

  colorOptions?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-color]");
    if (!button) {
      return;
    }

    const { color } = button.dataset;
    setSelectedColor(color);
    updateColorSelection(colorOptions, color);
    updateSockDisplays(color);

    if (sceneColorNote) {
      sceneColorNote.textContent = colorNote(color);
    }
  });

  buyNowButton?.addEventListener("click", () => {
    const color = getSelectedColor();
    saveCurrentOrder(createFreshOrder(color));
    goTo("./pay.html");
  });
}

function initPayPage() {
  const order = ensureOrder();
  if (!order) {
    return;
  }

  const payColorLabel = document.getElementById("pay-color-label");
  const paymentOptions = document.getElementById("payment-options");
  const payButton = document.getElementById("pay-button");
  const payStatusText = document.getElementById("pay-status-text");

  updateSockDisplays(order.color);
  if (payColorLabel) {
    payColorLabel.textContent = `颜色：${colorLabel(order.color)}`;
  }

  paymentOptions?.querySelectorAll(".payment-card").forEach((card) => {
    const input = card.querySelector("input");
    const isActive = input?.value === order.paymentMethod;
    card.classList.toggle("is-active", Boolean(isActive));
    if (input) {
      input.checked = Boolean(isActive);
    }
  });

  paymentOptions?.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    paymentOptions.querySelectorAll(".payment-card").forEach((card) => {
      const input = card.querySelector("input");
      card.classList.toggle("is-active", Boolean(input?.checked));
    });

    saveCurrentOrder({
      ...getCurrentOrder(),
      paymentMethod: target.value,
    });
  });

  payButton?.addEventListener("click", () => {
    const latestOrder = getCurrentOrder();
    if (!latestOrder) {
      return;
    }

    payButton.disabled = true;
    payButton.textContent = "支付处理中...";
    if (payStatusText) {
      payStatusText.textContent = "正在模拟支付，请稍候。";
    }

    window.setTimeout(() => {
      saveCurrentOrder({
        ...latestOrder,
        paymentStatus: "paid",
        orderStatus: "待填写地址",
        logisticsStatus: "等待地址",
        paidAt: new Date().toISOString(),
      });
      goTo("./address.html");
    }, 1100);
  });
}

function validateAddress(payload) {
  if (!payload.name) {
    return "请填写收货人姓名。";
  }
  if (!/^1\d{10}$/.test(payload.phone)) {
    return "请输入正确的 11 位手机号。";
  }
  if (payload.address.length < 8) {
    return "请填写完整的收货地址。";
  }
  return "";
}

function initAddressPage() {
  const order = ensureOrder();
  if (!order) {
    return;
  }

  if (order.paymentStatus !== "paid") {
    goTo("./pay.html");
    return;
  }

  const form = document.getElementById("address-form");
  const message = document.getElementById("address-message");
  const savedAddress = order.address ?? getSavedAddress();

  if (savedAddress && form instanceof HTMLFormElement) {
    const nameInput = form.elements.namedItem("name");
    const phoneInput = form.elements.namedItem("phone");
    const addressInput = form.elements.namedItem("address");

    if (
      !(nameInput instanceof HTMLInputElement) ||
      !(phoneInput instanceof HTMLInputElement) ||
      !(addressInput instanceof HTMLTextAreaElement)
    ) {
      return;
    }

    nameInput.value = savedAddress.name ?? "";
    phoneInput.value = savedAddress.phone ?? "";
    addressInput.value = savedAddress.address ?? "";
  }

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    const nameInput = form.elements.namedItem("name");
    const phoneInput = form.elements.namedItem("phone");
    const addressInput = form.elements.namedItem("address");

    if (
      !(nameInput instanceof HTMLInputElement) ||
      !(phoneInput instanceof HTMLInputElement) ||
      !(addressInput instanceof HTMLTextAreaElement)
    ) {
      return;
    }

    const payload = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      address: addressInput.value.trim(),
    };

    const validationMessage = validateAddress(payload);
    if (validationMessage) {
      if (message) {
        message.textContent = validationMessage;
      }
      return;
    }

    writeStorage(STORAGE_KEYS.savedAddress, payload);
    saveCurrentOrder({
      ...order,
      address: payload,
      orderStatus: "待发货",
      logisticsStatus: "商家正在备货",
      addressSavedAt: new Date().toISOString(),
    });

    if (message) {
      message.textContent = "";
    }

    goTo("./order.html");
  });
}

function initOrderPage() {
  const order = ensureOrder();
  if (!order) {
    return;
  }

  updateSockDisplays(order.color);

  const statusHeading = document.getElementById("order-status-heading");
  const colorText = document.getElementById("order-color-label");
  const orderNumber = document.getElementById("order-number");
  const orderStatusText = document.getElementById("order-status-text");
  const paymentMethodText = document.getElementById("payment-method-text");
  const createdAtText = document.getElementById("order-created-at");
  const receiverName = document.getElementById("receiver-name");
  const receiverPhone = document.getElementById("receiver-phone");
  const receiverAddress = document.getElementById("receiver-address");
  const logisticsCard = document.getElementById("logistics-card");
  const toggleLogistics = document.getElementById("toggle-logistics");

  const hasAddress = Boolean(order.address);
  const pageStatus = hasAddress ? "待发货" : "待填写地址";

  if (statusHeading) {
    statusHeading.textContent = pageStatus;
  }
  if (colorText) {
    colorText.textContent = `颜色：${colorLabel(order.color)}`;
  }
  if (orderNumber) {
    orderNumber.textContent = order.orderNo ?? "-";
  }
  if (orderStatusText) {
    orderStatusText.textContent = order.orderStatus ?? pageStatus;
  }
  if (paymentMethodText) {
    paymentMethodText.textContent = paymentLabel(order.paymentMethod);
  }
  if (createdAtText) {
    createdAtText.textContent = formatDateTime(order.createdAt);
  }
  if (receiverName) {
    receiverName.textContent = order.address?.name ?? "未填写";
  }
  if (receiverPhone) {
    receiverPhone.textContent = order.address?.phone ?? "未填写";
  }
  if (receiverAddress) {
    receiverAddress.textContent = order.address?.address ?? "未填写";
  }

  if (!hasAddress && logisticsCard) {
    logisticsCard.classList.remove("hidden");
  }

  toggleLogistics?.addEventListener("click", () => {
    logisticsCard?.classList.toggle("hidden");
    toggleLogistics.textContent = logisticsCard?.classList.contains("hidden")
      ? "查看物流"
      : "收起物流";
  });
}

function init() {
  const page = document.body.dataset.page;

  switch (page) {
    case "product":
      initProductPage();
      break;
    case "pay":
      initPayPage();
      break;
    case "address":
      initAddressPage();
      break;
    case "order":
      initOrderPage();
      break;
    default:
      break;
  }
}

init();
