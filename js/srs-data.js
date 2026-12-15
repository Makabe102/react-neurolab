/**
 * 36 Атомарних карток для Інтервального повторення (Spaced Repetition SM-2)
 * + 30 Змішаних інтерактивних завдань (Interleaving + Active Recall: Find the Bug, Predict, Hook Choice, React 19)
 */
window.SRS_CARDS = [
  // Phase 1: JSX, Props, State
  { id: 'c1', topic: 'Фундамент', front: 'Чому в JSX використовують `className` та `htmlFor` замість `class` і `for`?', back: 'JSX компілюється у JavaScript, де `class` і `for` — зарезервовані ключові слова. Тому React використовує DOM-властивості `className` і `htmlFor`.' },
  { id: 'c2', topic: 'Фундамент', front: 'У якому напрямку течуть дані (Props) у React?', back: 'Тільки однонаправлено — зверху вниз (від батька до дитини). Зворотний зв’язок відбувається через передані функції-колбеки (`onChange`, `onClick`).' },
  { id: 'c3', topic: 'Фундамент', front: 'Навіщо потрібні React Fragments (`<>...</>`)?', back: 'Дозволяють повернути кілька сусідніх елементів із компонента без додавання зайвої `<div>`-обгортки у реальний DOM (зберігає чистий CSS Grid/Flex і семантику).' },
  { id: 'c4', topic: 'State', front: 'Чому `setCount(count + 1)` тричі поспіль збільшить лічильник лише на 1?', back: 'State — це незмінний snapshot поточного рендера, тому `count` не змінюється до наступного рендера. Щоб додати 3, використовуйте updater: `setCount(c => c + 1)`.' },
  { id: 'c5', topic: 'State', front: 'Що таке Automatic Batching у React 18/19?', back: 'React об’єднує кілька викликів `setState` в один спільний ре-рендер — навіть усередині `setTimeout`, `Promise` та нативних подій.' },
  { id: 'c6', topic: 'State', front: 'Як правильно імутабельно оновити один елемент масиву в state?', back: '`setItems(prev => prev.map(item => item.id === id ? { ...item, done: !item.done } : item))` — без прямої мутації елемента чи масиву.' },

  // Phase 2: Lists, Keys, Forms
  { id: 'c7', topic: 'Списки і Keys', front: 'Чому не можна використовувати `index` масиву як `key` у динамічному списку?', back: 'При видаленні, вставці чи сортуванні індекси зсуваються, і React прив’язує внутрішній стан (текст інпута, галочку) старого елемента до іншого.' },
  { id: 'c8', topic: 'Списки і Keys', front: 'Як примусово скинути весь внутрішній state дочірнього компонента без `useEffect`?', back: 'Змініть його атрибут `key` (наприклад, `<ProfileForm key={userId} />`). Новий key змушує React демонтувати старий екземпляр і змонтувати чистий.' },
  { id: 'c9', topic: 'Списки і Keys', front: 'Чому `items.length && <List />` небезпечний у JSX?', back: 'Якщо `items.length === 0`, JavaScript поверне число `0`, і React буквально відмалює цифру `0` на екрані! Пишіть `items.length > 0 && <List />`.' },
  { id: 'c10', topic: 'Форми', front: 'Чим Controlled Input відрізняється від Uncontrolled Input?', back: 'У Controlled значенням керує React (`value` + `onChange`). В Uncontrolled значення живе в DOM і читається через `ref` або `FormData` при сабміті.' },
  { id: 'c11', topic: 'Форми', front: 'Що таке Derived State і чому його НЕ треба класти в `useState`?', back: 'Це значення, яке можна обчислити з існуючих props/state (наприклад `filteredList` або `totalPrice`). Обчислюйте прямо в тілі рендера, щоб уникнути зайвих рендерів і розсинхрону.' },
  { id: 'c12', topic: 'Архітектура', front: 'Коли застосовують патерн Lifting State Up?', back: 'Коли два або більше компонентів мають синхронно відображати чи змінювати ті самі дані — стан піднімають до їхнього найближчого спільного предка.' },

  // Phase 3: Effects & Refs
  { id: 'c13', topic: 'useEffect', front: 'У чому різниця між `useEffect(fn)`, `useEffect(fn, [])` і `useEffect(fn, [id])`?', back: 'Без масиву — після КОЖНОГО рендера; `[]` — лише один раз після першого монтування; `[id]` — після монтування і щоразу, коли `Object.is(prevId, id) === false`.' },
  { id: 'c14', topic: 'useEffect', front: 'Коли саме виконується cleanup-функція, повернута з `useEffect`?', back: 'Двічі: 1) перед кожним повторним запуском цього ефекту (зі старими значеннями замикання), 2) під час розмонтування (unmount) компонента.' },
  { id: 'c15', topic: 'useEffect', front: 'Як захистити `fetch` усередині `useEffect` від Race Condition при швидкій зміні `userId`?', back: 'Створити `AbortController` і в cleanup викликати `controller.abort()` (або використати прапорець `let ignore = false; return () => { ignore = true; }`).' },
  { id: 'c16', topic: 'useRef', front: 'Які дві головні задачі вирішує `useRef`?', back: '1) Прямий доступ до DOM-елемента (`ref={elRef}` для focus/scroll/вимірювань). 2) Зберігання мутабельного значення між рендерами БЕЗ запуску ре-рендера (ID таймера, prevValue).' },
  { id: 'c17', topic: 'useRef', front: 'Що змінилося з передачею `ref` у дочірній компонент у React 19?', back: '`ref` став звичайним prop у функціональних компонентах (`function Input({ ref, ...props })`) — обгортка `forwardRef` більше не потрібна!' },
  { id: 'c18', topic: 'useEffect', front: 'Чим `useLayoutEffect` відрізняється від `useEffect`?', back: '`useEffect` запускається асинхронно ПІСЛЯ малювання браузера (paint). `useLayoutEffect` — синхронно ПЕРЕД paint (потрібен лише для вимірювання геометрії DOM, щоб уникнути миготіння).' },

  // Phase 4: Reducer & Context
  { id: 'c19', topic: 'useReducer', front: 'Коли `useReducer` кращий за кілька `useState`?', back: 'Коли наступний стан залежить від попереднього, кілька полів оновлюються разом як одна транзакція, або логіку переходів потрібно ізольовано тестувати.' },
  { id: 'c20', topic: 'useReducer', front: 'Чи стабільне посилання на функцію `dispatch` із `useReducer` між рендерами?', back: 'Так! React гарантує, що ідентичність `dispatch` (як і setter із `useState`) ніколи не змінюється, тому її безпечно не додавати або передавати глибоко без зайвих ре-рендерів.' },
  { id: 'c21', topic: 'State', front: 'Як працює Lazy Initial State у `useState(() => heavyCalc())`?', back: 'Якщо передати функцію-ініціалізатор замість виклику `heavyCalc()`, React викличе її ЛИШЕ один раз на першому рендері, а не на кожному ре-рендері.' },
  { id: 'c22', topic: 'Context', front: 'Як у React 19 спростили рендер провайдера Context?', back: 'Замість `<ThemeContext.Provider value="dark">` можна писати коротше й чистіше: `<ThemeContext value="dark">...</ThemeContext>`.' },
  { id: 'c23', topic: 'Context', front: 'Як зменшити зайві ре-рендери при використанні Context?', back: 'Розділити дані, що рідко і часто змінюються, на різні контексти, мемоізувати об’єкт `value` або винести стабільну частину через композицію `children`.' },
  { id: 'c24', topic: 'Архітектура', front: 'Чому передача `<Wrapper><Expensive /></Wrapper>` через `children` захищає `<Expensive />` від ре-рендеру при зміні state у `Wrapper`?', back: 'Бо елемент `<Expensive />` був створений у БАТЬКІВСЬКОМУ компоненті вище: при зміні state всередині `Wrapper` посилання на `props.children` не змінюється, і React пропускає ре-рендер `Expensive`!' },

  // Phase 5: Custom Hooks & Performance
  { id: 'c25', topic: 'Custom Hooks', front: 'Назвіть два головні Правила хуків (Rules of Hooks).', back: '1) Викликати хуки лише на верхньому рівні (не в `if`, циклах чи вкладених функціях). 2) Викликати лише з React-компонентів або Custom Hooks (`use...`).' },
  { id: 'c26', topic: 'Custom Hooks', front: 'Чи ділять два компоненти спільний стан, якщо викликають один і той самий `useWindowWidth()`?', back: 'Ні! Custom Hooks перевикористовують ЛОГІКУ, але кожен виклик створює повністю ізольований екземпляр стану й ефектів для свого компонента.' },
  { id: 'c27', topic: 'Custom Hooks', front: 'Навіщо потрібен хук `useId()` у React?', back: 'Генерує унікальний стабільний ID, однаковий на сервері й клієнті (для SSR/гідратації) — ідеально для зв’язки `<label htmlFor={id}>` та `<input id={id}>`, але НЕ для `key` у списках.' },
  { id: 'c28', topic: 'Швидкодія', front: 'У чому різниця між `useMemo` та `useCallback`?', back: '`useMemo(() => compute(), [deps])` кешує РЕЗУЛЬТАТ обчислення функції; `useCallback(fn, [deps])` кешує саме ПОСИЛАННЯ на функцію `fn`.' },
  { id: 'c29', topic: 'Швидкодія', front: 'Що робить `React.memo(Component)` і коли він не спрацює?', back: 'Пропускає ре-рендер, якщо всі props поверхнево рівні (`Object.is`). Не спрацює, якщо батько щоразу передає новий інлайн-об’єкт `style={{}}` або нову стрілку `() => {}` (без React Compiler).' },
  { id: 'c30', topic: 'React 19', front: 'Що робить React Compiler і як він змінює роботу з `useMemo`/`useCallback`?', back: 'Це оптимізуючий компілятор етапу збірки, який автоматично мемоізує обчислення й компоненти на гранулярному рівні, роблячи ручні `useMemo`, `useCallback` і `React.memo` здебільшого непотрібними.' },

  // Phase 6: React 19
  { id: 'c31', topic: 'React 19', front: 'Що повертає новий хук `useActionState(actionFn, initialState)` у React 19?', back: 'Кортеж із трьох елементів: `[state, formAction, isPending]` — актуальний результат Action, функцію для `<form action={formAction}>` та прапорець активного виконання.' },
  { id: 'c32', topic: 'React 19', front: 'Для чого потрібен хук `useFormStatus()` із `react-dom`?', back: 'Дозволяє дочірньому компоненту (наприклад, кнопці `<SubmitButton />`) дізнатись статус `pending` найближчої батьківської `<form>` без передачі пропсів.' },
  { id: 'c33', topic: 'React 19', front: 'Як працює `useOptimistic(state, updateFn)`?', back: 'Повертає `[optimisticState, addOptimistic]`. Під час асинхронної Action миттєво показує оптимістичне значення в UI, а після завершення автоматично синхронізується з реальним `state`.' },
  { id: 'c34', topic: 'React 19', front: 'Які два типи ресурсів вміє читати новий API `use(resource)`?', back: '1) `Promise` (призупиняє рендер і показує `<Suspense fallback>` до resolve). 2) `Context` (заміна `useContext`, яку можна викликати навіть після раннього `if (...) return`).' },
  { id: 'c35', topic: 'React 19', front: 'Як React 19 спростив керування `<title>` та `<meta>` усередині компонентів?', back: 'Тепер `<title>`, `<meta>` і `<link>` можна рендерити прямо всередині будь-якого компонента — React 19 автоматично піднімає (hoist) їх у `<head>` документа без react-helmet.' },
  { id: 'c36', topic: 'React 19', front: 'Що відбувається, якщо React-компонент впав із помилкою під час рендера, і як це перехопити?', back: 'Без захисту розмонтується все дерево! Щоб локалізувати збій і показати запасний UI, обгортають секцію в Error Boundary (класовий компонент із `getDerivedStateFromError` або бібліотека `react-error-boundary`).' }
];

window.INTERLEAVE_DRILLS = [
  {
    id: 'd1',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'State & Batching',
    question: 'Кнопка має додавати +2 до лічильника за один клік, але додає лише +1. Чому?',
    code: `function PlusTwo() {\n  const [n, setN] = useState(0);\n  const handle = () => {\n    setN(n + 1);\n    setN(n + 1);\n  };\n  return <button onClick={handle}>{n}</button>;\n}`,
    options: [
      'onClick не підтримує стрілкові функції',
      'Обидва виклики читають однаковий snapshot `n` поточного рендера; треба `setN(prev => prev + 1)`',
      'useState не працює з числами більше 1',
      'Потрібно додати await перед першим setN'
    ],
    correct: 1,
    explanation: 'У межах одного рендера `n` — константа. Функціональна форма `setN(prev => prev + 1)` передає в чергу функцію, яка отримує оновлене значення попереднього кроку.'
  },
  {
    id: 'd2',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Списки і JSX',
    question: 'Коли масив `notifications` порожній, на сторінці з’являється дивна цифра `0`. Як це виправити?',
    code: `{notifications.length && <Badge count={notifications.length} />}`,
    options: [
      'Замінити `&&` на `||`',
      'Привести ліву частину до boolean: `notifications.length > 0 && <Badge ... />`',
      'Огорнути Badge у `<div>`',
      'Використати `useEffect`'
    ],
    correct: 1,
    explanation: 'У JS `0 && <Badge />` повертає `0`, а React рендерить число `0` як текст! Умова `notifications.length > 0` повертає `false`, яке React ігнорує.'
  },
  {
    id: 'd3',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Імутабельність',
    question: 'Користувач тисне «Додати», але список на екрані не оновлюється. У чому помилка?',
    code: `const [tags, setTags] = useState(['react']);\nfunction addTag(t) {\n  tags.push(t);\n  setTags(tags);\n}`,
    options: [
      'Метод push заборонений у браузері',
      'Пряма мутація зберігає те саме посилання `tags`, тому React (`Object.is`) не бачить змін і пропускає рендер',
      'useState не підтримує масиви рядків',
      'Потрібно викликати `forceUpdate()`'
    ],
    correct: 1,
    explanation: 'Завжди створюйте новий масив: `setTags(prev => [...prev, t])`. Тоді посилання нове, і React гарантовано оновить UI.'
  },
  {
    id: 'd4',
    type: 'predict',
    typeLabel: 'Передбач рендер',
    topic: 'useEffect Cleanup',
    question: 'Компонент змонтувався з `id = 1`, потім prop змінився на `id = 2`, потім компонент розмонтувався. Що виведе консоль?',
    code: `useEffect(() => {\n  console.log('sub', id);\n  return () => console.log('unsub', id);\n}, [id]);`,
    options: [
      'sub 1 → sub 2 → unsub 2',
      'sub 1 → unsub 1 → sub 2 → unsub 2',
      'sub 1 → unsub 2 → sub 2 → unsub 1',
      'unsub 1 → sub 1 → sub 2'
    ],
    correct: 1,
    explanation: 'Перед повторним запуском ефекту для `id = 2` React спочатку викликає cleanup попереднього ефекту (`unsub 1`), а при unmount викликає `unsub 2`.'
  },
  {
    id: 'd5',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'useRef vs useState',
    question: 'Вам потрібно зберігати ID інтервалу (`setInterval`), щоб зупинити таймер по кнопці «Пауза», але зміна цього ID не повинна перемальовувати UI. Що обрати?',
    options: [
      'useState(null)',
      'useRef(null)',
      'useMemo(() => null, [])',
      'Звичайну локальну змінну `let timerId = null` у тілі компонента'
    ],
    correct: 1,
    explanation: 'Локальна `let` обнулиться при наступному рендері, `useState` спричинить зайвий ре-рендер, а `useRef` збереже `timerId.current` між рендерами без жодного ре-рендеру.'
  },
  {
    id: 'd6',
    type: 'react-19',
    typeLabel: 'React 19',
    topic: 'React 19 Forms',
    question: 'Який хук React 19 замінює ручну зв’язку з 3-х станів (`isPending`, `error`, `data`) для асинхронної форми `<form action={...}>`?',
    options: [
      'useEffect',
      'useActionState',
      'useLayoutEffect',
      'useImperativeHandle'
    ],
    correct: 1,
    explanation: '`const [state, formAction, isPending] = useActionState(async (prev, formData) => ..., initialState)` керує всім циклом форми автоматично.'
  },
  {
    id: 'd7',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Події в JSX',
    question: 'Цей компонент падає з помилкою «Too many re-renders» одразу після відкриття сторінки. Чому?',
    code: `<button onClick={setOpen(true)}>Відкрити</button>`,
    options: [
      'setOpen не приймає boolean',
      '`setOpen(true)` викликається МИТТЄВО під час кожного рендера замість передачі функції `() => setOpen(true)`',
      'Кнопка не має type="button"',
      'Потрібно передати event у setOpen'
    ],
    correct: 1,
    explanation: 'Вираз `setOpen(true)` виконується в момент побудови JSX, запускає новий рендер, який знову викликає `setOpen(true)` — нескінченний цикл! Правильно: `onClick={() => setOpen(true)}`.'
  },
  {
    id: 'd8',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'async у useEffect',
    question: 'Чому React/TypeScript свариться на такий запис `useEffect`?',
    code: `useEffect(async () => {\n  const res = await fetch('/api');\n  setData(await res.json());\n}, []);`,
    options: [
      'fetch заборонений у useEffect',
      'async-функція завжди повертає Promise, а useEffect очікує повернути або undefined, або синхронну функцію cleanup',
      'Масив залежностей не може бути порожнім',
      'await працює тільки в onClick'
    ],
    correct: 1,
    explanation: 'Оголосіть внутрішню `async function load() { ... }` і викличте її всередині `useEffect`, повернувши синхронний cleanup (наприклад, `controller.abort()`).'
  },
  {
    id: 'd9',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'Derived State',
    question: 'Є `items` у state і рядок пошуку `query` у state. Як найкраще отримати `filteredItems`?',
    options: [
      'Створити третій `useState([])` і оновлювати його в `useEffect`',
      'Обчислити напряму під час рендера: `const filtered = items.filter(...)` (або в `useMemo`, якщо масив дуже великий)',
      'Зберегти `filteredItems` у `useRef`',
      'Зберегти у `localStorage`'
    ],
    correct: 1,
    explanation: 'Офіційна документація React («You Might Not Need an Effect»): похідні дані рахуються під час рендера — це швидше, чистіше і без зайвого каскаду ре-рендерів.'
  },
  {
    id: 'd10',
    type: 'react-19',
    typeLabel: 'React 19',
    topic: 'React 19 use()',
    question: 'Який із цих прикладів ВАЛІДНИЙ у React 19?',
    code: `function Panel({ show, themeCtx }) {\n  if (!show) return null;\n  const theme = use(themeCtx);\n  return <div className={theme}>OK</div>;\n}`,
    options: [
      'Невалідний — жоден API React не можна викликати після `if (...) return`',
      'Валідний! Новий API `use()` у React 19 спеціально дозволяє умовний виклик після раннього return та всередині if/циклів',
      'Валідний лише для useState',
      'Валідний тільки на сервері'
    ],
    correct: 1,
    explanation: '`use()` — єдиний React API читання ресурсів (Context / Promise), на який не діє обмеження верхнього рівня для умовних блоків.'
  },
  {
    id: 'd11',
    type: 'predict',
    typeLabel: 'Передбач рендер',
    topic: 'Lazy Initialization',
    question: 'Скільки разів викличеться важка функція `readStorage()` за 5 ре-рендерів компонента у варіанті А vs варіанті Б?',
    code: `// А: const [v, setV] = useState(readStorage());\n// Б: const [v, setV] = useState(() => readStorage());`,
    options: [
      'А — 1 раз, Б — 5 разів',
      'А — 5 разів (аргумент обчислюється на кожному рендері, хоч результат ігнорується), Б — рівно 1 раз (Lazy Init)',
      'Обидва викликаються 1 раз',
      'Обидва викликаються 5 разів'
    ],
    correct: 1,
    explanation: 'У JS аргументи функції обчислюються ДО її виклику! Тому `readStorage()` спрацьовує на кожному рендері, а функція `() => readStorage()` викликається React лише один раз при монтуванні.'
  },
  {
    id: 'd12',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Вкладені компоненти',
    question: 'Щоразу при вводі 1 літери в `<input>` всередині `ChildInput` фокус зникає. Чому?',
    code: `function Parent() {\n  const [text, setText] = useState('');\n  function ChildInput() {\n    return <input value={text} onChange={e => setText(e.target.value)} />;\n  }\n  return <ChildInput />;\n}`,
    options: [
      'onChange не працює на input',
      'Оголошення компонента `ChildInput` ВСЕРЕДИНІ `Parent` створює нову функцію на кожному рендері, тому React щоразу знищує й перемонтовує DOM-інпут',
      'Не вистачає атрибута key',
      'Потрібно використати useReducer'
    ],
    correct: 1,
    explanation: 'Ніколи не оголошуйте компоненти всередині інших компонентів! Винесіть `ChildInput` на верхній рівень і передавайте `value` та `onChange` через props.'
  },
  {
    id: 'd13',
    type: 'react-19',
    typeLabel: 'React 19',
    topic: 'useOptimistic',
    question: 'Користувач додає коментар через `useOptimistic`, але сервер повертає 500 помилку. Що треба написати, щоб прибрати оптимістичний коментар з екрана?',
    options: [
      'Вручну видалити його через `setState(prev => prev.slice(0, -1))`',
      'Перезавантажити сторінку',
      'Нічого! Коли Action завершується без оновлення реального state, `useOptimistic` автоматично повертає UI до реального state',
      'Викликати `resetOptimistic()`'
    ],
    correct: 2,
    explanation: 'У цьому вся магія `useOptimistic`: тимчасовий оптимістичний шар автоматично зникає щойно завершується Transition/Action.'
  },
  {
    id: 'd14',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'Форми React 19',
    question: 'У вас є перевикористовувана кнопка `<SubmitBtn />` всередині `<form action={save}>`, і вона має дізнатися `pending`, не отримуючи жодних props. Що використати?',
    options: [
      'useActionState всередині SubmitBtn',
      'useFormStatus() з `react-dom` усередині SubmitBtn',
      'useRef на формі',
      'window.isSubmitting'
    ],
    correct: 1,
    explanation: '`const { pending } = useFormStatus()` читає стан найближчої батьківської `<form>`. Важливо: хук має викликатися саме в ДОЧІРНЬОМУ компоненті всередині `<form>`, а не в тому ж компоненті, що рендерить `<form>`.'
  },
  {
    id: 'd15',
    type: 'predict',
    typeLabel: 'Передбач рендер',
    topic: 'Композиція children',
    question: '`Wrapper` має `useState` для позиції миші та рендерить `<div>{children}</div>`. Чи буде перемальовуватись `<HeavyChart />` при русі миші у `<Wrapper><HeavyChart /></Wrapper>`?',
    options: [
      'Так, на кожен піксель руху миші',
      'Ні — `<HeavyChart />` створено у батьку вище, його посилання `children` не змінилось, тому React пропустить його ре-рендер',
      'Тільки якщо HeavyChart обгорнутий у React.memo',
      'Так, бо children завжди новий масив'
    ],
    correct: 1,
    explanation: 'Патерн «Lift Content Up» (композиція через children) — найпотужніший спосіб оптимізації без жодного `React.memo`!'
  },
  {
    id: 'd16',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Stale Closure у setInterval',
    question: 'Таймер показує `0`, потім `1`, і назавжди застигає на `1`. У чому причина?',
    code: `useEffect(() => {\n  const id = setInterval(() => setSec(sec + 1), 1000);\n  return () => clearInterval(id);\n}, []);`,
    options: [
      'setInterval спрацьовує лише 1 раз',
      'Замикання запам’ятало початковий `sec = 0` через порожній масив `[]`, тому щосекунди ставить `0 + 1`; треба `setSec(s => s + 1)`',
      'clearInterval зупиняє таймер одразу',
      'Потрібно замінити useEffect на useMemo'
    ],
    correct: 1,
    explanation: 'Класичний Stale Closure! Функціональне оновлення `setSec(s => s + 1)` не залежить від `sec` із замикання і коректно рахує 1, 2, 3...'
  },
  {
    id: 'd17',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'Reset State',
    question: 'При перемиканні чату з користувача А на користувача Б потрібно повністю очистити чернетку повідомлення в `<ChatInput />`. Який найчистіший спосіб у React?',
    options: [
      'Написати `useEffect`, який викликає `setText("")` при зміні `chatId`',
      'Передати `<ChatInput key={chatId} />`, щоб React чисто скинув state без зайвого ефекту і подвійного рендера',
      'Очистити input через `document.querySelector`',
      'Використати глобальну змінну'
    ],
    correct: 1,
    explanation: 'Зміна `key` — офіційна рекомендація React Docs: один чистий рендер замість рендера зі старим текстом + useEffect + другого рендера.'
  },
  {
    id: 'd18',
    type: 'react-19',
    typeLabel: 'React 19',
    topic: 'React 19 ref as prop',
    question: 'Як у React 19 передати `ref` у власний компонент `<FancyInput ref={myRef} />`?',
    options: [
      'Обов’язково обгорнути в `React.forwardRef((props, ref) => ...)`',
      'Просто прийняти `ref` серед звичайних пропсів: `function FancyInput({ ref, ...props }) { return <input ref={ref} {...props} />; }`',
      'Використати `useContext`',
      'Передати під ім’ям `innerRef` через `useEffect`'
    ],
    correct: 1,
    explanation: 'У React 19 `ref` став звичайним пропсом для функціональних компонентів, а `forwardRef` поступово виводять із вжитку.'
  },
  {
    id: 'd19',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Нескінченний цикл useEffect',
    question: 'Цей код запускає нескінченні запити на сервер щомілісекунди. Чому?',
    code: `function Users() {\n  const [users, setUsers] = useState([]);\n  const options = { limit: 10 };\n  useEffect(() => {\n    fetchUsers(options).then(setUsers);\n  }, [options]);\n}`,
    options: [
      'fetchUsers не можна викликати в useEffect',
      'Об’єкт `options` створюється заново (нове посилання) на кожному рендері, тому залежність `[options]` завжди вважається зміненою',
      'setUsers очищає options',
      'limit: 10 — занадто велике число'
    ],
    correct: 1,
    explanation: 'Кожен рендер створює `{ limit: 10 } !== { limit: 10 }`. Винесіть константу за межі компонента, створюйте об’єкт усередині ефекту або покладіть у deps примітив `[limit]`.'
  },
  {
    id: 'd20',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'React 18/19 Transitions',
    question: 'При швидкому вводі у пошукове поле рендер великої таблиці з 5000 рядків «підвисає» інпут. Який хук дозволяє позначити оновлення таблиці як нетермінове, щоб інпут лишався миттєвим?',
    options: [
      'useLayoutEffect',
      'useDeferredValue або useTransition',
      'useRef',
      'useId'
    ],
    correct: 1,
    explanation: '`useDeferredValue(query)` або `startTransition(() => setFilter(val))` дозволяє React переривати важкий рендер таблиці, щоб миттєво обробити наступне натискання клавіші.'
  },
  {
    id: 'd21',
    type: 'react-19',
    typeLabel: 'React 19',
    topic: 'Server vs Client Components',
    question: 'Чи можна імпортувати і рендерити Server Component всередині Client Component (`"use client"`)?',
    options: [
      'Так, прямим `import ServerComp from "./ServerComp"`',
      'Прямий import перетворить його на клієнтський, АЛЕ його можна передати ззовні як prop `children` у Client Component!',
      'Ні, вони взагалі не можуть бути на одній сторінці',
      'Лише через `useEffect`'
    ],
    correct: 1,
    explanation: 'Золоте правило RSC: Client Component не імпортує Server Component напряму, але може прийняти його через `children` (композиція), і серверний компонент залишиться на сервері з 0 КБ JS у клієнті.'
  },
  {
    id: 'd22',
    type: 'predict',
    typeLabel: 'Передбач рендер',
    topic: 'Rules of React / Purity',
    question: 'Чому React 18/19 у StrictMode (dev) викликає тіло вашої функції компонента ДВІЧІ?',
    options: [
      'Це баг React DevTools',
      'Щоб виявити нечисті обчислення (мутації зовнішніх змінних під час рендера): чиста функція при подвійному виклику дає ідентичний результат',
      'Щоб прискорити гідратацію',
      'Тільки якщо в компоненті є useEffect'
    ],
    correct: 1,
    explanation: 'У production компонент викликається один раз. Подвійний виклик у dev миттєво підсвічує нечисті мутації, які інакше зламали б конкурентний рендер.'
  },
  {
    id: 'd23',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Keys у фрагментах',
    question: 'Вам потрібно відрендерити список пар `<dt>` + `<dd>` без зайвого `<div>` усередині `<dl>`. Чому `<>` тут видасть попередження?',
    code: `items.map(i => (<><dt>{i.term}</dt><dd>{i.desc}</dd></>))`,
    options: [
      'Усередині <dl> не можна використовувати map',
      'Скорочений фрагмент `<>` не приймає `key` — потрібен повний запис `<React.Fragment key={i.id}>...</React.Fragment>`',
      'Потрібно додати key на <dt> і <dd>',
      'Fragment працює тільки з <div>'
    ],
    correct: 1,
    explanation: 'Коли фрагменту потрібен атрибут `key` усередині списку, використовуйте повний синтаксис `<React.Fragment key={i.id}>`.'
  },
  {
    id: 'd24',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'Синхронізація із зовнішнім Store',
    question: 'Ви підписуєтесь на зовнішній браузерний стан (`navigator.onLine` або `window.matchMedia` або Zustand store) з підтримкою SSR та без tearing у Concurrent React. Який спеціальний хук створено саме для цього?',
    options: [
      'useEffect + useState',
      'useSyncExternalStore',
      'useReducer',
      'useDebugValue'
    ],
    correct: 1,
    explanation: '`useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)` — офіційний хук для безпечної підписки на будь-яке зовнішнє джерело даних поза React.'
  },
  {
    id: 'd25',
    type: 'react-19',
    typeLabel: 'React 19',
    topic: 'React Compiler',
    question: 'Що ОБОВ’ЯЗКОВО має виконуватися у вашому коді, щоб React Compiler міг безпечно оптимізувати компонент?',
    options: [
      'Усі змінні повинні бути `var`',
      'Дотримання Rules of React: чистий рендер без мутації props/state і дотримання Правил хуків',
      'Обов’язкове використання класових компонентів',
      'Обов’язкове ручне додавання React.memo'
    ],
    correct: 1,
    explanation: 'React Compiler покладається на чистоту рендера та імутабельність props/state; якщо компонент порушує Rules of React, компілятор пропускає його оптимізацію (а ESLint-плагін одразу підкаже місце помилки).'
  },
  {
    id: 'd26',
    type: 'find-bug',
    typeLabel: 'Знайди баг',
    topic: 'Умовний виклик хука',
    question: 'Чому цей код зламається, коли `isLoading` зміниться з `true` на `false`?',
    code: `function Profile({ isLoading }) {\n  if (isLoading) return <Spinner />;\n  const [bio, setBio] = useState('');\n  return <textarea value={bio} onChange={e => setBio(e.target.value)} />;\n}`,
    options: [
      'Spinner не можна повертати з if',
      'Порушено Правило хуків: `useState` стоїть після раннього `return`, тому змінюється кількість і порядок хуків між рендерами',
      'textarea не підтримує value',
      'isLoading має бути числом'
    ],
    correct: 1,
    explanation: 'Усі виклики `useState`/`useEffect` мають бути ДО будь-яких ранніх `return` — на самому верху компонента.'
  },
  {
    id: 'd27',
    type: 'predict',
    typeLabel: 'Передбач рендер',
    topic: 'State Bailout (Object.is)',
    question: 'Поточний state `count === 5`. Користувач тисне кнопку, яка викликає `setCount(5)`. Що зробить React?',
    options: [
      'Перемалює весь додаток',
      'Порівняє старе й нове значення через `Object.is(5, 5) === true` і пропустить ре-рендер (bailout)',
      'Кине помилку дублювання стану',
      'Викличе useEffect заново'
    ],
    correct: 1,
    explanation: 'React оптимізує ідентичні оновлення: якщо нове значення дорівнює поточному за `Object.is`, дочірні компоненти й ефекти не перезапускаються.'
  },
  {
    id: 'd28',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'Доступність форм',
    question: 'Один компонент `<EmailField />` рендериться 3 рази на одній сторінці. Як згенерувати унікальний `id` для `<label htmlFor>` і `<input id>` без конфліктів і без проблем SSR?',
    options: [
      'id={Math.random()}',
      'const id = useId();',
      'id="email-input"',
      'useRef(Date.now())'
    ],
    correct: 1,
    explanation: '`useId()` гарантує унікальний стабільний ID, що збігається між сервером і клієнтом, на відміну від `Math.random()` чи `Date.now()`, які ламають гідратацію.'
  },
  {
    id: 'd29',
    type: 'react-19',
    typeLabel: 'React 19',
    topic: 'Ref Cleanup (React 19)',
    question: 'Яку нову можливість отримали callback-ref (`ref={(node) => { ... }}`) у React 19?',
    options: [
      'Вони тепер працюють тільки з canvas',
      'З callback-ref можна повернути функцію очищення (cleanup), яка автоматично викликається при видаленні DOM-елемента (як у useEffect!)',
      'Вони автоматично додають стилі CSS',
      'Їх заборонили в React 19'
    ],
    correct: 1,
    explanation: 'У React 19 `ref={(node) => { obs.observe(node); return () => obs.disconnect(); }}` елегантно замінює громіздкі перевірки `if (node) ... else ...`!'
  },
  {
    id: 'd30',
    type: 'choose-hook',
    typeLabel: 'Обери інструмент',
    topic: 'Архітектура помилок',
    question: 'Якщо у віджеті «Графік продажів» сталася помилка рендера, як не допустити «білого екрана» для всього сайту?',
    options: [
      'Огорнути `<SalesChart />` у `try { return <SalesChart />; } catch {}`',
      'Огорнути `<SalesChart />` в Error Boundary (з fallback UI)',
      'Додати `useEffect` із try/catch',
      'Використати `React.memo`'
    ],
    correct: 1,
    explanation: 'Звичайний `try/catch` навколо JSX НЕ перехоплює помилки всередині дочірніх компонентів (бо `<SalesChart />` лише створює об’єкт-опис). Для перехоплення під час рендера служать Error Boundaries.'
  }
];
