/* The Week of Prayer page. The week's prayers come from /assets/pray/<theme>.js (window.OTL_WEEK).
   What a parent types (name, son or daughter, age) is held in this page's memory only: it is not
   saved on the device and never sent anywhere. The saved picture is drawn on the phone. */
(function () {
  var W = window.OTL_WEEK, root = document.getElementById('pray');
  if (!W || !root) return;
  /* each week brings its own colours: the theme, the deep tone for scripture, and the four shades laid over the room picture.
     A week that names none gets the first week's warm browns. */
  var ROOM = W.room || ['46,16,9', '64,24,13', '54,20,11', '32,11,6'], DEEPTONE = W.deep || '#5A2416';
  /* headings in the saved picture and the whole-week file take the navy of the cut-paper pictures, never black (founder, 30 December 2026) */
  var HEADTONE = W.heading || '#1A2B44';
  root.style.setProperty('--theme', W.colour);
  if (W.room) { root.style.setProperty('--room', 'rgb(' + ROOM[1] + ')'); root.style.setProperty('--veil', ROOM[3]); }

  var AGES = [['little_ones', 'Little Ones', '0 to 5'], ['growing_ones', 'Growing Ones', '6 to 12'], ['young_ones', 'Young Ones', '13 and up']];
  var PRON = { son: { 'he/she': 'he', 'him/her': 'him', 'his/her': 'his' }, daughter: { 'he/she': 'she', 'him/her': 'her', 'his/her': 'her' } };
  var WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var PARTS = ['Praise', 'Ask', 'Thanks'];
  /* a day may carry its own title for Little Ones, as the app does; named(day) gives the title and heading for the age chosen */
  function named(day) { return (who.age === 'little_ones' && day.little) || day; }
  var who = { name: '', child: null, age: null };
  var DAY = 864e5, first = new Date(W.start[0], W.start[1] - 1, W.start[2]);
  /* The whole-week file is sold from 15 January 2027; before that day it is made at no charge (founder, 30 December 2026).
     NOW is the date today() last worked from, so a look-ahead date on a developer's machine moves this too. */
  var SOLD_FROM = new Date(2027, 0, 15), NOW = new Date(), LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), landed = false;
  function sold() { today(); return W.slug !== 'purpose' && NOW >= SOLD_FROM; }   // the first week, Purpose, stays at no charge for good (founder, 30 December 2026)

  /* Which day of the week it is on the visitor's own phone: 1 to 7 during the week, less before, more after. */
  function today() {
    var now = new Date(), local = /^(localhost|127\.0\.0\.1)$|\.vercel\.app$/.test(location.hostname);   // also Vercel's own preview addresses, so a build can be tried there with ?on= before its day
    var PREVIEW = false;   // 29 December 2026: lets the founder look ahead on the live site with ?on=; set to false to switch it off
    var m = (local || PREVIEW) && /[?&]on=(\d{4})-(\d\d)-(\d\d)/.exec(location.search);   // otherwise for testing on a developer's machine only
    try {   // the look-ahead lasts for the visit, so it survives a link that drops the ?on= part
      if (m) sessionStorage.setItem('otl-on', m[0]);
      else if (local || PREVIEW) m = /on=(\d{4})-(\d\d)-(\d\d)/.exec(sessionStorage.getItem('otl-on') || '');
    } catch (e) {}
    if (m) now = new Date(+m[1], +m[2] - 1, +m[3]);
    NOW = now;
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
      var t = el('span', 't', curly(named(day).title));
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
    var shade = 'linear-gradient(180deg, rgba(' + ROOM[0] + ',.92), rgba(' + ROOM[1] + ',.8) 30%, rgba(' + ROOM[2] + ',.84) 62%, rgba(' + ROOM[3] + ',.96)), ';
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
    add(el('h1', 'heavy', curly(named(day).title)), true);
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
    if (d >= 7 && sold()) end.appendChild(offer());
    else if (d >= 7) {   // from the day the seventh prayer opens: all seven prayers as one file, made here on the phone (founder, 29 December 2026: never before day 7)
      var whole = el('button', 'whole'), wt = el('span'), wStrong = el('strong', null, 'All seven prayers for ' + who.name); whole.type = 'button';
      whole.appendChild(icon('M6 3.5h9l4 4v13H6zM14.5 3.5v4.5h4.5M9 12.5h7M9 16h7'));
      wt.appendChild(el('small', null, 'The whole week')); wt.appendChild(wStrong); wt.appendChild(el('span', null, 'One file to keep, print or send.')); whole.appendChild(wt);
      whole.addEventListener('click', function () {
        whole.disabled = true; wStrong.textContent = 'Making your file…'; count('web_week_file');
        weekFile().then(share, function () {}).then(function () { whole.disabled = false; wStrong.textContent = 'All seven prayers for ' + who.name; });
      });
      end.appendChild(whole);
    }
    if (nxt) {   // what comes next: a card to tap if it is already open, a plain card if it opens later
      var open = n + 1 <= d, card = el(open ? 'button' : 'div', 'next-card'), txt = el('span');
      txt.appendChild(el('small', null, open ? 'Next prayer' : n === d ? 'Tomorrow' : 'Opens ' + opens(n + 1, d)));
      txt.appendChild(el('strong', null, curly(named(nxt).title))); card.appendChild(txt);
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
    if (landed) { landed = false; still = true; setTimeout(function () { var o = end.querySelector('.offer'); if (o) o.scrollIntoView({ block: 'center' }); }, 60); }   // back from paying: straight to the file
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
    var PEACH = '#F4E7D3', DEEP = DEEPTONE;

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
            g.addColorStop(0, THEME); g.addColorStop(.25, THEME); g.addColorStop(1, 'rgba(' + parseInt(THEME.slice(1, 3), 16) + ',' + parseInt(THEME.slice(3, 5), 16) + ',' + parseInt(THEME.slice(5, 7), 16) + ',0)');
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
        y += flow([[curly(named(day).head[0]), '600 104px ' + F, CREAM], [curly(named(day).head[1]), '600 104px ' + F, GOLD]], PAD - 4, y, IN + 8, 104, draw);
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
        y += flow([['Get the Over Their Lives app', '600 50px ' + F, HEADTONE]], PAD, y, IN, 62, draw, true) + 10;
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
    var name = made.name || 'over-their-lives-prayer-day-' + made.day + '.png', file;
    try { file = new File([made.blob], name, { type: made.blob.type || 'image/png' }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file] }).catch(function () {});
    var a = el('a'); a.href = URL.createObjectURL(made.blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  window.otlPrayPicture = picture;   // lets the picture be checked without the share sheet

  /* ---------- the whole week as one file: nine A4 pages drawn here on the phone and bound into a PDF ----------
     A first page with the seven days' pictures, one page for each prayer, and a last page for the app.
     Each page is a picture, so the file looks the same in every PDF reader. Nothing is sent anywhere. */
  function weekFile(opt) {
    opt = opt || {};   // sold: the paid layout; done: the date written on its first page; only + look: just those pages, as pictures for the offer
    var PW = 1240, PH = 1754, F = '"Fraunces", Georgia, serif', R = '"Radio Canada Big", "DM Sans", sans-serif', L = '"Literata", Georgia, serif';
    var CREAM = '#FAF7F0', INK = '#241F1A', GOLD = '#F2C879', GOLDDARK = '#8A6A2A', SOFT = '#6B6156', PEACH = '#F4E7D3', DEEP = DEEPTONE, THEME = W.colour;
    var fonts = ['600 86px ' + F, '300 28px ' + F, '600 28px ' + F, '500 40px ' + R, '600 22px ' + R, '400 32px ' + R, 'italic 29px ' + L];
    var loaded = document.fonts && document.fonts.load ? Promise.all(fonts.map(function (f) { return document.fonts.load(f).catch(function () {}); })) : Promise.resolve();
    function img(src) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
    var scenes = W.days.map(function (_, i) { return img('/assets/pray/' + W.slug + '-day-' + (i + 1) + '.jpg'); });
    var wants = [loaded, img('/assets/pray/mark-one-colour.svg'), img('/assets/pray/google-play-badge.png'), APPLE_LIVE ? img('/assets/pray/app-store-badge.svg') : null].concat(scenes);

    return Promise.all(wants).then(function (got) {
      var canvas = document.createElement('canvas'), c = canvas.getContext('2d'); canvas.width = PW; canvas.height = PH;
      /* words as runs [text, font, colour]; wraps to width, draws unless dry, and returns the height used */
      function flow(runs, x, y, width, lh, dry, centre) {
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
        if (!dry) lines.forEach(function (line, i) {
          while (line.length && /^\s+$/.test(line[line.length - 1][0])) line.pop();
          var total = line.reduce(function (t, k) { return t + k[3]; }, 0), cx = centre ? x + (width - total) / 2 : x;
          line.forEach(function (t) { c.font = t[1]; c.fillStyle = t[2]; c.fillText(t[0], cx, y + i * lh); cx += t[3]; });
        });
        return lines.length * lh;
      }
      function wide(text, font, gap) { c.font = font; var t = 0, k; for (k = 0; k < text.length; k++) t += c.measureText(text[k]).width + gap; return t - gap; }
      /* small capitals with wide spacing; align is 0 left, 1 right, .5 centred, about x */
      function caps(text, x, y, font, colour, gap, align) {
        text = text.toUpperCase(); var cx = x - wide(text, font, gap) * (align || 0), k; c.font = font; c.fillStyle = colour;
        for (k = 0; k < text.length; k++) { c.fillText(text[k], cx, y); cx += c.measureText(text[k]).width + gap; }
      }
      function wreath(size, x, y) {
        if (!got[1]) return;
        var m = document.createElement('canvas'); m.width = m.height = size * 2; var mc = m.getContext('2d');
        mc.drawImage(got[1], 0, 0, size * 2, size * 2); mc.globalCompositeOperation = 'source-in'; mc.fillStyle = THEME; mc.fillRect(0, 0, size * 2, size * 2);
        c.drawImage(m, x, y, size, size);
      }
      function round(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
      function fresh(colour) { c.textBaseline = 'top'; c.fillStyle = colour; c.fillRect(0, 0, PW, PH); }
      function foot(num) {
        c.font = '600 22px ' + R; c.fillStyle = THEME; var t = 'overtheirlives.com'; c.fillText(t, (PW - c.measureText(t).width) / 2, PH - 66);
        if (num) { c.font = '400 20px ' + R; c.fillStyle = SOFT; c.fillText(String(num), PW - 94 - c.measureText(String(num)).width, PH - 65); }
      }

      function cover() {
        var PAD = 75, IN = PW - PAD * 2, y = 71, GAP = 15, TH = 334;
        fresh(CREAM);
        wreath(49, PAD, y); caps('Over Their Lives', PAD + 68, y + 14, '600 22px ' + R, THEME, 4.8);
        var a = dateOf(1), z = dateOf(7), span = a.getDate() + (a.getMonth() === z.getMonth() ? '' : ' ' + MONTH[a.getMonth()]) + ' to ' + z.getDate() + ' ' + MONTH[z.getMonth()] + ' ' + z.getFullYear();
        y += 49 + 53; caps('A week of prayer' + (opt.sold ? ' · ' + span : ''), PAD, y, '600 23px ' + R, GOLDDARK, 4.6);
        y += 23 + 22; c.font = '500 40px ' + R; c.fillStyle = SOFT; c.fillText('Seven prayers for ' + who.name, PAD, y);
        y += 40 * 1.3 + 8;
        y += flow([[curly(W.headline[0]), '600 86px ' + F, HEADTONE], [curly(W.headline[1]), '600 86px ' + F, THEME]], PAD - 3, y, IN + 6, 90) + 44;
        /* the seven days' pictures, as designed: two, three, two */
        [[0, 1], [2, 3, 4], [5, 6]].forEach(function (rowOf) {
          var tw = (IN - GAP * (rowOf.length - 1)) / rowOf.length;
          rowOf.forEach(function (i, k) {
            var im = got[4 + i], x = PAD + k * (tw + GAP);
            c.save(); round(x, y, tw, TH, 19); c.clip();
            if (im) { var sc = Math.max(tw / im.width, TH / im.height), dw = im.width * sc, dh = im.height * sc; c.drawImage(im, x - (dw - tw) / 2, y - (dh - TH) * .58, dw, dh); }
            else { c.fillStyle = THEME; c.fillRect(x, y, tw, TH); }
            c.restore();
          });
          y += TH + GAP;
        });
        if (opt.sold) {   // the day the parent made the file theirs
          var on = opt.done || new Date();
          c.font = 'italic 30px ' + L; c.fillStyle = SOFT; c.fillText('Prayed over ' + who.name + ' · completed ' + on.getDate() + ' ' + MONTH[on.getMonth()] + ' ' + on.getFullYear(), PAD, y + 16);
        }
        foot();
      }

      function dayPage(n) {
        var day = W.days[n - 1], PAD = 94, IN = PW - PAD * 2, END = PH - 110;
        /* lays the page out at one size of prayer text; dry only measures */
        /* the paid file: the day's picture and its title as one tile across the page, in the week's colour (founder, 30 December 2026) */
        function tile(x, y, w, dry) {
          var H = 236, PIC = 372, tx = x + PIC + 38, tw = w - PIC - 38 - 34, fs = 58, th, im = got[4 + n - 1];
          function runs() { return [[curly(named(day).head[0]), '600 ' + fs + 'px ' + F, CREAM], [curly(named(day).head[1]), '600 ' + fs + 'px ' + F, GOLD]]; }
          while (fs > 34 && flow(runs(), tx, 0, tw, Math.round(fs * 1.1), true) > H - 44) fs -= 2;
          th = flow(runs(), tx, 0, tw, Math.round(fs * 1.1), true);
          if (!dry) {
            c.save(); round(x, y, w, H, 22); c.clip(); c.fillStyle = THEME; c.fillRect(x, y, w, H);
            if (im) {
              var sc = Math.max(PIC / im.width, H / im.height), dw = im.width * sc, dh = im.height * sc;
              c.save(); c.beginPath(); c.rect(x, y, PIC, H); c.clip(); c.drawImage(im, x - (dw - PIC) / 2, y - (dh - H) * .58, dw, dh); c.restore();
              var k = parseInt(THEME.slice(1), 16), rgb = (k >> 16) + ',' + (k >> 8 & 255) + ',' + (k & 255), g = c.createLinearGradient(x + PIC - 80, 0, x + PIC, 0);
              g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(1, 'rgba(' + rgb + ',1)'); c.fillStyle = g; c.fillRect(x + PIC - 80, y, 81, H);   // the picture's edge melts into the tile
            }
            c.restore();
            flow(runs(), tx, y + (H - th) / 2 - 4, tw, Math.round(fs * 1.1));
          }
          return H;
        }
        function lay(sz, dry) {
          var y = 75, lh = Math.round(sz * 1.4);
          if (!dry) {
            fresh(CREAM);
            caps('Day ' + n + ' of 7', PAD, y, '600 21px ' + R, THEME, 4.2);
            caps('A prayer for ' + who.name, PW - PAD, y, '600 21px ' + R, THEME, 4.2, 1);
          }
          y += 21 + 32;
          if (opt.sold) y += tile(PAD, y - 6, IN, dry) + 22;
          else y += flow([[curly(named(day).head[0]), '600 64px ' + F, HEADTONE], [curly(named(day).head[1]), '600 64px ' + F, THEME]], PAD - 2, y, IN + 4, 69, dry) + 24;
          var vh = flow([['“' + curly(day.verse) + '”', 'italic 29px ' + L, DEEP]], PAD + 34, y + 24, IN - 68, 42, true);
          if (!dry) {
            c.fillStyle = PEACH; round(PAD, y, IN, vh + 24 + 14 + 21 + 24, 22); c.fill();
            flow([['“' + curly(day.verse) + '”', 'italic 29px ' + L, DEEP]], PAD + 34, y + 24, IN - 68, 42);
            caps(day.ref + ' · ' + W.translation, PAD + 34, y + 24 + vh + 12, '600 20px ' + R, GOLDDARK, 4);
          }
          y += vh + 24 + 14 + 21 + 24 + 30;
          day.prayers[who.age].forEach(function (lines) {
            lines.forEach(function (l) {
              y += flow(pieces(l).map(function (x) { return [x[0], (x[1] ? '600 ' : '300 ') + sz + 'px ' + F, x[1] ? THEME : INK]; }), PAD, y, IN, lh, dry) + Math.round(sz * .32);
            });
            y += Math.round(sz * .55);
          });
          y += flow([['In Jesus’ name,', '300 ' + sz + 'px ' + F, INK]], PAD, y, IN, lh, dry) + 8;
          y += flow([['Amen.', '600 ' + sz * 2 + 'px ' + F, THEME]], PAD, y, IN, sz * 2.2, dry);
          return y;
        }
        var sz = 28; while (sz > 18 && lay(sz, true) > END) sz--;   // a long prayer takes smaller words so it stays on its own page
        lay(sz); foot(n + 1);
        return sz;
      }

      function last() {
        var y = 282, gH = 128, g = got[2], a = got[3], gW = g ? Math.round(g.width * gH / g.height) : 0, aH = 86, aW = a ? Math.round(a.width * aH / a.height) : 0;
        fresh(PEACH);
        wreath(147, (PW - 147) / 2, y); y += 147 + 49;
        y += flow([['Get the Over Their Lives app', '600 71px ' + F, HEADTONE]], 94, y, PW - 188, 80, false, true) + 22;
        y += flow([['to keep praying, speaking, and declaring over ' + who.name + ' every day.', '400 32px ' + R, DEEP]], 225, y, PW - 450, 48, false, true) + 52;
        var bx = (PW - gW - (aW ? aW + 26 : 0)) / 2;
        if (a) { c.drawImage(a, bx, y + (gH - aH) / 2, aW, aH); bx += aW + 26; }
        if (g) c.drawImage(g, bx, y, gW, gH);
        y += gH + 40;
        flow([['overtheirlives.com', '600 30px ' + R, THEME]], 94, y, PW - 188, 38, false, true);
      }

      function shot() { return new Promise(function (ok, no) { canvas.toBlob(function (b) { b ? b.arrayBuffer().then(function (buf) { ok(new Uint8Array(buf)); }, no) : no(); }, 'image/jpeg', .9); }); }
      var jobs = [cover].concat(W.days.map(function (_, i) { return function () { return dayPage(i + 1); }; }), [last]), shots = [], sizes = [];
      if (opt.only) jobs = opt.only.map(function (i) { return jobs[i]; });
      return jobs.reduce(function (before, job) {
        return before.then(function () { var r = job(); if (r) sizes.push(r); return shot(); }).then(function (jpg) { shots.push(jpg); });
      }, Promise.resolve()).then(function () {
        if (opt.look) return shots.map(function (jpg) { return URL.createObjectURL(new Blob([jpg], { type: 'image/jpeg' })); });
        return { blob: pdf(shots, PW, PH), name: 'over-their-lives-' + W.slug + '-week.pdf', sizes: sizes };
      });
    });
  }

  /* ---------- the whole-week file as something to buy (from 15 January 2027) ----------
     The site's own small server, /api/week-file, does three things and nothing else: says whether the file is sold in the
     visitor's country and at which of the two prices, opens the payment page, and afterwards checks that the payment was made.
     The child's name is never part of any of it. What the phone keeps afterwards is a note that this week's file is paid for. */
  var KEPT = 'otl-week-' + W.slug;
  function kept() { try { return JSON.parse(localStorage.getItem(KEPT) || 'null'); } catch (e) { return null; } }
  function shop(query, body) {
    if (LOCAL) {   // on a developer's machine there is no server: ?shop=199, 99 or none stands in for it
      var as = 'none'; try { as = /[?&]shop=(\w+)/.exec(location.search) ? RegExp.$1 : sessionStorage.getItem('otl-shop') || '199'; sessionStorage.setItem('otl-shop', as); } catch (e) {}
      if (body) return Promise.resolve({ url: location.pathname + '?paid=cs_test_local#day-7' });
      if (/paid=/.test(query)) return Promise.resolve({ pass: 'local', done: new Date().toISOString().slice(0, 10) });
      return Promise.resolve(as === 'none' ? { sold: false } : { sold: true, price: as === '99' ? '$0.99' : '$1.99' });
    }
    return fetch('/api/week-file' + query, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined)
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); });
  }
  function offer() {
    var box = el('div', 'offer'), fan = el('div', 'fan'), have = kept(), done = have && have.done ? new Date(have.done + 'T12:00:00') : NOW;
    box.hidden = true; box.appendChild(fan);
    weekFile({ sold: true, done: done, only: [0, 1], look: true }).then(function (urls) {   // the file's own first two pages, with the child's name on them
      [urls[1], urls[0]].forEach(function (u, i) { var im = el('img', i ? 'a' : 'b'); im.alt = ''; im.src = u; fan.appendChild(im); });
    }, function () {});
    var h = el('h3'), get = el('button', 'get'), fine = el('p', 'fine'); get.type = 'button';
    if (have) {
      box.hidden = false; box.insertBefore(el('span', 'label', 'Thank you'), fan);
      h.appendChild(document.createTextNode(who.name + '’s seven prayers ')); h.appendChild(el('span', null, 'are ready.'));
      get.textContent = 'Save your file'; fine.textContent = 'Save it to your phone, print it, or send it to family.';
      get.addEventListener('click', function () {
        get.disabled = true; get.textContent = 'Making your file…'; count('web_week_file');
        weekFile({ sold: true, done: done }).then(share, function () {}).then(function () { get.disabled = false; get.textContent = 'Save your file'; });
      });
      box.appendChild(h); box.appendChild(get); box.appendChild(fine);
      return box;
    }
    h.appendChild(document.createTextNode('All seven prayers for ' + who.name + ', ')); h.appendChild(el('span', null, 'in one place.'));
    fine.textContent = 'Card, Apple Pay or Google Pay. Shows as LINK.COM on your statement.';
    box.appendChild(h); box.appendChild(el('p', null, 'Come back to them whenever you want to pray them again.')); box.appendChild(get); box.appendChild(fine);
    shop('?week=' + W.slug).then(function (r) {
      box.hidden = false;
      if (!r.sold) {   // not sold in this country: a quiet note, and everything else on the page as it was
        box.className = 'offer-none'; box.textContent = '';
        box.appendChild(el('strong', null, 'All seven prayers in one file')); box.appendChild(document.createTextNode('This isn’t available in your country yet. You can still pray each day here and save each prayer as a picture.'));
        return;
      }
      get.textContent = 'Get all seven · ' + r.price;
      get.addEventListener('click', function () {
        get.disabled = true; count('web_week_buy');
        try { sessionStorage.setItem('otl-who', JSON.stringify(who)); } catch (e) {}   // so the name is still here on the way back from the payment page; cleared on return, and it never leaves the phone
        shop('', { week: W.slug }).then(function (go) { location.href = go.url; }, function () { get.disabled = false; fine.textContent = 'That didn’t go through. Please try again.'; });
      });
    }, function () {});
    return box;
  }
  /* A plain PDF whose pages are JPEG pictures, each filling an A4 sheet. */
  function pdf(shots, pw, ph) {
    var parts = [], at = 0, offs = [], n = shots.length, AW = 595.28, AH = 841.89, enc = new TextEncoder();
    function put(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); at += b.length; }
    function obj(id, body) { offs[id] = at; put(id + ' 0 obj\n' + body); }
    put('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    var kids = shots.map(function (_, i) { return (3 + i * 3) + ' 0 R'; }).join(' ');
    obj(2, '<< /Type /Pages /Count ' + n + ' /Kids [' + kids + '] >>\nendobj\n');
    shots.forEach(function (jpg, i) {
      var p = 3 + i * 3, draw = 'q ' + AW + ' 0 0 ' + AH + ' 0 0 cm /P Do Q';
      obj(p, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + AW + ' ' + AH + '] /Resources << /XObject << /P ' + (p + 2) + ' 0 R >> >> /Contents ' + (p + 1) + ' 0 R >>\nendobj\n');
      obj(p + 1, '<< /Length ' + draw.length + ' >>\nstream\n' + draw + '\nendstream\nendobj\n');
      obj(p + 2, '<< /Type /XObject /Subtype /Image /Width ' + pw + ' /Height ' + ph + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n');
      put(jpg); put('\nendstream\nendobj\n');
    });
    var count = 3 + n * 3, xref = at, i, table = 'xref\n0 ' + count + '\n0000000000 65535 f \n';
    for (i = 1; i < count; i++) table += ('0000000000' + offs[i]).slice(-10) + ' 00000 n \n';
    put(table + 'trailer\n<< /Size ' + count + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  }
  window.otlPrayWeekFile = weekFile;   // lets the file be checked without the share sheet

  /* ---------- which view ---------- */
  function route() {
    var m = /^#day-([1-7])$/.exec(location.hash), n = m && +m[1], d = today();
    if (!n) return week();
    if (n > d) { var when = opens(n, d); return week('This prayer opens ' + (when === 'tomorrow' ? 'tomorrow' : 'on ' + when) + '.'); }
    ready() ? prayer(n) : ask(n);
  }
  window.addEventListener('hashchange', route);
  var paid = /[?&]paid=([\w-]+)/.exec(location.search);
  if (paid) {   // back from the payment page: put the name back, check the payment, and keep the note that this week's file is paid for
    try { var w = JSON.parse(sessionStorage.getItem('otl-who') || 'null'); if (w) { who.name = w.name; who.child = w.child; who.age = w.age; } sessionStorage.removeItem('otl-who'); } catch (e) {}
    history.replaceState(null, '', location.pathname + location.hash);
    shop('?week=' + W.slug + '&paid=' + paid[1]).then(function (r) {
      if (!r || !r.pass) return;
      try { localStorage.setItem(KEPT, JSON.stringify({ pass: r.pass, done: r.done })); } catch (e) {}
      count('web_week_paid'); landed = true; route();
    }, function () {});
  }
  route();
})();
