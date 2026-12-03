# Словарь EN

Офлайн-тренажёр английских слов для Android 8 и новее.

## Версия 0.15

- Прямой, обратный и смешанный режимы практики.
- Общая точность и разбор ошибок после занятия.
- Розовый акцент для светлой и тёмной тем.
- Проверка обновлений через GitHub Releases.

## Сборка

Откройте проект в Android Studio с Android SDK 36. APK можно собрать задачей Gradle `:app:assembleRelease`. Для установки поверх ранее выпущенного APK требуется сертификат предыдущей версии.

Проверка обновлений использует опубликованные релизы репозитория `Kotlink4/word-practice`. Релиз `v0.15` должен содержать `WordPractice-0.15.apk`. Для следующих версий соблюдайте тот же формат тега и имени файла.

## Источники материалов

- WikDict · Karl Bartel, Wiktionary contributors и DBnary. [Выгрузки словарей](https://www.wikdict.com/page/download), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Mulberry Symbols · Steve Lee. [Исходный набор](https://mulberrysymbols.org/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). SVG включены под локальными именами.
- Nunito · SIL Open Font License 1.1. Условия в `app/src/main/assets/Nunito-OFL.txt`.
- Lucide · ISC / MIT. Условия в `app/src/main/assets/lucide-LICENSE.txt`.
