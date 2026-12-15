# ПР 1 — Figma-частина: компонент «Cart Item Card» (≈20 хв)

Код уже готовий (`index.html`, `style.css`, `app.js`). У Figma треба зібрати **той самий** компонент з
тими самими значеннями. Усі числа нижче взято зі `style.css`, тож макет і код збігаються «піксель у піксель».
Назви пунктів меню Figma можуть трохи відрізнятися залежно від версії, але суть кроків та сама.

## 0. Файл
1. figma.com → **New design file** → перейменувати на `ПР1 — Cart Item Card — Собчук`.
2. Перетягнути у файл `media/mouse.svg` та `media/hub.svg` (з цієї папки) — це «фото» товарів.

## 1. Токени (Variables + Text styles)

### 1.1 Кольори — Local variables
Правий бік, коли нічого не виділено → **Local variables** → **Open variables** → **+ Create variable → Color**.
Створити колекцію `Tokens` і 4 змінні (назви — як у CSS):

| Variable | Значення | CSS |
|---|---|---|
| `Background` | `#F3F4F6` | `--bg` |
| `Surface` | `#FFFFFF` | `--surface` |
| `Text` | `#1F2937` | `--text` |
| `Accent` | `#1D4ED8` | `--accent` |

Допоміжні кольори рамок (не текст, у токени можна не виносити): розділювач `#D1D5DB`,
рамка неактивної кнопки `#9CA3AF`, фон картинки товару `#E0E7FF` (вже у SVG).

> Якщо в акаунті немає Variables — те саме через **Local styles → Color styles** (кнопка `+` біля «Color styles»).

### 1.2 Текстові стилі — Text styles
Створити текстовий шар → у панелі **Text** натиснути `⋮⋮` (Styles) → **+ Create style**:

| Style | Шрифт | Розмір / Line height | Де використано |
|---|---|---|---|
| `Title` | Inter, Semi Bold | 18 / 24 | назва товару, кількість, «Сума» |
| `Body` | Inter, Regular | 16 / 24 | ціна, питання підтвердження, підписи кнопок |

## 2. Дрібні компоненти (кнопки)

### 2.1 `Icon Button` (40×40)
1. Frame (`F`) → **Shift+A** (Auto Layout). Налаштування Auto Layout:
   - Direction: **horizontal**, Alignment: **center** (по центру), Padding **0**, Gap **0**.
   - Width **Fixed 40**, Height **Fixed 40**, Corner radius **8**.
   - Fill: `Surface`; Stroke: `Accent`, **2**, **Inside**.
2. Усередину — текст `+` (Inter Semi Bold 20, колір `Accent`) **або** іконка кошика (Figma → **Resources / Shift+I** → пошук «trash», колір обведення `Accent`, 20×20).
3. Виділити → **Create component** (Ctrl+Alt+K) → назва `Icon Button`.
4. Панель **Properties → + → Variant** (або «Add variant» під компонентом). Властивість назвати `State`, значення:

| State | Fill | Stroke | Колір іконки/тексту | Інше |
|---|---|---|---|---|
| `Default` | `Surface` | `Accent` 2 Inside | `Accent` | — |
| `Hover` | `Accent` | `Accent` 2 Inside | `Surface` | — |
| `Focus` | `Surface` | `Accent` 2 Inside | `Accent` | дод. Stroke `Accent` **3, Outside** + відступ (можна Effect → Drop shadow 0/0, spread 3, `Accent`) — це `:focus-visible` |
| `Disabled` | `Background` | `#9CA3AF` 2 Inside | `Text` | — |

Додати ще одну властивість **Instance swap / Text** не обов'язково — іконку `−`, `+` чи кошик міняємо в екземплярі.

### 2.2 `Button` (дії підтвердження)
1. Text `Скасувати` (стиль **Body**) → **Shift+A**: horizontal, Alignment center, Padding **8 (верх/низ) × 16 (ліво/право)**, Gap 0, Height **Hug**, мін. висота **40** (Min height у Width/Height → Add min…), Radius **8**.
2. Fill `Surface`, Stroke `Text` 2 Inside, текст `Text`. → **Create component** `Button`.
3. Variants: властивість `Type` = `Secondary` / `Accent`, властивість `State` = `Default` / `Hover`:
   - Secondary Default: Fill `Surface`, Stroke `Text`, текст `Text`.
   - Secondary Hover: Fill `Text`, текст `Surface`.
   - Accent Default: Fill `Accent`, Stroke `Accent`, текст `Surface` (текст «Так, видалити»).
   - Accent Hover: Fill `Text`, Stroke `Text`, текст `Surface`.

## 3. Картка `Cart Item` (тільки Auto Layout!)

Збирати знизу вгору: спочатку внутрішні групи, потім обгортка. Кожна група — **Shift+A**, жодних вільних фреймів.

| Шар (назва в Layers) | Auto Layout | Розміри | Вміст |
|---|---|---|---|
| `Image` | — (rectangle/SVG) | Fixed **72×72**, radius **8** | `mouse.svg` |
| `Info` | **vertical**, gap **0**, padding 0 | Width **Fill**, **Min W 160**, Height Hug | `Title` (стиль Title, «Бездротова миша, графіт»), `Price` (стиль Body, «Ціна: 649 ₴»), обидва колір `Text` |
| `Qty` | **horizontal**, gap **8**, align **center** | Hug × Hug | `Icon Button` (State=Disabled, текст «−»), текст «1» (стиль Title, мін. ширина 24, по центру), `Icon Button` (Default, «+») |
| `Total` | текст | Hug, **Min W 140** | «Сума: 649 ₴», стиль **Title**, колір `Accent` |
| `Remove` | екземпляр `Icon Button` | 40×40 | іконка кошика |
| `Cart Item` (обгортка) | **horizontal**, **Wrap** (іконка ↩ біля напрямку), gap **16** (і між рядками 16), padding **16** з усіх боків, align **center-left** | Width **Fill container** у батьківському фреймі (або Fixed 720 для показу), **Min W 280**, Height **Hug** | `Image`, `Info`, `Qty`, `Total`, `Remove` |

Стиль обгортки: Fill `Surface`, Stroke `#D1D5DB` **1 Inside**, Corner radius **12**.

`Remove` має «притискатися» вправо (у CSS це `margin-left: auto`): найпростіше — `Info` з **Fill**, він забирає
весь вільний простір, і кошик опиняється справа.

Виділити `Cart Item` → **Create component**.

## 4. Варіанти картки (Component Variants)
Виділити компонент → **Add variant** двічі. Властивість `State`:

| State | Що змінити відносно Default |
|---|---|
| `Default` | — |
| `Hover` | Stroke картки → `Accent` 1; Effect **Drop shadow**: X 0, Y 4, Blur 12, колір `#1F2937` 12 %; у `Qty` кнопка «+» → State=Hover |
| `Confirm` | Stroke картки → `Accent`; додати в кінець шар `Confirm` (див. нижче) |

Шар `Confirm` (тільки у варіанті Confirm):
- Auto Layout **horizontal**, **Wrap**, Alignment **space-between** (Gap → Auto), padding-top **12**, Width **Fill**
  (займає весь рядок, як `flex: 1 1 100%`).
- Верхня лінія: Stroke `#D1D5DB` 1, тільки **Top** (Stroke → ⋯ → Custom → Top).
- Вміст: текст «Видалити товар з кошика?» (Body, `Text`) + фрейм `Actions` (**horizontal**, gap **8**):
  `Button` (Accent, «Так, видалити») і `Button` (Secondary, State=Default, «Скасувати»; для показу фокусу
  можна додати обведення `Accent` 3 Outside).

**Інтерактивність (для захисту, необов'язково):** перемкнутися у вкладку **Prototype**, у варіанті
Default додати взаємодію **While hovering → Change to → Hover**; на кнопці кошика **On click → Change to → Confirm**;
на «Скасувати» **On click → Change to → Default**. Тоді в режимі Present компонент «оживає».

## 5. Сторінка-демо та перевірка «гумовості»
1. Новий фрейм `Кошик` (Desktop 1000 × auto) → **Shift+A**: vertical, padding **32 / 16**, gap **12**, Fill `Background`.
2. Заголовок «Кошик» (Inter Semi Bold 28/36, `Text`), потім 2 екземпляри `Cart Item` (другий: `hub.svg`,
   «USB-C хаб 6-в-1», «Ціна: 1 199 ₴»). У кожного екземпляра Width → **Fill container**.
3. Рядок «Разом до сплати: 1 848 ₴» (Title, вирівняти праворуч).
4. **Демонстрація на захисті:** потягнути за край фрейму `Кошик` — картки стискаються; при ширині ≈ 480 блоки
   `Total` і `Remove` переносяться на новий рядок (Wrap), при 320 — `Qty` теж. У браузері те саме: на
   сторінці `index.html` потягнути правий нижній кут пунктирної рамки.

## 6. Що здати
- **Share → Copy link** (доступ: *Anyone with the link — can view*) → вставити посилання в Moodle разом із
  посиланням на GitHub Pages / репозиторій (див. README.md).
- Чек-лист з критеріїв: ☐ 4 кольорові змінні + 2 текстові стилі ☐ усі фрейми з Auto Layout (у Layers біля
  кожного іконка Auto Layout) ☐ padding/gap як у таблиці ☐ ≥ 2 варіанти (`Default`, `Hover`, `Confirm`).
