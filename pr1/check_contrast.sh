#!/bin/sh
# Запуск з папки webdev-practice: sh pr1/check_contrast.sh
python3 tools/contrast.py pr1/style.css \
 "--text:--surface:Назва, ціна, кількість (картка)" \
 "--text:--bg:Заголовок сторінки, підсумок (фон сторінки)" \
 "--accent:--surface:Сума, «+», «−», кошик (Accent на Surface)" \
 "--surface:--accent:«+»/кошик при :hover, «Так, видалити»" \
 "--surface:--text:«Скасувати»/«Так, видалити» при :hover" \
 "--text:--bg:Неактивна кнопка «−» (aria-disabled)" \
 "--accent:--bg:Контур фокусу на фоні сторінки (не текст, ≥3:1)"
