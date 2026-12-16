(function () {
  'use strict';

  var KEY_TOKEN = 'mr_token';
  var KEY_USER = 'mr_user';

  window.auth = {

    getToken: function () {
      return localStorage.getItem(KEY_TOKEN);
    },

    getUser: function () {
      try {
        var raw = localStorage.getItem(KEY_USER);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    saveLogin: function (loginResult) {
      localStorage.setItem(KEY_TOKEN, loginResult.token);
      localStorage.setItem(KEY_USER, JSON.stringify(loginResult.user));
    },

    logout: function () {
      localStorage.removeItem(KEY_TOKEN);
      localStorage.removeItem(KEY_USER);
      window.api.logout(); 
      location.reload();
    },

    restore: function (ready) {
      var self = this;
      var token = this.getToken();
      if (!token) {
        renderNav(null);
        ready(null);
        return;
      }

      window.api.me()
        .then(function (user) {
          localStorage.setItem(KEY_USER, JSON.stringify(user));
          renderNav(user);
          ready(user);
        })
        .catch(function () {
          localStorage.removeItem(KEY_TOKEN);
          localStorage.removeItem(KEY_USER);
          renderNav(null);
          ready(null);
        });
    }
  };

  function renderNav(user) {
    var el = document.getElementById('navRight');
    if (!el) return;
    if (user) {
      var initial = user.nickname.charAt(0).toUpperCase();
      el.innerHTML =
        '<span class="user-chip" title="用户名：' + escapeHtml(user.username) + '">' +
        '  <span class="dot">' + escapeHtml(initial) + '</span>' +
        '  <span>' + escapeHtml(user.nickname) + '</span>' +
        '</span>' +
        '<button class="btn btn-ghost" id="btnLogout">退出</button>';
      document.getElementById('btnLogout').addEventListener('click', function () {
        window.auth.logout();
      });
    } else {
      el.innerHTML =
        '<a class="btn btn-ghost" href="login.html">登录</a>' +
        '<a class="btn btn-gold" href="register.html">注册</a>';
    }
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // 把转义函数挂到全局供页面脚本复用
  window.escapeHtml = escapeHtml;
})();
