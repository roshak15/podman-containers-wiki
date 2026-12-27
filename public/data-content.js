const WIKI_DATA = {
  comparison: {
    intro: "Systémové kontejnery (LXC) a aplikační kontejnery (Docker, Podman) mají různé vlastnosti a použití. LXC jsou kompletními izolovanými systémy, zatímco Docker a Podman jsou specializované na běh aplikací.",
    tableHeaders: ["Vlastnost", "LXC", "Docker", "Podman"],
    tableRows: [
      ["Typ kontejneru", "systémový", "aplikacní", "aplikacní"],
      ["Architektura", "daemon", "daemon", "daemonless"],
      ["Rootless režim", "ne", "ne", "nativní"],
      ["Pody", "ne", "ne", "Kubernetes kompatibilita"],
      ["Formát obrazů", "libovolný", "OCI", "OCI"],
      ["Typické použití", "celé systémy", "weby, aplikace", "weby, aplikace"]
    ],
    podmanHighlights: [
      { title: "Daemonless architektura", desc: "Podman nevyžaduje spuštění démona, což zlepšuje bezpečnost a snadnou správu." },
      { title: "Rootless bezpečnost", desc: "Podman podporuje nativní rootless režim, umožňující běh kontejnerů bez oprávnění root." },
      { title: "Nativní Pody", desc: "Podman nativně podporuje Kubernetes Pody, umožňující běh aplikací jako v Kubernetes clusteru." },
      { title: "100% kompatibilita s Dockerem", desc: "Příkaz `alias docker=podman` umožňuje použití Docker příkazů s Podmanem." }
    ]
  },
  cheatsheet: [
    { cmd: "podman pull", flags: "", desc: "Stáhne image kontejneru z registru.", example: "podman pull nginx:alpine" },
    { cmd: "podman images", flags: "", desc: "Zobrazí seznam místně uložených imagí.", example: "podman images" },
    { cmd: "podman run", flags: "-d, -it, --rm, --name", desc: "Spustí kontejner v pozadí (-d), interaktivním režimu (-it), automaticky ho smaže po ukončení (--rm) nebo s názvem (--name).", example: "podman run -d --name web -p 8080:80 nginx:alpine" },
    { cmd: "podman ps -a", flags: "", desc: "Zobrazí seznam všech kontejnerů, i ukončených.", example: "podman ps -a" },
    { cmd: "podman logs", flags: "", desc: "Zobrazí logy kontejneru.", example: "podman logs web" },
    { cmd: "podman exec", flags: "", desc: "Spustí příkaz uvnitř běžícího kontejneru.", example: "podman exec -it web /bin/sh" },
    { cmd: "podman stop", flags: "", desc: "Zastaví běžící kontejner.", example: "podman stop web" },
    { cmd: "podman rm", flags: "", desc: "Smaže kontejner.", example: "podman rm web" }
  ],
  examples: [
    {
      id: "ports",
      category: "Port Mapping",
      title: "Mapování portů",
      summary: "Příklad mapování portů kontejneru na hosta.",
      note: "V rootless režimu lze použít pouze porty >1024.",
      code: "podman run -d --name web -p 8080:80 nginx:alpine",
      flags: [
        { flag: "-d", desc: "Spustí kontejner v pozadí." },
        { flag: "--name", desc: "Přiřadí název kontejneru." },
        { flag: "-p", desc: "Mapuje porty kontejneru na hosta." }
      ]
    },
    {
      id: "volumes",
      category: "Volumes",
      title: "Vazby a pojmenované svazky",
      summary: "Příklad použití pojmenovaného svazku a vazby.",
      note: "`:Z` vytvoří privátní SELinux kontext, `:z` sdílený.",
      code: "podman volume create dbdata\npodman run -d --name web-local -p 8080:80 -v ./html:/usr/share/nginx/html:Z nginx:alpine",
      flags: [
        { flag: "-v", desc: "Vytvoří vazbu mezi hostem a kontejnerem." },
        { flag: ":Z", desc: "Privátní SELinux kontext." }
      ]
    },
    {
      id: "env",
      category: "Environment Variables",
      title: "Proměnné prostředí",
      summary: "Příklad použití proměnných prostředí.",
      note: "Proměnné lze předat přímo nebo pomocí souboru.",
      code: "podman run -d --name db -e POSTGRES_PASSWORD=mysecretpassword postgres:alpine",
      flags: [
        { flag: "-e", desc: "Předá proměnnou prostředí." },
        { flag: "--env-file", desc: "Načte proměnné prostředí z souboru." }
      ]
    },
    {
      id: "pods",
      category: "Pods",
      title: "Podman Pod",
      summary: "Příklad použití Podu s aplikací a databází.",
      note: "Kontejnery v podu sdílejí síťové prostředky.",
      code: "podman pod create --name muj-pod -p 8080:80\npodman run -d --name app --pod muj-pod my-app\npodman run -d --name db --pod muj-pod postgres:alpine",
      flags: [
        { flag: "--pod", desc: "Přidruží kontejner k podu." }
      ]
    }
  ],
  containerfile: {
    intro: "Podman používá `Containerfile` pro definici konfigurace kontejneru. Je kompatibilní s `Dockerfile`.",
    filenameNote: "Při sestavování použije `Containerfile` nejprve, pokud není, použije `Dockerfile`.",
    code: `# Containerfile for a simple Python Flask app
FROM python:3.9-slim
WORKDIR /app
COPY . /app
RUN pip install -r requirements.txt
EXPOSE 8080
USER nobody
CMD ["python", "app.py"]`,
    instructions: [
      { directive: "FROM", desc: "Určuje základní image." },
      { directive: "WORKDIR", desc: "Nastaví pracovní adresář." },
      { directive: "COPY", desc: "Kopíruje soubory z hosta do kontejneru." },
      { directive: "RUN", desc: "Spustí příkaz pro instalaci závislostí." },
      { directive: "EXPOSE", desc: "Otevře porty kontejneru." },
      { directive: "USER", desc: "Nastaví uživatele pro běh aplikace." },
      { directive: "CMD", desc: "Určuje příkaz pro spuštění aplikace." }
    ],
    buildCmd: "podman build -t moje-app:1.0 .",
    runCmd: "podman run -d --name app -p 8080:8080 moje-app:1.0"
  },
  quiz: [
    {
      id: "1",
      question: "Co je hlavní rozdíl mezi LXC a Docker/Podman?",
      options: ["LXC je daemonless", "Docker je daemonless", "LXC je pro aplikace", "Docker/Podman jsou pro aplikace"],
      correctIndex: 3,
      explanation: "LXC jsou systémové kontejnery, zatímco Docker a Podman jsou specializované na běh aplikací."
    },
    {
      id: "2",
      question: "Který z následujících nástrojů nepotřebuje běžícího démona na pozadí?",
      options: ["LXC", "Docker", "Podman", "Docker Swarm"],
      correctIndex: 2,
      explanation: "Podman má daemonless architekturu – každý kontejner spouští přímo jako podproces bez centrálního démona."
    },
    {
      id: "3",
      question: "Který nástroj spouští kontejnery standardně v rootless režimu bez oprávnění root?",
      options: ["podman", "dockerd", "systemd-nspawn", "chroot"],
      correctIndex: 0,
      explanation: "Podman podporuje nativní rootless režim přímo bez nutnosti běžet pod účtem root."
    },
    {
      id: "4",
      question: "Co znamená příznak :Z při připojení volume (-v)?",
      options: ["sdílený SELinux kontext", "privátní SELinux kontext", "bez SELinux kontextu", "automatický SELinux kontext"],
      correctIndex: 1,
      explanation: "Přepínač :Z nastaví privátní SELinux kontext jen pro daný kontejner."
    },
    {
      id: "5",
      question: "Jaké formáty obrazů podporují Docker a Podman?",
      options: ["pouze vlastní", "pouze LXC", "pouze tar archivy", "OCI i Docker"],
      correctIndex: 3,
      explanation: "Oba nástroje podporují standardní OCI i Docker formát obrazů."
    },
    {
      id: "6",
      question: "Jaké příkazy používáme v Podmanu pro sestavení a spuštění kontejneru?",
      options: ["podman build, podman run", "podman make, podman exec", "podman init, podman start", "podman pull, podman rm"],
      correctIndex: 0,
      explanation: "Pro sestavení obrazu z Containerfile používáme podman build a pro spuštění podman run."
    },
    {
      id: "7",
      question: "Co umožňuje Kubernetes Pod v Podmanu?",
      options: ["izolaci systému", "sdílení síťových prostředků (localhost)", "bezpečnostní kontext", "automatické aktualizace"],
      correctIndex: 1,
      explanation: "Kontejnery v jednom podu sdílejí síťové rozhraní a komunikují spolu přes localhost."
    }
  ]
};

if (typeof window !== 'undefined') window.WIKI_DATA = WIKI_DATA;
if (typeof module !== 'undefined') module.exports = { WIKI_DATA };
