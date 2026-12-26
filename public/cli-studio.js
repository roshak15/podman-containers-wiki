document.addEventListener('DOMContentLoaded', () => {
  const CLI_PRESETS = [
    { name: "Build z Containerfile", action: "build", target: "moje-app:1.0", extra: "Containerfile" },
    { name: "Shell v běžícím kontejneru", action: "exec", target: "muj-web", extra: "/bin/sh" },
    { name: "Živé logy (posledních 50 řádků)", action: "logs", target: "muj-web", extra: "50" },
    { name: "Named volume + kontrola", action: "volume", target: "pg-data", extra: "/var/lib/postgresql/data" },
    { name: "Pod: Web + DB na localhost", action: "pod", target: "skolni-pod", extra: "8080:80" },
    { name: "Export do Kubernetes YAML", action: "kube", target: "skolni-pod", extra: "skolni-pod.yaml" },
    { name: "Úklid nevyužitých obrazů", action: "cleanup", target: "all", extra: "--volumes" }
  ];

  const cliPresets = document.getElementById('cli-presets');
  const cliAction = document.getElementById('cli-action');
  const cliTarget = document.getElementById('cli-target');
  const cliExtra = document.getElementById('cli-extra');
  const cliOutput = document.getElementById('cli-output');
  const cliCopy = document.getElementById('cli-copy');
  const cliExplain = document.getElementById('cli-explain');

  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function generateCommand() {
    const action = cliAction.value;
    const target = cliTarget.value;
    const extra = cliExtra.value;
    let command = `podman ${action} ${target}`;

    if (extra) {
      command += ` ${extra}`;
    }

    return command;
  }

  function generateExplanation() {
    const action = cliAction.value;
    const target = cliTarget.value;
    const extra = cliExtra.value;
    let explanation = `<ul>`;

    switch (action) {
      case "build":
        explanation += `<li><strong>Build:</strong> Vytvoří nový obraz z Containerfile.</li>`;
        break;
      case "exec":
        explanation += `<li><strong>Exec:</strong> Spustí interaktivní shell v běžícím kontejneru.</li>`;
        break;
      case "logs":
        explanation += `<li><strong>Logs:</strong> Zobrazí živé logy kontejneru.</li>`;
        break;
      case "volume":
        explanation += `<li><strong>Volume:</strong> Vytvoří nebo zobrazí informace o named volume.</li>`;
        break;
      case "pod":
        explanation += `<li><strong>Pod:</strong> Vytvoří nebo zobrazí informace o podu.</li>`;
        break;
      case "kube":
        explanation += `<li><strong>Kube:</strong> Exportuje konfiguraci podu do Kubernetes YAML.</li>`;
        break;
      case "cleanup":
        explanation += `<li><strong>Cleanup:</strong> Odstraní nevyužité obrazy a volný prostor.</li>`;
        break;
    }

    if (target) {
      explanation += `<li><strong>Cíl:</strong> ${escapeHtml(target)}</li>`;
    }

    if (extra) {
      explanation += `<li><strong>Další parametry:</strong> ${escapeHtml(extra)}</li>`;
    }

    explanation += `</ul>`;
    return explanation;
  }

  function updateUI() {
    const command = generateCommand();
    const explanation = generateExplanation();

    cliOutput.textContent = command;
    cliExplain.innerHTML = explanation;
  }

  function setPreset(preset) {
    CLI_PRESETS.forEach(preset => preset.button.classList.remove('active'));
    preset.button.classList.add('active');

    cliAction.value = preset.action;
    cliTarget.value = preset.target;
    cliExtra.value = preset.extra;

    updateUI();
  }

  CLI_PRESETS.forEach(preset => {
    const button = document.createElement('button');
    button.className = 'btn-secondary cli-preset-btn';
    button.textContent = preset.name;
    button.addEventListener('click', () => setPreset(preset));
    preset.button = button;
    cliPresets.appendChild(button);
  });

  cliAction.addEventListener('change', () => {
    const action = cliAction.value;

    switch (action) {
      case "build":
        cliTarget.value = cliTarget.value || "moje-app:1.0";
        cliExtra.value = cliExtra.value || "Containerfile";
        break;
      case "exec":
        cliTarget.value = cliTarget.value || "muj-web";
        cliExtra.value = cliExtra.value || "/bin/sh";
        break;
      case "logs":
        cliTarget.value = cliTarget.value || "muj-web";
        cliExtra.value = cliExtra.value || "50";
        break;
      case "volume":
        cliTarget.value = cliTarget.value || "pg-data";
        cliExtra.value = cliExtra.value || "/var/lib/postgresql/data";
        break;
      case "pod":
        cliTarget.value = cliTarget.value || "skolni-pod";
        cliExtra.value = cliExtra.value || "8080:80";
        break;
      case "kube":
        cliTarget.value = cliTarget.value || "skolni-pod";
        cliExtra.value = cliExtra.value || "skolni-pod.yaml";
        break;
      case "cleanup":
        cliTarget.value = cliTarget.value || "all";
        cliExtra.value = cliExtra.value || "--volumes";
        break;
    }

    updateUI();
  });

  cliTarget.addEventListener('input', updateUI);
  cliExtra.addEventListener('input', updateUI);

  cliCopy.addEventListener('click', () => {
    const range = document.createRange();
    range.selectNodeContents(cliOutput);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand('copy');
    selection.removeAllRanges();

    cliCopy.textContent = "Zkopírováno!";
    setTimeout(() => {
      cliCopy.textContent = "Kopírovat";
    }, 2000);
  });

  // Initialize with the first preset
  if (CLI_PRESETS.length > 0) {
    setPreset(CLI_PRESETS[0]);
  }
});
