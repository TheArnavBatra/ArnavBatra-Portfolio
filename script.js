(function () {
  "use strict";
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // "Get in touch" opens the visitor's mail app via mailto. Many people have no
  // mail app set up, so also copy the address and say so on the page.
  var btn = document.getElementById("contactBtn");
  var note = document.getElementById("contactNote");
  if (btn && note) {
    var email = "batra7@wisc.edu";
    var timer;
    btn.addEventListener("click", function () {
      var show = function (copied) {
        note.innerHTML = copied
          ? "Copied <a href=\"mailto:" + email + "\">" + email + "</a> to your clipboard."
          : "Email me at <a href=\"mailto:" + email + "\">" + email + "</a>.";
        note.classList.add("is-shown");
        clearTimeout(timer);
        timer = setTimeout(function () { note.classList.remove("is-shown"); }, 8000);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(function () { show(true); }, function () { show(false); });
      } else {
        show(false);
      }
    });
  }
})();
