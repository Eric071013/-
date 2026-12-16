(function () {
  'use strict';

  var BASE_URL = '';   

  function request(path, opts, auth) {
    opts = opts || {};
    var headers = { 'Content-Type': 'application/json' };
    if (auth !== false) {

      var token = window.auth ? window.auth.getToken() : null;
      if (token) headers['Authorization'] = 'Bearer ' + token;
    }
    var url = BASE_URL + path;

    return fetch(url, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {

      return res.json().catch(function () {
        throw { code: res.status, message: '服务异常（HTTP ' + res.status + '）' };
      });
    }).then(function (result) {

      if (result && result.code === 200) {
        return result.data;
      }

      if (result && result.code === 401) {
        localStorage.removeItem('mr_token');
        localStorage.removeItem('mr_user');
      }
      throw { code: result ? result.code : 500, message: (result && result.message) || '服务异常' };
    });
  }

  function get(path, params, auth) {
    if (params) {
      var qs = Object.keys(params)
        .filter(function (k) { return params[k] !== undefined && params[k] !== null && params[k] !== ''; })
        .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
        .join('&');
      if (qs) path += (path.indexOf('?') >= 0 ? '&' : '?') + qs;
    }
    return request(path, { method: 'GET' }, auth);
  }

  function post(path, body, auth) {
    return request(path, { method: 'POST', body: body }, auth);
  }

  window.api = {

    register: function (form) {
      return post('/api/auth/register', form, false);
    },

    login: function (form) {
      return post('/api/auth/login', form, false);
    },

    me: function () {
      return get('/api/users/me', null, true);
    },

    logout: function () {
      localStorage.removeItem('mr_token');
      localStorage.removeItem('mr_user');
    },

    listMovies: function (params) {
      return get('/api/movies', {
        keyword: params && params.keyword,
        page: params && params.page || 1,
        size: params && params.size || 12
      });
    },

    movieDetail: function (id) {
      return get('/api/movies/' + id);
    },

    addMovie: function (form) {
      return post('/api/movies', form, true);
    },

    listReviews: function (movieId, params) {
      return get('/api/movies/' + movieId + '/reviews', {
        page: params && params.page || 1,
        size: params && params.size || 10
      });
    },

    addReview: function (movieId, form) {
      return post('/api/movies/' + movieId + '/reviews', form, true);
    },

    deleteReview: function (movieId, reviewId) {
      return request('/api/movies/' + movieId + '/reviews/' + reviewId,
        { method: 'DELETE' }, true);
    }
  };
})();
