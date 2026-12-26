const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const projectRoot = path.join(__dirname, '..');
const files = [
  'public/index.html',
  'public/styles.css',
  'public/data-content.js',
  'public/app.js'
];

describe('Wiki Project Tests', () => {
  it('All files exist and are non-empty', () => {
    files.forEach(file => {
      const filePath = path.join(projectRoot, file);
      assert(fs.existsSync(filePath), `${file} does not exist`);
      assert(fs.statSync(filePath).size > 0, `${file} is empty`);
    });
  });

  it('Node --check passes on data-content.js and app.js', () => {
    ['data-content.js', 'app.js'].forEach(file => {
      const filePath = path.join(projectRoot, 'public', file);
      execFileSync('node', ['--check', filePath]);
    });
  });

  it('WIKI_DATA contract check', () => {
    const { WIKI_DATA } = require(path.join(projectRoot, 'public', 'data-content.js'));

    // comparison
    assert(typeof WIKI_DATA.comparison.intro === 'string' && WIKI_DATA.comparison.intro.length > 0);
    assert(Array.isArray(WIKI_DATA.comparison.tableHeaders) && WIKI_DATA.comparison.tableHeaders.includes('LXC') && WIKI_DATA.comparison.tableHeaders.includes('Docker') && WIKI_DATA.comparison.tableHeaders.includes('Podman'));
    assert(Array.isArray(WIKI_DATA.comparison.tableRows) && WIKI_DATA.comparison.tableRows.length >= 6);
    assert(Array.isArray(WIKI_DATA.comparison.podmanHighlights) && WIKI_DATA.comparison.podmanHighlights.length >= 4);

    // cheatsheet
    assert(Array.isArray(WIKI_DATA.cheatsheet) && WIKI_DATA.cheatsheet.length >= 8);
    const requiredCmds = ['podman pull', 'podman images', 'podman run', 'podman ps', 'podman logs', 'podman exec', 'podman stop', 'podman rm'];
    WIKI_DATA.cheatsheet.forEach(item => {
      assert(requiredCmds.some(rc => item.cmd.startsWith(rc)));
      assert(typeof item.desc === 'string' && item.desc.length > 0);
      assert(typeof item.example === 'string' && item.example.length > 0);
    });

    // examples
    assert(Array.isArray(WIKI_DATA.examples) && WIKI_DATA.examples.length === 4);
    const requiredIds = ['ports', 'volumes', 'env', 'pods'];
    WIKI_DATA.examples.forEach(item => {
      assert(requiredIds.includes(item.id));
      assert(typeof item.title === 'string' && item.title.length > 0);
      assert(typeof item.code === 'string' && item.code.length > 0);
      assert(typeof item.note === 'string' && item.note.length > 0);
      assert(Array.isArray(item.flags) && item.flags.length > 0);
    });
    const volumesExample = WIKI_DATA.examples.find(item => item.id === 'volumes');
    assert(volumesExample.code.includes(':Z'));
    const portsExample = WIKI_DATA.examples.find(item => item.id === 'ports');
    assert(portsExample.code.includes('8080') || portsExample.code.includes('1024'));

    // containerfile
    assert(typeof WIKI_DATA.containerfile.intro === 'string' && WIKI_DATA.containerfile.intro.length > 0);
    assert(typeof WIKI_DATA.containerfile.code === 'string' && WIKI_DATA.containerfile.code.length > 0);
    const requiredInstructions = ['FROM', 'WORKDIR', 'COPY', 'RUN', 'EXPOSE', 'USER', 'CMD'];
    requiredInstructions.forEach(instruction => {
      assert(WIKI_DATA.containerfile.code.includes(instruction));
    });
    assert(Array.isArray(WIKI_DATA.containerfile.instructions) && WIKI_DATA.containerfile.instructions.length >= 7);
    assert(typeof WIKI_DATA.containerfile.buildCmd === 'string' && WIKI_DATA.containerfile.buildCmd.includes('podman build'));
    assert(typeof WIKI_DATA.containerfile.runCmd === 'string' && WIKI_DATA.containerfile.runCmd.includes('podman run'));

    // quiz
    assert(Array.isArray(WIKI_DATA.quiz) && WIKI_DATA.quiz.length >= 6);
    WIKI_DATA.quiz.forEach(item => {
      assert(typeof item.question === 'string' && item.question.length > 0);
      assert(Array.isArray(item.options) && item.options.length === 4);
      assert(typeof item.correctIndex === 'number' && item.correctIndex >= 0 && item.correctIndex <= 3);
      assert(typeof item.explanation === 'string' && item.explanation.length > 0);
    });
  });

  it('DOM ID contract check', () => {
    const indexHtml = fs.readFileSync(path.join(projectRoot, 'public', 'index.html'), 'utf-8');
    const appJs = fs.readFileSync(path.join(projectRoot, 'public', 'app.js'), 'utf-8');

    const idRegex = /id="([^"]+)"/g;
    const getElementByIdRegex = /getElementById\(['"]([^'"]+)['"]\)/g;

    const indexIds = new Set();
    let match;
    while ((match = idRegex.exec(indexHtml)) !== null) {
      indexIds.add(match[1]);
    }

    const appIds = new Set();
    while ((match = getElementByIdRegex.exec(appJs)) !== null) {
      appIds.add(match[1]);
    }

    appIds.forEach(id => {
      assert(indexIds.has(id), `ID ${id} referenced in app.js does not exist in index.html`);
    });

    const requiredIds = [
      'theme-toggle', 'search-input', 'comparison-container', 'cheatsheet-container',
      'examples-container', 'containerfile-container', 'b-image', 'b-name', 'b-host-port',
      'b-container-port', 'b-vol-host', 'b-vol-container', 'b-selinux', 'builder-output',
      'builder-copy', 'builder-explain', 'quiz-container', 'quiz-score', 'quiz-reset'
    ];
    requiredIds.forEach(id => {
      assert(indexIds.has(id), `Required ID ${id} does not exist in index.html`);
    });
  });

  it('styles.css contains [data-theme="dark"] and does NOT contain invalid SCSS', () => {
    const stylesCss = fs.readFileSync(path.join(projectRoot, 'public', 'styles.css'), 'utf-8');
    assert(stylesCss.includes('[data-theme="dark"]'));
    assert(!stylesCss.includes('darken(') && !stylesCss.includes('lighten('));
  });
});
