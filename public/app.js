document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('theme-toggle');
  const searchInput = document.getElementById('search-input');
  const comparisonContainer = document.getElementById('comparison-container');
  const cheatsheetContainer = document.getElementById('cheatsheet-container');
  const examplesContainer = document.getElementById('examples-container');
  const containerfileContainer = document.getElementById('containerfile-container');
  const builderOutput = document.getElementById('builder-output');
  const builderCopy = document.getElementById('builder-copy');
  const builderExplain = document.getElementById('builder-explain');
  const quizContainer = document.getElementById('quiz-container');
  const quizReset = document.getElementById('quiz-reset');
  const quizScore = document.getElementById('quiz-score');

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function copyText(text, buttonEl) {
    const done = () => {
      const original = buttonEl.textContent;
      buttonEl.textContent = 'Zkopírováno!';
      setTimeout(() => {
        buttonEl.textContent = original;
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    cb();
  }

  function createCodeBlock(code, label = 'bash') {
    const wrap = document.createElement('div');
    wrap.className = 'terminal-box code-block';

    const bar = document.createElement('div');
    bar.className = 'terminal-bar';
    bar.innerHTML = `<div class="terminal-dots" aria-hidden="true"><span></span><span></span><span></span></div><span class="terminal-title">${escapeHtml(label)}</span>`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-copy';
    btn.textContent = 'Kopírovat';
    btn.addEventListener('click', () => copyText(code, btn));
    bar.appendChild(btn);

    const pre = document.createElement('pre');
    const codeEl = document.createElement('code');
    codeEl.textContent = code;
    pre.appendChild(codeEl);

    wrap.appendChild(bar);
    wrap.appendChild(pre);
    return wrap;
  }

  // Theme Toggle
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wiki_theme', theme);
    if (themeToggle) {
      themeToggle.textContent = theme === 'dark' ? 'Světlý režim' : 'Tmavý režim';
    }
  };
  applyTheme(localStorage.getItem('wiki_theme') || 'light');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // Search Filtering
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      document.querySelectorAll('.searchable-item').forEach((item) => {
        const match = !query || item.textContent.toLowerCase().includes(query);
        item.classList.toggle('hidden', !match);
      });
    });
  }

  // 1. Comparison
  function renderComparison() {
    if (!comparisonContainer || !window.WIKI_DATA?.comparison) return;
    const { intro, tableHeaders, tableRows, podmanHighlights } = window.WIKI_DATA.comparison;

    const headHtml = tableHeaders.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
    const rowsHtml = tableRows
      .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
      .join('');
    const highlightsHtml = podmanHighlights
      .map((h) => `
        <article class="highlight-card searchable-item">
          <h3>${escapeHtml(h.title)}</h3>
          <p>${escapeHtml(h.desc)}</p>
        </article>
      `)
      .join('');

    comparisonContainer.innerHTML = `
      <p class="section-intro">${escapeHtml(intro)}</p>
      <div class="table-wrap">
        <table class="compare-table">
          <thead><tr>${headHtml}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div class="highlight-grid">${highlightsHtml}</div>
    `;
  }

  // 2. Cheatsheet
  function renderCheatsheet() {
    if (!cheatsheetContainer || !Array.isArray(window.WIKI_DATA?.cheatsheet)) return;
    cheatsheetContainer.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'cheatsheet-grid';

    window.WIKI_DATA.cheatsheet.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'cmd-card searchable-item';
      card.innerHTML = `
        <div class="cmd-card-head">
          <code class="cmd-pill">${escapeHtml(item.cmd)}</code>
          ${item.flags ? `<span class="cmd-flags">${escapeHtml(item.flags)}</span>` : ''}
        </div>
        <p>${escapeHtml(item.desc)}</p>
      `;
      card.appendChild(createCodeBlock(item.example, item.cmd));
      grid.appendChild(card);
    });

    cheatsheetContainer.appendChild(grid);
  }

  // 3. Examples
  function renderExamples() {
    if (!examplesContainer || !Array.isArray(window.WIKI_DATA?.examples)) return;
    examplesContainer.innerHTML = '';

    window.WIKI_DATA.examples.forEach((ex) => {
      const card = document.createElement('article');
      card.className = 'example-card searchable-item';
      const flagsHtml = (ex.flags || [])
        .map((f) => `<li><code>${escapeHtml(f.flag)}</code> — ${escapeHtml(f.desc)}</li>`)
        .join('');

      card.innerHTML = `
        <div class="example-meta">${escapeHtml(ex.category || 'Příklad')}</div>
        <h3>${escapeHtml(ex.title)}</h3>
        <p>${escapeHtml(ex.summary)}</p>
      `;
      card.appendChild(createCodeBlock(ex.code, `příklad — ${ex.id}`));

      if (flagsHtml) {
        const ul = document.createElement('ul');
        ul.className = 'flag-list';
        ul.innerHTML = flagsHtml;
        card.appendChild(ul);
      }

      if (ex.note) {
        const note = document.createElement('div');
        note.className = 'note-callout';
        note.innerHTML = `<strong>Poznámka:</strong> ${escapeHtml(ex.note)}`;
        card.appendChild(note);
      }

      examplesContainer.appendChild(card);
    });
  }

  // 4. Containerfile
  function renderContainerfile() {
    if (!containerfileContainer || !window.WIKI_DATA?.containerfile) return;
    const cf = window.WIKI_DATA.containerfile;
    containerfileContainer.innerHTML = '';

    const intro = document.createElement('p');
    intro.className = 'section-intro';
    intro.textContent = cf.intro;
    containerfileContainer.appendChild(intro);

    if (cf.filenameNote) {
      const note = document.createElement('div');
      note.className = 'note-callout';
      note.innerHTML = `<strong>Tip:</strong> ${escapeHtml(cf.filenameNote)}`;
      containerfileContainer.appendChild(note);
    }

    containerfileContainer.appendChild(createCodeBlock(cf.code, 'Containerfile'));

    const listWrap = document.createElement('div');
    listWrap.className = 'instructions-wrap';
    const h3 = document.createElement('h3');
    h3.textContent = 'Vysvětlení klíčových instrukcí';
    listWrap.appendChild(h3);

    const ul = document.createElement('ul');
    ul.className = 'flag-list';
    ul.innerHTML = (cf.instructions || [])
      .map((i) => `<li class="searchable-item"><code>${escapeHtml(i.directive)}</code> — ${escapeHtml(i.desc)}</li>`)
      .join('');
    listWrap.appendChild(ul);
    containerfileContainer.appendChild(listWrap);

    const runTitle = document.createElement('h3');
    runTitle.textContent = 'Sestavení a spuštění';
    containerfileContainer.appendChild(runTitle);
    containerfileContainer.appendChild(createCodeBlock(`${cf.buildCmd}\n${cf.runCmd}`, 'bash — build & run'));
  }

  // 5. Podman Run Builder
  const builderInputs = {
    image: document.getElementById('b-image'),
    name: document.getElementById('b-name'),
    mode: document.getElementById('b-mode'),
    rm: document.getElementById('b-rm'),
    hostPort: document.getElementById('b-host-port'),
    containerPort: document.getElementById('b-container-port'),
    volHost: document.getElementById('b-vol-host'),
    volContainer: document.getElementById('b-vol-container'),
    selinux: document.getElementById('b-selinux'),
    env: document.getElementById('b-env')
  };

  function updateBuilderOutput() {
    if (!builderOutput || !builderInputs.image) return;
    const { image, name, mode, rm, hostPort, containerPort, volHost, volContainer, selinux, env } = builderInputs;

    const parts = ['podman run'];
    const explain = [];

    if (mode.value) {
      parts.push(mode.value);
      explain.push(
        mode.value === '-d'
          ? `<code>-d</code> — spustí kontejner na pozadí (detached režim).`
          : `<code>-it</code> — spustí interaktivní terminál připojený ke kontejneru.`
      );
    }

    if (rm.checked) {
      parts.push('--rm');
      explain.push(`<code>--rm</code> — automaticky smaže kontejner po jeho zastavení.`);
    }

    const nameVal = name.value.trim();
    if (nameVal) {
      parts.push(`--name ${nameVal}`);
      explain.push(`<code>--name ${escapeHtml(nameVal)}</code> — přiřadí kontejneru čitelný název.`);
    }

    const hp = hostPort.value.trim();
    const cp = containerPort.value.trim();
    if (hp && cp) {
      parts.push(`-p ${hp}:${cp}`);
      explain.push(`<code>-p ${escapeHtml(hp)}:${escapeHtml(cp)}</code> — mapuje port hostitele <strong>${escapeHtml(hp)}</strong> na port <strong>${escapeHtml(cp)}</strong> uvnitř kontejneru.`);
      const hpNum = Number(hp);
      if (Number.isFinite(hpNum) && hpNum > 0 && hpNum < 1024) {
        explain.push(`<span class="explain-warn"><strong>Varování (rootless):</strong> port ${escapeHtml(hp)} je privilegovaný (&lt; 1024). Bez oprávnění root použijte raději port 1024 nebo vyšší (např. 8080).</span>`);
      }
    }

    const vh = volHost.value.trim();
    const vc = volContainer.value.trim();
    const se = selinux.value || '';
    if (vh && vc) {
      parts.push(`-v ${vh}:${vc}${se}`);
      explain.push(`<code>-v ${escapeHtml(vh)}:${escapeHtml(vc)}${escapeHtml(se)}</code> — připojí lokální složku/volume do kontejneru.`);
      if (se === ':Z') {
        explain.push(`<code>:Z</code> — nastaví privátní SELinux kontext jen pro tento kontejner.`);
      } else if (se === ':z') {
        explain.push(`<code>:z</code> — nastaví sdílený SELinux kontext pro více kontejnerů.`);
      }
    }

    const envVal = env.value.trim();
    if (envVal) {
      parts.push(`-e ${envVal}`);
      explain.push(`<code>-e ${escapeHtml(envVal)}</code> — předá proměnnou prostředí do kontejneru.`);
    }

    const imgVal = image.value.trim() || 'nginx:alpine';
    parts.push(imgVal);
    explain.push(`<code>${escapeHtml(imgVal)}</code> — použitý OCI obraz (image) kontejneru.`);

    builderOutput.textContent = parts.join(' ');
    if (builderExplain) {
      builderExplain.innerHTML = `<ul>${explain.map((line) => `<li>${line}</li>`).join('')}</ul>`;
    }
  }

  if (builderCopy && builderOutput) {
    builderCopy.addEventListener('click', () => copyText(builderOutput.textContent, builderCopy));
  }
  Object.values(builderInputs).forEach((el) => {
    if (!el) return;
    el.addEventListener('input', updateBuilderOutput);
    el.addEventListener('change', updateBuilderOutput);
  });

  // 7. Mini-Quiz
  let answeredCount = 0;
  let score = 0;

  function updateQuizScore() {
    if (quizScore && Array.isArray(window.WIKI_DATA?.quiz)) {
      quizScore.textContent = `Skóre: ${score} / ${window.WIKI_DATA.quiz.length}`;
    }
  }

  function renderQuiz() {
    if (!quizContainer || !Array.isArray(window.WIKI_DATA?.quiz)) return;
    answeredCount = 0;
    score = 0;
    quizContainer.innerHTML = '';

    window.WIKI_DATA.quiz.forEach((q, qIdx) => {
      const card = document.createElement('article');
      card.className = 'quiz-card';

      const title = document.createElement('h3');
      title.textContent = `${qIdx + 1}. ${q.question}`;
      card.appendChild(title);

      const optionsWrap = document.createElement('div');
      optionsWrap.className = 'quiz-options';

      const feedback = document.createElement('div');
      feedback.className = 'quiz-feedback hidden';

      const buttons = [];
      q.options.forEach((optText, optIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = optText;
        btn.addEventListener('click', () => {
          if (btn.classList.contains('disabled')) return;
          answeredCount++;
          const isCorrect = optIdx === q.correctIndex;
          if (isCorrect) score++;

          buttons.forEach((b, i) => {
            b.classList.add('disabled');
            if (i === q.correctIndex) b.classList.add('correct');
            else if (i === optIdx && !isCorrect) b.classList.add('wrong');
          });

          feedback.innerHTML = `<strong>${isCorrect ? 'Správně!' : 'Nesprávně.'}</strong> ${escapeHtml(q.explanation)}`;
          feedback.classList.remove('hidden');
          updateQuizScore();
        });
        buttons.push(btn);
        optionsWrap.appendChild(btn);
      });

      card.appendChild(optionsWrap);
      card.appendChild(feedback);
      quizContainer.appendChild(card);
    });

    updateQuizScore();
  }

  if (quizReset) {
    quizReset.addEventListener('click', renderQuiz);
  }

  // Initial render
  renderComparison();
  renderCheatsheet();
  renderExamples();
  renderContainerfile();
  updateBuilderOutput();
  renderQuiz();
});
