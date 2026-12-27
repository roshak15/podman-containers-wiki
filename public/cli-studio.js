document.addEventListener('DOMContentLoaded', () => {
  const CLI_PRESETS = [
    { name: 'Build z Containerfile', action: 'build', target: 'moje-app:1.0', extra: 'Containerfile' },
    { name: 'Shell v běžícím kontejneru', action: 'exec', target: 'muj-web', extra: '/bin/sh' },
    { name: 'Živé logy (posledních 50 řádků)', action: 'logs', target: 'muj-web', extra: '50' },
    { name: 'Named volume + kontrola', action: 'volume', target: 'pg-data', extra: '/var/lib/postgresql/data' },
    { name: 'Pod: Web + DB na localhost', action: 'pod', target: 'skolni-pod', extra: '8080:80' },
    { name: 'Export do Kubernetes YAML', action: 'kube', target: 'skolni-pod', extra: 'skolni-pod.yaml' },
    { name: 'Úklid nevyužitých obrazů', action: 'cleanup', target: 'all', extra: '--volumes' }
  ];

  const ACTION_DEFAULTS = {
    build: { target: 'moje-app:1.0', extra: 'Containerfile' },
    exec: { target: 'muj-web', extra: '/bin/sh' },
    logs: { target: 'muj-web', extra: '50' },
    volume: { target: 'pg-data', extra: '/var/lib/postgresql/data' },
    pod: { target: 'skolni-pod', extra: '8080:80' },
    kube: { target: 'skolni-pod', extra: 'skolni-pod.yaml' },
    cleanup: { target: 'all', extra: '--volumes' }
  };

  const cliPresets = document.getElementById('cli-presets');
  const cliAction = document.getElementById('cli-action');
  const cliTarget = document.getElementById('cli-target');
  const cliExtra = document.getElementById('cli-extra');
  const cliOutput = document.getElementById('cli-output');
  const cliCopy = document.getElementById('cli-copy');
  const cliExplain = document.getElementById('cli-explain');

  if (!cliAction || !cliTarget || !cliExtra || !cliOutput || !cliExplain) return;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function buildScenario(action, rawTarget, rawExtra) {
    const def = ACTION_DEFAULTS[action] || { target: 'muj-kontejner', extra: '' };
    const target = rawTarget.trim() || def.target;
    const extra = rawExtra.trim() || def.extra;
    const t = escapeHtml(target);
    const e = escapeHtml(extra);

    switch (action) {
      case 'build':
        return {
          cmd: `# Sestavení obrazu z ${extra}\npodman build -t ${target} -f ${extra} .\n\n# Kontrola vytvořeného obrazu\npodman images | grep ${target.split(':')[0]}`,
          items: [
            `<code>-t ${t}</code> — pojmenuje a otaguje výsledný OCI obraz.`,
            `<code>-f ${e}</code> — explicitně určí cestu k souboru Containerfile/Dockerfile.`,
            `<code>.</code> — aktuální složka jako build kontext (zdrojové soubory).`
          ]
        };
      case 'exec':
        return {
          cmd: `# Interaktivní vstup do běžícího kontejneru\npodman exec -it ${target} ${extra}`,
          items: [
            `<code>-it</code> — připojí interaktivní terminál (stdin + TTY).`,
            `<code>${t}</code> — název nebo ID běžícího kontejneru.`,
            `<code>${e}</code> — spuštěný příkaz/shell uvnitř kontejneru.`
          ]
        };
      case 'logs': {
        const tail = /^\d+$/.test(extra) ? extra : '50';
        return {
          cmd: `# Sledování živých logů (posledních ${tail} řádků)\npodman logs -f --tail ${tail} ${target}`,
          items: [
            `<code>-f</code> — průběžně vypisuje nové logy (follow).`,
            `<code>--tail ${escapeHtml(tail)}</code> — zobrazí nejprve posledních ${escapeHtml(tail)} řádků.`,
            `<code>${t}</code> — cílový kontejner.`
          ]
        };
      }
      case 'volume':
        return {
          cmd: `# 1. Vytvoření trvalého named volume\npodman volume create ${target}\n\n# 2. Inspekce umístění na disku\npodman volume inspect ${target}\n\n# 3. Připojení při spuštění kontejneru\npodman run -d --name db -v ${target}:${extra} postgres:16-alpine`,
          items: [
            `<code>podman volume create ${t}</code> — vytvoří pojmenovaný svazek spravovaný Podmanem.`,
            `<code>podman volume inspect ${t}</code> — ukáže skutečnou cestu na hostiteli (Mountpoint).`,
            `<code>-v ${t}:${e}</code> — připojí trvalý svazek do cesty uvnitř kontejneru.`
          ]
        };
      case 'pod':
        return {
          cmd: `# 1. Vytvoření podu se sdílenou sítí\npodman pod create --name ${target} -p ${extra}\n\n# 2. Přidání kontejnerů do podu (komunikují přes localhost)\npodman run -d --pod ${target} --name web nginx:alpine\npodman run -d --pod ${target} --name db -e POSTGRES_PASSWORD=heslo postgres:16-alpine\n\n# 3. Přehled podů\npodman pod ps`,
          items: [
            `<code>podman pod create --name ${t} -p ${e}</code> — porty se mapují na celý pod.`,
            `<code>--pod ${t}</code> — kontejnery sdílejí stejnou síť a vidí se přes <code>localhost</code>.`,
            `<code>podman pod ps</code> — zobrazí stav podu a počet kontejnerů.`
          ]
        };
      case 'kube':
        return {
          cmd: `# Export podu do Kubernetes manifestu\npodman generate kube ${target} > ${extra}\n\n# Opětovné spuštění podle YAML\npodman play kube ${extra}`,
          items: [
            `<code>podman generate kube ${t}</code> — vygeneruje standardní Kubernetes YAML.`,
            `<code>&gt; ${e}</code> — uloží manifest do souboru.`,
            `<code>podman play kube ${e}</code> — znovu vytvoří pod i kontejnery z YAML souboru.`
          ]
        };
      case 'cleanup':
      default:
        return {
          cmd: `# Diagnostika běžících kontejnerů a využití zdrojů\npodman ps -a\npodman stats --no-stream\n\n# Bezpečný úklid nevyužitých obrazů, sítí a svazků\npodman system prune -af ${extra}`,
          items: [
            `<code>podman ps -a</code> — zobrazí běžící i ukončené kontejnery.`,
            `<code>podman stats --no-stream</code> — jednorázový přehled CPU a RAM.`,
            `<code>podman system prune -af ${e}</code> — uvolní diskový prostor smazáním nepoužívaných dat.`
          ]
        };
    }
  }

  function updateUI() {
    const scenario = buildScenario(cliAction.value, cliTarget.value, cliExtra.value);
    cliOutput.textContent = scenario.cmd;
    cliExplain.innerHTML = `<ul>${scenario.items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  }

  function setPreset(preset) {
    CLI_PRESETS.forEach((p) => p.button?.classList.remove('active'));
    preset.button?.classList.add('active');
    cliAction.value = preset.action;
    cliTarget.value = preset.target;
    cliExtra.value = preset.extra;
    updateUI();
  }

  if (cliPresets) {
    CLI_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary cli-preset-btn';
      btn.textContent = preset.name;
      btn.addEventListener('click', () => setPreset(preset));
      preset.button = btn;
      cliPresets.appendChild(btn);
    });
  }

  cliAction.addEventListener('change', () => {
    const def = ACTION_DEFAULTS[cliAction.value];
    if (def) {
      cliTarget.value = def.target;
      cliExtra.value = def.extra;
    }
    CLI_PRESETS.forEach((p) => p.button?.classList.toggle('active', p.action === cliAction.value));
    updateUI();
  });

  cliTarget.addEventListener('input', updateUI);
  cliExtra.addEventListener('input', updateUI);

  if (cliCopy) {
    cliCopy.addEventListener('click', () => {
      const text = cliOutput.textContent;
      const done = () => {
        cliCopy.textContent = 'Zkopírováno!';
        setTimeout(() => { cliCopy.textContent = 'Kopírovat'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  if (CLI_PRESETS.length > 0) setPreset(CLI_PRESETS[0]);
});
