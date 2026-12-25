/* Efek muncul saat elemen terlihat di layar (scroll reveal) */
(function () {
    var items = document.querySelectorAll('.reveal');

    if (!('IntersectionObserver' in window)) {
        items.forEach(function (el) {
            el.classList.add('terlihat');
        });
        return;
    }

    var pengamat = new IntersectionObserver(function (entri) {
        entri.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('terlihat');
                pengamat.unobserve(e.target);
            }
        });
    }, { threshold: 0.15 });

    items.forEach(function (el) {
        /* jeda bertingkat: kartu kedua muncul setelah kartu pertama, dst. */
        var urutan = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--d', (urutan % 6) * 90 + 'ms');
        pengamat.observe(el);
    });
})();
