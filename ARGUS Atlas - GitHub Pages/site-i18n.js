(() => {
  const labels = {en: "English", ru: "Русский", cs: "Čeština"};
  const preference = "argus.site.language";
  const supported = value => Object.hasOwn(labels, value);
  let previous;
  try { previous = localStorage.getItem(preference); } catch {}
  const fromUrl = new URLSearchParams(location.search).get("lang");
  let language = supported(fromUrl) ? fromUrl : supported(previous) ? previous : "en";
  const index = () => ["en","ru","cs"].indexOf(language);
  const choose = (en,ru,cs) => [en,ru,cs][index()] ?? en;
  const rows = [
    [".main-nav a[href='#how-atlas-works']", "How It Works", "Как это работает", "Jak to funguje"],
    [".main-nav a[href='./trust-boundary.html']", "Trust Boundary", "Границы доверия", "Hranice důvěry"],
    ["#product-quickstart h2", "Quickstart", "Быстрый старт", "Rychlý start"],
    [".main-nav a[href='#product-pricing'], #product-pricing h2", "Pricing", "Тарифы", "Ceník"],
    [".nav-docs, .atlas-docs nav a[aria-current='page'], footer a[data-doc-link]", "Documentation", "Документация", "Dokumentace"],
    [".atlas-docs .main-nav a[href='./docs.html#faq']", "Support", "Поддержка", "Podpora"],
    ["#account-title", "Sign in to Atlas", "Вход в Atlas", "Přihlášení do Atlasu"],
    [".nav-cta", "Get Started", "Начать", "Začít"],
    [".hero-copy > .eyebrow > span:last-child", "LOCAL MCP SECURITY GATEWAY · FAIL-CLOSED", "ЛОКАЛЬНЫЙ ШЛЮЗ MCP · ЗАПРЕТ ПРИ СБОЕ", "MÍSTNÍ BRÁNA MCP · BLOKACE PŘI SELHÁNÍ"],
    [".hero h1", "Let your agent do the work. Let Atlas check the request.", "Доверьте работу агенту, а проверку запроса — Atlas.", "Nechte agenta pracovat. Požadavek zkontroluje Atlas."],
    [".hero-lede", "Review requests routed through the local MCP gateway. Allow routine actions, flag risks and block protected operations.", "Проверяйте запросы через локальный шлюз MCP. Разрешайте обычные действия, замечайте риски и блокируйте доступ к защищённым ресурсам.", "Kontrolujte požadavky směrované přes místní bránu MCP. Povolte běžné akce, odhalte rizika a blokujte přístup k chráněným prostředkům."],
    ['.hero-actions a[href="#windows-install"]', "Windows", "Windows", "Windows"],
    ["#product-pricing article a", "Create a free account ↗", "Создать бесплатный аккаунт ↗", "Založit bezplatný účet ↗"],
    [".hero-actions .button-quiet", "Read the Docs", "Документация", "Dokumentace"],
    ["#atlas-demo-title","A blocked request in five seconds","Заблокированный запрос за пять секунд","Zablokovaný požadavek za pět sekund"],
    ["#atlas-demo-disclaimer","Illustration signed with a demonstration key.","Симуляция подписана демонстрационным ключом.","Ukázka je podepsána demonstračním klíčem."],
    ["#setup-info-step","1. Select “More info”","1. Нажмите «Подробнее»","1. Zvolte „Další informace“"],
    ["#setup-run-step","2. Select “Run anyway” after checking the download","2. Проверьте файл и выберите «Выполнить в любом случае»","2. Ověřte soubor a zvolte „Přesto spustit“"],
    ["#setup-scan-link","VirusTotal report · pending publication","Отчёт VirusTotal · ожидает публикации","Zpráva VirusTotal · čeká na zveřejnění"],
    ["#windows-install-title","Windows installation (Early Access)","Установка в Windows (ранний доступ)","Instalace ve Windows (předběžný přístup)"],
    ["#windows-install > p:nth-of-type(1) > span","The Early Access installer is unsigned, so Windows may display “Unknown publisher”. SmartScreen also checks the reputation of each build. It takes time to establish that reputation and there is no fixed date for the warning to disappear.","Установщик раннего доступа пока не подписан, поэтому Windows может показать «Неизвестный издатель». SmartScreen также проверяет репутацию каждой сборки. Она формируется со временем, точной даты исчезновения предупреждения нет.","Instalátor pro předběžný přístup zatím nemá digitální podpis, proto může Windows zobrazit „Neznámý vydavatel“. SmartScreen kontroluje také reputaci každé sestavy. Ta se buduje postupně a datum zmizení upozornění nelze předem určit."],
    ["#windows-install a[href^='https:']","About SmartScreen at Microsoft ↗","О SmartScreen на сайте Microsoft ↗","O SmartScreenu na webu Microsoftu ↗"],
    ["#install-check","Check that the file comes from Atlas and compare its SHA-256 before opening it. If the values differ, choose “Don’t run”.","Перед запуском убедитесь, что скачали файл с сайта Atlas, и сравните SHA-256. При несовпадении выберите «Не выполнять».","Před spuštěním ověřte, že soubor pochází z webu Atlas, a porovnejte jeho SHA-256. Pokud se hodnoty liší, zvolte „Nespouštět“."],
    ["#install-hash-link","SHA-256 for this download","SHA-256 файла для скачивания","SHA-256 staženého souboru"],
    [".installation-steps li:nth-child(1) strong","Step 1 · Select “More info”","Шаг 1 · Нажмите «Подробнее»","Krok 1 · Zvolte „Další informace“"],
    [".installation-steps li:nth-child(1) span","SmartScreen displays the file name and publisher information.","SmartScreen покажет имя файла и сведения об издателе.","SmartScreen zobrazí název souboru a údaje o vydavateli."],
    [".installation-steps li:nth-child(2) strong","Step 2 · Select “Run anyway”","Шаг 2 · Нажмите «Выполнить в любом случае»","Krok 2 · Zvolte „Přesto spustit“"],
    [".installation-steps li:nth-child(2) span","Proceed only if you trust the source and the SHA-256 matches. The original screenshots show Windows in Russian.","Продолжайте, только если доверяете источнику и SHA-256 совпал.","Pokračujte, pouze pokud zdroji důvěřujete a hodnota SHA-256 souhlasí. Původní snímky zachycují Windows v ruštině."],
    ["#windows-install > p:last-child","The first 1,000 users get the free Early Access tier. Paid plans and an official OpenAI catalogue release are planned. No launch date has been announced.","Первые 1 000 пользователей получают бесплатный ранний доступ. Платные тарифы и официальный выпуск в каталоге OpenAI планируются. Дата пока не объявлена.","Prvních 1 000 uživatelů získá bezplatný předběžný přístup. Placené tarify a oficiální zveřejnění v katalogu OpenAI se plánují. Datum zatím nebylo oznámeno."],
    ["#product-demo h2","See Atlas in Action","Atlas в действии","Atlas v akci"],
    ["[data-demo=safe]","1. Safe read","1. Безопасное чтение","1. Bezpečné čtení"],
    ["[data-demo=redirect]","2. Safer alternative","2. Безопасная альтернатива","2. Bezpečnější alternativa"],
    ["[data-demo=hard]","3. Hard block","3. Жёсткая блокировка","3. Tvrdá blokace"],
    ["#product-security h2","Security by design","Как устроена защита","Jak funguje ochrana"],
    ["#product-security article:nth-child(1) h3","Fail-closed policy","Запрет при сбое","Blokace při selhání"],
    ["#product-security article:nth-child(1) p","The gateway denies calls it cannot validate.","Шлюз отклоняет запросы, которые не может проверить.","Brána odmítá požadavky, které nemůže ověřit."],
    ["#product-security article:nth-child(2) h3", "Limited request context", "Минимум данных запроса", "Omezený kontext požadavku"],
    ["#product-security article:nth-child(2) p", "Scope decisions to the request sent through MCP.", "Проверка охватывает контекст запроса, переданного через MCP.", "Rozhodnutí se vztahuje na kontext požadavku předaného přes MCP."],
    ["#product-security article:nth-child(3) h3", "Server-managed policy", "Политики на сервере", "Pravidla na serveru"],
    ["#product-security article:nth-child(3) p", "Centralized decisions keep the Windows connector lightweight.", "Решения принимаются на сервере, поэтому клиент Windows остаётся лёгким.", "Rozhodování na serveru udržuje klienta pro Windows jednoduchého."],
    ["#product-security article:nth-child(4) h3","Clear boundaries","Границы защиты","Hranice ochrany"],
    ["#product-security article:nth-child(4) p","Atlas evaluates MCP calls. Workstation isolation requires separate OS controls.","Atlas проверяет вызовы MCP. Для изоляции рабочей станции нужны средства ОС.","Atlas posuzuje volání MCP. Izolace pracovní stanice vyžaduje samostatné prostředky operačního systému."],
    ["#product-quickstart li:nth-child(1)","Download and install Client Connector on Windows.","Скачайте и установите клиент Atlas для Windows.","Stáhněte a nainstalujte klienta Atlas pro Windows."],
    ["#product-quickstart li:nth-child(2)","Open Atlas Client and sign in.","Откройте клиент Atlas и войдите в аккаунт.","Otevřete klienta Atlas a přihlaste se."],
    ["#product-quickstart li:nth-child(3)","Connect Codex or another MCP agent from the client.","Подключите Codex или другого агента MCP из клиента.","Připojte Codex nebo jiného agenta MCP přímo v klientu."],
    ["#copyLocalEndpoint","Copy local MCP address","Скопировать локальный адрес MCP","Zkopírovat místní adresu MCP"],
    ["#product-pricing article:first-child h3","Free tier","Бесплатный тариф","Bezplatný tarif"],
    ["#product-pricing article:first-child p","50.0 points per day · 250.0 per week","50,0 балла в день · 250,0 в неделю","50,0 bodu denně · 250,0 týdně"],
    ["#product-pricing article:nth-child(2) p","Higher limits and team plans are in development.","Тарифы для команд и повышенные лимиты в разработке.","Vyšší limity a týmové tarify jsou ve vývoji."],
    [".site-footer p","Local security gateway for AI agents.","Локальный шлюз безопасности для ИИ-агентов.","Místní bezpečnostní brána pro agenty AI."],
    [".site-footer a[download]","Download for Windows →","Скачать для Windows →","Stáhnout pro Windows →"],
    ["#support-message","Message","Сообщение","Zpráva"],
    ["#support-attachments","Screenshots (PNG, JPEG, WebP; 2 × 3 MiB)","Скриншоты (PNG, JPEG, WebP; 2 × 3 МиБ)","Snímky obrazovky (PNG, JPEG, WebP; 2 × 3 MiB)"],
    ["#support-send","Send","Отправить","Odeslat"],
    ["footer a[href='./terms.html'],#termsRow a[href='./terms.html']","Terms","Условия","Podmínky"],
    ["footer a[href='./privacy.html'],#termsRow a[href='./privacy.html']","Privacy","Конфиденциальность","Ochrana soukromí"],
    ["footer a[href='./trust-boundary.html']","Trust Boundary","Границы доверия","Hranice důvěry"],
    ["footer a[href='./docs.html#faq']","Support","Поддержка","Podpora"],
    ["#cookieSettings,#cookieChoice > strong","Cookie preferences","Настройки cookie","Nastavení souborů cookie"],
    ["#cookieChoice > p","Session cookies enable sign-in. Your choice is saved on this device.","Сеансовые cookie нужны для входа. Выбор сохраняется на этом устройстве.","Soubory cookie relace umožňují přihlášení. Volba se uloží v tomto zařízení."],
    ["#cookieChoice button[value=all]","Accept all","Принять все","Přijmout vše"],
    ["#cookieChoice button[value=necessary]","Necessary only","Только необходимые","Pouze nezbytné"],
    ["#cookieChoice button[value=reject]","Reject","Отклонить","Odmítnout"],
    ["#marketingLabel","I agree to receive product updates and special offers for Early Access members","Я согласен получать уведомления об обновлениях продукта и специальных условиях для участников раннего доступа","Souhlasím se zasíláním novinek o produktu a speciálních nabídek pro členy Early Access"],
    [".auth-brand span","GATEWAY SIGN-IN","ВХОД В ШЛЮЗ","PŘIHLÁŠENÍ K BRÁNĚ"],
    ["#registrationOnboarding .account-brand span","ACCOUNT CREATED","АККАУНТ СОЗДАН","ÚČET VYTVOŘEN"],
    ["#registrationOnboarding .eyebrow","WELCOME","ДОБРО ПОЖАЛОВАТЬ","VÍTEJTE"],
    ["#onboardingTitle","Welcome to Atlas","Добро пожаловать в Atlas","Vítejte v Atlas"],
    ["#registrationOnboarding .onboarding-quota strong","Starting allowance","Стартовая квота","Počáteční limit"],
    ["#registrationOnboarding .onboarding-quota span","50.0 points/day · 250.0 points/week","50,0 балла в день · 250,0 в неделю","50,0 bodu denně · 250,0 týdně"],
    [".onboarding-features article:nth-child(1) h2","Review before execution","Проверка до выполнения","Kontrola před provedením"],
    [".onboarding-features article:nth-child(1) p","The gateway checks MCP requests before allowing or blocking them.","Шлюз проверяет запросы MCP перед разрешением или блокировкой.","Brána ověří požadavky MCP před povolením nebo zablokováním."],
    [".onboarding-features article:nth-child(2) h2","Adjust the strictness","Настройка строгости","Nastavení přísnosti"],
    [".onboarding-features article:nth-child(2) p","Choose the strictness level in the desktop client.","Выберите уровень строгости в клиенте Atlas.","Zvolte úroveň přísnosti v klientu Atlas."],
    [".onboarding-features article:nth-child(3) h2","Connect an agent","Подключение агента","Připojení agenta"],
    [".onboarding-features article:nth-child(3) p","Get a personal configuration for Codex, Claude Desktop or Cursor.","Получите личную конфигурацию для Codex, Claude Desktop или Cursor.","Získejte osobní konfiguraci pro Codex, Claude Desktop nebo Cursor."],
    [".onboarding-boundary","Protection covers calls routed through MCP. Direct OS access requires separate isolation.","Защита касается вызовов через MCP. Прямой доступ к ОС требует отдельной изоляции.","Ochrana se vztahuje na volání přes MCP. Přímý přístup k systému vyžaduje samostatnou izolaci."],
    ["#clientReturnPanel .account-brand span","RETURN TO THE APP","ВОЗВРАТ В ПРИЛОЖЕНИЕ","NÁVRAT DO APLIKACE"],
    ["#clientReturnPanel .eyebrow","SIGN-IN CONFIRMED","ВХОД ПОДТВЕРЖДЁН","PŘIHLÁŠENÍ POTVRZENO"],
    ["#clientReturnTitle","Welcome back to Atlas","С возвращением в Atlas","Vítejte zpět v Atlas"],
    ["#clientReturnPanel .onboarding-quota strong","Your limits","Ваши лимиты","Vaše limity"],
    ["#goToWorkspace,#openDesktopClient","Open Atlas →","Открыть Atlas →","Otevřít Atlas →"],
    ["#browserLogout","Sign out and switch accounts","Выйти и сменить аккаунт","Odhlásit se a přepnout účet"],
  ];

  const attributes = [
    ["[data-site-language]","aria-label","Language","Язык","Jazyk"],
    [".main-nav","aria-label","Main navigation","Основная навигация","Hlavní navigace"],
    ["#cookieChoice","aria-label","Cookie preferences","Настройки cookie","Nastavení souborů cookie"],
    ["#authStepper","aria-label","Email verification steps","Шаги подтверждения почты","Kroky ověření e-mailu"],
    ["#otpCode","aria-label","Six-digit verification code","Шестизначный код подтверждения","Šestimístný ověřovací kód"],
    ["img[src$='smartscreen-details.png']","alt","SmartScreen with the More info link (Russian screenshot)","Окно SmartScreen со ссылкой «Подробнее»","SmartScreen s odkazem Další informace (ruský snímek)"],
    ["img[src$='smartscreen-run.png']","alt","SmartScreen with the Run anyway button (Russian screenshot)","Окно SmartScreen с кнопкой «Выполнить в любом случае»","SmartScreen s tlačítkem Přesto spustit (ruský snímek)"],
  ];
  function apply() {
    document.documentElement.lang = language;
    for (const [selector,en,ru,cs] of rows) {
      document.querySelectorAll(selector).forEach(el => { el.textContent = choose(en,ru,cs); });
    }
    for (const [selector, attribute, en, ru, cs] of attributes) {
      document.querySelectorAll(selector).forEach(el => el.setAttribute(attribute,choose(en,ru,cs)));
    }
    document.querySelectorAll("[data-password]").forEach(el => {
      el.setAttribute("aria-label",el.getAttribute("aria-pressed")==="true"
        ? choose("Hide password","Скрыть пароль","Skrýt heslo") : choose("Show password","Показать пароль","Zobrazit heslo"));
    });
    document.querySelectorAll("[data-lang-content]").forEach(el => { el.hidden = el.dataset.langContent !== language; });
    document.querySelectorAll("button[data-lang]").forEach(el => { el.setAttribute("aria-pressed", String(el.dataset.lang === language)); });
    document.querySelectorAll("a[data-doc-link]").forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set("lang", language);
      link.href = url.pathname + url.search + url.hash;
    });
    const title = document.querySelector("[data-lang-content]:not([hidden]) h1");
    if (title) document.title = title.textContent + " · Atlas";
    else if (location.pathname === "/") document.title = "Atlas · " + choose("AI agent security","Безопасность ИИ-агентов","Zabezpečení agentů AI");
  }

  const docsSearch = document.querySelector("#docs-search");
  if (docsSearch) {
    const articles = [...document.querySelectorAll(".docs-content > .docs-article")];
    const fold = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const filterDocs = () => {
      const words = fold(docsSearch.value).split(/\s+/).filter(Boolean);
      let matches = 0;
      for (const item of articles) {
        const article = item.querySelector(`[data-lang-content="${language}"]`);
        const text = fold(`${article?.textContent ?? ""} ${item.id.replace(/-/g, "_")}`);
        item.hidden = !words.every(word => text.includes(word));
        if (!item.hidden) matches++;
      }
      document.querySelector("#docs-empty").hidden = !words.length || matches > 0;
    };
    docsSearch.addEventListener("input", filterDocs);
    window.addEventListener("argus-language-change", filterDocs);
    document.querySelector(".docs-index").addEventListener("click", event => {
      if (event.target.closest("a[href^='#']")) {
        docsSearch.value = "";
        filterDocs();
      }
    });
    window.addEventListener("hashchange", () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.hidden) {
        docsSearch.value = "";
        filterDocs();
        target.scrollIntoView();
      }
    });
  }

  window.argusLanguage = {choose, get current() { return language; }};
  document.querySelectorAll("[data-site-language]").forEach(group => {
    group.setAttribute("role","group");
    group.setAttribute("aria-label","Language");
    for (const [code,label] of Object.entries(labels)) {
      const button = document.createElement("button");
      button.type = "button";
      button.lang = code;
      button.dataset.lang = code;
      button.textContent = label;
      button.onclick = () => {
        language = code;
        try { localStorage.setItem(preference, code); } catch {}
        if (fromUrl) {
          const url = new URL(location.href);
          url.searchParams.set("lang",code);
          history.replaceState(null,"",url);
        }
        apply();
        window.dispatchEvent(new Event("argus-language-change"));
      };
      group.append(button);
    }
  });
  if (supported(fromUrl)) {
    try { localStorage.setItem(preference,language); } catch {}
  }
  apply();
})();