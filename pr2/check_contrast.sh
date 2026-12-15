#!/bin/sh
# Запуск з папки webdev-practice: sh pr2/check_contrast.sh
python3 tools/contrast.py pr2/style.css \
 "--text:--surface:Основний текст, мітки, значення полів" \
 "--text:--bg:Текст на фоні сторінки (подія, таблиця)" \
 "--muted:--surface:Підказки під полями, примітка" \
 "--muted:--bg:Підпис figcaption, футер" \
 "#64748B:--surface:Placeholder у полях" \
 "--error:--surface:Текст помилки, зірочка *" \
 "--accent:--surface:Логотип, посилання, іконки" \
 "--surface:--accent:Кнопка «Зареєструватися»" \
 "--surface:--accent-dark:Кнопка при :hover" \
 "--text:#F1F5F9:Кнопка «Очистити» при :hover" \
 "--text:#F0FDF4:Повідомлення про успіх" \
 "--border:--surface:Рамка поля Default (не текст, ≥3:1)" \
 "--success:--surface:Рамка поля Valid (не текст, ≥3:1)"
