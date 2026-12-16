(function () {
  'use strict';

  var movieId = parseInt(new URLSearchParams(location.search).get('id'), 10);
  if (!movieId || movieId < 1) {
    document.getElementById('dTitle').textContent = '参数错误：缺少影片ID';
    setTimeout(function () { location.href = 'index.html'; }, 1800);
    return;
  }

  var state = {
    user: null,          
    reviewPage: 1,       
    reviewSize: 10,      
    starPicker: null,    
    replyTarget: null    
  };

  window.auth.restore(function (user) {
    state.user = user;

    document.getElementById('reviewFormLoggedIn').style.display = user ? 'block' : 'none';
    document.getElementById('reviewFormGuest').style.display = user ? 'none' : 'block';
    if (user) {

      state.starPicker = window.renderStarPicker(
        document.getElementById('starPicker'), 8, null);

      var ta = document.getElementById('reviewContent');
      ta.addEventListener('input', function () {
        document.getElementById('charNow').textContent = ta.value.length;
      });

      document.getElementById('btnSubmitReview').addEventListener('click', submitReview);
    }
    loadDetail();
    loadReviews();
  });

  function loadDetail() {
    window.api.movieDetail(movieId)
      .then(function (m) {
        document.title = m.title + ' · 光影志';
        document.getElementById('dTitle').textContent = m.title;
        document.getElementById('dMeta').textContent =
          m.director + ' / ' + (m.releaseYear || '—') + ' / ' + (m.genre || '未分类');
        document.getElementById('dSynopsis').textContent = m.synopsis || '暂无简介。';

        document.getElementById('dScore').textContent =
          m.reviewCount > 0 ? m.avgRating.toFixed(1) : '暂无';
        document.getElementById('dStars').innerHTML =
          window.renderStars(m.avgRating, 'lg');
        document.getElementById('dCount').textContent =
          m.reviewCount + ' 条观影记录';

        var poster = document.getElementById('detailPoster');
        poster.className = 'poster detail-poster p' + ((m.id % 8) + 1);
        poster.textContent = (m.title || '?').charAt(0);
      })
      .catch(function (err) {
        document.getElementById('dTitle').textContent = err.message || '影片不存在';
        document.getElementById('dSynopsis').textContent = '该影片可能已被删除，2 秒后返回列表…';
        setTimeout(function () { location.href = 'index.html'; }, 2000);
      });
  }

  function loadReviews() {
    window.api.listReviews(movieId, { page: state.reviewPage, size: state.reviewSize })
      .then(function (pageResult) {
        var list = pageResult.list || [];
        document.getElementById('reviewTotal').textContent =
          '（一级 ' + pageResult.total + ' 条）';

        var box = document.getElementById('reviewList');
        if (!list.length) {
          box.innerHTML = '';
          document.getElementById('reviewEmpty').style.display = 'block';
        } else {
          document.getElementById('reviewEmpty').style.display = 'none';

          box.innerHTML = list.map(function (r) {
            return renderComment(r, false);
          }).join('');
          bindCommentActions();
        }
        renderReviewPager(pageResult);
      })
      .catch(function (err) {
        toast(err.message || '评论加载失败', 'err');
      });
  }

  function renderComment(r, isReply) {
    var initial = escapeHtml((r.nickname || '匿').charAt(0).toUpperCase());

    var avatarCls = isReply ? 'review-avatar avatar-sm' : 'review-avatar';

    var ratingHtml = '';
    if (r.rating != null) {
      ratingHtml = window.renderStars(r.rating, 'sm') +
        '<span style="color:var(--gold); font-weight:700;">' + r.rating + ' 分</span>';
    } else if (isReply && r.replyToNickname) {

      ratingHtml = '<span class="reply-to">回复 @' + escapeHtml(r.replyToNickname) + '</span>';
    }

    var actionsHtml = '';
    if (state.user) {
      actionsHtml = '<span class="comment-actions">' +
        '<a href="javascript:void(0)" class="act-reply" data-id="' + r.id + '">回复</a>' +
        (r.userId === state.user.id
          ? ' <a href="javascript:void(0)" class="act-delete" data-id="' + r.id + '">删除</a>'
          : '') +
        '</span>';
    }

    var html =
      '<div class="review-item' + (isReply ? ' reply-item' : '') + '" data-id="' + r.id + '">' +
      '  <div class="review-head">' +
      '    <span class="' + avatarCls + '">' + initial + '</span>' +
      '    <span class="review-nickname">' + escapeHtml(r.nickname || '已注销用户') + '</span>' +
      '    <span class="review-time">' + escapeHtml(formatTime(r.createdAt)) + '</span>' +
      '    ' + ratingHtml +
      '    ' + actionsHtml +
      '  </div>' +
      '  <div class="review-content">' + escapeHtml(r.content) + '</div>';

    if (!isReply && r.replies && r.replies.length) {
      html += '<div class="reply-group">' +
        r.replies.map(function (reply) {
          return renderComment(reply, true);
        }).join('') +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function bindCommentActions() {
    var box = document.getElementById('reviewList');

    box.querySelectorAll('.act-reply').forEach(function (a) {
      a.addEventListener('click', function () {
        var targetId = parseInt(a.getAttribute('data-id'), 10);
        var item = a.closest('.review-item');
        if (!state.user) { toast('请先登录后再回复', 'err'); return; }
        openReplyBox(item, targetId, a.closest('.review-item')
          .querySelector('.review-nickname').textContent);
      });
    });

    box.querySelectorAll('.act-delete').forEach(function (a) {
      a.addEventListener('click', function () {
        var reviewId = parseInt(a.getAttribute('data-id'), 10);
        deleteReview(reviewId);
      });
    });
  }

  function openReplyBox(targetItem, targetId, targetNickname) {

    var replyBox = document.getElementById('inlineReplyBox');
    if (!replyBox) {
      replyBox = document.createElement('div');
      replyBox.id = 'inlineReplyBox';
      replyBox.className = 'inline-reply';
      replyBox.innerHTML =
        '<input id="inlineReplyInput" type="text" maxlength="500" ' +
        '  placeholder="回复 @' + escapeHtml(targetNickname) + '：">' +
        '<div class="inline-reply-actions">' +
        '  <button class="btn btn-primary btn-sm" id="inlineReplySubmit">回复</button>' +
        '  <button class="btn btn-ghost btn-sm" id="inlineReplyCancel">取消</button>' +
        '</div>';
      document.body.appendChild(replyBox);

      replyBox.querySelector('#inlineReplyCancel').addEventListener('click', function () {
        closeReplyBox();
      });

      replyBox.querySelector('#inlineReplySubmit').addEventListener('click', submitReply);
    }

    replyBox.querySelector('#inlineReplyInput').placeholder =
      '回复 @' + targetNickname + '：';

    targetItem.after(replyBox);
    replyBox.style.display = 'block';
    state.replyTarget = targetId;
    replyBox.querySelector('#inlineReplyInput').focus();
  }

  function closeReplyBox() {
    var replyBox = document.getElementById('inlineReplyBox');
    if (replyBox) {
      replyBox.style.display = 'none';
      replyBox.querySelector('#inlineReplyInput').value = '';
    }
    state.replyTarget = null;
  }

  function submitReply() {
    if (!state.replyTarget) return;
    var input = document.getElementById('inlineReplyInput');
    var content = input.value.trim();
    if (!content) { toast('回复内容不能为空', 'err'); return; }
    if (content.length > 500) { toast('回复最长 500 个字符', 'err'); return; }

    var btn = document.getElementById('inlineReplySubmit');
    btn.disabled = true;
    btn.textContent = '回复中…';

    window.api.addReview(movieId, { content: content, parentId: state.replyTarget })
      .then(function () {
        toast('回复成功', 'ok');
        closeReplyBox();

        loadReviews();
      })
      .catch(function (err) {
        if (err.code === 401) {
          toast('登录态已失效，请重新登录', 'err');
          setTimeout(function () { location.href = 'login.html'; }, 1200);
        } else {
          toast(err.message || '回复失败，请重试', 'err');
        }
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = '回复';
      });
  }

  function deleteReview(reviewId) {
    if (!state.user) { toast('请先登录', 'err'); return; }

    var confirmed = window.confirm('确定删除这条评论吗？其下的回复也会一并删除。');
    if (!confirmed) return;

    window.api.deleteReview(movieId, reviewId)
      .then(function (deleted) {
        toast('已删除 ' + deleted + ' 条评论', 'ok');
        closeReplyBox();

        loadDetail();
        loadReviews();
      })
      .catch(function (err) {
        if (err.code === 401) {
          toast('登录态已失效，请重新登录', 'err');
          setTimeout(function () { location.href = 'login.html'; }, 1200);
        } else if (err.code === 403) {
          toast(err.message || '只能删除自己发布的评论', 'err');
        } else {
          toast(err.message || '删除失败', 'err');
        }
      });
  }

  function renderReviewPager(pageResult) {
    var pagerEl = document.getElementById('reviewPager');
    var totalPages = pageResult.totalPages || 0;
    if (totalPages <= 1) { pagerEl.innerHTML = ''; return; }

    var html = '';
    html += '<button data-p="' + (pageResult.page - 1) + '"' +
      (pageResult.page > 1 ? '' : ' disabled') + '>‹</button>';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button data-p="' + i + '"' +
        (i === pageResult.page ? ' class="cur"' : '') + '>' + i + '</button>';
    }
    html += '<button data-p="' + (pageResult.page + 1) + '"' +
      (pageResult.page < totalPages ? '' : ' disabled') + '>›</button>';
    pagerEl.innerHTML = html;

    pagerEl.querySelectorAll('button[data-p]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = parseInt(b.getAttribute('data-p'), 10);
        if (p >= 1 && p <= totalPages && p !== state.reviewPage) {
          state.reviewPage = p;
          closeReplyBox(); 
          loadReviews();

          document.getElementById('reviewFormBox').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function submitReview() {
    if (!state.user) { toast('请先登录', 'err'); return; }

    var rating = state.starPicker.getValue();      
    var content = document.getElementById('reviewContent').value.trim();

    if (!content) { toast('短评内容不能为空', 'err'); return; }
    if (content.length > 500) { toast('短评最长 500 个字符', 'err'); return; }

    var btn = document.getElementById('btnSubmitReview');
    btn.disabled = true;
    btn.textContent = '发表中…';

    window.api.addReview(movieId, { rating: rating, content: content })
      .then(function () {
        toast('影评发表成功', 'ok');
        document.getElementById('reviewContent').value = '';
        document.getElementById('charNow').textContent = '0';

        state.reviewPage = 1;
        loadDetail();
        loadReviews();
      })
      .catch(function (err) {
        if (err.code === 401) {
          toast('登录态已失效，请重新登录', 'err');
          setTimeout(function () { location.href = 'login.html'; }, 1200);
        } else {
          toast(err.message || '发表失败，请重试', 'err');
        }
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = '发表影评';
      });
  }

  function formatTime(t) {
    if (!t) return '';
    var today = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var todayStr = today.getFullYear() + '-' + p(today.getMonth() + 1) + '-' + p(today.getDate());
    var s = String(t);
    if (s.indexOf(todayStr) === 0) return '今天 ' + s.substring(11);
    return s;
  }

  function toast(message, type) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.className = 'toast show ' + (type === 'ok' ? 'ok' : 'err');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }
})();
