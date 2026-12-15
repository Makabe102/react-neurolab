/**
 * 12 Чанкованих модулів React 19 (Dual Coding SVG + Concrete Code + Elaborative Interrogation)
 * + 12 тем для інтерактивної Студії Методу Фейнмана з аналізом прогалин
 */
window.REACT_LESSONS = [
  {
    id: 'm1',
    phase: 1,
    phaseName: 'Фаза 1 · Фундамент UI',
    chunkNumber: 1,
    durationMin: 8,
    title: 'Компоненти, JSX та Однонаправлений потік Props',
    memoryMethod: 'Dual Coding + Chunking',
    summary:
      'У React інтерфейс — це чиста функція від даних: UI = f(props, state). Компонент отримує незмінні Props зверху вниз і повертає опис UI у вигляді JSX, який компілюється у легкі JS-об’єкти.',
    diagramSvg: `<svg viewBox="0 0 420 138" class="dual-svg" role="img" aria-label="Схема однонаправленого потоку Props">
      <rect x="135" y="10" width="150" height="36" rx="10" class="svg-box-primary"/>
      <text x="210" y="33" text-anchor="middle" class="svg-label-strong">App (Parent)</text>
      <path d="M175 46 L110 86" class="svg-arrow" marker-end="url(#arr)"/>
      <path d="M245 46 L310 86" class="svg-arrow" marker-end="url(#arr)"/>
      <text x="115" y="68" class="svg-caption">props (read-only) ↓</text>
      <text x="275" y="68" class="svg-caption">onAction() ↑</text>
      <rect x="30" y="88" width="150" height="38" rx="10" class="svg-box-teal"/>
      <text x="105" y="112" text-anchor="middle" class="svg-label">UserCard(props)</text>
      <rect x="240" y="88" width="150" height="38" rx="10" class="svg-box-warm"/>
      <text x="315" y="112" text-anchor="middle" class="svg-label">ActionButton</text>
    </svg>`,
    code: `function UserCard({ name, role, onSelect }) {
  return (
    <article className="card">
      <h3>{name}</h3>
      <span>{role}</span>
      <button onClick={() => onSelect(name)}>Обрати</button>
    </article>
  );
}`,
    whyQuestion: 'Чому Props у React заборонено змінювати всередині дочірнього компонента?',
    whyAnswer:
      'Завдяки однонаправленому потоку даних ви завжди точно знаєте, хто володіє даними і звідки прийшла зміна. Якщо дитина хоче щось змінити, вона викликає переданий колбек (onSelect), а батько оновлює свій state.',
    pitfall: 'Не пишіть onClick={handleClick()} із дужками — це викличе функцію одразу під час рендера! Передавайте посилання onClick={handleClick} або стрілку () => handleClick(id).',
    relatedCardIds: ['c1', 'c2', 'c3']
  },
  {
    id: 'm2',
    phase: 1,
    phaseName: 'Фаза 1 · Фундамент UI',
    chunkNumber: 2,
    durationMin: 10,
    title: 'useState як Snapshot та Автоматичний Batching',
    memoryMethod: 'Візуальна метафора + Active Recall',
    summary:
      'State — це НЕ звичайна змінна, що миттєво змінюється на місці. Кожен рендер бачить свій фіксований знімок (snapshot) стану. Виклик setCount планує новий рендер, а кілька setState в одній події групуються (batching) в один рендер.',
    diagramSvg: `<svg viewBox="0 0 420 132" class="dual-svg" role="img" aria-label="Схема useState як знімку рендера">
      <rect x="14" y="24" width="110" height="82" rx="12" class="svg-box-soft"/>
      <text x="69" y="50" text-anchor="middle" class="svg-label-strong">Render #1</text>
      <text x="69" y="72" text-anchor="middle" class="svg-mono">count = 0</text>
      <text x="69" y="92" text-anchor="middle" class="svg-caption">set(c =&gt; c+1)</text>
      <path d="M128 65 L154 65" class="svg-arrow"/>
      <rect x="158" y="24" width="106" height="82" rx="12" class="svg-box-primary"/>
      <text x="211" y="54" text-anchor="middle" class="svg-label-strong">Queue</text>
      <text x="211" y="76" text-anchor="middle" class="svg-mono">0 → 1 → 2</text>
      <path d="M268 65 L294 65" class="svg-arrow"/>
      <rect x="298" y="24" width="108" height="82" rx="12" class="svg-box-teal"/>
      <text x="352" y="50" text-anchor="middle" class="svg-label-strong">Render #2</text>
      <text x="352" y="72" text-anchor="middle" class="svg-mono">count = 2</text>
      <text x="352" y="92" text-anchor="middle" class="svg-caption">1 DOM commit</text>
    </svg>`,
    code: `function Counter() {
  const [count, setCount] = React.useState(0);

  function addThree() {
    // Функціональне оновлення бере найсвіжіший стан із черги:
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  }
  return <button onClick={addThree}>Рахунок: {count}</button>;
}`,
    whyQuestion: 'Чому три виклики setCount(count + 1) поспіль збільшують лічильник лише на 1, а не на 3?',
    whyAnswer:
      'У межах поточного рендера count зафіксований як константа (наприклад, 0), тому всі три виклики кладуть у чергу значення 0 + 1 = 1. Лише функція-оновлювач setCount(prev => prev + 1) отримує актуальний результат попереднього кроку в черзі.',
    pitfall: 'Ніколи не мутуйте об’єкт або масив напряму (`items.push(x); setItems(items)`). React порівнює посилання через Object.is() і проігнорує ре-рендер! Завжди створюйте нову копію: `setItems(prev => [...prev, x])`.',
    relatedCardIds: ['c4', 'c5', 'c6']
  },
  {
    id: 'm3',
    phase: 2,
    phaseName: 'Фаза 2 · Динамічний UI',
    chunkNumber: 3,
    durationMin: 9,
    title: 'Списки, Reconciliation та роль унікальних Keys',
    memoryMethod: 'Палац пам’яті + Elaboration',
    summary:
      'Коли ви рендерите масив через .map(), атрибут key — це «паспорт» елемента між рендерами. React зіставляє старі й нові елементи за key, щоб переміщувати DOM-вузли й зберігати внутрішній стан, а не перемальовувати все з нуля.',
    diagramSvg: `<svg viewBox="0 0 420 128" class="dual-svg" role="img" aria-label="Схема зіставлення key у Reconciliation">
      <rect x="20" y="18" width="146" height="34" rx="9" class="svg-box-teal"/>
      <text x="93" y="40" text-anchor="middle" class="svg-mono">key="a" · Задача A</text>
      <rect x="20" y="68" width="146" height="34" rx="9" class="svg-box-warm"/>
      <text x="93" y="90" text-anchor="middle" class="svg-mono">key="b" · Задача B</text>
      <path d="M172 35 L246 84" class="svg-arrow"/>
      <path d="M172 85 L246 35" class="svg-arrow"/>
      <rect x="252" y="18" width="148" height="34" rx="9" class="svg-box-warm"/>
      <text x="326" y="40" text-anchor="middle" class="svg-mono">key="b" · Збережено!</text>
      <rect x="252" y="68" width="148" height="34" rx="9" class="svg-box-teal"/>
      <text x="326" y="90" text-anchor="middle" class="svg-mono">key="a" · Переміщено!</text>
    </svg>`,
    code: `function TaskList({ tasks, onRemove }) {
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <span>{task.title}</span>
          <button onClick={() => onRemove(task.id)}>×</button>
        </li>
      ))}
    </ul>
  );
}`,
    whyQuestion: 'Коли key можна навмисно змінити як корисний патерн?',
    whyAnswer:
      'Якщо ви змінюєте `key={userId}` на компоненті форми профілю, React повністю скидає його старий внутрішній state і монтує чисту форму для нового користувача — без жодного костильного useEffect!',
    pitfall: 'Не використовуйте `Math.random()` як key — тоді компонент буде знищуватися і створюватися заново на кожному рендері, втрачаючи фокус інпутів і анімації.',
    relatedCardIds: ['c7', 'c8', 'c9']
  },
  {
    id: 'm4',
    phase: 2,
    phaseName: 'Фаза 2 · Динамічний UI',
    chunkNumber: 4,
    durationMin: 9,
    title: 'Керовані форми (Controlled Inputs) та Lifting State Up',
    memoryMethod: 'Concrete Example + Directness',
    summary:
      'У керованому інпуті React є єдиним джерелом істини (Single Source of Truth): `value={text}` + `onChange={e => setText(e.target.value)}`. Коли два сусідні компоненти мають ділити дані — підніміть state до їхнього найближчого спільного батька.',
    diagramSvg: `<svg viewBox="0 0 420 128" class="dual-svg" role="img" aria-label="Схема Lifting State Up">
      <rect x="122" y="10" width="176" height="38" rx="10" class="svg-box-primary"/>
      <text x="210" y="34" text-anchor="middle" class="svg-label-strong">FilterablePage [query]</text>
      <path d="M168 48 L106 82" class="svg-arrow"/>
      <path d="M252 48 L314 82" class="svg-arrow"/>
      <rect x="20" y="84" width="166" height="34" rx="9" class="svg-box-warm"/>
      <text x="103" y="106" text-anchor="middle" class="svg-label">SearchInput (value+onChange)</text>
      <rect x="234" y="84" width="166" height="34" rx="9" class="svg-box-teal"/>
      <text x="317" y="106" text-anchor="middle" class="svg-label">FilteredList (items)</text>
    </svg>`,
    code: `function SearchBox({ query, onQueryChange }) {
  return (
    <input
      value={query}
      onChange={(e) => onQueryChange(e.target.value)}
      placeholder="Пошук теми..."
    />
  );
}`,
    whyQuestion: 'Чому не варто зберігати `filteredItems` в окремому useState?',
    whyAnswer:
      'Це похідні дані (derived state): їх легко обчислити прямо під час рендера (`const visible = items.filter(...)`). Зайвий state породжує розсинхронізацію та додатковий непотрібний ре-рендер.',
    pitfall: 'Не створюйте дублюючий state для даних, які можна миттєво порахувати з props чи існуючого state!',
    relatedCardIds: ['c10', 'c11', 'c12']
  },
  {
    id: 'm5',
    phase: 3,
    phaseName: 'Фаза 3 · Синхронізація і DOM',
    chunkNumber: 5,
    durationMin: 12,
    title: 'useEffect: Синхронізація із зовнішнім світом і Cleanup',
    memoryMethod: 'Метафора Крана + Dual Coding',
    summary:
      'useEffect — це НЕ "життєвий цикл", а механізм синхронізації компонента із зовнішніми системами (таймери, підписки, WebSocket, document.title, fetch). Функція cleanup виконується перед кожним повторним запуском ефекту та при розмонтуванні.',
    diagramSvg: `<svg viewBox="0 0 420 128" class="dual-svg" role="img" aria-label="Цикл виконання useEffect та cleanup">
      <rect x="12" y="34" width="90" height="54" rx="10" class="svg-box-soft"/>
      <text x="57" y="65" text-anchor="middle" class="svg-label">Commit DOM</text>
      <path d="M106 61 L126 61" class="svg-arrow"/>
      <rect x="130" y="34" width="126" height="54" rx="10" class="svg-box-teal"/>
      <text x="193" y="56" text-anchor="middle" class="svg-label-strong">Effect Setup</text>
      <text x="193" y="75" text-anchor="middle" class="svg-caption">після paint</text>
      <path d="M260 61 L280 61" class="svg-arrow"/>
      <rect x="284" y="34" width="124" height="54" rx="10" class="svg-box-primary"/>
      <text x="346" y="56" text-anchor="middle" class="svg-label-strong">Cleanup () =&gt;</text>
      <text x="346" y="75" text-anchor="middle" class="svg-caption">при зміні deps / unmount</text>
    </svg>`,
    code: `React.useEffect(() => {
  const controller = new AbortController();
  fetch('/api/users/' + userId, { signal: controller.signal })
    .then((r) => r.json())
    .then(setUser)
    .catch(() => {});

  return () => controller.abort(); // Захист від Race Condition!
}, [userId]);`,
    whyQuestion: 'Чому в React 18/19 StrictMode запускає useEffect двічі в dev-режимі?',
    whyAnswer:
      'React навмисно виконує mount → cleanup → remount у розробці, щоб миттєво виявити ефекти без правильного очищення (наприклад, дубльовані WebSocket-підписки або незакриті таймери).',
    pitfall: 'Ніколи не робіть сам колбек `useEffect(async () => ...)` асинхронним! async-функція повертає Promise замість cleanup-функції. Оголошуйте `async function load()` всередині ефекту.',
    relatedCardIds: ['c13', 'c14', 'c15']
  },
  {
    id: 'm6',
    phase: 3,
    phaseName: 'Фаза 3 · Синхронізація і DOM',
    chunkNumber: 6,
    durationMin: 8,
    title: 'useRef: Посилання на DOM та мутабельна пам’ять без ре-рендеру',
    memoryMethod: 'Метафора Блокнота без дзвіночка',
    summary:
      'useRef(initial) повертає стабільний об’єкт `{ current: initial }`, що живе протягом усього життя компонента. Ідеально для доступу до DOM-елементів (`inputRef.current.focus()`), зберігання ID таймера або попереднього значення.',
    diagramSvg: `<svg viewBox="0 0 420 124" class="dual-svg" role="img" aria-label="Порівняння useState і useRef">
      <rect x="22" y="18" width="174" height="86" rx="12" class="svg-box-primary"/>
      <text x="109" y="45" text-anchor="middle" class="svg-label-strong">useState</text>
      <text x="109" y="68" text-anchor="middle" class="svg-caption">Оновлення → Re-render</text>
      <text x="109" y="88" text-anchor="middle" class="svg-mono">Для всього, що видно в UI</text>
      <rect x="224" y="18" width="174" height="86" rx="12" class="svg-box-warm"/>
      <text x="311" y="45" text-anchor="middle" class="svg-label-strong">useRef</text>
      <text x="311" y="68" text-anchor="middle" class="svg-caption">Мутація → БЕЗ Re-render</text>
      <text x="311" y="88" text-anchor="middle" class="svg-mono">DOM, timerId, prevValue</text>
    </svg>`,
    code: `function FocusInput() {
  const inputRef = React.useRef(null);
  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current?.focus()}>Фокус</button>
    </>
  );
}`,
    whyQuestion: 'Чому не можна читати або змінювати `ref.current` прямо під час рендера?',
    whyAnswer:
      'Рендер має бути чистою функцією. Якщо читати/писати мутабельний `ref.current` під час рендера, результат стане непередбачуваним і зламає конкурентний рендеринг і React Compiler. Працюйте з ref у подіях або useEffect.',
    pitfall: 'У React 19 `ref` передається як звичайний prop у функціональні компоненти — громіздкий `forwardRef` більше не потрібен!',
    relatedCardIds: ['c16', 'c17', 'c18']
  },
  {
    id: 'm7',
    phase: 4,
    phaseName: 'Фаза 4 · Архітектура стану',
    chunkNumber: 7,
    durationMin: 10,
    title: 'useReducer: Передбачувані стейт-машини через dispatch',
    memoryMethod: 'Метафора Конвеєра + Chunking',
    summary:
      'Коли компонент має багато пов’язаних переходів стану (кошик, форма з кроками, завантаження/помилка/успіх), перенесіть логіку оновлень у чисту функцію `reducer(state, action)` за межами компонента.',
    diagramSvg: `<svg viewBox="0 0 420 124" class="dual-svg" role="img" aria-label="Цикл dispatch у useReducer">
      <rect x="14" y="34" width="102" height="52" rx="10" class="svg-box-warm"/>
      <text x="65" y="64" text-anchor="middle" class="svg-mono">dispatch(act)</text>
      <path d="M120 60 L144 60" class="svg-arrow"/>
      <rect x="148" y="34" width="124" height="52" rx="10" class="svg-box-primary"/>
      <text x="210" y="56" text-anchor="middle" class="svg-label-strong">Pure Reducer</text>
      <text x="210" y="74" text-anchor="middle" class="svg-caption">(state, action) =&gt;</text>
      <path d="M276 60 L300 60" class="svg-arrow"/>
      <rect x="304" y="34" width="102" height="52" rx="10" class="svg-box-teal"/>
      <text x="355" y="64" text-anchor="middle" class="svg-label-strong">Next State</text>
    </svg>`,
    code: `function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': return [...state, action.item];
    case 'REMOVE': return state.filter((x) => x.id !== action.id);
    case 'CLEAR': return [];
    default: return state;
  }
}`,
    whyQuestion: 'Чому функцію reducer так легко тестувати порівняно з useState?',
    whyAnswer:
      'Reducer — це звичайна чиста JS-функція без прив’язки до DOM чи React! Її можна викликати в юніт-тесті напряму: `expect(cartReducer([], { type: "ADD", item })).toEqual([item])`.',
    pitfall: 'Reducer теж не можна мутувати: `state.push(action.item); return state;` зламає оновлення UI! Завжди повертайте новий об’єкт чи масив.',
    relatedCardIds: ['c19', 'c20', 'c21']
  },
  {
    id: 'm8',
    phase: 4,
    phaseName: 'Фаза 4 · Архітектура стану',
    chunkNumber: 8,
    durationMin: 9,
    title: 'Context API та Композиція через children',
    memoryMethod: 'Метафора Wi-Fi роутера + Dual Coding',
    summary:
      'Context вирішує проблему Prop Drilling для глобальних налаштувань (тема, поточний юзер, локаль). Але не забувайте: перш ніж тягнутися до Context, часто ще простіше передати готовий JSX через `children`!',
    diagramSvg: `<svg viewBox="0 0 420 128" class="dual-svg" role="img" aria-label="Схема Context Provider до глибокого Consumer">
      <rect x="115" y="10" width="190" height="36" rx="10" class="svg-box-primary"/>
      <text x="210" y="33" text-anchor="middle" class="svg-label-strong">&lt;ThemeContext value="dark"&gt;</text>
      <rect x="140" y="56" width="140" height="24" rx="7" class="svg-box-soft"/>
      <text x="210" y="72" text-anchor="middle" class="svg-caption">Layout (не знає про тему)</text>
      <path d="M115 28 C45 36, 45 96, 118 104" class="svg-arrow"/>
      <rect x="122" y="90" width="176" height="32" rx="9" class="svg-box-teal"/>
      <text x="210" y="110" text-anchor="middle" class="svg-mono">useContext(ThemeContext)</text>
    </svg>`,
    code: `const ThemeCtx = React.createContext('light');

// У React 19 можна писати просто <ThemeCtx value="dark"> замість ThemeCtx.Provider!
function ThemedButton() {
  const theme = React.useContext(ThemeCtx);
  return <button className={theme}>Тема: {theme}</button>;
}`,
    whyQuestion: 'Яка головна проблема продуктивності при зловживанні одним великим Context?',
    whyAnswer:
      'Коли змінюється value у Context, ре-рендеряться УСІ компоненти, які читають цей Context — навіть якщо вони використовують лише одне незмінне поле. Тому розділяйте часті оновлення (наприклад, позиція миші) та рідкісні (тема, auth) на окремі контексти.',
    pitfall: 'Не кладіть усе в один AppContext з `value={{ user, theme, cart, modals }}` без розділення — будь-який клік перемалює весь додаток.',
    relatedCardIds: ['c22', 'c23', 'c24']
  },
  {
    id: 'm9',
    phase: 5,
    phaseName: 'Фаза 5 · Масштабування і Швидкість',
    chunkNumber: 9,
    durationMin: 10,
    title: 'Custom Hooks: Винесення ізольованої логіки зі станом',
    memoryMethod: 'Метафора Насадок + Directness',
    summary:
      'Будь-яка функція, чия назва починається з `use` (наприклад `useDebounce`, `useLocalStorage`, `useToggle`), може викликати інші хуки. Це найкращий спосіб перевикористовувати бізнес-логіку без дублювання.',
    diagramSvg: `<svg viewBox="0 0 420 124" class="dual-svg" role="img" aria-label="Ізоляція стану Custom Hook">
      <rect x="135" y="10" width="150" height="34" rx="10" class="svg-box-teal"/>
      <text x="210" y="32" text-anchor="middle" class="svg-mono">useToggle(false)</text>
      <path d="M170 44 L105 78" class="svg-arrow"/>
      <path d="M250 44 L315 78" class="svg-arrow"/>
      <rect x="24" y="80" width="162" height="34" rx="9" class="svg-box-soft"/>
      <text x="105" y="101" text-anchor="middle" class="svg-caption">Modal (свій state: true)</text>
      <rect x="234" y="80" width="162" height="34" rx="9" class="svg-box-soft"/>
      <text x="315" y="101" text-anchor="middle" class="svg-caption">Sidebar (свій state: false)</text>
    </svg>`,
    code: `function useToggle(initial = false) {
  const [on, setOn] = React.useState(initial);
  const toggle = React.useCallback(() => setOn((v) => !v), []);
  return [on, toggle];
}`,
    whyQuestion: 'Чому правила хуків забороняють викликати хуки всередині if або циклів?',
    whyAnswer:
      'Під капотом React зберігає стан хуків у зв’язаному списку за ПОРЯДКОМ виклику (хук #1, хук #2, хук #3). Якщо умова пропустить хук #2, усі наступні хуки зсунуться і прочитають чужі дані!',
    pitfall: 'Єдиний виняток із правила — новий API `use()` у React 19, який спеціально спроєктований для умовного виклику всередині if/циклів.',
    relatedCardIds: ['c25', 'c26', 'c27']
  },
  {
    id: 'm10',
    phase: 5,
    phaseName: 'Фаза 5 · Масштабування і Швидкість',
    chunkNumber: 10,
    durationMin: 11,
    title: 'Render → Reconciliation → Commit, Memo та React Compiler',
    memoryMethod: 'Mental Representation (Peak)',
    summary:
      'Кожне оновлення в React має 3 кроки: 1) Trigger (setState), 2) Render (виклик функцій і diff у Fiber), 3) Commit (мінімальні зміни реального DOM). У React 19 React Compiler автоматично оптимізує мемоізацію на етапі білду.',
    diagramSvg: `<svg viewBox="0 0 420 124" class="dual-svg" role="img" aria-label="Три фази рендерингу React">
      <rect x="12" y="34" width="114" height="54" rx="10" class="svg-box-warm"/>
      <text x="69" y="56" text-anchor="middle" class="svg-label-strong">1. Trigger</text>
      <text x="69" y="74" text-anchor="middle" class="svg-caption">setState / props</text>
      <path d="M130 61 L148 61" class="svg-arrow"/>
      <rect x="152" y="34" width="116" height="54" rx="10" class="svg-box-primary"/>
      <text x="210" y="56" text-anchor="middle" class="svg-label-strong">2. Render</text>
      <text x="210" y="74" text-anchor="middle" class="svg-caption">Pure JS + Fiber diff</text>
      <path d="M272 61 L290 61" class="svg-arrow"/>
      <rect x="294" y="34" width="114" height="54" rx="10" class="svg-box-teal"/>
      <text x="351" y="56" text-anchor="middle" class="svg-label-strong">3. Commit</text>
      <text x="351" y="74" text-anchor="middle" class="svg-caption">Patch real DOM</text>
    </svg>`,
    code: `// До React Compiler для важких розрахунків використовували useMemo:
const sorted = React.useMemo(
  () => [...items].sort((a, b) => b.score - a.score),
  [items]
);
// З React Compiler 19 достатньо дотримуватись чистоти (Rules of React)!`,
    whyQuestion: 'Чи завжди виклик функції компонента означає перемальовку реального DOM у браузері?',
    whyAnswer:
      'Ні! Render-фаза лише обчислює нове віртуальне дерево в пам’яті. У фазі Commit React змінює ТІЛЬКИ ті конкретні текстові вузли чи атрибути реального DOM, які фактично відрізняються.',
    pitfall: 'Не огортайте кожну дрібну функцію в useCallback/useMemo без профілювання — зайва мемоізація ускладнює код і сама витрачає пам’ять на порівняння залежностей.',
    relatedCardIds: ['c28', 'c29', 'c30']
  },
  {
    id: 'm11',
    phase: 6,
    phaseName: 'Фаза 6 · React 19 Pro',
    chunkNumber: 11,
    durationMin: 11,
    title: 'React 19 Actions, useActionState та useOptimistic',
    memoryMethod: 'Concrete React 19 Pattern',
    summary:
      'React 19 революційно спрощує асинхронні мутації та форми: `<form action={formAction}>` + `useActionState` автоматично дають `state`, `isPending` та скидання форми, а `useOptimistic` миттєво показує результат до відповіді сервера.',
    diagramSvg: `<svg viewBox="0 0 420 126" class="dual-svg" role="img" aria-label="Потік React 19 Optimistic + Action">
      <rect x="12" y="34" width="116" height="56" rx="10" class="svg-box-warm"/>
      <text x="70" y="56" text-anchor="middle" class="svg-label-strong">Submit Action</text>
      <text x="70" y="75" text-anchor="middle" class="svg-caption">isPending = true</text>
      <path d="M132 62 L152 62" class="svg-arrow"/>
      <rect x="156" y="34" width="124" height="56" rx="10" class="svg-box-primary"/>
      <text x="218" y="56" text-anchor="middle" class="svg-label-strong">useOptimistic</text>
      <text x="218" y="75" text-anchor="middle" class="svg-caption">Миттєвий UI 0мс</text>
      <path d="M284 62 L304 62" class="svg-arrow"/>
      <rect x="308" y="34" width="100" height="56" rx="10" class="svg-box-teal"/>
      <text x="358" y="56" text-anchor="middle" class="svg-label-strong">Server OK</text>
      <text x="358" y="75" text-anchor="middle" class="svg-caption">або авто-відкат</text>
    </svg>`,
    code: `function NameForm({ onSave }) {
  const [error, submitAction, isPending] = React.useActionState(
    async (_prev, formData) => {
      const err = await onSave(formData.get('name'));
      return err ?? null;
    },
    null
  );
  return (
    <form action={submitAction}>
      <input name="name" />
      <button disabled={isPending}>{isPending ? 'Збереження...' : 'Зберегти'}</button>
      {error && <p>{error}</p>}
    </form>
  );
}`,
    whyQuestion: 'Що станеться з інтерфейсом useOptimistic, якщо запит на сервер завершиться помилкою?',
    whyAnswer:
      'Оптимістичний стан живе лише поки активна асинхронна Transition/Action. Щойно вона завершиться (успіхом чи помилкою), React автоматично синхронізує UI назад із реальним базовим станом — жодного ручного коду для rollback!',
    pitfall: 'Не забудьте, що `addOptimistic(val)` у React 19 потрібно викликати всередині `startTransition` або `action` форми.',
    relatedCardIds: ['c31', 'c32', 'c33']
  },
  {
    id: 'm12',
    phase: 6,
    phaseName: 'Фаза 6 · React 19 Pro',
    chunkNumber: 12,
    durationMin: 10,
    title: 'API use(), Suspense та React Server Components (RSC)',
    memoryMethod: 'Dual Coding + Synthesis',
    summary:
      'Новий API `use(resource)` читає Promise (інтегруючись із `<Suspense>` і ErrorBoundary) або Context прямо під час рендера — навіть всередині `if`! А Server Components виконуються на сервері й надсилають клієнту 0 КБ власного JS-бандлу.',
    diagramSvg: `<svg viewBox="0 0 420 126" class="dual-svg" role="img" aria-label="Межа Server та Client Components">
      <rect x="16" y="18" width="174" height="88" rx="12" class="svg-box-teal"/>
      <text x="103" y="44" text-anchor="middle" class="svg-label-strong">Server Component</text>
      <text x="103" y="66" text-anchor="middle" class="svg-caption">async / БД / 0 KB JS</text>
      <text x="103" y="88" text-anchor="middle" class="svg-mono">Без useState / onClick</text>
      <path d="M194 62 L226 62" class="svg-arrow"/>
      <rect x="230" y="18" width="174" height="88" rx="12" class="svg-box-primary"/>
      <text x="317" y="44" text-anchor="middle" class="svg-label-strong">'use client'</text>
      <text x="317" y="66" text-anchor="middle" class="svg-caption">Інтерактивність + Hooks</text>
      <text x="317" y="88" text-anchor="middle" class="svg-mono">useState / onClick / DOM</text>
    </svg>`,
    code: `function Comments({ commentsPromise }) {
  // Призупиняє рендер до resolve і показує fallback у найближчому <Suspense>
  const comments = React.use(commentsPromise);
  return comments.map((c) => <p key={c.id}>{c.text}</p>);
}`,
    whyQuestion: 'Чому НЕ можна створювати `new Promise(...)` прямо в тілі клієнтського компонента й передавати в `use()`?',
    whyAnswer:
      'Новий проміс створюватиметься заново при кожному рендері! Проміс для `use()` має приходити з кешованого джерела (Server Component, TanStack Query, фреймворк-роутер) або мемоізуватися.',
    pitfall: 'У Server Components не можна використовувати useState, useEffect чи window — для інтерактивних островків виносьте окремий файл із директивою `"use client"` зверху.',
    relatedCardIds: ['c34', 'c35', 'c36']
  }
];

window.FEYNMAN_TOPICS = [
  {
    id: 'f1',
    title: 'Props проти State (і чому State — це знімок)',
    level: 'База',
    prompt: 'Поясніть простою мовою (без складного жаргону), чим Props відрізняються від State і чому після setCount(count + 1) змінна count у цьому ж рядку ще стара.',
    concepts: [
      { label: 'Props приходять ззовні і тільки для читання', keywords: ['зовні', 'батьк', 'читан', 'незмін', 'переда', 'read-only', 'readonly'] },
      { label: 'State — внутрішня пам’ять компонента', keywords: ['внутрішн', 'пам’ят', 'памят', 'свій', 'власн', 'стан', 'зміню'] },
      { label: 'Snapshot / новий рендер (не миттєва зміна)', keywords: ['знім', 'snapshot', 'новий рендер', 'наступн', 'перемальов', 'перерендер', 'черга'] }
    ],
    jargonFlags: ['інстанціювання', 'інкапсуляція', 'детермінованість'],
    modelAnswer:
      'Props — це як запечатаний лист від батьківського компонента: дитина може прочитати, що всередині, але не має права переписувати текст. State — це власна пам’ять компонента, яка може змінюватись. Коли ми викликаємо setState, React не переписує змінну миттєво в поточному коді — він робить замовлення на новий "фотознімок" (новий рендер), де вже буде нове значення.'
  },
  {
    id: 'f2',
    title: 'Чому в React не можна мутувати масиви та об’єкти',
    level: 'База',
    prompt: 'Поясніть, чому `items.push(x); setItems(items)` не оновить екран, а `setItems([...items, x])` спрацює.',
    concepts: [
      { label: 'Порівняння за посиланням (Object.is / адреса)', keywords: ['посилан', 'адрес', 'object.is', 'той самий', 'та сама', 'ідентичн'] },
      { label: 'React не бачить змін і пропускає рендер', keywords: ['не бач', 'пропуск', 'ігнор', 'не онов', 'не перемальов', 'не знає'] },
      { label: 'Створення нової копії (spread / map / filter)', keywords: ['копі', 'новий масив', 'новий об', '...', 'spread', 'filter', 'map', 'імутабельн'] }
    ],
    jargonFlags: ['референційна прозорість', 'персистентна структура'],
    modelAnswer:
      'React не заглядає всередину великого масиву, щоб перевіряти кожен елемент — це було б занадто повільно. Замість цього він швидко порівнює посилання (адресу в пам’яті). Якщо ви зробили push, адреса масиву залишилася тією самою, тому React думає: "нічого не змінилось" і не оновлює екран. Коли ми робимо [...items, x], з’являється новий масив з новою адресою, і React миттєво перемальовує UI.'
  },
  {
    id: 'f3',
    title: 'Навіщо потрібен унікальний key у списках',
    level: 'База',
    prompt: 'Поясніть, як React використовує атрибут key при відображенні списку і чому індекс масиву (0, 1, 2) може зламати інпути.',
    concepts: [
      { label: 'Ідентифікація / паспорт кожного елемента', keywords: ['паспорт', 'ідентифік', 'унікальн', 'розрізн', 'id', 'відстеж', 'зіставл'] },
      { label: 'Збереження стану та мінімальні зміни DOM', keywords: ['стан', 'state', 'збереж', 'переміщ', 'перенос', 'фокус', 'інпут', 'введен', 'галочк', 'перемальов'] },
      { label: 'Проблема зсуву індексів при видаленні/сортуванні', keywords: ['індекс', 'index', 'зсув', 'видал', 'сортув', 'переплут', 'встав'] }
    ],
    jargonFlags: ['евристика дифінгу'],
    modelAnswer:
      'key — це як паспорт для кожного елемента списку. Коли елементи міняються місцями або видаляються, React за паспортом бачить, хто куди переїхав, і переносить його разом із введеним текстом чи галочками. Якщо замість постійного ID дати просто номер у черзі (index), то після видалення першої людини всі отримають чужі номери — і введений текст перестрибне на інший рядок.'
  },
  {
    id: 'f4',
    title: 'Як працює useEffect, масив залежностей і cleanup',
    level: 'Середній',
    prompt: 'Поясніть на простому образі, для чого потрібен useEffect, що керує його повторним запуском і навіщо повертати функцію cleanup.',
    concepts: [
      { label: 'Синхронізація із зовнішнім світом (API, таймери, події)', keywords: ['зовнішн', 'таймер', 'сервер', 'fetch', 'підписк', 'синхроніз', 'поді', 'побічн'] },
      { label: 'Масив залежностей [deps] вирішує, коли перезапускати', keywords: ['залежн', 'масив', 'deps', '[]', 'змінил', 'перезапуск', 'повторн'] },
      { label: 'Cleanup прибирає за собою (захист від витоків/дублів)', keywords: ['cleanup', 'очищ', 'прибир', 'відпис', 'витік', 'clearinterval', 'abort', 'перекрит', 'розмонтув'] }
    ],
    jargonFlags: ['декларативна сайд-ефект інтеграція'],
    modelAnswer:
      'useEffect з’єднує наш компонент із зовнішнім світом: таймером браузера, сервером чи слухачем клавіатури. Масив залежностей — це список інгредієнтів: ефект перезапускається лише тоді, коли щось із цього списку змінилось. А функція очищення (cleanup) — це як закрутити кран перед виходом із кімнати: вона зупиняє старий таймер або скасовує старий запит, щоб не було витоків пам’яті.'
  },
  {
    id: 'f5',
    title: 'Чим useRef відрізняється від useState і звичайної змінної let',
    level: 'Середній',
    prompt: 'Порівняйте три способи зберігати значення в компоненті: `let x = 0`, `useState(0)` і `useRef(0)`.',
    concepts: [
      { label: 'let скидається на кожному рендері', keywords: ['let', 'скида', 'обнуля', 'стира', 'заново', 'втрача'] },
      { label: 'useState зберігається І запускає ре-рендер', keywords: ['usestate', 'перемальов', 'ре-рендер', 'рендер', 'оновлює ui', 'оновлює екран'] },
      { label: 'useRef зберігається між рендерами БЕЗ ре-рендера (та для DOM)', keywords: ['useref', 'без рендер', 'без ре-рендер', 'не викликає', 'не перемальов', 'dom', 'current'] }
    ],
    jargonFlags: ['мутабельний контейнер персистентності'],
    modelAnswer:
      'Звичайна змінна let живе лише один рендер — щойно компонент перемальовується, let створюється з нуля. useState пам’ятає значення між рендерами і щоразу, коли ми його змінюємо, перемальовує екран. useRef — золота середина: він теж пам’ятає значення між рендерами (у полі .current), але його зміна НЕ змушує компонент перемальовуватись — ідеально для ID таймера чи фокусу на DOM-інпуті.'
  },
  {
    id: 'f6',
    title: 'Virtual DOM, Fiber та 3 фази оновлення (Render → Commit)',
    level: 'Середній',
    prompt: 'Поясніть просто, що насправді відбувається від моменту кліку по кнопці до зміни тексту на екрані.',
    concepts: [
      { label: 'Render-фаза: виклик функцій і створення опису UI в пам’яті', keywords: ['render', 'рендер', 'виклик', 'опис', 'віртуальн', 'дерев', 'пам’ят', 'памят'] },
      { label: 'Reconciliation / порівняння старого й нового дерева (diff)', keywords: ['порівн', 'різниц', 'diff', 'reconcil', 'змінил'] },
      { label: 'Commit-фаза: точкове оновлення реального DOM', keywords: ['commit', 'коміт', 'реальн', 'dom', 'точков', 'лише ті', 'тільки'] }
    ],
    jargonFlags: ['інкрементальне узгодження волокон'],
    modelAnswer:
      'Коли ви клікаєте і викликаєте setState, React не лізе одразу ламати сторінку. Спочатку (фаза Render) він просто викликає ваші функції-компоненти й будує легке креслення нового інтерфейсу в пам’яті. Потім порівнює нове креслення зі старим, знаходить лише конкретні відмінності (наприклад, змінилася одна цифра) і у фазі Commit точково оновлює тільки це місце в реальному DOM.'
  },
  {
    id: 'f7',
    title: 'Коли потрібен Context API, а коли краще композиція children',
    level: 'Середній',
    prompt: 'Як передати дані глибоко в дерево компонентів без Prop Drilling, і в чому підводний камінь Context?',
    concepts: [
      { label: 'Prop Drilling — протягування через проміжні компоненти', keywords: ['drilling', 'проміжн', 'глибок', 'ланцюг', 'кожен рівень', 'багато рівнів'] },
      { label: 'Context роздає дані напряму споживачам', keywords: ['context', 'контекст', 'напряму', 'роутер', 'глобальн', 'тема', 'provider'] },
      { label: 'Риск зайвих ре-рендерів споживачів або альтернатива children', keywords: ['ре-рендер', 'перемальов', 'children', 'композиц', 'розділ', 'усі споживачі'] }
    ],
    jargonFlags: ['інверсія контролю залежностей'],
    modelAnswer:
      'Якщо дані потрібні компоненту на 5 рівнів нижче, передавати їх через пропси крізь 4 проміжних компоненти незручно (це prop drilling). Можна або передати готовий компонент через children (композиція), або використати Context — як Wi-Fi, який роздає тему чи юзера напряму. Але з Context треба бути обережним: щоразу, коли його значення змінюється, перемальовуються всі компоненти, що його слухають.'
  },
  {
    id: 'f8',
    title: 'Як працюють Custom Hooks (власні хуки)',
    level: 'Середній',
    prompt: 'Поясніть, що таке Custom Hook, чи ділять два компоненти спільний стан при його виклику, і чому назва починається з `use`.',
    concepts: [
      { label: 'Винесення повторюваної логіки зі станом у функцію use...', keywords: ['логік', 'повтор', 'перевикорист', 'функц', 'use'] },
      { label: 'Кожен виклик має власний ізольований стан', keywords: ['окрем', 'ізольован', 'власн', 'свій стан', 'не ділять', 'незалежн'] },
      { label: 'Префікс use потрібен лінтеру/React для перевірки Правил хуків', keywords: ['правил', 'лінтер', 'eslint', 'префікс', 'порядок'] }
    ],
    jargonFlags: ['композиційна абстракція поведінки'],
    modelAnswer:
      'Custom Hook — це звичайна JS-функція, що починається з "use" і всередині викликає стандартні хуки (useState, useEffect). Вона дозволяє перевикористовувати однакову логіку (наприклад, пошук чи таймер) у різних компонентах. Важливо: хук ділиться рецептом логіки, а НЕ спільними даними — кожен компонент отримує свою незалежну копію стану. А префікс "use" підказує React і лінтеру перевіряти правила виклику хуків.'
  },
  {
    id: 'f9',
    title: 'React 19: useActionState та <form action={...}>',
    level: 'React 19',
    prompt: 'Як React 19 спростив роботу з асинхронними формами порівняно зі старим підходом через 3 окремі useState (loading, error, data)?',
    concepts: [
      { label: 'Один хук керує станом результату, помилкою та isPending', keywords: ['ispending', 'pending', 'завантаж', 'помил', 'результат', 'три', 'один'] },
      { label: 'Передача formAction прямо в <form action={...}> із FormData', keywords: ['action', 'formdata', 'форм', 'formaction'] },
      { label: 'Менше шаблонного коду (не потрібен ручний e.preventDefault і try/finally)', keywords: ['шаблон', 'preventdefault', 'автоматичн', 'простіш', 'boilerplate'] }
    ],
    jargonFlags: ['декларативна оркестрація мутацій'],
    modelAnswer:
      'Раніше для кожної форми доводилось створювати окремі стани для isLoading, error і результату, писати e.preventDefault() і не забувати вимикати лоадер у finally. У React 19 ми передаємо асинхронну функцію в useActionState, отримуємо [state, formAction, isPending] і вішаємо formAction просто на <form action={formAction}>. React сам перемикає isPending, передає FormData і оновлює результат.'
  },
  {
    id: 'f10',
    title: 'React 19: useOptimistic (миттєвий UI без очікування сервера)',
    level: 'React 19',
    prompt: 'Поясніть, як працює useOptimistic при кліку на «Лайк» або додаванні коментаря і що відбувається, якщо сервер поверне помилку.',
    concepts: [
      { label: 'Миттєве відображення очікуваного результату до відповіді сервера', keywords: ['миттєв', 'одразу', 'до відповід', 'не чека', 'швидк', 'оптиміст'] },
      { label: 'Тимчасовий стан живе лише під час виконання Action/Transition', keywords: ['тимчасов', 'поки', 'action', 'запит', 'transition', 'триває'] },
      { label: 'Автоматичний відкат до реального стану при завершенні/помилці', keywords: ['відкат', 'поверта', 'rollback', 'помил', 'реальн', 'автоматичн'] }
    ],
    jargonFlags: ['спекулятивна синхронізація проєкції'],
    modelAnswer:
      'Коли юзер тисне "Лайк", ніхто не хоче чекати секунду на відповідь сервера. useOptimistic дозволяє одразу показати сердечко заповненим (тимчасовий стан), поки запит летить у фоні. Якщо сервер відповів "ОК" — оновлюється справжній стан. Якщо сервер впав з помилкою — React сам автоматично повертає старий реальний стан, і сердечко гасне назад без жодного зайвого коду.'
  },
  {
    id: 'f11',
    title: 'React 19: API use() проти класичних хуків + Suspense',
    level: 'React 19',
    prompt: 'Що вміє новий `use()` у React 19, чого не вміють useContext і useEffect, і як він працює з <Suspense>?',
    concepts: [
      { label: 'Читає Promise або Context прямо під час рендера', keywords: ['promise', 'проміс', 'context', 'контекст', 'рендер', 'читає'] },
      { label: 'Можна викликати умовно (в if або циклах)', keywords: ['умовн', 'if', 'цикл', 'можна', 'відмін'] },
      { label: 'Інтеграція з <Suspense> (показ fallback під час очікування)', keywords: ['suspense', 'fallback', 'призупин', 'чекає', 'лоадер', 'завантаж'] }
    ],
    jargonFlags: ['алгебраїчні ефекти призупинення'],
    modelAnswer:
      'use() — це новий універсальний інструмент читання в React 19: йому можна передати Context або Promise. На відміну від усіх класичних хуків, use() дозволено викликати всередині if чи циклів! Коли ви передаєте туди Promise, компонент тимчасово "ставить себе на паузу", показуючи красивий fallback із найближчого <Suspense>, а коли дані приходять — одразу домальовує результат.'
  },
  {
    id: 'f12',
    title: 'Server Components (RSC) проти Client Components та React Compiler',
    level: 'React 19',
    prompt: 'У чому різниця між Server і Client компонентами, і навіщо в React 19 створили React Compiler?',
    concepts: [
      { label: 'Server Components виконуються на сервері й не додають JS у браузер', keywords: ['сервер', '0 кб', 'бандл', 'не відправл', 'бд', 'async', 'менше js'] },
      { label: 'Client Components ("use client") потрібні для інтерактивності й хуків', keywords: ['use client', 'клієнт', 'клік', 'інтерактив', 'хук', 'usestate', 'браузер'] },
      { label: 'React Compiler автоматично мемоізує код без ручних useMemo/useCallback', keywords: ['compiler', 'компілятор', 'мемоізац', 'автоматичн', 'usememo', 'usecallback'] }
    ],
    jargonFlags: ['ізоморфна гідратація графа'],
    modelAnswer:
      'Server Components рендеряться на сервері: вони можуть напряму читати базу даних і не надсилають свій JS-код у браузер, тому сайт завантажується блискавично. Але кнопки, кліки, useState і браузерні події працюють лише в Client Components (з позначкою "use client"). А React Compiler — це розумний помічник під час збірки, який сам оптимізує зайві ре-рендери, щоб нам не доводилось вручну обгортати все в useMemo та useCallback.'
  }
];
