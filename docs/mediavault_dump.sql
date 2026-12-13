-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Дек 13 2026 г., 15:02
-- Версия сервера: 10.11.19-MariaDB
-- Версия PHP: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `mediavault`
--

-- --------------------------------------------------------

--
-- Структура таблицы `items`
--

CREATE TABLE `items` (
  `id` int(11) NOT NULL,
  `type` varchar(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `year` int(11) DEFAULT NULL,
  `genre` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `author` varchar(255) DEFAULT NULL,
  `pages` int(11) DEFAULT NULL,
  `director` varchar(255) DEFAULT NULL,
  `duration_minutes` int(11) DEFAULT NULL,
  `created_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  `cover_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `items`
--

INSERT INTO `items` (`id`, `type`, `title`, `year`, `genre`, `description`, `author`, `pages`, `director`, `duration_minutes`, `created_at`, `cover_url`) VALUES
(3, 'MOVIE', 'Остров проклятых', 2009, 'триллер, детектив, драма', 'Два американских судебных пристава отправляются на один из островов в штате Массачусетс, чтобы расследовать исчезновение пациентки клиники для умалишенных преступников. При проведении расследования им придется столкнуться с паутиной лжи, обрушившимся ураганом и смертельным бунтом обитателей клиники.', NULL, NULL, 'Мартин Скорсезе', 138, '2026-12-10 15:45:12.205965', '/uploads/covers/899eb0df-04d5-4ff8-a9cd-7d37219eee5c.jpg'),
(4, 'BOOK', '451 градус по Фаренгейту', 1953, 'научно-фантастический роман-антиутопия', 'Действие происходит в обществе будущего, где чтение и хранение книг строго запрещены, а «пожарные» занимаются тем, что сжигают найденную литературу и дома нарушителей. Вместо глубокого мышления и живого общения людям предлагают бесконечные развлечения, массовую культуру и интерактивное телевидение.', ' Рэй Брэдбери', 320, NULL, NULL, '2026-12-10 15:47:57.940861', '/uploads/covers/871522c8-8039-4672-a884-81956f08b7bb.jpg'),
(5, 'BOOK', 'Хлеб и воля', 1892, 'социально-политическая публицистика, философская литература', 'Ключевой труд Петра Кропоткина об анархическом коммунизме, впервые изданный на французском языке в 1892 году под названием La Conquête du pain. Книга выросла из статей Кропоткина для анархистских газет и описывает его взгляд на то, как должна проходить социальная революция и как можно устроить общество без государства и частной собственности.', 'Пётр Алексеевич Кропоткин', 330, NULL, NULL, '2026-12-12 14:54:10.510734', '/uploads/covers/f9ed544a-8cf8-4b47-a4ac-427db5a1ea69.jpg'),
(6, 'BOOK', 'Дюна', 1965, 'Научная фантастика', 'Эпическая сага о пустынной планете Арракис, доме Атрейдесов и борьбе за меланж.', 'Фрэнк Герберт', 704, NULL, NULL, '2026-12-12 19:13:58.710195', NULL),
(7, 'BOOK', 'Мастер и Маргарита', 1967, 'Роман, мистика', 'Визит Воланда в Москву 1930-х годов и история любви Мастера и Маргариты.', 'Михаил Булгаков', 480, NULL, NULL, '2026-12-12 19:13:58.714751', NULL),
(8, 'BOOK', '1984', 1949, 'Антиутопия', 'Классический роман о тоталитарном обществе, Большом Брате и Министерстве правды.', 'Джордж Оруэлл', 320, NULL, NULL, '2026-12-12 19:13:58.717016', NULL),
(9, 'BOOK', 'Властелин колец: Братство Кольца', 1954, 'Фэнтези', 'Начало великого похода хоббита Фродо Бэггинса к Роковой горе для уничтожения Кольца Всевластия.', 'Дж. Р. Р. Толкин', 576, NULL, NULL, '2026-12-12 19:13:58.719061', NULL),
(10, 'BOOK', 'Пикник на обочине', 1972, 'Научная фантастика', 'История сталкера Рэдрика Шухарта, рискующего жизнью в аномальной Зоне Посещения.', 'Аркадий и Борис Стругацкие', 256, NULL, NULL, '2026-12-12 19:13:58.721059', NULL),
(11, 'BOOK', 'Преступление и наказание', 1866, 'Классика, психологический роман', 'Психологическая драма Родиона Раскольникова о цене человеческой жизни и раскаянии.', 'Фёдор Достоевский', 672, NULL, NULL, '2026-12-12 19:13:58.722820', NULL),
(12, 'BOOK', 'Автостопом по галактике', 1979, 'Юмористическая фантастика', 'Невероятные космические приключения землянина Артура Дента после сноса Земли.', 'Дуглас Адамс', 320, NULL, NULL, '2026-12-12 19:13:58.724663', NULL),
(13, 'BOOK', 'Солярис', 1961, 'Научная фантастика', 'Попытка человечества установить контакт с разумным океаном далёкой планеты.', 'Станислав Лем', 288, NULL, NULL, '2026-12-12 19:13:58.726488', NULL),
(14, 'BOOK', 'Три товарища', 1936, 'Классика, драма', 'История крепкой фронтовой дружбы и любви на фоне послевоенной Германии.', 'Эрих Мария Ремарк', 480, NULL, NULL, '2026-12-12 19:13:58.728188', NULL),
(15, 'BOOK', 'Задача трёх тел', 2008, 'Научная фантастика', 'Тайный сигнал в космос приводит к подготовке вторжения инопланетной цивилизации Трисолярис.', 'Лю Цысинь', 464, NULL, NULL, '2026-12-12 19:13:58.730262', NULL),
(16, 'MOVIE', 'Начало', 2010, 'Фантастика, триллер', 'Команда специалистов по промышленному шпионажу проникает в подсознание через многоуровневые сны.', NULL, NULL, 'Кристофер Нолан', 148, '2026-12-12 19:13:58.732016', NULL),
(17, 'MOVIE', 'Интерстеллар', 2014, 'Фантастика, драма', 'Экспедиция исследователей отправляется сквозь червоточину в поисках нового дома для человечества.', NULL, NULL, 'Кристофер Нолан', 169, '2026-12-12 19:13:58.733509', NULL),
(18, 'MOVIE', 'Побег из Шоушенка', 1994, 'Драма', 'История несправедливо осуждённого банкира Энди Дюфрейна, сохранившего надежду за решёткой.', NULL, NULL, 'Фрэнк Дарабонт', 142, '2026-12-12 19:13:58.735191', '/uploads/covers/26ebc9f0-bd60-4d50-baa4-2548d9709b9a.jpg'),
(19, 'MOVIE', 'Матрица', 1999, 'Киберпанк, боевик', 'Хакер Нео узнаёт, что привычный мир — лишь компьютерная симуляция, созданная машинами.', NULL, NULL, 'Лана и Лилли Вачовски', 136, '2026-12-12 19:13:58.736667', NULL),
(20, 'MOVIE', 'Криминальное чтиво', 1994, 'Криминал, драма', 'Несколько переплетённых криминальных историй из жизни лос-анджелесских гангстеров.', NULL, NULL, 'Квентин Тарантино', 154, '2026-12-12 19:13:58.738270', NULL),
(21, 'MOVIE', 'Брат', 1997, 'Криминал, драма', 'Демобилизованный Данила Багров приезжает в Петербург 1990-х годов к старшему брату.', NULL, NULL, 'Алексей Балабанов', 100, '2026-12-12 19:13:58.739742', NULL),
(22, 'MOVIE', 'Бегущий по лезвию 2049', 2017, 'Нео-нуар, фантастика', 'Офицер полиции Кей раскрывает давнюю тайну, способную погрузить остатки общества в хаос.', NULL, NULL, 'Дени Вильнёв', 164, '2026-12-12 19:13:58.741260', NULL),
(23, 'MOVIE', 'Унесённые призраками', 2001, 'Аниме, фэнтези', 'Девочка Тихиро попадает в таинственный мир духов и должна спасти заколдованных родителей.', NULL, NULL, 'Хаяо Миядзаки', 125, '2026-12-12 19:13:58.742742', NULL),
(24, 'MOVIE', 'Зелёная миля', 1999, 'Драма, фэнтези', 'Надзиратель тюрьмы сталкивается с заключённым, обладающим сверхъестественным даром исцеления.', NULL, NULL, 'Фрэнк Дарабонт', 189, '2026-12-12 19:13:58.744268', NULL);

-- --------------------------------------------------------

--
-- Структура таблицы `libraries`
--

CREATE TABLE `libraries` (
  `id` int(11) NOT NULL,
  `owner_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `libraries`
--

INSERT INTO `libraries` (`id`, `owner_id`, `title`, `description`, `created_at`) VALUES
(1, 1, 'Моя полочка', 'Моё личное владение, веб-хранилище всего и сразу, так сказать', '2026-12-13 00:46:08.826336');

-- --------------------------------------------------------

--
-- Структура таблицы `library_items`
--

CREATE TABLE `library_items` (
  `id` int(11) NOT NULL,
  `library_id` int(11) NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'PLANNING',
  `rating` int(11) DEFAULT NULL,
  `review` text DEFAULT NULL,
  `item_id` int(11) NOT NULL,
  `added_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  `availability` varchar(255) NOT NULL DEFAULT 'IN_LIBRARY'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `library_items`
--

INSERT INTO `library_items` (`id`, `library_id`, `status`, `rating`, `review`, `item_id`, `added_at`, `availability`) VALUES
(2, 1, 'PLANNING', NULL, NULL, 5, '2026-12-12 16:47:02.707528', 'BORROWED'),
(3, 1, 'PLANNING', NULL, NULL, 4, '2026-12-12 16:47:15.680382', 'IN_LIBRARY'),
(4, 1, 'COMPLETED', 9, 'Крайне понравился фильм, особенно закольцованный сюжет, концовка меня крайне удивила', 3, '2026-12-12 16:47:56.777592', 'IN_LIBRARY'),
(5, 1, 'COMPLETED', 10, 'Суперский фильм, пересматривал 2 раза и готов пересмотреть ещё раз', 18, '2026-12-12 19:47:42.036736', 'IN_LIBRARY'),
(6, 1, 'PLANNING', NULL, NULL, 23, '2026-12-13 09:00:54.633756', 'IN_LIBRARY');

-- --------------------------------------------------------

--
-- Структура таблицы `library_members`
--

CREATE TABLE `library_members` (
  `id` int(11) NOT NULL,
  `library_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `role` varchar(255) NOT NULL DEFAULT 'MEMBER',
  `created_at` datetime(6) NOT NULL DEFAULT current_timestamp(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `library_members`
--

INSERT INTO `library_members` (`id`, `library_id`, `user_id`, `role`, `created_at`) VALUES
(1, 1, 2, 'MEMBER', '2026-12-13 03:02:35.129876'),
(3, 1, 3, 'VIEWER', '2026-12-13 17:00:37.243168');

-- --------------------------------------------------------

--
-- Структура таблицы `loans`
--

CREATE TABLE `loans` (
  `id` int(11) NOT NULL,
  `library_item_id` int(11) NOT NULL,
  `borrower_id` int(11) NOT NULL,
  `borrowed_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  `returned_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `loans`
--

INSERT INTO `loans` (`id`, `library_item_id`, `borrower_id`, `borrowed_at`, `returned_at`) VALUES
(4, 2, 2, '2026-12-13 08:22:18.414438', NULL);

-- --------------------------------------------------------

--
-- Структура таблицы `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp(6) NOT NULL DEFAULT current_timestamp(6),
  `role` enum('USER','ADMIN') NOT NULL DEFAULT 'USER'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `created_at`, `role`) VALUES
(1, 'Никита', 'nikitastoykov@gmail.com', '$2b$10$gEi3UZrRRbu46w/w5xEflubXLwNQfYAxaBRpiSvBS57Z8R/9dd4C.', '2026-12-10 14:36:18.507852', 'ADMIN'),
(2, 'Иван', 'theyyhateemee@gmail.com', '$2b$10$.Q3L1XXqynzU4wsQBvoI4OpuWsXor/MYZJ2XM9gW.6Bgrxk.Bvvqm', '2026-12-12 19:02:08.196721', 'USER'),
(3, 'Сергей', 'ahmedmugramedov@gmail.com', '$2b$10$wKE6poeJiyeaApJEhw/dr.Rb/0l4SeXa41KPRrkpaKxKorizrSTtS', '2026-12-12 19:06:31.393709', 'USER');

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `items`
--
ALTER TABLE `items`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `libraries`
--
ALTER TABLE `libraries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_eb1fe46f9a1b4052235386d23b8` (`owner_id`);

--
-- Индексы таблицы `library_items`
--
ALTER TABLE `library_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_a433a3c60e60c2e186f5bffcbf5` (`library_id`),
  ADD KEY `FK_046b0906da3ee73db97bc4d116c` (`item_id`);

--
-- Индексы таблицы `library_members`
--
ALTER TABLE `library_members`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_f4631c4e09e84b536e67c131bf1` (`library_id`),
  ADD KEY `FK_1f0e447f800a12647cf2b4f5bbb` (`user_id`);

--
-- Индексы таблицы `loans`
--
ALTER TABLE `loans`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FK_16eb34fb656827e1ab42cc66bcb` (`library_item_id`),
  ADD KEY `FK_ea6a3ac00bc28612403b600433a` (`borrower_id`);

--
-- Индексы таблицы `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `IDX_97672ac88f789774dd47f7c8be` (`email`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `items`
--
ALTER TABLE `items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT для таблицы `libraries`
--
ALTER TABLE `libraries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT для таблицы `library_items`
--
ALTER TABLE `library_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT для таблицы `library_members`
--
ALTER TABLE `library_members`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT для таблицы `loans`
--
ALTER TABLE `loans`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT для таблицы `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `libraries`
--
ALTER TABLE `libraries`
  ADD CONSTRAINT `FK_eb1fe46f9a1b4052235386d23b8` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

--
-- Ограничения внешнего ключа таблицы `library_items`
--
ALTER TABLE `library_items`
  ADD CONSTRAINT `FK_046b0906da3ee73db97bc4d116c` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_a433a3c60e60c2e186f5bffcbf5` FOREIGN KEY (`library_id`) REFERENCES `libraries` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

--
-- Ограничения внешнего ключа таблицы `library_members`
--
ALTER TABLE `library_members`
  ADD CONSTRAINT `FK_1f0e447f800a12647cf2b4f5bbb` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_f4631c4e09e84b536e67c131bf1` FOREIGN KEY (`library_id`) REFERENCES `libraries` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION;

--
-- Ограничения внешнего ключа таблицы `loans`
--
ALTER TABLE `loans`
  ADD CONSTRAINT `FK_16eb34fb656827e1ab42cc66bcb` FOREIGN KEY (`library_item_id`) REFERENCES `library_items` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  ADD CONSTRAINT `FK_ea6a3ac00bc28612403b600433a` FOREIGN KEY (`borrower_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
