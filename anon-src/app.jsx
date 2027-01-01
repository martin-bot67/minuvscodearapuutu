import {useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
// Astryx: theme, buttons, the project drawer and the search palette
import {Theme} from '@astryxdesign/core/theme';
import {Button} from '@astryxdesign/core/Button';
import {Kbd} from '@astryxdesign/core/Kbd';
import {Drawer, DrawerHeader} from '@astryxdesign/core/Drawer';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';
import {CommandPalette, CommandPaletteInput} from '@astryxdesign/core/CommandPalette';
import {createStaticSource} from '@astryxdesign/core/Typeahead';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
// Hairline: line figures that answer the pointer
import {Riffle, Hub, Plug, Dish} from '@lucasmarkes/hairline/react';
// 21st.dev: the question chips, message bubble and waiting text
import {Suggestions} from './21st/components/input/suggestions';
import {UserMessage} from './21st/components/user-message';
import {TextShimmer} from './21st/components/text-shimmer';

const C = window.CONTENT;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const go = id => document.getElementById(id)?.scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'});
const printCV = () => window.print();
const framed = window.self !== window.top;

/* The name fills the page. Each letter widens as the pointer nears it, and the number under it is its real width setting. */
function Name({text}) {
  const box = useRef(null), word = useRef(null), marks = useRef(null);
  useEffect(() => {
    const el = box.current, w = word.current, letters = [...w.children], ticks = [...marks.current.children];
    const n = letters.length, now = letters.map(() => 90);
    let at = -1, touched = false, start = 0, raf = 0, room = 1, size = 0;
    const want = () => letters.map((_, i) => (at < -5 ? 90 : 62 + 63 * Math.exp(-((i - at) ** 2) * 1.1)));
    const paint = () => {
      letters.forEach((s, i) => (s.style.fontVariationSettings = `"wdth" ${now[i].toFixed(1)}`));
      const k = room / w.offsetWidth;
      w.style.transform = `scaleX(${k})`;
      const top = Math.max(...now);
      ticks.forEach((t, i) => {
        t.style.transform = `translateX(${letters[i].offsetLeft * k}px)`;
        t.lastChild.textContent = Math.round(now[i]);
        t.toggleAttribute('data-on', now[i] === top);
      });
    };
    const fit = () => {
      room = el.clientWidth;
      w.style.fontSize = '100px';
      letters.forEach(s => (s.style.fontVariationSettings = '"wdth" 80'));
      size = (100 * room) / w.offsetWidth;
      w.style.fontSize = size + 'px';
      paint();
    };
    const step = t => {
      raf = 0;
      if (!touched) {
        // one pass across the name when it comes into view, then rest
        start ||= t;
        at = Math.min(n - 1, ((t - start) / 2600) * (n - 1));
      }
      let moving = !touched && at < n - 1;
      want().forEach((v, i) => {
        const d = v - now[i];
        if (Math.abs(d) > 0.05) moving = true;
        now[i] += d * 0.12;
      });
      paint();
      if (moving) raf = requestAnimationFrame(step);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
    const move = e => {
      if (calm.matches) return;
      touched = true;
      at = ((e.clientX - el.getBoundingClientRect().left) / room) * n - 0.5;
      wake();
    };
    at = 0;
    want().forEach((v, i) => (now[i] = v));
    fit();
    document.fonts.ready.then(fit);
    document.fonts.addEventListener('loadingdone', fit);
    const ro = new ResizeObserver(() => { if (el.clientWidth !== room) fit(); });
    ro.observe(el);
    el.addEventListener('pointermove', move);
    if (!calm.matches) wake();
    return () => { ro.disconnect(); document.fonts.removeEventListener('loadingdone', fit); cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); };
  }, [text]);
  return (
    <div className="name" ref={box}>
      <div className="marks" ref={marks} aria-hidden="true">
        {[...text].map((c, i) => <div key={i}><span>width </span><b>90</b></div>)}
      </div>
      <h1 aria-label={text}><span className="word" ref={word} aria-hidden="true">{[...text].map((c, i) => <span key={i}>{c}</span>)}</span></h1>
    </div>
  );
}

function Nav({onSearch}) {
  return (
    <header className="nav container">
      <nav aria-label="Main"><a href="#work">Work</a><a href="#cv">CV</a><a href="#ask">Ask</a><a href="#contact">Contact</a></nav>
      <Button variant="ghost" label="Search" onClick={onSearch} endContent={<span className="keys"><Kbd keys="mod+k" /></span>} />
    </header>
  );
}

function Work({onOpen}) {
  return (
    <section id="work" className="container work">
      <div className="work-head">
        <h2>Work</h2>
        {C.draft && <p className="lead">Sample projects for now. The real ones are on their way.</p>}
        <div className="figure"><Riffle label="A tray of cards. The card under the pointer stands up." theme="dark" /></div>
      </div>
      <ul className="rows">
        {C.work.map((w, i) => (
          <li key={i}>
            <button type="button" onClick={() => onOpen(i)} aria-haspopup="dialog">
              <h3>{w.title}</h3>
              <span>{w.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

const Jobs = ({list}) => (
  <ul className="jobs">
    {list.map((j, i) => (
      <li key={i}><span className="when">{j.when}</span><div><h4>{j.title}</h4><p className="place">{j.place}</p><p>{j.text}</p></div></li>
    ))}
  </ul>
);

function CV() {
  return (
    <section id="cv" className="cv"><div className="container">
      <div className="cv-head">
        <h2><span className="print-name">{C.name}, </span>CV</h2>
        {!framed && <Button variant="secondary" size="lg" label="Print or save as PDF" onClick={printCV} />}
      </div>
      {C.draft && <p className="lead cv-note">Sample entries for now. The real ones are on their way.</p>}
      {C.experience.length > 0 && <div className="part"><h3>Experience</h3><Jobs list={C.experience} /></div>}
      {C.education.length > 0 && <div className="part"><h3>Education</h3><Jobs list={C.education} /></div>}
      {(C.skills.length > 0 || C.languages.length > 0) && (
        <div className="part able">
          <div className="figure"><Hub label="Eight tiles linked to a hub. The tile under the pointer rises." theme="dark" /></div>
          <div className="lists">
            {C.skills.length > 0 && <div><h3>Skills</h3><ul>{C.skills.map((s, i) => <li key={i}>{s}</li>)}</ul></div>}
            {C.languages.length > 0 && <div><h3>Languages</h3><ul>{C.languages.map((s, i) => <li key={i}>{s}</li>)}</ul></div>}
          </div>
        </div>
      )}
    </div></section>
  );
}

const reach = () => (C.email ? `Write to ${C.email}.` : 'A contact address is coming soon.');
const questions = [
  C.experience.length && {id: 'exp', label: 'Where have you worked?', answer: () => C.experience.map(j => `${j.title}, ${j.place}. ${j.when}.`)},
  C.education.length && {id: 'edu', label: 'What did you study?', answer: () => C.education.map(j => `${j.title}, ${j.place}. ${j.when}.`)},
  C.skills.length && {id: 'skills', label: 'What are you good at?', answer: () => C.skills},
  C.languages.length && {id: 'lang', label: 'Which languages?', answer: () => C.languages},
  {id: 'name', label: 'What is your name?', answer: () => [`${C.name}. That is all you get.`]},
  {id: 'mail', label: 'How do I reach you?', answer: () => [reach()]},
].filter(Boolean);

function Ask() {
  const first = questions.find(q => q.id === 'name');
  const [log, setLog] = useState([{q: first, done: true}]);
  const end = useRef(null), timer = useRef(0);
  const busy = !log[log.length - 1].done;
  const ask = item => {
    const q = questions.find(x => x.id === item.id);
    setLog(l => [...l.slice(-5), {q, done: false}]);
    timer.current = setTimeout(() => setLog(l => l.map(e => ({...e, done: true}))), calm.matches ? 0 : 900);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { const b = end.current; if (b) b.scrollTop = b.scrollHeight; }, [log]);
  return (
    <section id="ask" className="container ask">
      <div>
        <h2>Ask me something</h2>
        <p className="lead">Pick a question. The answers come straight from this page.</p>
        <Suggestions items={questions.map(({id, label}) => ({id, label}))} onSelect={ask} disabled={busy} className="chips" itemClassName="chip" />
      </div>
      <div className="well ticks"><div className="log" ref={end} role="log" aria-live="polite" aria-label="Questions and answers" tabIndex={0}>
        {log.map((e, i) => (
          <div key={i} className="turn">
            <UserMessage message={{id: String(i), role: 'user', parts: [{type: 'text', text: e.q.label}]}} />
            {e.done ? <div className="answer">{e.q.answer().map((a, k) => <p key={k}>{a}</p>)}</div>
              : <div className="answer"><TextShimmer duration={1.2}>Looking it up</TextShimmer></div>}
          </div>
        ))}
      </div></div>
    </section>
  );
}

function Contact() {
  const Fig = C.email ? Dish : Plug;
  return (
    <section id="contact" className="contact"><div className="container">
      <div>
        <h2>Contact</h2>
        {C.email ? <p className="big">Write to <a href={`mailto:${C.email}`}>{C.email}</a></p> : <p className="big">A contact address is coming soon.</p>}
      </div>
      <div className="figure"><Fig label={C.email ? 'A dish that turns toward the pointer.' : 'A plug on its cord, not yet in the socket.'} theme="dark" /></div>
    </div></section>
  );
}

function Project({index, onClose}) {
  const last = useRef(0);
  if (index !== null) last.current = index;
  const w = C.work[last.current];
  if (!w) return null;
  return (
    <Drawer isOpen={index !== null} onOpenChange={o => o || onClose()} side="end" width={520} padding={0} label={w.title}>
      <DrawerHeader title={w.title} onOpenChange={o => o || onClose()} hasDivider />
      <div className="project">
        {w.image && <img src={w.image} alt="" />}
        <p className="lead">{w.text}</p>
        {w.details && <p>{w.details}</p>}
        <MetadataList>
          {w.made && <MetadataListItem label="Made with">{w.made}</MetadataListItem>}
          {w.year && <MetadataListItem label="When">{w.year}</MetadataListItem>}
        </MetadataList>
        {w.link && <Button variant="primary" size="lg" label="Open the project" href={w.link} />}
      </div>
    </Drawer>
  );
}

function App() {
  const [open, setOpen] = useState(null), [search, setSearch] = useState(false);
  useEffect(() => {
    const key = e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(s => !s); } };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  const source = useMemo(() => createStaticSource([
    ...[['work', 'Work'], ['cv', 'CV'], ['ask', 'Ask me something'], ['contact', 'Contact']].map(([id, label]) => ({id, label, auxiliaryData: {group: 'Go to', run: () => go(id)}})),
    ...C.work.map((w, i) => ({id: 'p' + i, label: w.title, auxiliaryData: {group: 'Projects', run: () => setOpen(i)}})),
    ...(framed ? [] : [{id: 'print', label: 'Print or save the CV as PDF', auxiliaryData: {group: 'Do', run: printCV}}]),
  ]), []);
  const pick = id => {
    setSearch(false);
    const item = source.bootstrap().find(x => x.id === id);
    if (item) setTimeout(item.auxiliaryData.run, 60);
  };
  // Enter with nothing highlighted takes the first result.
  const enter = e => {
    if (e.key !== 'Enter' || e.repeat || e.nativeEvent.isComposing || !e.currentTarget.value.trim() || e.currentTarget.getAttribute('aria-activedescendant')) return;
    const first = e.currentTarget.closest('dialog')?.querySelector('[role="option"]');
    if (first) { e.preventDefault(); first.click(); }
  };
  return (
    <Theme theme={neutralTheme} mode="dark">
      <Nav onSearch={() => setSearch(true)} />
      <main>
        <section className="hero container">
          <Name text={C.name} />
          <div className="hero-foot">
            <p className="lead">{C.intro}</p>
            <div className="acts">
              <Button variant="primary" size="lg" label="See the work" onClick={() => go('work')} />
              <Button variant="secondary" size="lg" label="Read the CV" onClick={() => go('cv')} />
            </div>
          </div>
        </section>
        {C.work.length > 0 && <Work onOpen={setOpen} />}
        <CV />
        <Ask />
        <Contact />
      </main>
      <footer className="foot container"><span>Made by {C.name}</span><a href="#top">Back to top</a></footer>
      <Project index={open} onClose={() => setOpen(null)} />
      <CommandPalette isOpen={search} onOpenChange={setSearch} searchSource={source} onValueChange={pick} input={<CommandPaletteInput onKeyDown={enter} />} label="Search this page" />
    </Theme>
  );
}

createRoot(document.getElementById('root')).render(<App />);
