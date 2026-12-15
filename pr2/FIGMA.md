# ПР 2 — Figma-частина: UI Kit форми реєстрації (≈20 хв)

Код готовий (`index.html`, `style.css`, `app.js`). У Figma треба повторити **UI Kit** поля введення
(стани Default / Focus / Error), каркас форми на Auto Layout і медіаблок. Значення — зі `style.css`.
Назви пунктів меню Figma можуть трохи відрізнятися залежно від версії.

## 0. Файл
1. **New design file** → назва `ПР2 — UI Kit форми — Собчук`.
2. Дві сторінки (Pages, ліва панель `+`): `UI Kit` і `Form`.
3. Перетягнути у файл `media/banner.svg` — банер конференції.

## 1. Токени
**Local variables → Create variable → Color**, колекція `Tokens`:

| Variable | Значення | CSS |
|---|---|---|
| `bg` | `#F8FAFC` | `--bg` |
| `surface` | `#FFFFFF` | `--surface` |
| `text` | `#0F172A` | `--text` |
| `muted` | `#475569` | `--muted` (підказки) |
| `accent` | `#6D28D9` | `--accent` (фокус, кнопка) |
| `accent-dark` | `#4C1D95` | `--accent-dark` (hover кнопки) |
| `error` | `#B91C1C` | `--error` |
| `success` | `#15803D` | `--success` |
| `border` | `#64748B` | `--border` (рамка поля) |

**Text styles** (Inter):

| Style | Параметри | Де |
|---|---|---|
| `H1` | Semi Bold 28 / 35 | «Реєстрація учасника» |
| `Label` | Semi Bold 16 / 24 | мітки полів, кнопки |
| `Body` | Regular 16 / 24 | значення поля, плейсхолдер (колір `border`) |
| `Hint` | Regular 14 / 21 | підказка (`muted`) / помилка (Semi Bold, `error`) |

## 2. UI Kit (сторінка `UI Kit`)

### 2.1 Компонент `Input`
Текст «name@example.com» (Body, колір `border` як плейсхолдер) → **Shift+A**:
- Direction **horizontal**, Alignment **left-center**, Padding **10 (верх/низ) × 12 (ліво/право)**, Gap 0.
- Width **Fill container** (поки що Fixed 320), Height **Hug**, мін. висота **44**.
- Fill `surface`, Stroke `border` **2 Inside**, Corner radius **8**.

### 2.2 Компонент `Field` (мітка + поле + підказка)
Вертикальний стек з трьох шарів → **Shift+A**:
- Direction **vertical**, Gap **6**, Padding **0**, Width **Fill** (Fixed 320 для UI Kit), Height **Hug**.
- Шари: `Label` (текст «Email *», стиль Label; зірочку пофарбувати `error`), `Input` (екземпляр з 2.1), `Hint`
  («На цю адресу прийде квиток.», стиль Hint, `muted`).
- **Create component** (Ctrl+Alt+K) → назва `Field`.

### 2.3 Варіанти `Field` (Component Variants)
**Add variant** ×3, властивість `State`:

| State | Рамка `Input` | Додатково | Hint |
|---|---|---|---|
| `Default` | `border` 2 | — | «На цю адресу прийде квиток.», `muted` |
| `Focus` | `accent` 2 | Effect → **Drop shadow**: X 0, Y 0, Blur 0, **Spread 5**, `accent` 100 % (імітація `outline: 3px` з відступом 2px), текст «olena@» колір `text` | як Default |
| `Error` | `error` 2 | текст «olena@» колір `text` | «Вкажіть коректний email, наприклад name@example.com.» — Hint Semi Bold, `error` |
| `Valid` (за бажанням) | `success` 2 | текст «olena@example.com» | як Default |

Зробити властивості `Label` і `Hint` **Text properties** (Properties → `+` → Text, прив'язати до шару), щоб
у формі міняти тексти без від'єднання екземпляра.

### 2.4 Компонент `Button`
Текст «Зареєструватися» (Label) → **Shift+A**: horizontal, center, Padding **12 × 24**, мін. висота **48**, radius **8**.
Варіанти `Type` × `State`:
- `Primary / Default`: Fill `accent`, текст `surface`.
- `Primary / Hover`: Fill `accent-dark`.
- `Primary / Focus`: як Default + Drop shadow spread 5 `accent` (контур).
- `Ghost / Default`: Fill `surface`, Stroke `border` 2 Inside, текст `text`, напис «Очистити».

### 2.5 Дрібниці
- `Radio`: коло 20×20, Stroke `border` 2; вибраний стан — внутрішнє коло 10×10 `accent`. Пара «радіо + текст»
  — Auto Layout horizontal, gap **10**.
- `Checkbox`: квадрат 20×20, radius 4 + текст «Погоджуюся з правилами…», horizontal gap **10**, align top.

## 3. Макет форми (сторінка `Form`) — тільки Auto Layout

| Фрейм | Auto Layout | Розміри / стиль | Вміст |
|---|---|---|---|
| `Desktop` | **vertical**, gap 0 | Width **Fixed 1440**, Fill `bg` | `Header`, `Layout` |
| `Header` | **horizontal**, align center, padding **12 × 24** | Width Fill, Fill `surface`, Stroke низ `#E2E8F0` 1 | лого «UKD IT Conf 2027» (Label, `accent`) |
| `Layout` | **horizontal**, **Wrap**, gap **32**, padding **32 × 24**, align **top-center** | Width Fill, **Max W 1160** | `Event`, `Register` |
| `Event` | **vertical**, gap **16** | Width **Fill**, **Min W 320** | `Media`, заголовок «Про подію», факти, таблиця |
| `Media` | **vertical**, gap **8** | Width Fill | банер `banner.svg` (Width Fill, **Constrain proportions 16:9**, radius 12), підпис «UKD IT Conf 2027 — …» (Hint, `muted`) |
| `Register` | **vertical**, gap **20**, padding **24** | Width **Fill**, **Min W 480**, Fill `surface`, Stroke `#E2E8F0` 1, radius 12 | `H1`, примітка, `Row 1`, `Row 2`, `Field` «Секція», радіо-група, `Field` файлу, `Field` «Питання», чекбокс, `Actions` |
| `Row 1`, `Row 2` | **horizontal**, **Wrap**, gap **16** | Width Fill | по 2 екземпляри `Field` з Width **Fill**, Min W 220: «Ім'я та прізвище» + «Email»; «Телефон» + «Посада» |
| `Actions` | **horizontal**, gap **12**, alignment **right** (`justify-content: flex-end`) | Width Fill, padding-top 8 | `Button` Ghost «Очистити», `Button` Primary «Зареєструватися» |

Щоб «Event» був удвічі вужчим за форму (у CSS `flex: 1` проти `flex: 2`), достатньо Min W 320 / 480 —
Figma не має flex-grow, тому для показу можна задати `Event` Fixed **~380**, а `Register` — Fill.

Для показу станів поставити в макеті поле «Email» у варіант **Error**, а поле «Ім'я» — у **Focus**.

### Мобільний макет
Duplicate `Desktop` → назва `Mobile`, Width **375**. Завдяки Wrap колонки самі стануть одна під одною.
Додатково (як `@media (max-width: 600px)`):
- `Layout` padding **16 × 12**, gap **20**; перетягнути `Register` вище за `Event` (в CSS це `order: -1`).
- `Register` padding **16**.
- `Actions` → Direction **vertical**, кнопки Width **Fill**, порядок: «Зареєструватися» зверху, «Очистити» знизу.

## 4. Що здати
- **Share → Copy link** (*Anyone with the link — can view*).
- Чек-лист: ☐ `Field` з Label + Input + Hint на Auto Layout ☐ варіанти Default / Focus / Error ☐ вертикальний стек
  полів + горизонтальний рядок кнопок ☐ медіаблок (банер 16:9 з підписом) ☐ мобільна версія 375.
