/* BARETI Module 1, site for the participants.
   Plain JavaScript, no library. The charts and the lists are built from the data
   in data/ (report_tables.json, kahoot_results.json, site_config.json).
   data/data.js holds the same data as JavaScript objects, so that the pages
   also work when they are opened from the disk. */

(function () {
  'use strict';

  var DATA = window.BARETI_DATA || {};
  var RED = '#E20031';
  var GREY = '#68737E';

  /* ---------- small helpers ---------- */

  /* a number stays on one line with its unit or its name: "Day 1", "USD 10 billion", "900 MW" */
  function bind(s) {
    s = String(s)
      .replace(/\b(Day|Session|Quiz|Table|Tables|Module|Plan|USD|EUR|KES) (\d)/g, '$1\u00A0$2')
      .replace(/(\d) (MW|GW|kW|kWh|MWh|GWh|TWh|kV|km|bn|billion|million|hours|years|players|questions|answers|notes)\b/g, '$1\u00A0$2');
    /* the last word of a text never stands alone on its line */
    var w = s.split(' ');
    var n = w.length;
    if (n >= 4 && w[n - 1].length <= 12 && w[n - 1].length + w[n - 2].length <= 22 && s.indexOf('://') < 0) {
      s = w.slice(0, n - 1).join(' ') + '\u00A0' + w[n - 1];
    }
    return s;
  }
  function esc(s) {
    return bind(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function cfg(path) {
    var o = DATA.config;
    path.split('.').forEach(function (k) { o = (o == null) ? undefined : o[k]; });
    return o;
  }
  function table(no) {
    var list = (DATA.tables && DATA.tables.tables) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].caption.indexOf('Table ' + no + ':') === 0) { return list[i]; }
    }
    return null;
  }
  function game(id) {
    var list = (DATA.kahoot && DATA.kahoot.games) || [];
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } }
    return null;
  }
  function toNum(s) { return parseFloat(String(s).replace(/,/g, '').replace('+', '')); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function bare(url) { return String(url).replace(/^[a-z]+:\/\/(www\.)?/, '').replace(/\/$/, ''); }

  /* ---------- data: on a web server the JSON files are the source ---------- */

  function loadData() {
    if (location.protocol === 'file:' || !window.fetch) { return Promise.resolve(); }
    function get(name) {
      return fetch('data/' + name).then(function (r) {
        if (!r.ok) { throw new Error(name); }
        return r.json();
      });
    }
    return Promise.all([get('report_tables.json'), get('kahoot_results.json'), get('site_config.json')])
      .then(function (d) { DATA.tables = d[0]; DATA.kahoot = d[1]; DATA.config = d[2]; })
      .catch(function () { /* keep the copy from data.js */ });
  }

  /* ---------- charts (inline SVG, horizontal bars) ---------- */

  var measurer = null;
  function textWidth(s, bold) {
    if (!measurer) { measurer = document.createElement('canvas').getContext('2d'); }
    measurer.font = (bold ? 'bold ' : '') + '14px Arial, Helvetica, sans-serif';
    return measurer.measureText(s).width;
  }
  function wrapText(s, max) {
    var words = String(s).split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      var test = cur ? cur + ' ' + w : w;
      if (cur && textWidth(test, true) > max) { lines.push(cur); cur = w; } else { cur = test; }
    });
    if (cur) { lines.push(cur); }
    return lines;
  }

  /* rows: [{label, value, text, hi, tag}] */
  function barChart(rows, width, title) {
    var W = Math.max(240, Math.floor(width));
    var valueRoom = 14 + Math.max.apply(null, rows.map(function (r) { return textWidth(r.text || String(r.value), true); }));
    var barMax = W - valueRoom;
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
    var y = 4, out = '', alt = [];
    rows.forEach(function (r) {
      var label = r.label + (r.tag ? ' (' + r.tag + ')' : '');
      wrapText(label, W - 4).forEach(function (ln) {
        y += 16;
        out += '<text x="0" y="' + y + '" font-size="14"' + (r.hi ? ' font-weight="bold"' : '') + '>' + esc(ln) + '</text>';
      });
      y += 6;
      var w = r.value > 0 ? Math.max(3, Math.round(barMax * r.value / max)) : 0;
      out += '<rect x="0" y="' + y + '" width="' + Math.max(w, 1) + '" height="16" fill="' + (r.hi ? RED : GREY) + '"></rect>';
      out += '<text x="' + (w + 8) + '" y="' + (y + 13) + '" font-size="14" font-weight="bold">' + esc(r.text || String(r.value)) + '</text>';
      y += 16 + 12;
      alt.push(label + ': ' + (r.text || r.value));
    });
    return '<svg role="img" viewBox="0 0 ' + W + ' ' + y + '" width="' + W + '" height="' + y + '" aria-label="' +
      esc(title + '. ' + alt.join(', ') + '.') + '"><title>' + esc(title) + '</title>' + out + '</svg>';
  }

  var chartJobs = [];
  function addChart(holder, rowsFn, title) {
    var job = { holder: holder, rowsFn: rowsFn, title: title, width: 0 };
    chartJobs.push(job);
    drawChart(job);
  }
  function drawChart(job) {
    var w = job.holder.clientWidth;
    if (!w || w === job.width) { return; }
    job.width = w;
    job.holder.innerHTML = barChart(job.rowsFn(), w, job.title);
  }
  function redrawCharts() { chartJobs.forEach(drawChart); }

  /* ---------- Kahoot ---------- */

  /* one game: one chart per question */
  function renderGame(el) {
    var g = game(el.getAttribute('data-game'));
    if (!g) { return; }
    var isQuiz = g.type === 'quiz';
    el.className = 'charts';
    g.questions.forEach(function (q) {
      var box = document.createElement('div');
      box.className = 'chart';
      var right = 0;
      q.options.forEach(function (o) { if (o.correct) { right = o.count; } });
      var html = '<h4>' + esc(q.n + '. ' + q.question) + '</h4>' +
        '<p class="meta">' + esc(q.answered + ' answers') + '</p><div class="plot"></div>';
      if (isQuiz) {
        html += '<p class="result">' + esc('Correct: ' + right + ' of ' + q.answered + ' (' + pct(right, q.answered) + '%)') + '</p>';
      }
      box.innerHTML = html;
      el.appendChild(box);
      addChart(box.querySelector('.plot'), function () {
        return q.options.map(function (o) {
          return { label: o.text, value: o.count, hi: o.correct === true, tag: o.correct === true ? 'correct answer' : '' };
        });
      }, q.question);
    });
  }

  /* the line under the name of a game: players, questions, share of correct answers */
  function fillGameSummary(el) {
    var g = game(el.getAttribute('data-game-summary'));
    var sub = el.querySelector('span');
    if (!g || !sub) { return; }
    var text = g.players + ' players, ' + g.questions.length + ' questions';
    if (g.type === 'quiz') {
      text += ', ' + pct(g.correct_answers, g.answers) + '% of the answers correct';
    } else {
      text += ', no correct answer';
    }
    sub.textContent = bind(text);
  }

  /* ---------- lab and Miro, from the tables of the report ---------- */

  /* yearly cost of the nine plans and of the plan of the model, from Table 16 */
  function renderLabChart(el) {
    var t = table(16);
    if (!t) { return; }
    var cost = t.header.indexOf('Yearly cost');
    var title = 'Yearly cost of the nine plans and of the plan of the model, in USD billion';
    el.className = 'chart';
    el.innerHTML = '<h4>' + esc(title) + '</h4><p class="meta">' + esc('Sorted by yearly cost. The lowest cost is at the top.') + '</p><div class="plot"></div>';
    addChart(el.querySelector('.plot'), function () {
      return t.rows.map(function (r) {
        var model = r[0] === 'Model';
        return { label: model ? 'Plan of the model' : 'Plan ' + r[0], value: toNum(r[cost]), text: r[cost], hi: model, tag: model ? 'least-cost plan' : '' };
      }).sort(function (a, b) { return a.value - b.value; });
    }, title);
  }

  /* a bar chart from two columns of a table: data-tablechart="table,label column,value column" */
  function renderTableChart(el) {
    var p = el.getAttribute('data-tablechart').split(',').map(Number);
    var t = table(p[0]);
    if (!t) { return; }
    var title = el.getAttribute('data-title') || t.caption.replace(/^Table \d+: /, '');
    el.className = 'chart';
    el.innerHTML = '<h4>' + esc(title) + '</h4><p class="meta">' + esc(el.getAttribute('data-meta') || '') + '</p><div class="plot"></div>';
    addChart(el.querySelector('.plot'), function () {
      var rows = t.rows.map(function (r) { return { label: r[p[1]], value: toNum(r[p[2]]), text: r[p[2]] }; });
      var top = Math.max.apply(null, rows.filter(function (r) { return !/^Other/.test(r.label); }).map(function (r) { return r.value; }));
      rows.forEach(function (r) { r.hi = r.value === top && !/^Other/.test(r.label); });
      return rows;
    }, title);
  }

  /* the words of the Miro notes by theme, from Table 13 */
  function renderWords(el) {
    var t = table(el.getAttribute('data-chips'));
    if (!t) { return; }
    var html = '<ul class="cards c3 flat">';
    t.rows.forEach(function (r) {
      html += '<li class="card"><h4>' + esc(r[0]) + ' <span class="count">' + esc(r[1]) + '</span></h4><p class="words">' +
        r[2].split(', ').map(function (w) { return '<span>' + esc(w) + '</span>'; }).join(' ') + '</p></li>';
    });
    el.innerHTML = html + '</ul>';
  }

  /* the green and pink notes of the tables, from Table 14 */
  function renderNotes(el) {
    var t = table(el.getAttribute('data-notes'));
    if (!t) { return; }
    var html = '<ul class="cards c3 flat pairs">';
    t.rows.forEach(function (r) {
      html += '<li class="card"><h4>Table ' + esc(r[0]) + '</h4><p class="sticky green"><span>Green note</span>' + esc(r[1]) +
        '</p><p class="sticky pink"><span>Pink note</span>' + esc(r[2]) + '</p></li>';
    });
    el.innerHTML = html + '</ul>';
  }

  /* kinds of data and their owners, from Table 15 */
  function renderDataCards(el) {
    var t = table(el.getAttribute('data-datacards'));
    if (!t) { return; }
    var html = '<ul class="cards c4 flat rows2">';
    t.rows.forEach(function (r) {
      html += '<li class="card"><h4>' + esc(r[0]) + '</h4><dl><dt>' + esc(t.header[1]) + '</dt><dd>' + esc(r[1]) + '</dd><dt>' +
        esc(t.header[2]) + '</dt><dd>' + esc(r[2]) + '</dd></dl></li>';
    });
    el.innerHTML = html + '</ul>';
  }

  /* ---------- parts that follow site_config.json ---------- */

  function applyConfig() {
    all('[data-text]').forEach(function (el) {
      var v = cfg(el.getAttribute('data-text'));
      if (v == null || v === '') { return; }
      el.textContent = bind(v);
    });
    all('[data-href]').forEach(function (el) {
      var v = cfg(el.getAttribute('data-href'));
      if (v) {
        el.setAttribute('href', v);
        if (el.hasAttribute('data-show-url')) { el.textContent = bare(v); }
      } else { el.removeAttribute('href'); }
    });
    all('[data-if-filled]').forEach(function (el) { el.hidden = !cfg(el.getAttribute('data-if-filled')); });
    all('[data-if-empty]').forEach(function (el) { el.hidden = !!cfg(el.getAttribute('data-if-empty')); });
    all('[data-if-true]').forEach(function (el) { el.hidden = cfg(el.getAttribute('data-if-true')) !== true; });
    var names = (cfg('trainers') || []).map(function (t) { return t.name.replace(/ /g, '\u00A0'); });
    all('[data-trainer-names]').forEach(function (el) { if (names.length) { el.textContent = names.join(' and '); } });
    all('[data-organisers]').forEach(function (el) {
      var o = cfg('site.organisers') || [];
      if (o.length) { el.innerHTML = o.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); }
    });
  }

  function renderTrainers() {
    var list = cfg('trainers') || [];
    all('[data-trainer]').forEach(function (el) {
      var t = list[Number(el.getAttribute('data-trainer'))];
      if (!t) { return; }
      var slug = t.name.toLowerCase().replace(/[^a-z]+/g, '-');
      var lines = (t.lines && t.lines.length) ? t.lines : [t.role];
      var html = '<div class="person"><img src="assets/img/portrait-' + esc(slug) + '.jpg" width="180" height="180" alt="Portrait of ' + esc(t.name) + '">' +
        '<div><h3>' + esc(t.name) + '</h3><ul class="lines">' + lines.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      if (t.sessions && t.sessions.length) {
        html += '<h4>Sessions</h4><ul class="sess">' + t.sessions.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      }
      var contact = '';
      if (t.email) { contact += '<li><a href="mailto:' + esc(t.email) + '">' + esc(t.email) + '</a></li>'; }
      if (t.linkedin) { contact += '<li><a href="' + esc(t.linkedin) + '" rel="noopener">LinkedIn</a></li>'; }
      if (t.website) { contact += '<li><a href="' + esc(t.website) + '" rel="noopener">' + esc(t.website_label || 'Website') + '</a></li>'; }
      if (contact) { html += '<h4>Contact</h4><ul class="contact">' + contact + '</ul>'; }
      el.innerHTML = html + '</div></div>';
    });
  }

  /* open-source tools: one card per tool, with what it is for */
  function renderTumTools(el) {
    var t = cfg('tum_open_source_tools');
    if (!t) { return; }
    var html = '<p>' + esc(t.intro) + '</p><ul class="cards c6 tools">';
    (t.tools || []).forEach(function (x) {
      html += '<li class="card"><h3>' + esc(x.name) + '</h3>';
      if (x.tags && x.tags.length) {
        html += '<ul class="chips">' + x.tags.map(function (g) { return '<li class="chip">' + esc(g) + '</li>'; }).join('') + '</ul>';
      }
      if (x.use_it_for) { html += '<p class="use"><strong>Use it to</strong> ' + esc(x.use_it_for.charAt(0).toLowerCase() + x.use_it_for.slice(1)) + '</p>'; }
      html += '<details class="about"><summary>What it is</summary><p>' + esc(x.description) + '</p><p>Licence: ' + esc(x.license) + '</p></details>';
      html += '<p class="more">';
      if (x.web_interface && x.web_interface.url) {
        html += '<a href="' + esc(x.web_interface.url) + '" rel="noopener">' + esc(x.web_interface.name) + ', its web interface</a>';
      }
      html += (x.url ? '<a href="' + esc(x.url) + '" rel="noopener">Repository of ' + esc(x.name) + '</a>' : '') + '</p></li>';
    });
    html += '</ul>';
    if (t.organisation) {
      html += '<p class="note" style="margin-top:16px">All repositories of the chair: <a href="' + esc(t.organisation) + '" rel="noopener">' + esc(bare(t.organisation)) + '</a></p>';
    }
    el.innerHTML = html;
  }

  /* every link that leaves the site, and every PDF, opens in a new tab */
  function newTabs() {
    all('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^[a-z]+:\/\//i.test(h) || /\.pdf$/i.test(h)) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    });
  }

  /* ---------- folding rows and the lightbox ---------- */

  function setupFolds() {
    all('details').forEach(function (d) { d.addEventListener('toggle', redrawCharts); });
    /* a link to a folded row opens it */
    function openTarget() {
      var id = location.hash.slice(1);
      var el = id && document.getElementById(id);
      if (el && el.tagName === 'DETAILS') { el.open = true; redrawCharts(); el.scrollIntoView(); }
    }
    window.addEventListener('hashchange', openTarget);
    openTarget();
  }

  function setupLightbox() {
    var zooms = all('.zoom');
    if (!zooms.length || !window.HTMLDialogElement) { return; }
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML = '<div class="bar"><span></span><button type="button" class="btn">Close</button></div>';
    var big = document.createElement('img');
    document.body.appendChild(dlg);
    dlg.querySelector('button').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });
    zooms.forEach(function (z) {
      z.addEventListener('click', function (ev) {
        ev.preventDefault();
        var img = z.querySelector('img');
        big.src = z.getAttribute('href') || img.src;
        big.alt = img.alt;
        dlg.appendChild(big);
        dlg.querySelector('span').textContent = z.getAttribute('data-title') || '';
        dlg.showModal();
      });
    });
  }

  /* ---------- start ---------- */

  function start() {
    applyConfig();
    all('[data-game-summary]').forEach(fillGameSummary);
    all('[data-game]').forEach(renderGame);
    all('[data-labchart]').forEach(renderLabChart);
    all('[data-tablechart]').forEach(renderTableChart);
    all('[data-chips]').forEach(renderWords);
    all('[data-notes]').forEach(renderNotes);
    all('[data-datacards]').forEach(renderDataCards);
    all('[data-tum-tools]').forEach(renderTumTools);
    renderTrainers();
    newTabs();
    setupFolds();
    setupLightbox();
    var timer = null;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(redrawCharts, 150);
    });
    document.documentElement.setAttribute('data-ready', '1');
  }

  function boot() { loadData().then(start); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); } else { boot(); }
})();
