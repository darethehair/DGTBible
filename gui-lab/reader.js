const $ = (s) => document.querySelector(s),
  article = $("article"),
  key = "dgt-reader-lab-1";
const defaults = {
  slug: "john",
  ch: 1,
  source: "mt",
  range: "",
  layout: "read",
  theme: "System",
  size: 21,
  font: "Georgia,serif",
};
let s = { ...defaults },
  rows = [],
  current = 0,
  ticket = 0,
  catalog = [],
  index;
try {
  Object.assign(s, JSON.parse(localStorage.getItem(key)));
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {}
}
function add(parent, tag, text, cls = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, label, action, cls = "outline") {
  const b = add(parent, "button", label, cls);
  b.onclick = action;
  return b;
}
const dark = matchMedia("(prefers-color-scheme:dark)");
function style() {
  document.documentElement.dataset.theme =
    s.theme === "System"
      ? dark.matches
        ? "dark"
        : "light"
      : s.theme.toLowerCase();
  document.documentElement.style.setProperty("--size", s.size + "px");
  article.style.fontFamily = s.font;
}
dark.onchange = style;
for (const k of ["theme", "size", "font"]) {
  const el = $("#" + k);
  el.value = s[k];
  el.oninput = () => {
    s[k] = el.value;
    style();
    save();
  };
}
style();
$("#aa").onclick = () => $("#settings").showModal();
for (const b of document.querySelectorAll(".close"))
  b.onclick = () => b.closest("dialog").close();
const book = $("#book"),
  chapter = $("#chapter"),
  range = $("#range");
const ot = [
  ["Gen", "Genesis", 50],
  ["Ps", "Psalms", 150],
  ["Dan", "Daniel", 12],
].map(([slug, name, count]) => ({ slug, name, count, ot: true }));
const lookup = (slug) => catalog.find((b) => b.slug === slug);
function chapters() {
  const b = lookup(book.value);
  $("#trad").hidden = !b.ot;
  chapter.replaceChildren();
  for (let i = 1; i <= b.count; i++) chapter.add(new Option(i, i));
}
book.onchange = () => {
  chapters();
  range.value = "";
  range.setCustomValidity("");
};
$("#pick").onclick = () => {
  if (!catalog.length) return;
  range.setCustomValidity("");
  book.value = s.slug;
  chapters();
  chapter.value = s.ch;
  range.value = s.range;
  $("#source").value = s.source;
  $("#go").showModal();
};
range.oninput = () => range.setCustomValidity("");
$("form").onsubmit = (e) => {
  e.preventDefault();
  const r = range.value.trim().replace(/\s*[–-]\s*/g, "-");
  if (r && !/^\d+[a-z]?(-\d+[a-z]?)?$/i.test(r)) {
    range.setCustomValidity("Enter a verse or a range such as 1–5.");
    range.reportValidity();
    return;
  }
  $("#go").close();
  load({
    ...s,
    slug: book.value,
    ch: +chapter.value,
    source: $("#source").value,
    range: r,
  });
};
async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw Error("Could not load Scripture. Check your connection.");
  return r.json();
}
async function old(p, id) {
  const base = "/DGTBible-OT/corpus/";
  index ??= await json(base + "index.json");
  const navigation = index.navigation.filter(
    (x) => x.id.split("/")[2] === p.slug,
  );
  const prefix =
    navigation
      .find((x) => x.id.startsWith(p.source + "/"))
      .id.split("/")
      .slice(0, 3)
      .join("/") +
    "/" +
    p.ch +
    "/";
  const ids = navigation
    .filter((x) => x.id.startsWith(prefix))
    .map((x) => x.id);
  const found = new Map();
  // Navigation order is only a hint. Resolve exact native IDs even if parts change order.
  let offset = 0;
  const parts = index.parts.verses
    .filter((x) => x.book === p.slug)
    .map((part) => {
      const likely = navigation
        .slice(offset, offset + part.count)
        .some((x) => x.id.startsWith(prefix));
      offset += part.count;
      return { ...part, likely };
    });
  if (!ids.length) return [];
  for (const part of parts.sort((a, b) => b.likely - a.likely)) {
    if (ticket !== id) return [];
    if (!/^verses-[a-f0-9]{64}\.json\.gz$/.test(part.file))
      throw Error("Unknown OT format");
    const res = await fetch(base + part.file);
    if (!res.ok) {
      index = null;
      throw Error("OT data changed. Please retry.");
    }
    const data = await new Response(
      res.body.pipeThrough(new DecompressionStream("gzip")),
    ).json();
    for (const v of data) if (v.id.startsWith(prefix)) found.set(v.id, v);
    if (found.size === ids.length) break;
  }
  return ids.map((id) => {
    const v = found.get(id);
    return {
      v: v.native_reference.split(":").pop(),
      dgt: v.layers.direct.text,
      literal: v.layers.literal.text,
      original: v.source_text,
      trans: v.layers.transliteration.text,
    };
  });
}
async function load(p) {
  const id = ++ticket,
    b = lookup(p.slug);
  $("#status").textContent = "Opening " + b.name + " " + p.ch + "…";
  try {
    let data;
    if (b.ot) data = await old(p, id);
    else {
      const path = "../data/" + p.slug + "/";
      const [chapter, paras] = await Promise.all([
        json(path + String(p.ch).padStart(2, "0") + ".json"),
        json(path + "paragraphs.json"),
      ]);
      data = chapter.verses.map((v) => ({
        ...v,
        original: v.greek,
        trans: v.alignment.translit
          .map((t) => t.text + (t.after || ""))
          .join(""),
        start: paras.chapters[p.ch]?.includes(v.v),
      }));
    }
    if (id !== ticket) return;
    if (p.range) {
      const [a, z = a] = p.range.split("-"),
        find = (x) => data.findIndex((v) => String(v.v) === x);
      if (find(a) < 0 || find(z) < find(a))
        throw Error("Check the verse numbers and order.");
      data = data.slice(find(a), find(z) + 1);
    }
    if (!data.length) throw Error("Chapter unavailable.");
    rows = data;
    current = p === s && rows[s.position] ? s.position : 0;
    s = { ...s, slug: p.slug, ch: p.ch, range: p.range, source: p.source };
    render();
  } catch (e) {
    if (id !== ticket) return;
    $("#status").textContent = e.message + " ";
    button($("#status"), "Retry", () => load(p));
  }
}
const title = () => lookup(s.slug).name + " " + s.ch;
function tools() {
  const v = rows[current];
  if (!v) return;
  const ref = title() + ":" + v.v,
    nt = !lookup(s.slug).ot,
    hash = [s.slug, s.ch, v.v].join(".");
  $("#ref").textContent = ref;
  const links = $("#links");
  links.replaceChildren();
  button(links, "Focus on verse", () => {
    $("#panel").close();
    s.layout = "focus";
    render();
  });
  function link(label, url) {
    const a = add(links, "a", label + " ↗");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
  }
  add(links, "label", "Open in the full reader");
  link(
    nt ? "Study, manuscript & audio" : "Study & manuscripts",
    nt
      ? "../#" + hash
      : "/DGTBible-OT/#" +
          new URLSearchParams({
            ref,
            view: "range",
            rangeTradition: s.source,
            reading: s.source,
          }),
  );
  if (nt) {
    link("Historical timeline", "../timeline/index.html?ref=" + hash);
    link("Atlas & journeys", "../geography/nt.html");
  }
  $("#panel").showModal();
}
$("#tools").onclick = tools;
function aligned(el, tokens, section) {
  if (!tokens) return;
  el.replaceChildren();
  for (const token of tokens) {
    const span = add(el, "span", token.text);
    el.append(token.after || "");
    if (!token.ids?.length) continue;
    span.dataset.ids = token.ids.join(" ");
    span.tabIndex = 0;
    const highlight = (on) => {
      for (const other of section.querySelectorAll("[data-ids]")) {
        other.classList.toggle(
          "active",
          on &&
            other.dataset.ids.split(" ").some((id) => token.ids.includes(id)),
        );
      }
    };
    span.onmouseenter = span.onfocus = span.onclick = () => highlight(true);
    span.onmouseleave = span.onblur = () => highlight(false);
  }
}
function render() {
  if (!rows.length) return;
  s.position = current;
  save();
  document.body.className = s.layout;
  for (const btn of document.querySelectorAll("[data-layout]"))
    btn.setAttribute("aria-pressed", btn.dataset.layout === s.layout);
  const ot = lookup(s.slug).ot,
    mt = ot && s.source === "mt",
    focus = s.layout === "focus";
  $("#pick").textContent = title() + " ▾";
  $("#status").textContent = ot
    ? "Old Testament · " + (mt ? "MT" : "LXX")
    : "New Testament · DGT";
  $("h1").textContent =
    title() + (focus ? ":" + rows[current].v : s.range ? ":" + s.range : "");
  article.replaceChildren();
  let para;
  rows.forEach((v, i) => {
    if (focus && i !== current) return;
    if (s.layout === "read") {
      if (!para || v.start || (ot && i % 5 === 0)) para = add(article, "p", "");
      const el = add(para, "span", "", "verse");
      el.tabIndex = 0;
      el.role = "button";
      add(el, "sup", v.v);
      el.append(v.dgt);
      para.append(" ");
      el.onclick = () => {
        current = i;
        tools();
      };
      el.onkeydown = (e) => {
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          el.click();
        }
      };
    } else {
      const sec = add(article, "section", ""),
        left = add(sec, "div", ""),
        right = add(sec, "div", "");
      button(left, "Verse " + v.v, () => {
        current = i;
        tools();
      });
      const orig = add(left, "p", v.original, "original");
      orig.dir = mt ? "rtl" : "ltr";
      orig.lang = mt ? "he" : "grc";
      aligned(orig, v.alignment?.greek, sec);
      aligned(add(left, "p", v.trans, "trans"), v.alignment?.translit, sec);
      add(right, "label", "Literal");
      aligned(add(right, "p", v.literal), v.alignment?.literal, sec);
      add(right, "label", "DGT");
      aligned(add(right, "p", v.dgt), v.alignment?.dgt, sec);
      if (v.notes?.length) {
        const d = add(right, "details", "");
        add(d, "summary", "Translation notes");
        for (const n of v.notes) add(d, "p", n);
      }
    }
  });
  const move = $("#move");
  move.replaceChildren();
  for (const delta of [-1, 1]) {
    const n = (focus ? current : s.ch) + delta;
    const b = button(
      move,
      (delta < 0 ? "Previous" : "Next") + (focus ? " verse" : " chapter"),
      () => {
        if (focus) {
          current = n;
          render();
        } else load({ ...s, ch: n, range: "" });
      },
    );
    b.disabled = focus ? !rows[n] : n < 1 || n > lookup(s.slug).count;
  }
  if (s.range) button(move, "Whole chapter", () => load({ ...s, range: "" }));
  scrollTo(0, 0);
}
for (const btn of document.querySelectorAll("[data-layout]"))
  btn.onclick = () => {
    s.layout = btn.dataset.layout;
    render();
  };
async function start() {
  try {
    const [books, counts] = await Promise.all([
      json("../data/books.json"),
      json("../scripture-index.json"),
    ]);
    const nt = books.books.map((b) => ({ ...b, count: counts[b.slug].length }));
    catalog = [...nt, ...ot];
    for (const [label, list] of [
      ["New Testament", nt],
      ["Old Testament samples", ot],
    ]) {
      const group = add(book, "optgroup", "");
      group.label = label;
      for (const b of list) group.append(new Option(b.name, b.slug));
    }
    await load(s);
  } catch (e) {
    $("#status").textContent = e.message;
    button($("#status"), "Retry", start);
  }
}
start();
