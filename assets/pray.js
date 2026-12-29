/* The Week of Prayer page. The week's prayers come from /assets/pray/<theme>.js (window.OTL_WEEK).
   What a parent types (name, son or daughter, age) is held in this page's memory only: it is not
   saved on the device and never sent anywhere. The saved picture is drawn on the phone. */
(function () {
  var W = window.OTL_WEEK, root = document.getElementById('pray');
  if (!W || !root) return;

  var AGES = [['little_ones', 'Little Ones', '0 to 5'], ['growing_ones', 'Growing Ones', '6 to 12'], ['young_ones', 'Young Ones', '13 and up']];
  var PRON = { son: { 'he/she': 'he', 'him/her': 'him', 'his/her': 'his' }, daughter: { 'he/she': 'she', 'him/her': 'her', 'his/her': 'her' } };
  var WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var PARTS = ['Praise', 'Ask', 'Thanks'];
  var who = { name: '', child: null, age: null };
  var DAY = 864e5, first = new Date(W.start[0], W.start[1] - 1, W.start[2]);

  /* Which day of the week it is on the visitor's own phone: 1 to 7 during the week, less before, more after. */
  function today() {
    var now = new Date(), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var PREVIEW = false;   // 29 December 2026: lets the founder look ahead on the live site with ?on=; set to false to switch it off
    var m = (local || PREVIEW) && /[?&]on=(\d{4})-(\d\d)-(\d\d)/.exec(location.search);   // otherwise for testing on a developer's machine only
    try {   // the look-ahead lasts for the visit, so it survives a link that drops the ?on= part
      if (m) sessionStorage.setItem('otl-on', m[0]);
      else if (local || PREVIEW) m = /on=(\d{4})-(\d\d)-(\d\d)/.exec(sessionStorage.getItem('otl-on') || '');
    } catch (e) {}
    if (m) now = new Date(+m[1], +m[2] - 1, +m[3]);
    var d = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - first) / DAY) + 1;
    var OPEN_EARLY = false;   // 29 December 2026, founder: every day open before the week begins, so he can look the pages over. Set to false to close them again; from the first day the real date takes over either way.
    return d < 1 && OPEN_EARLY && !m ? 7 : d;
  }
  function dateOf(n) { return new Date(first.getFullYear(), first.getMonth(), first.getDate() + n - 1); }
  /* Dates are written the way the founder says them: Friday, 1st January. */
  function nth(n) { var t = n % 100; return n + (t > 10 && t < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }
  function dayth(on) { return WEEKDAY[on.getDay()] + ', ' + nth(on.getDate()); }
  function opens(n, d) {
    var on = dateOf(n);
    if (n - d === 1) return 'tomorrow';
    return dayth(on) + ' ' + MONTH[on.getMonth()];
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function curly(s) { return s.replace(/'/g, '’'); }
  /* A prayer line as pieces: [text, isColoured]. The name goes in as plain text, never as markup. */
  function pieces(line) {
    return line.split('**').map(function (part, i) {
      var t = part.replace(/\[(name|he\/she|him\/her|his\/her)\]/g, function (_, k) { return k === 'name' ? who.name : PRON[who.child][k]; });
      return [curly(t), i % 2 === 1];
    }).filter(function (p) { return p[0]; });
  }
  function show(view) { root.textContent = ''; root.appendChild(view); window.scrollTo(0, 0); }
  function count(name) { if (window.otlCount) window.otlCount(name); }
  function ready() { return who.name && who.child && who.age; }

  /* Store links. The App Store button shows once APPLE_LIVE is true: set it the day Apple approves. */
  var STORES = { apple: 'https://apps.apple.com/app/id6824307573', google: 'https://play.google.com/store/apps/details?id=com.blventerprises.overtheirlives' };
  var APPLE_LIVE = false;

  /* The way to the app. After a prayer it speaks of the child by name; the name is only ever on this page. */
  function appLine(named) {
    var box = el('div', 'app'), them = named ? who.name : 'your child';
    box.appendChild(el('p', 'app-lead', 'Get the Over Their Lives app'));
    box.appendChild(el('p', null, 'to keep praying, speaking, and declaring over ' + them + ' every day.'));
    var row = el('div', 'badges');
    [['apple', 'app-store-badge.svg', 'Download on the App Store', 42], ['google', 'google-play-badge.png', 'Get it on Google Play', 62]].forEach(function (b) {
      if (b[0] === 'apple' && !APPLE_LIVE) return;
      var a = el('a'); a.href = STORES[b[0]]; a.target = '_blank'; a.rel = 'noopener';
      var img = el('img'); img.src = '/assets/pray/' + b[1]; img.alt = b[2]; img.style.height = b[3] + 'px';
      a.appendChild(img); row.appendChild(a);
    });
    box.appendChild(row);
    return box;
  }

  /* ---------- the seven days ---------- */
  function week(say) {
    var d = today(), after = d > 7, v = el('div');
    var hero = el('div', 'hero'), art = el('img'); art.src = '/assets/pray/' + W.slug + '-scene.jpg'; art.alt = '';
    var inn = el('div', 'in'); inn.appendChild(el('div', 'label', W.label));
    var h = el('h1', 'heavy'); h.appendChild(document.createTextNode(curly(W.headline[0]))); h.appendChild(el('span', null, W.headline[1]));
    inn.appendChild(h); inn.appendChild(el('p', null, 'Seven prayers, one for each day. Add your child’s name and pray each one over them.'));
    if (d >= 1) {   // once the week has begun: straight to today's prayer (or the first, after the week)
      var now = el('button', 'btn hero-go', after ? 'Begin with day 1' : 'Pray today’s prayer'); now.type = 'button';
      now.addEventListener('click', function () { location.hash = 'day-' + (after ? 1 : d); }); inn.appendChild(now);
    }
    hero.appendChild(art); hero.appendChild(inn); v.appendChild(hero);

    var a = dateOf(1), z = dateOf(7), span = nth(a.getDate()) + ' to ' + nth(z.getDate()) + ' ' + MONTH[z.getMonth()] + ' ' + z.getFullYear();
    var col = el('div', 'col wk'), main = el('div');
    main.appendChild(el('p', 'dates', after ? 'Prayed together from ' + span + '. All seven prayers stay open.'
      : dayth(a) + ' to ' + dayth(z) + ' ' + MONTH[z.getMonth()] + '. A new prayer opens each morning.'));
    var note = el('p', 'note', after ? 'Pray them in any order, as often as you like.'
      : d < 1 ? 'This prayer theme opens on ' + dayth(a) + ' ' + MONTH[a.getMonth()] + '.'
      : 'Each prayer stays open once it opens, so you can begin at any point.');
    note.setAttribute('aria-live', 'polite'); if (say) note.textContent = say;
    var list = el('ol', 'week');
    W.days.forEach(function (day, i) {
      var n = i + 1, open = n <= d, li = el('li'), b = el('button'); b.type = 'button';
      var t = el('span', 't', curly(day.title));
      b.appendChild(el('span', 'n', n)); b.appendChild(t);
      if (!after && n === d) { li.className = 'today'; b.appendChild(el('span', 'tag', 'TODAY')); }
      if (!open) {
        li.className = 'shut' + (n === d + 1 ? ' next' : '');
        var when = opens(n, d);
        t.appendChild(el('span', 'when', 'Opens ' + when));
        if (n === d + 1) b.appendChild(el('span', 'tag', 'TOMORROW'));
        b.setAttribute('aria-disabled', 'true');
        b.addEventListener('click', function () { note.textContent = 'This prayer opens ' + (when === 'tomorrow' ? 'tomorrow' : 'on ' + when) + '.'; note.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
      } else {
        var go = el('span', 'go', '→'); go.setAttribute('aria-hidden', 'true'); b.appendChild(go);
        b.addEventListener('click', function () { location.hash = 'day-' + n; });
      }
      li.appendChild(b); list.appendChild(li);
    });
    main.appendChild(list); main.appendChild(note);
    var side = el('div', 'side'); side.appendChild(appLine());
    col.appendChild(main); col.appendChild(side); v.appendChild(col);
    show(v);
  }

  /* ---------- the three questions, asked once a visit ---------- */
  function ask(n) {
    var v = el('div', 'ask'), top = el('div', 'top');
    top.appendChild(el('span', 'label', 'Day ' + n + ' · ' + curly(W.days[n - 1].title)));
    var close = el('button', 'linkish', 'Close'); close.type = 'button'; close.addEventListener('click', function () { location.hash = ''; });
    top.appendChild(close); v.appendChild(top);
    v.appendChild(el('h2', 'heavy', 'Who are you praying for?'));
    v.appendChild(el('p', 'lede', 'We’ll write their name into each prayer.'));

    var f1 = el('div', 'field'), lab = el('label', 'lab', 'Their first name'); lab.htmlFor = 'pw-name';
    var input = el('input', 'name'); input.id = 'pw-name'; input.type = 'text'; input.maxLength = 30; input.placeholder = 'Their first name';
    input.autocomplete = 'off'; input.setAttribute('autocapitalize', 'words'); input.value = who.name;
    f1.appendChild(lab); f1.appendChild(input); v.appendChild(f1);

    var priv = el('p', 'private'), btn = el('button', 'btn', 'Continue'); btn.type = 'button';
    function sync() {
      who.name = input.value.trim().replace(/\s+/g, ' ');
      privText.textContent = (who.name ? who.name + '’s name' : 'The name') + ' stays on your phone. It is never sent to us.';
      btn.disabled = !ready();
    }
    function chips(label, key, options) {
      var f = el('fieldset', 'field'), row = el('div', 'row'); f.appendChild(el('legend', 'lab', label));
      options.forEach(function (o) {
        var c = el('button', 'chip', o[1]); c.type = 'button'; if (o[2]) c.appendChild(el('small', null, o[2]));
        c.setAttribute('aria-pressed', String(who[key] === o[0]));
        c.addEventListener('click', function () {
          who[key] = o[0];
          Array.prototype.forEach.call(row.children, function (x) { x.setAttribute('aria-pressed', String(x === c)); });
          sync();
        });
        row.appendChild(c);
      });
      if (options.length === 3) row.className = 'row three';
      f.appendChild(row); v.appendChild(f);
    }
    chips('You’re praying for', 'child', [['daughter', 'A daughter'], ['son', 'A son']]);
    chips('Their age', 'age', AGES);

    var NS = 'http://www.w3.org/2000/svg', lock = document.createElementNS(NS, 'svg');
    lock.setAttribute('width', 18); lock.setAttribute('height', 20); lock.setAttribute('viewBox', '0 0 18 20'); lock.setAttribute('aria-hidden', 'true'); lock.style.cssText = 'flex:none;margin-top:2px';
    var r = document.createElementNS(NS, 'rect'), p = document.createElementNS(NS, 'path');
    [['x', 2], ['y', 8], ['width', 14], ['height', 11], ['rx', 2.5]].forEach(function (a) { r.setAttribute(a[0], a[1]); });
    p.setAttribute('d', 'M5 8V5.5a4 4 0 0 1 8 0V8');
    [r, p].forEach(function (s) { s.setAttribute('fill', 'none'); s.setAttribute('stroke', '#6B6156'); s.setAttribute('stroke-width', 1.8); lock.appendChild(s); });
    var privText = el('span'); priv.appendChild(lock); priv.appendChild(privText); v.appendChild(priv);

    input.addEventListener('input', sync);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !btn.disabled) btn.click(); });
    btn.addEventListener('click', function () { if (ready()) prayer(n); });
    v.appendChild(btn); sync(); show(v);
  }

  /* ---------- a prayer ---------- */
  function para(line) {
    var p = el('p');
    pieces(line).forEach(function (x) { p.appendChild(x[1] ? el('b', null, x[0]) : document.createTextNode(x[0])); });
    return p;
  }
  function icon(d) {
    var NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    g.setAttribute('viewBox', '0 0 24 24'); g.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); g.appendChild(p); return g;
  }
  /* The whole prayer on one page, on the week's own picture. As in the app, what lies ahead is dim and
     comes up to full strength as the parent reaches it. */
  function prayer(n) {
    var day = W.days[n - 1], v = el('div', 'room'), bg = el('div', 'room-bg'), inn = el('div', 'room-in');
    /* each day's room has its own picture, /assets/pray/<theme>-room-<n>.jpg; the week's scene stands in if one is missing */
    var shade = 'linear-gradient(180deg, rgba(46,16,9,.92), rgba(64,24,13,.8) 30%, rgba(54,20,11,.84) 62%, rgba(32,11,6,.96)), ';
    var own = new Image(); own.onerror = function () { bg.style.backgroundImage = shade + 'url(/assets/pray/' + W.slug + '-scene.jpg)'; };
    own.src = '/assets/pray/' + W.slug + '-room-' + n + '.jpg';
    bg.style.backgroundImage = shade + 'url(' + own.src + ')';
    v.appendChild(bg); v.appendChild(inn);

    var top = el('div', 'room-top'), back = el('button', null, '← All seven days'); back.type = 'button';
    back.addEventListener('click', function () { location.hash = ''; });
    top.appendChild(back); top.appendChild(el('span', null, 'Day ' + n + ' of 7')); inn.appendChild(top);

    var body = el('div', 'room-body'), ahead = [];
    function add(node, plain) { if (!plain) { node.classList.add('ahead'); ahead.push(node); } body.appendChild(node); return node; }
    add(el('span', 'label', 'The Word'), true);
    add(el('h1', 'heavy', curly(day.title)), true);
    var forr = el('p', 'for', 'A prayer for ' + who.name + ' · '), change = el('button', 'linkish', 'change'); change.type = 'button';
    change.addEventListener('click', function () { ask(n); }); forr.appendChild(change); add(forr, true);
    var word = el('div', 'verse'); word.appendChild(el('p', null, '“' + curly(day.verse) + '”')); word.appendChild(el('span', 'label', day.ref + ' · ' + W.translation));
    add(word, true);
    day.prayers[who.age].forEach(function (lines, i) {
      add(el('span', 'label part-label', PARTS[i]));
      lines.forEach(function (l) { var p = para(l); p.className = 'line'; add(p); });
    });
    var amen = el('div', 'amen'); amen.appendChild(el('p', 'line', 'In Jesus’ name,')); amen.appendChild(el('div', 'heavy', 'Amen.')); add(amen);

    var end = el('div', 'end');
    var orbs = el('div', 'orbs');
    var keep = el('button', 'orb'), keepWord = el('span', null, 'Save'); keep.type = 'button';
    keep.appendChild(icon('M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14')); keep.appendChild(keepWord);
    keep.setAttribute('aria-label', 'Save this prayer as a picture');
    keep.addEventListener('click', function () {
      keep.disabled = true; keepWord.textContent = 'Making…';
      picture(n).then(share, function () {}).then(function () { keep.disabled = false; keepWord.textContent = 'Save'; });
      count('web_share');
    });
    var send = el('button', 'orb'), sendWord = el('span', null, 'Send'); send.type = 'button';
    send.appendChild(icon('M12 15V4M8 7.5 12 3.5l4 4M6 11.5v7.5h12v-7.5')); send.appendChild(sendWord);
    send.setAttribute('aria-label', 'Send this prayer to another parent');
    send.addEventListener('click', function () {   // the phone's own share sheet, with this page's address; no name goes with it
      var link = location.origin + location.pathname, words = 'A prayer to pray over your child: ' + curly(day.title);
      if (navigator.share) return navigator.share({ title: curly(W.theme), text: words, url: link }).catch(function () {});
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { sendWord.textContent = 'Link copied'; setTimeout(function () { sendWord.textContent = 'Send'; }, 2000); });
    });
    orbs.appendChild(keep); orbs.appendChild(send); end.appendChild(orbs);
    end.appendChild(el('p', 'orbs-note', 'Save keeps the whole prayer as one picture on your phone.'));

    var d = today(), nxt = W.days[n];
    if (nxt) {   // what comes next: a card to tap if it is already open, a plain card if it opens later
      var open = n + 1 <= d, card = el(open ? 'button' : 'div', 'next-card'), txt = el('span');
      txt.appendChild(el('small', null, open ? 'Next prayer' : n === d ? 'Tomorrow' : 'Opens ' + opens(n + 1, d)));
      txt.appendChild(el('strong', null, curly(nxt.title))); card.appendChild(txt);
      if (open) { card.type = 'button'; var go = el('em', null, '→'); go.setAttribute('aria-hidden', 'true'); card.appendChild(go); card.addEventListener('click', function () { location.hash = 'day-' + (n + 1); }); }
      end.appendChild(card);
    }
    var all = el('button', 'all', 'All seven days'); all.type = 'button'; all.addEventListener('click', function () { location.hash = ''; }); end.appendChild(all);
    add(end);

    inn.appendChild(body); inn.appendChild(el('div', 'room-veil'));
    v.appendChild(appLine(true));
    show(v);

    /* Bring each line up as it comes into the lower part of the screen. Without the means to watch, show everything. */
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || still) ahead.forEach(function (x) { x.classList.add('reached'); });
    else {
      var watch = new IntersectionObserver(function (seen) {
        seen.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('reached'); watch.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -22% 0px' });
      ahead.forEach(function (x) { watch.observe(x); });
    }
    count('web_prayer_begun');
  }

  /* ---------- the saved picture: one tall image, drawn here on the phone ---------- */
  function picture(n) {
    var day = W.days[n - 1], PW = 1080, PAD = 96, IN = PW - PAD * 2;
    var F = '"Fraunces", Georgia, serif', R = '"Radio Canada Big", "DM Sans", sans-serif';
    var CREAM = '#FAF7F0', INK = '#241F1A', GOLD = '#F2C879', GOLDDARK = '#8A6A2A', THEME = W.colour;
    var fonts = ['600 104px ' + F, '400 42px ' + F, '600 42px ' + F, '500 36px ' + R, '600 26px ' + R, '500 26px "DM Sans"', 'italic 46px "Literata"', '600 50px ' + F, '400 30px ' + R];
    var loaded = document.fonts && document.fonts.load ? Promise.all(fonts.map(function (f) { return document.fonts.load(f).catch(function () {}); })) : Promise.resolve();
    function img(src) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
    /* each day has its own cover picture, /assets/pray/<theme>-day-<n>.jpg; the week's scene stands in if one is missing */
    var scene = img('/assets/pray/' + W.slug + '-day-' + n + '.jpg').then(function (im) { return im || img('/assets/pray/' + W.slug + '-scene.jpg'); });
    var PEACH = '#F4E7D3', DEEP = '#5A2416';

    return Promise.all([loaded, img('/assets/pray/mark-one-colour.svg'), scene, img('/assets/pray/google-play-badge.png'), APPLE_LIVE ? img('/assets/pray/app-store-badge.svg') : null]).then(function (got) {
      var canvas = document.createElement('canvas'), c = canvas.getContext('2d');
      /* words as runs [text, font, colour]; wraps to width and returns the height used */
      function flow(runs, x, y, width, lh, draw, centre) {
        var lines = [[]], w = 0;
        runs.forEach(function (run) {
          c.font = run[1];
          run[0].split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            var tw = c.measureText(tok).width;
            if (/^\s+$/.test(tok)) { if (w > 0) { lines[lines.length - 1].push([tok, run[1], run[2], tw]); w += tw; } return; }
            if (w + tw > width && w > 0) { lines.push([]); w = 0; }
            lines[lines.length - 1].push([tok, run[1], run[2], tw]); w += tw;
          });
        });
        if (draw) lines.forEach(function (line, i) {
          while (line.length && /^\s+$/.test(line[line.length - 1][0])) line.pop();
          var total = line.reduce(function (s, t) { return s + t[3]; }, 0), cx = centre ? x + (width - total) / 2 : x;
          line.forEach(function (t) { c.font = t[1]; c.fillStyle = t[2]; c.fillText(t[0], cx, y + i * lh); cx += t[3]; });
        });
        return lines.length * lh;
      }
      /* small capitals with wide spacing, drawn letter by letter so every browser spaces them alike */
      function spaced(text, x, y, font, colour, gap, draw, centre, width) {
        c.font = font; text = text.toUpperCase();
        var words = text.split(' '), lines = [''], fits = function (s) { return c.measureText(s).width + gap * s.length <= width; };
        words.forEach(function (wd) { var t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + wd : wd; if (fits(t) || !lines[lines.length - 1]) lines[lines.length - 1] = t; else lines.push(wd); });
        var lh = parseInt(font.match(/(\d+)px/)[1], 10) * 1.6;
        if (draw) lines.forEach(function (line, i) {
          var total = 0, k; for (k = 0; k < line.length; k++) total += c.measureText(line[k]).width + gap;
          var cx = centre ? x + (width - total + gap) / 2 : x; c.fillStyle = colour;
          for (k = 0; k < line.length; k++) { c.fillText(line[k], cx, y + i * lh); cx += c.measureText(line[k]).width + gap; }
        });
        return lines.length * lh;
      }
      function width(text, font, gap) { c.font = font; var t = 0, k; for (k = 0; k < text.length; k++) t += c.measureText(text[k]).width + gap; return t - gap; }
      function wreath(colour, size, x, y) {
        if (!got[1]) return;
        var m = document.createElement('canvas'); m.width = m.height = size * 2; var mc = m.getContext('2d');
        mc.drawImage(got[1], 0, 0, size * 2, size * 2); mc.globalCompositeOperation = 'source-in'; mc.fillStyle = colour; mc.fillRect(0, 0, size * 2, size * 2);
        c.drawImage(m, x, y, size, size);
      }
      function lay(draw) {
        c.textBaseline = 'top';
        var y = 72, pic = got[2], picH = pic ? Math.round(pic.height * PW / pic.width) : 0;
        /* the header: the theme colour, the day's cut-paper picture under the title, and a soft curve into the page */
        if (draw) {
          c.fillStyle = THEME; c.fillRect(0, 0, PW, draw.top);
          if (pic) {
            c.drawImage(pic, 0, draw.picY, PW, picH);
            var g = c.createLinearGradient(0, draw.picY, 0, draw.picY + 330);
            g.addColorStop(0, THEME); g.addColorStop(.25, THEME); g.addColorStop(1, 'rgba(168,75,51,0)');
            c.fillStyle = g; c.fillRect(0, draw.picY - 1, PW, 332);
          }
          c.fillStyle = CREAM; c.beginPath(); c.ellipse(PW / 2, draw.top, PW / 2 + 40, 66, 0, 0, Math.PI * 2); c.fill();
          wreath(GOLD, 52, PAD, y);
          spaced('Over Their Lives', PAD + 70, y + 14, '600 22px ' + R, GOLD, 6.6, true, false, IN);
          var dl = 'DAY ' + n + ' OF 7'; spaced(dl, PW - PAD - width(dl, '600 22px ' + R, 4.4), y + 14, '600 22px ' + R, 'rgba(250,247,240,.82)', 4.4, true, false, IN);
        }
        y += 52 + 44;
        y += spaced(curly(W.theme), PAD, y, '600 23px ' + R, 'rgba(250,247,240,.78)', 4.6, draw, false, IN) + 8;
        c.font = '600 34px ' + R; if (draw) { c.fillStyle = GOLD; c.fillText('A prayer for ' + who.name, PAD, y); } y += 34 * 1.3 + 12;
        y += flow([[curly(day.head[0]), '600 104px ' + F, CREAM], [curly(day.head[1]), '600 104px ' + F, GOLD]], PAD - 4, y, IN + 8, 104, draw);
        var picY = y - 210, topH = pic ? picY + picH : y + 110;
        y = topH + 30;
        /* the scripture: large italics under a gold quote mark */
        c.font = '600 170px ' + F; if (draw) { c.fillStyle = GOLD; c.fillText('“', (PW - c.measureText('“').width) / 2, y); } y += 96;
        y += flow([[curly(day.verse), 'italic 46px "Literata", Georgia, serif', DEEP]], PAD + 16, y, IN - 32, 67, draw, true) + 14;
        var ref = (day.ref + ' · ' + W.translation).toUpperCase(), rw = width(ref, '600 22px ' + R, 4.4);
        if (draw) {
          spaced(ref, (PW - rw) / 2, y, '600 22px ' + R, GOLDDARK, 4.4, true, false, IN);
          c.fillStyle = '#E2CFA6'; c.fillRect(PAD + 16, y + 12, (IN - 32 - rw) / 2 - 28, 2); c.fillRect((PW + rw) / 2 + 28, y + 12, (IN - 32 - rw) / 2 - 28, 2);
        }
        y += 35 + 70;
        /* the prayer */
        day.prayers[who.age].forEach(function (lines, i) {
          y += 16; y += spaced(PARTS[i], PAD, y, '600 22px ' + R, GOLDDARK, 4.4, draw, false, IN) - 13 + 22;
          lines.forEach(function (l) {
            y += flow(pieces(l).map(function (x) { return [x[0], (x[1] ? '600' : '400') + ' 42px ' + F, x[1] ? THEME : INK]; }), PAD, y, IN, 60, draw) + 30;
          });
        });
        y += 12; y += flow([['In Jesus’ name,', '400 42px ' + F, INK]], PAD, y, IN, 60, draw) + 30;
        y += flow([['Amen.', '600 96px ' + F, THEME]], PAD, y, IN, 106, draw) + 70;
        /* the foot: the app, in the founder's words, and the store badges */
        if (draw) { c.fillStyle = PEACH; c.fillRect(0, y, PW, draw.height - y); }
        y += 66;
        if (draw) wreath(THEME, 80, (PW - 80) / 2, y);
        y += 80 + 26;
        y += flow([['Get the Over Their Lives app', '600 50px ' + F, INK]], PAD, y, IN, 62, draw, true) + 10;
        y += flow([['to keep praying, speaking, and declaring over ' + who.name + ' every day.', '400 30px ' + R, '#5B5147']], PAD + 90, y, IN - 180, 42, draw, true) + 30;
        var gH = 132, gW = got[3] ? Math.round(got[3].width * gH / got[3].height) : 0, aH = 90, aW = got[4] ? Math.round(got[4].width * aH / got[4].height) : 0;
        if (draw) {
          var bx = (PW - gW - (aW ? aW + 12 : 0)) / 2;
          if (got[3]) c.drawImage(got[3], bx, y, gW, gH);
          if (got[4]) c.drawImage(got[4], bx + gW + 12, y + (gH - aH) / 2, aW, aH);
        }
        y += gH + 22;
        y += flow([['overtheirlives.com', '600 28px ' + R, THEME]], PAD, y, IN, 36, draw, true) + 70;
        return { top: topH, picY: picY, height: y };
      }
      canvas.width = PW; canvas.height = 10;
      var size = lay(false);
      canvas.height = Math.ceil(size.height);
      c.fillStyle = CREAM; c.fillRect(0, 0, PW, canvas.height);
      lay(size);
      return new Promise(function (ok, no) { canvas.toBlob(function (b) { b ? ok({ blob: b, day: n }) : no(); }, 'image/png'); });
    });
  }
  function share(made) {
    var name = 'over-their-lives-prayer-day-' + made.day + '.png', file;
    try { file = new File([made.blob], name, { type: 'image/png' }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file] }).catch(function () {});
    var a = el('a'); a.href = URL.createObjectURL(made.blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  window.otlPrayPicture = picture;   // lets the picture be checked without the share sheet

  /* ---------- which view ---------- */
  function route() {
    var m = /^#day-([1-7])$/.exec(location.hash), n = m && +m[1], d = today();
    if (!n) return week();
    if (n > d) { var when = opens(n, d); return week('This prayer opens ' + (when === 'tomorrow' ? 'tomorrow' : 'on ' + when) + '.'); }
    ready() ? prayer(n) : ask(n);
  }
  window.addEventListener('hashchange', route);
  route();
})();
