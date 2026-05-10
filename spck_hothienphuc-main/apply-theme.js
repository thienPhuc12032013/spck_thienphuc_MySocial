/**
 * apply-theme.js
 * Chạy sớm nhất có thể để apply màu từ localStorage vào CSS Variables.
 * Include file này ở <head> của mọi trang có đăng nhập.
 */
(function() {
  var palette = {
    pink:   { primary: '#ff2d55', g1: '#ff2d55', g2: '#ff7a18' },
    blue:   { primary: '#0ea5e9', g1: '#00c6ff', g2: '#0072ff' },
    green:  { primary: '#10b981', g1: '#11998e', g2: '#38ef7d' },
    purple: { primary: '#818cf8', g1: '#667eea', g2: '#764ba2' }
  };

  var color = localStorage.getItem('themeColor') || 'pink';
  var c = palette[color] || palette.pink;

  var root = document.documentElement;
  root.style.setProperty('--primary',  c.primary);
  root.style.setProperty('--gradient', 'linear-gradient(135deg, ' + c.g1 + ', ' + c.g2 + ')');
})();
