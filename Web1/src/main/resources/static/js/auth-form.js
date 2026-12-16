(function () {
  'use strict';

  var isRegister = !!document.getElementById('btnRegister');

  function toast(message, type) {
    var el = document.getElementById('toast');
    if (!el) { alert(message); return; }
    el.textContent = message;
    el.className = 'toast show ' + (type === 'ok' ? 'ok' : 'err');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function showErr(id, msg) {
    var el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.add('show'); }
  }

  function clearErrs() {
    ['errUsername', 'errNickname', 'errPassword', 'errPassword2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('show');
    });
  }

  var btnLogin = document.getElementById('btnLogin');
  if (btnLogin) {

    ['loginUsername', 'loginPassword'].forEach(function (id) {
      document.getElementById(id).addEventListener('keydown', function (e) {
        if (e.key === 'Enter') doLogin();
      });
    });
    btnLogin.addEventListener('click', doLogin);

    function doLogin() {
      clearErrs();
      var username = document.getElementById('loginUsername').value.trim();
      var password = document.getElementById('loginPassword').value;

      if (!username) { showErr('errUsername', '请输入用户名'); return; }
      if (!password) { showErr('errPassword', '请输入密码'); return; }

      btnLogin.disabled = true;
      btnLogin.textContent = '登录中…';

      window.api.login({ username: username, password: password })
        .then(function (loginResult) {

          window.auth.saveLogin(loginResult);
          toast('登录成功，正在跳转…', 'ok');
          setTimeout(function () { location.href = 'index.html'; }, 600);
        })
        .catch(function (err) {
          toast(err.message || '登录失败，请重试', 'err');
        })
        .finally(function () {
          btnLogin.disabled = false;
          btnLogin.textContent = '登 录';
        });
    }
  }

  var btnRegister = document.getElementById('btnRegister');
  if (btnRegister) {
    btnRegister.addEventListener('click', function () {
      clearErrs();
      var form = {
        username: document.getElementById('regUsername').value.trim(),
        nickname: document.getElementById('regNickname').value.trim(),
        password: document.getElementById('regPassword').value,
        password2: document.getElementById('regPassword2').value
      };

      var valid = true;
      if (form.username.length < 3 || form.username.length > 20) {
        showErr('errUsername', '用户名长度必须在 3-20 个字符之间'); valid = false;
      }
      if (form.nickname.length < 2 || form.nickname.length > 20) {
        showErr('errNickname', '昵称长度必须在 2-20 个字符之间'); valid = false;
      }
      if (form.password.length < 6 || form.password.length > 20) {
        showErr('errPassword', '密码长度必须在 6-20 个字符之间'); valid = false;
      }
      if (form.password2 !== form.password) {
        showErr('errPassword2', '两次输入的密码不一致'); valid = false;
      }
      if (!valid) return;

      btnRegister.disabled = true;
      btnRegister.textContent = '注册中…';

      window.api.register(form)
        .then(function () {

          return window.api.login({ username: form.username, password: form.password });
        })
        .then(function (loginResult) {
          window.auth.saveLogin(loginResult);
          toast('注册成功，欢迎加入光影志！', 'ok');
          setTimeout(function () { location.href = 'index.html'; }, 600);
        })
        .catch(function (err) {

          toast(err.message || '注册失败，请重试', 'err');
        })
        .finally(function () {
          btnRegister.disabled = false;
          btnRegister.textContent = '注 册';
        });
    });
  }
})();
