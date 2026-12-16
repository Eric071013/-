(function () {
  'use strict';

  var state = {
    keyword: '',   
    page: 1,       
    size: 12,      
    user: null     
  };

  var grid = document.getElementById('movieGrid');
  var pager = document.getElementById('pager');
  var emptyTip = document.getElementById('emptyTip');
  var emptyText = document.getElementById('emptyText');
  var countEl = document.getElementById('movieCount');
  var searchInput = document.getElementById('searchInput');
  var searchBtn = document.getElementById('searchBtn');

  window.auth.restore(function (user) {
    state.user = user;

    if (user) {
      document.getElementById('btnAddMovie').style.display = 'inline-block';
    }
    loadMovies();
  });

  function loadMovies() {

    window.api.listMovies({ keyword: state.keyword, page: state.page, size: state.size })
      .then(function (pageResult) {
        renderGrid(pageResult);
        renderPager(pageResult);
        countEl.textContent = '共收录 ' + pageResult.total + ' 部影片';
      })
      .catch(function (err) {
        toast(err.message || '加载失败，请刷新重试', 'err');
      });
  }

  function renderGrid(pageResult) {
    var list = pageResult.list || [];
    if (!list.length) {
      grid.innerHTML = '';
      emptyText.textContent = state.keyword
        ? '没有找到与「' + state.keyword + '」相关的影片'
        : '暂无影片，登录后点击右上角添加';
      emptyTip.style.display = 'block';
      return;
    }
    emptyTip.style.display = 'none';

    grid.innerHTML = list.map(function (m) {

      var posterClass = 'p' + ((m.id % 8) + 1);
      var initial = escapeHtml((m.title || '?').charAt(0));

      var starsHtml = window.renderStars(m.avgRating, 'sm');
      var scoreText = m.reviewCount > 0 ? m.avgRating.toFixed(1) : '暂无';
      return (
        '<a class="movie-card" href="movie.html?id=' + m.id + '">' +
        '  <div class="poster ' + posterClass + '">' + initial +
        (m.genre ? '<span class="genre-tag">' + escapeHtml(m.genre) + '</span>' : '') +
        '  </div>' +
        '  <div class="movie-info">' +
        '    <div class="movie-title" title="' + escapeHtml(m.title) + '">' + escapeHtml(m.title) + '</div>' +
        '    <div class="movie-meta">' + escapeHtml(m.director) + ' · ' + (m.releaseYear || '—') + '</div>' +
        '    <div class="movie-rating-row">' + starsHtml +
        '      <span class="movie-score">' + scoreText + '</span>' +
        '      <span class="movie-count">' + m.reviewCount + ' 人评</span>' +
        '    </div>' +
        '  </div>' +
        '</a>'
      );
    }).join('');
  }

  function renderPager(pageResult) {
    var totalPages = pageResult.totalPages || 0;
    if (totalPages <= 1) { pager.innerHTML = ''; return; }

    var html = '';
    html += pagerBtn(state.page - 1, '‹', state.page > 1, '上一页');

    var pages = pickPages(state.page, totalPages);
    pages.forEach(function (p) {
      html += (p === '...')
        ? '<button disabled>…</button>'
        : pagerBtn(p, String(p), p !== state.page, '', p === state.page);
    });

    html += pagerBtn(state.page + 1, '›', state.page < totalPages, '下一页');
    pager.innerHTML = html;

    pager.querySelectorAll('button[data-page]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = parseInt(b.getAttribute('data-page'), 10);
        if (p >= 1 && p <= totalPages && p !== state.page) {
          state.page = p;
          loadMovies();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function pagerBtn(page, label, enabled, title, isCurrent) {
    return '<button data-page="' + page + '"' + (enabled ? '' : ' disabled') +
      (title ? ' title="' + title + '"' : '') +
      (isCurrent ? ' class="cur"' : '') + '>' + label + '</button>';
  }

  function pickPages(cur, total) {
    if (total <= 7) {
      return range(1, total);
    }
    var pages = [1];
    var from = Math.max(2, cur - 1);
    var to = Math.min(total - 1, cur + 1);
    if (from > 2) pages.push('...');
    for (var i = from; i <= to; i++) pages.push(i);
    if (to < total - 1) pages.push('...');
    pages.push(total);
    return pages;
  }

  function range(from, to) {
    var arr = [];
    for (var i = from; i <= to; i++) arr.push(i);
    return arr;
  }

  function doSearch() {
    state.keyword = searchInput.value.trim();
    state.page = 1;
    loadMovies();
  }
  searchBtn.addEventListener('click', doSearch);
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') doSearch();
  });

  var modal = document.getElementById('addMovieModal');
  var btnAdd = document.getElementById('btnAddMovie');

  var addMovieStars = window.renderStarPicker(
    document.getElementById('addMovieStarPicker'), 0, null);

  btnAdd.addEventListener('click', function () {
    if (!state.user) { toast('请先登录', 'err'); return; }
    modal.classList.add('open');
  });

  document.getElementById('btnCancelMovie').addEventListener('click', function () {
    modal.classList.remove('open');
  });

  modal.addEventListener('click', function (e) {
    if (e.target === modal) modal.classList.remove('open');
  });

  document.getElementById('btnSaveMovie').addEventListener('click', function () {
    var form = {
      title: document.getElementById('fTitle').value,
      director: document.getElementById('fDirector').value,
      releaseYear: document.getElementById('fYear').value,
      genre: document.getElementById('fGenre').value,
      synopsis: document.getElementById('fSynopsis').value,
      myRating: addMovieStars.getValue() || null,   
      myComment: document.getElementById('fMyComment').value.trim() || null
    };

    ['errTitle', 'errDirector', 'errYear', 'errMyComment'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove('show');
    });

    var valid = true;
    if (!form.title.trim()) { showErr('errTitle', '片名不能为空'); valid = false; }
    if (!form.director.trim()) { showErr('errDirector', '导演不能为空'); valid = false; }
    var year = parseInt(form.releaseYear, 10);
    if (!form.releaseYear || isNaN(year) || year < 1900 || year > 2100) {
      showErr('errYear', '年份必须是 1900-2100'); valid = false;
    }

    if (form.myRating !== null && !form.myComment) {
      showErr('errMyComment', '已选择评分，请写一句短评完成这条观影记录'); valid = false;
    }
    if (!valid) return;

    var btn = document.getElementById('btnSaveMovie');
    btn.disabled = true;
    btn.textContent = '保存中…';

    window.api.addMovie(form)
      .then(function (detail) {
        modal.classList.remove('open');

        ['fTitle', 'fDirector', 'fYear', 'fGenre', 'fSynopsis', 'fMyComment'].forEach(function (id) {
          document.getElementById(id).value = '';
        });
        addMovieStars.setValue(0); 
        state.page = 1;
        loadMovies();

        toast(form.myRating !== null
          ? '影片添加成功，你的 ' + form.myRating + ' 分已记录'
          : '影片添加成功', 'ok');
      })
      .catch(function (err) {
        if (err.code === 401) {
          modal.classList.remove('open');
          toast('请先登录', 'err');
        } else {
          toast(err.message || '添加失败', 'err');
        }
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = '保存';
      });
  });

  function showErr(id, msg) {
    var el = document.getElementById(id);
    el.textContent = msg;
    el.classList.add('show');
  }

  window.toast = function (message, type) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.className = 'toast show ' + (type === 'ok' ? 'ok' : 'err');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  };
})();
