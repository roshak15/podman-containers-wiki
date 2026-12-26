// app.js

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

  // Theme Toggle
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('wiki_theme', newTheme);
    themeToggle.textContent = newTheme === 'dark' ? 'Světlý režim' : 'Tmavý režim';
  });

  // Load saved theme
  const savedTheme = localStorage.getItem('wiki_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  themeToggle.textContent = savedTheme === 'dark' ? 'Světlý režim' : 'Tmavý režim';

  // Search Input
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.toLowerCase();
    const searchableItems = document.querySelectorAll('.searchable-item');
    searchableItems.forEach(item => {
      const text = item.textContent.toLowerCase();
      item.style.display = text.includes(query) ? 'block' : 'none';
    });
  });

  // Render Comparison
  function renderComparison() {
    const { intro, table, podmanHighlights } = WIKI_DATA.comparison;
    comparisonContainer.innerHTML = `
      <p>${escapeHtml(intro)}</p>
      <div class="table-wrap">
        <table class="compare-table">${table}</table>
      </div>
      <div class="highlight-grid">
        ${podmanHighlights.map(highlight => `<div class="highlight">${escapeHtml(highlight)}</div>`).join('')}
      </div>
    `;
  }

  // Render Cheatsheet
  function renderCheatsheet() {
    cheatsheetContainer.innerHTML = WIKI_DATA.cheatsheet.map(cmd => `
      <div class="cmd-card searchable-item">
        <h3>${escapeHtml(cmd.command)}</h3>
        <p><strong>Flags:</strong> ${escapeHtml(cmd.flags)}</p>
        <p>${escapeHtml(cmd.description)}</p>
        <pre><code>${escapeHtml(cmd.example)}</code></pre>
      </div>
    `).join('');
  }

  // Render Examples
  function renderExamples() {
    examplesContainer.innerHTML = WIKI_DATA.examples.map(example => `
      <div class="example-card searchable-item">
        <h3>${escapeHtml(example.title)}</h3>
        <p>${escapeHtml(example.summary)}</p>
        <pre><code>${escapeHtml(example.code)}</code></pre>
        <p><strong>Flags:</strong> ${escapeHtml(example.flags)}</p>
        ${example.note ? `<p class="note">${escapeHtml(example.note)}</p>` : ''}
      </div>
    `).join('');
  }

  // Render Containerfile
  function renderContainerfile() {
    const { intro, filenameNote, containerfile, directives, buildCmd, runCmd } = WIKI_DATA.containerfile;
    containerfileContainer.innerHTML = `
      <p>${escapeHtml(intro)}</p>
      <p><strong>${escapeHtml(filenameNote)}</strong></p>
      <pre><code>${escapeHtml(containerfile)}</code></pre>
      <ul>
        ${directives.map(directive => `<li>${escapeHtml(directive)}</li>`).join('')}
      </ul>
      <h4>Build Command</h4>
      <pre><code>${escapeHtml(buildCmd)}</code></pre>
      <h4>Run Command</h4>
      <pre><code>${escapeHtml(runCmd)}</code></pre>
    `;
  }

  // Podman Run Builder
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
    const { image, name, mode, rm, hostPort, containerPort, volHost, volContainer, selinux, env } = builderInputs;
    let command = `podman run`;

    if (rm.checked) command += ` --rm`;
    if (name.value) command += ` --name ${escapeHtml(name.value)}`;
    if (mode.value) command += ` -d ${escapeHtml(mode.value)}`;
    if (hostPort.value && containerPort.value) command += ` -p ${escapeHtml(hostPort.value)}:${escapeHtml(containerPort.value)}`;
    if (volHost.value && volContainer.value) command += ` -v ${escapeHtml(volHost.value)}:${escapeHtml(volContainer.value)}${selinux.checked ? ':Z' : ''}`;
    if (env.value) command += ` -e ${escapeHtml(env.value)}`;
    command += ` ${escapeHtml(image.value)}`;

    builderOutput.textContent = command;
    updateBuilderExplain();
  }

  function updateBuilderExplain() {
    const { image, name, mode, rm, hostPort, containerPort, volHost, volContainer, selinux, env } = builderInputs;
    let explanation = [];

    if (rm.checked) explanation.push(`- <strong>--rm</strong>: Automaticky odstraní kontejner po ukončení.`);
    if (name.value) explanation.push(`- <strong>--name ${escapeHtml(name.value)}</strong>: Přiřadí název <strong>${escapeHtml(name.value)}</strong> kontejneru.`);
    if (mode.value) explanation.push(`- <strong>-d ${escapeHtml(mode.value)}</strong>: Spustí kontejner v pozadí v režimu <strong>${escapeHtml(mode.value)}</strong>.`);
    if (hostPort.value && containerPort.value) {
      explanation.push(`- <strong>-p ${escapeHtml(hostPort.value)}:${escapeHtml(containerPort.value)}</strong>: Mapuje port <strong>${escapeHtml(hostPort.value)}</strong> hostitele na port <strong>${escapeHtml(containerPort.value)}</strong> kontejneru.`);
      if (parseInt(hostPort.value) < 1024) explanation.push(`- <strong>Varování:</strong> Port <strong>${escapeHtml(hostPort.value)}</strong> je menší než 1024. Pro rootless režim je nutné použít port 1024 nebo vyšší.`);
    }
    if (volHost.value && volContainer.value) {
      explanation.push(`- <strong>-v ${escapeHtml(volHost.value)}:${escapeHtml(volContainer.value)}${selinux.checked ? ':Z' : ''}</strong>: Připojí svazek <strong>${escapeHtml(volHost.value)}</strong> hostitele na <strong>${escapeHtml(volContainer.value)}</strong> v kontejneru.`);
      if (selinux.checked) explanation.push(`- <strong>:Z</strong>: Používá SELinux kontext pro sdílení souborů.`);
    }
    if (env.value) explanation.push(`- <strong>-e ${escapeHtml(env.value)}</strong>: Nastaví prostředí <strong>${escapeHtml(env.value)}</strong> v kontejneru.`);

    builderExplain.innerHTML = explanation.join('<br>');
  }

  builderCopy.addEventListener('click', () => {
    copyText(builderOutput.textContent, builderCopy);
  });

  Object.values(builderInputs).forEach(input => {
    input.addEventListener('input', updateBuilderOutput);
    input.addEventListener('change', updateBuilderOutput);
  });

  // Mini-Quiz
  let quizScoreValue = 0;

  function renderQuiz() {
    quizContainer.innerHTML = WIKI_DATA.quiz.map((question, index) => `
      <div class="quiz-question">
        <h4>${escapeHtml(question.question)}</h4>
        <ul>
          ${question.options.map(option => `
            <li>
              <label>
                <input type="radio" name="q${index}" value="${escapeHtml(option)}">
                ${escapeHtml(option)}
              </label>
            </li>
          `).join('')}
        </ul>
        <p class="explanation" style="display: none;">${escapeHtml(question.explanation)}</p>
      </div>
    `).join('');

    const quizQuestions = document.querySelectorAll('.quiz-question');
    quizQuestions.forEach((question, index) => {
      const inputs = question.querySelectorAll('input');
      inputs.forEach(input => {
        input.addEventListener('change', () => {
          const selectedOption = input.value;
          const correctOption = WIKI_DATA.quiz[index].correct;
          inputs.forEach(i => i.disabled = true);
          if (selectedOption === correctOption) {
            question.classList.add('correct');
            quizScoreValue++;
          } else {
            question.classList.add('wrong');
          }
          question.querySelector('.explanation').style.display = 'block';
          updateQuizScore();
        });
      });
    });
  }

  function updateQuizScore() {
    quizScore.textContent = `Skóre: ${quizScoreValue} / ${WIKI_DATA.quiz.length}`;
  }

  quizReset.addEventListener('click', () => {
    quizScoreValue = 0;
    quizContainer.innerHTML = '';
    renderQuiz();
    updateQuizScore();
  });

  // Helper Functions
  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
  }

  function copyText(text, buttonEl) {
    navigator.clipboard.writeText(text).then(() => {
      buttonEl.textContent = 'Zkopírováno!';
      setTimeout(() => {
        buttonEl.textContent = 'Kopírovat';
      }, 2000);
    }).catch(err => {
      console.error('Nelze zkopírovat text: ', err);
    });
  }

  // Initial Render
  renderComparison();
  renderCheatsheet();
  renderExamples();
  renderContainerfile();
  renderQuiz();
  updateBuilderOutput();
  updateQuizScore();
});
