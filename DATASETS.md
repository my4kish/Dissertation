# Датасеты

Этот файл фиксирует происхождение, назначение и лицензионный статус уже находящихся локально данных. Сами данные хранятся только в `datasets/` и исключены из Git.

## Damaged Documerica

- **Локальный путь:** `datasets/documerica_damaged/`.
- **Источник:** [Figshare — Damaged Documerica](https://figshare.com/articles/dataset/Damaged_Documerica/21815844), DOI [10.6084/m9.figshare.21815844.v1](https://doi.org/10.6084/m9.figshare.21815844.v1).
- **Автор публикации данных:** Daniela Ivanova, 2023.
- **Содержание:** 6 228 синтетических триплетов: чистые сканы Documerica, сгенерированные маски локальных дефектов и повреждённые версии, полученные наложением дефектов.
- **Назначение:** основной обучающий набор для сегментации локальных повреждений и восстановления по маске/повреждённому входу.
- **Лицензия записи Figshare:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Требуется указание авторства и источника. Исходные фотографии Documerica происходят из коллекции US National Archives; при публикации результатов следует сохранять атрибуцию и сведения о происхождении.
- **Связанная работа:** Ivanova, Williamson, Henderson, *Simulating analogue film damage to analyse and improve artefact restoration on high-resolution scans*, Computer Graphics Forum, 2023, DOI [10.1111/cgf.14749](https://doi.org/10.1111/cgf.14749).

## ARTeFACT

- **Локальный путь:** `datasets/damaged-media/`.
- **Источник:** [Hugging Face — danielaivanova/damaged-media](https://huggingface.co/datasets/danielaivanova/damaged-media).
- **Проект и статья:** [ARTeFACT project](https://daniela997.github.io/ARTeFACT/) и [WACV 2025 paper](https://openaccess.thecvf.com/content/WACV2025/html/Ivanova_ARTeFACT_Benchmarking_Segmentation_Models_on_Diverse_Analogue_Media_Damage_WACV_2025_paper.html).
- **Содержание локальной версии:** 418 высокоразрешённых изображений в 28 Parquet-шардах; исходные изображения, одноканальные и RGB-аннотации, категории материала/содержания/типа и текстовые описания. Размечено 15 типов повреждений.
- **Назначение:** внешний тест обнаружения и классификации реальных повреждений; не использовать как скрытую часть обучения при заявлении внешнего теста.
- **Лицензия карточки датасета:** [Academic Free License 3.0 (AFL-3.0)](https://opensource.org/license/afl-3-0-php). Исходные изображения собраны из разных учреждений и источников и могут иметь Public Domain, CC0, CC BY или CC BY-NC условия. Для перераспространения и публикации примеров необходимо проверять атрибуцию и ограничения конкретного объекта по метаданным набора; лицензия карточки не отменяет права на исходные изображения.

## FILM-R

- **Локальный путь:** `datasets/FILM-R/`.
- **Официальное название записи:** *Authentically damaged & manually restored film scans*.
- **Источник:** [Figshare — FILM-R](https://figshare.com/articles/dataset/Authentically_damaged_film_scans/21803304), DOI [10.6084/m9.figshare.21803304.v2](https://doi.org/10.6084/m9.figshare.21803304.v2).
- **Автор публикации данных:** Daniela Ivanova, 2023; 44 скана предоставлены d@analog.cafe.
- **Содержание:** 44 реально повреждённых скана 35-мм плёнки и 44 соответствующих изображения, вручную восстановленных экспертом. Дефекты включают пыль, царапины, волоски, грязь и мелкие пятна.
- **Назначение:** внешний парный тест восстановления на реальных данных.
- **Лицензия записи Figshare:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Требуется указание авторства и источника.
- **Связанная работа:** Ivanova, Williamson, Henderson, *Simulating analogue film damage to analyse and improve artefact restoration on high-resolution scans*, Computer Graphics Forum, 2023, DOI [10.1111/cgf.14749](https://doi.org/10.1111/cgf.14749).

## Правила использования в проекте

- Не коммитить сами данные, исходные архивы или производные копии изображений.
- Не менять структуру и имена файлов внутри `datasets/`.
- До создания split зафиксировать seed, единицу разбиения и защиту от утечки связанных изображений.
- ARTeFACT и FILM-R сохранять как внешние тесты; любые изменения протокола явно документировать.
- При публикации примеров приводить цитирование датасета и проверять лицензию конкретного исходного объекта.

