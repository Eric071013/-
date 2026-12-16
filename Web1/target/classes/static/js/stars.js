(function () {
  'use strict';

  window.renderStars = function (rating, size) {
    size = size || 'sm';
    var STAR_TEXT = '★★★★★'; 
    if (!rating || rating <= 0) {

      return '<span class="stars" data-size="' + size + '">' +
        '<span class="base">' + STAR_TEXT + '</span></span>';
    }

    var percent = Math.max(0, Math.min(100, (rating / 10) * 100));
    return '<span class="stars" data-size="' + size + '">' +
      '<span class="base">' + STAR_TEXT + '</span>' +
      '<span class="fill" style="width:' + percent + '%">' + STAR_TEXT + '</span>' +
      '</span>';
  };

  window.renderStarPicker = function (container, initialRating, onChange) {
    var value = (initialRating === 0) ? 0 : (initialRating || 8); 

    function paint() {
      var stars = container.querySelectorAll('.star');
      stars.forEach(function (s, i) {

        var threshold = (i + 1) * 2 - 1;
        s.classList.toggle('on', value >= threshold);
      });

      var hint = container.querySelector('.score-hint strong');
      if (hint) {
        hint.textContent = value > 0 ? (value + ' 分') : '未评分';
      }
      var clearBtn = container.querySelector('.star-clear');
      if (clearBtn) clearBtn.style.display = (value > 0) ? 'inline' : 'none';
    }

    var html = '';
    for (var i = 1; i <= 5; i++) {
      html += '<span class="star" data-rating="' + (i * 2) + '" title="' + (i * 2) + ' 分">★</span>';
    }
    html += '<span class="score-hint"><strong>' +
      (value > 0 ? value : '未评分') + '</strong> / 10 分</span>';

    html += ' <a class="star-clear" href="javascript:void(0)" ' +
      'style="display:none; font-size:12px; color:var(--text-dim); text-decoration:underline;">暂不评分</a>';
    container.innerHTML = html;

    container.querySelectorAll('.star').forEach(function (s) {
      s.addEventListener('click', function () {
        value = parseInt(s.getAttribute('data-rating'), 10);
        paint();
        if (onChange) onChange(value);
      });
    });
    var clearBtn = container.querySelector('.star-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        value = 0;
        paint();
        if (onChange) onChange(0);
      });
    }
    paint();
    return {

      getValue: function () { return value; },

      setValue: function (v) { value = v; paint(); }
    };
  };
})();
