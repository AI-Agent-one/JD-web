(
  function () {
  var STORAGE_KEYS = {
    cart: "jd_homework_cart",
    user: "jd_homework_user",
    users: "jd_homework_users",
    orders: "jd_homework_orders",
    profile: "jd_homework_profile"
  };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getProducts() {
    return window.JD_PRODUCTS || [];
  }

  function getProductById(id) {
    return getProducts().find(function (item) {
      return item.id === id;
    });
  }

  function getCart() {
    return read(STORAGE_KEYS.cart, []);
  }

  function saveCart(cart) {
    write(STORAGE_KEYS.cart, cart);
    updateCartCount();
  }

  function addToCart(productId, quantity) {
    var qty = quantity || 1;
    var cart = getCart();
    var existing = cart.find(function (item) {
      return item.id === productId;
    });
    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({ id: productId, quantity: qty });
    }
    saveCart(cart);
  }

  function updateCartItem(productId, quantity) {
    var cart = getCart()
      .map(function (item) {
        return item.id === productId ? { id: item.id, quantity: quantity } : item;
      })
      .filter(function (item) {
        return item.quantity > 0;
      });
    saveCart(cart);
  }

  function removeCartItem(productId) {
    var cart = getCart().filter(function (item) {
      return item.id !== productId;
    });
    saveCart(cart);
  }

  function getCartDetailed() {
    return getCart()
      .map(function (item) {
        var product = getProductById(item.id);
        if (!product) {
          return null;
        }
        return {
          product: product,
          quantity: item.quantity,
          subtotal: product.price * item.quantity
        };
      })
      .filter(Boolean);
  }

  function getCartTotal() {
    return getCartDetailed().reduce(function (sum, item) {
      return sum + item.subtotal;
    }, 0);
  }

  function getCurrentUser() {
    return read(STORAGE_KEYS.user, null);
  }

  function setCurrentUser(user) {
    write(STORAGE_KEYS.user, user);
  }

  function getAllUsers() {
    return read(STORAGE_KEYS.users, []);
  }

  function addUser(user) {
    var users = getAllUsers();
    // 检查是否已存在同名用户
    var exists = users.some(function (u) {
      return u.username === user.username;
    });
    if (exists) {
      return false;
    }
    users.push(user);
    write(STORAGE_KEYS.users, users);
    return true;
  }

  function findUser(username) {
    var users = getAllUsers();
    return users.find(function (u) {
      return u.username === username;
    }) || null;
  }

  function getOrders() {
    return read(STORAGE_KEYS.orders, []);
  }

  function saveOrders(orders) {
    write(STORAGE_KEYS.orders, orders);
  }

  function getProfile() {
    var user = getCurrentUser();
    return read(STORAGE_KEYS.profile, {
      nickname: user ? user.username : "京东用户",
      phone: "",
      address: "",
      signature: "喜欢高性价比好物，享受便捷网购生活。"
    });
  }

  function saveProfile(profile) {
    write(STORAGE_KEYS.profile, profile);
  }

  function currency(value) {
    return "¥" + Number(value).toFixed(2);
  }

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function updateCartCount() {
    var total = getCart().reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
    qsa("[data-cart-count]").forEach(function (node) {
      node.textContent = total;
    });
  }

  function updateUserState() {
    var user = getCurrentUser();
    qsa("[data-user-state]").forEach(function (node) {
      node.textContent = user ? "你好，" + user.username : "你好，请登录";
    });
    qsa("[data-auth-link]").forEach(function (node) {
      node.textContent = user ? "退出登录" : "登录/注册";
      node.href = user ? "#" : "login.html";
      node.onclick = user
        ? function (event) {
            event.preventDefault();
            localStorage.removeItem(STORAGE_KEYS.user);
            updateUserState();
            location.reload();
          }
        : null;
    });
  }

  function createProductCard(product) {
    return [
      '<article class="product-card card">',
      '  <div class="thumb"><img src="' + product.image + '" alt="' + product.name + '"></div>',
      '  <div class="content">',
      '    <span class="tag">' + product.tag + "</span>",
      "    <h3>" + product.name + "</h3>",
      '    <p class="muted">' + product.detail + "</p>",
      '    <div class="price-row"><span class="price">¥' + product.price + '</span><span class="old-price">¥' + product.oldPrice + "</span></div>",
      '    <div class="product-actions">',
      '      <a class="ghost-btn" href="detail.html?id=' + product.id + '">查看详情</a>',
      '      <button class="primary-btn" data-add-cart="' + product.id + '">加入购物车</button>',
      "    </div>",
      "  </div>",
      "</article>"
    ].join("");
  }

  function bindAddToCart(scope) {
    qsa("[data-add-cart]", scope).forEach(function (button) {
      button.addEventListener("click", function () {
        addToCart(button.getAttribute("data-add-cart"), 1);
        alert("已加入购物车");
      });
    });
  }

  function initBanner() {
    var slides = qsa(".banner-slide");
    var dots = qsa(".slider-dot");
    var prevBtn = qs("#prevBtn");
    var nextBtn = qs("#nextBtn");
    var bannerEl = qs("#bannerSlider");
    if (!slides.length) {
      return;
    }
    var index = 0;
    var autoTimer = null;

    function activate(next) {
      slides.forEach(function (slide, idx) {
        slide.classList.toggle("active", idx === next);
      });
      dots.forEach(function (dot, idx) {
        dot.classList.toggle("active", idx === next);
      });
      index = next;
    }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(function () {
        activate((index + 1) % slides.length);
      }, 4000);
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () {
        activate(idx);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        activate((index - 1 + slides.length) % slides.length);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        activate((index + 1) % slides.length);
      });
    }

    if (bannerEl) {
      bannerEl.addEventListener("mouseenter", stopAuto);
      bannerEl.addEventListener("mouseleave", startAuto);
    }

    startAuto();
  }

  function initHomePage() {
    var list = qs("#product-list");
    if (!list) {
      return;
    }
    var keywordInput = qs("#search-input");
    var categorySelect = qs("#category-filter");
    var sortSelect = qs("#sort-filter");

    function render() {
      var keyword = keywordInput.value.trim().toLowerCase();
      var category = categorySelect.value;
      var sort = sortSelect.value;
      var products = getProducts().filter(function (product) {
        var matchKeyword = !keyword || (product.name + product.detail + product.brand).toLowerCase().indexOf(keyword) > -1;
        var matchCategory = !category || product.category === category;
        return matchKeyword && matchCategory;
      });

      if (sort === "priceAsc") {
        products.sort(function (a, b) {
          return a.price - b.price;
        });
      }
      if (sort === "priceDesc") {
        products.sort(function (a, b) {
          return b.price - a.price;
        });
      }
      if (sort === "salesDesc") {
        products.sort(function (a, b) {
          return b.sales - a.sales;
        });
      }

      list.innerHTML = products.map(createProductCard).join("");
      bindAddToCart(list);
    }

    [keywordInput, categorySelect, sortSelect].forEach(function (node) {
      node.addEventListener("input", render);
      node.addEventListener("change", render);
    });

    render();
    initBanner();
  }

  function initDetailPage() {
    var wrap = qs("#detail-page");
    if (!wrap) {
      return;
    }
    var params = new URLSearchParams(location.search);
    var id = params.get("id") || getProducts()[0].id;
    var product = getProductById(id);
    if (!product) {
      wrap.innerHTML = '<div class="panel"><h3>未找到商品</h3><p>请返回首页重新选择。</p></div>';
      return;
    }
    wrap.innerHTML = [
      '<section class="detail-layout">',
      '  <div class="detail-gallery panel">',
      '    <div class="hero-image"><img src="' + product.image + '" alt="' + product.name + '"></div>',
      "  </div>",
      '  <div class="detail-info panel">',
      '    <span class="tag">' + product.tag + "</span>",
      "    <h2>" + product.name + "</h2>",
      '    <p class="muted">' + product.detail + "</p>",
      '    <div class="price-row"><span class="price">¥' + product.price + '</span><span class="old-price">¥' + product.oldPrice + "</span></div>",
      "    <p>品牌：" + product.brand + " | 库存：" + product.stock + " | 销量：" + product.sales + "</p>",
      '    <ul class="spec-list">' + product.specs.map(function (spec) { return "<li>" + spec + "</li>"; }).join("") + "</ul>",
      '    <div class="row-actions" style="margin-top:18px;">',
      '      <button class="primary-btn" id="buy-now">立即购买</button>',
      '      <button class="ghost-btn" id="detail-add-cart">加入购物车</button>',
      "    </div>",
      "  </div>",
      "</section>"
    ].join("");
    qs("#detail-add-cart").addEventListener("click", function () {
      addToCart(product.id, 1);
      alert("已加入购物车");
    });
    qs("#buy-now").addEventListener("click", function () {
      addToCart(product.id, 1);
      location.href = "checkout.html";
    });
  }

  function initAuthPage() {
    var loginForm = qs("#login-form");
    var registerForm = qs("#register-form");
    if (!loginForm || !registerForm) {
      return;
    }
    var tabs = qsa(".tabs button");
    var loginPanel = qs("#login-panel");
    var registerPanel = qs("#register-panel");
    var messageBox = qs("#auth-message");

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (node) { node.classList.remove("active"); });
        tab.classList.add("active");
        var mode = tab.getAttribute("data-mode");
        loginPanel.classList.toggle("hidden", mode !== "login");
        registerPanel.classList.toggle("hidden", mode !== "register");
        messageBox.className = "message hidden";
        messageBox.textContent = "";
      });
    });

    function showMessage(type, text) {
      messageBox.className = "message " + type;
      messageBox.textContent = text;
    }

    registerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var username = qs("#register-username").value.trim();
      var password = qs("#register-password").value.trim();
      var confirm = qs("#register-confirm").value.trim();
      if (username.length < 2) {
        showMessage("error", "用户名至少 2 个字符。");
        return;
      }
      if (password.length < 6) {
        showMessage("error", "密码至少 6 位。");
        return;
      }
      if (password !== confirm) {
        showMessage("error", "两次输入的密码不一致。");
        return;
      }
      // 检查用户名是否已被注册
      if (findUser(username)) {
        showMessage("error", "该用户名已被注册，请换一个用户名。");
        return;
      }
      // 存入用户列表
      addUser({ username: username, password: password });
      // 设置为当前登录用户
      setCurrentUser({ username: username, password: password });
      saveProfile({
        nickname: username,
        phone: "",
        address: "",
        signature: "欢迎来到京东风格商城个人中心。"
      });
      showMessage("success", "注册成功，已自动登录。");
      setTimeout(function () {
        location.href = "index.html";
      }, 800);
    });

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var username = qs("#login-username").value.trim();
      var password = qs("#login-password").value.trim();
      // 从用户列表中查找
      var matchedUser = findUser(username);
      if (!matchedUser) {
        showMessage("error", "该账号不存在，请先注册。");
        return;
      }
      if (matchedUser.password !== password) {
        showMessage("error", "密码错误，请重新输入。");
        return;
      }
      // 登录成功，设为当前用户
      setCurrentUser(matchedUser);
      showMessage("success", "登录成功，正在跳转首页。");
      setTimeout(function () {
        location.href = "index.html";
      }, 800);
    });
  }

  function initCartPage() {
    var list = qs("#cart-list");
    var summary = qs("#cart-summary");
    if (!list || !summary) {
      return;
    }

    function render() {
      var items = getCartDetailed();
      if (!items.length) {
        list.innerHTML = '<div class="panel"><h3>购物车还是空的</h3><p class="muted">去首页挑选一些喜欢的商品吧。</p><a class="primary-btn" href="index.html">前往选购</a></div>';
        summary.innerHTML = '<div class="summary-card panel"><h3>订单汇总</h3><p class="muted">暂无可结算商品。</p></div>';
        return;
      }

      list.innerHTML = items.map(function (item) {
        return [
          '<article class="cart-item">',
          '  <img src="' + item.product.image + '" alt="' + item.product.name + '" style="border-radius:18px;background:#f8f8f8;">',
          "  <div>",
          "    <h3>" + item.product.name + "</h3>",
          '    <p class="muted">' + item.product.detail + "</p>",
          '    <div class="price-row"><span class="price">¥' + item.product.price + '</span><span class="old-price">¥' + item.product.oldPrice + "</span></div>",
          '    <div class="row-actions">',
          '      <div class="qty-box">',
          '        <button data-qty-change="' + item.product.id + '" data-delta="-1">-</button>',
          "        <span>" + item.quantity + "</span>",
          '        <button data-qty-change="' + item.product.id + '" data-delta="1">+</button>',
          "      </div>",
          '      <button class="danger-btn" data-remove-cart="' + item.product.id + '">删除</button>',
          "    </div>",
          "  </div>",
          '  <div style="font-weight:800;color:var(--jd-red);font-size:22px;">' + currency(item.subtotal) + "</div>",
          "</article>"
        ].join("");
      }).join("");

      var total = getCartTotal();
      var freight = total > 0 ? 12 : 0;
      summary.innerHTML = [
        '<div class="summary-card panel">',
        "  <h3>订单汇总</h3>",
        '  <div class="summary-row"><span>商品总额</span><strong>' + currency(total) + "</strong></div>",
        '  <div class="summary-row"><span>运费</span><strong>' + currency(freight) + "</strong></div>",
        '  <div class="summary-row"><span>优惠</span><strong>- ' + currency(total > 300 ? 30 : 0) + "</strong></div>",
        '  <div class="summary-row summary-total"><span>应付总额</span><span>' + currency(total + freight - (total > 300 ? 30 : 0)) + "</span></div>",
        '  <a class="primary-btn" style="display:block;text-align:center;margin-top:18px;" href="checkout.html">去结算</a>',
        "</div>"
      ].join("");

      qsa("[data-qty-change]", list).forEach(function (button) {
        button.addEventListener("click", function () {
          var id = button.getAttribute("data-qty-change");
          var delta = Number(button.getAttribute("data-delta"));
          var target = getCart().find(function (item) { return item.id === id; });
          updateCartItem(id, Math.max(0, (target ? target.quantity : 1) + delta));
          render();
        });
      });

      qsa("[data-remove-cart]", list).forEach(function (button) {
        button.addEventListener("click", function () {
          removeCartItem(button.getAttribute("data-remove-cart"));
          render();
        });
      });
    }

    render();
  }

  function initCheckoutPage() {
    var summary = qs("#checkout-summary");
    var form = qs("#checkout-form");
    if (!summary || !form) {
      return;
    }

    function renderSummary() {
      var items = getCartDetailed();
      if (!items.length) {
        summary.innerHTML = '<div class="panel"><h3>暂无待结算商品</h3><a class="primary-btn" href="index.html">返回首页</a></div>';
        return;
      }
      var total = getCartTotal();
      summary.innerHTML = [
        '<div class="summary-card panel">',
        "  <h3>确认商品</h3>",
        '  <ul class="order-list">' + items.map(function (item) {
          return "<li>" + item.product.name + " x " + item.quantity + '<strong style="float:right;">' + currency(item.subtotal) + "</strong></li>";
        }).join("") + "</ul>",
        '  <div class="summary-row summary-total"><span>实付款</span><span>' + currency(total + 12 - (total > 300 ? 30 : 0)) + "</span></div>",
        "</div>"
      ].join("");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!getCurrentUser()) {
        alert("请先登录后再提交订单。");
        location.href = "login.html";
        return;
      }
      var receiver = qs("#receiver").value.trim();
      var phone = qs("#receiver-phone").value.trim();
      var address = qs("#receiver-address").value.trim();
      if (!receiver || !phone || !address) {
        alert("请完整填写收货信息。");
        return;
      }
      var items = getCartDetailed();
      var orders = getOrders();
      orders.unshift({
        id: "JD" + Date.now(),
        createdAt: new Date().toLocaleString(),
        receiver: receiver,
        phone: phone,
        address: address,
        items: items,
        total: getCartTotal() + 12 - (getCartTotal() > 300 ? 30 : 0),
        status: "待发货"
      });
      saveOrders(orders);
      saveCart([]);
      alert("订单提交成功。");
      location.href = "profile.html";
    });

    renderSummary();
  }

  function initProfilePage() {
    var info = qs("#profile-info");
    var ordersBox = qs("#profile-orders");
    var profileForm = qs("#profile-form");
    if (!info || !ordersBox || !profileForm) {
      return;
    }
    var user = getCurrentUser();
    var profile = getProfile();
    info.innerHTML = [
      '<div class="profile-card panel">',
      "  <h3>个人资料</h3>",
      '  <div class="profile-grid">',
      "    <div class=\"badge-item\"><strong>账号</strong><p>" + (user ? user.username : "未登录") + "</p></div>",
      "    <div class=\"badge-item\"><strong>昵称</strong><p>" + profile.nickname + "</p></div>",
      "    <div class=\"badge-item\"><strong>电话</strong><p>" + (profile.phone || "未填写") + "</p></div>",
      "    <div class=\"badge-item\"><strong>地址</strong><p>" + (profile.address || "未填写") + "</p></div>",
      "  </div>",
      '  <div class="badge-item" style="margin-top:14px;"><strong>个性签名</strong><p>' + profile.signature + "</p></div>",
      "</div>"
    ].join("");

    qs("#profile-nickname").value = profile.nickname;
    qs("#profile-phone").value = profile.phone;
    qs("#profile-address").value = profile.address;
    qs("#profile-signature").value = profile.signature;

    profileForm.addEventListener("submit", function (event) {
      event.preventDefault();
      saveProfile({
        nickname: qs("#profile-nickname").value.trim(),
        phone: qs("#profile-phone").value.trim(),
        address: qs("#profile-address").value.trim(),
        signature: qs("#profile-signature").value.trim()
      });
      alert("个人资料已保存。");
      location.reload();
    });

    var orders = getOrders();
    ordersBox.innerHTML = orders.length
      ? orders.map(function (order) {
          return [
            '<article class="profile-card panel">',
            "  <h3>订单号：" + order.id + "</h3>",
            "  <p class=\"muted\">下单时间：" + order.createdAt + " | 状态：" + order.status + "</p>",
            "  <p>收货人：" + order.receiver + "，" + order.phone + "</p>",
            "  <p>收货地址：" + order.address + "</p>",
            '  <ul class="order-list">' + order.items.map(function (item) {
              return "<li>" + item.product.name + " x " + item.quantity + '<strong style="float:right;">' + currency(item.subtotal) + "</strong></li>";
            }).join("") + "</ul>",
            '  <div class="summary-row summary-total"><span>订单总额</span><span>' + currency(order.total) + "</span></div>",
            "</article>"
          ].join("");
        }).join("")
      : '<div class="profile-card panel"><h3>暂无订单</h3><p class="muted">你可以先去首页选购商品并提交订单。</p></div>';
  }

  function initCommon() {
    updateCartCount();
    updateUserState();
    bindAddToCart(document);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initCommon();
    initHomePage();
    initDetailPage();
    initAuthPage();
    initCartPage();
    initCheckoutPage();
    initProfilePage();
  });
})();
