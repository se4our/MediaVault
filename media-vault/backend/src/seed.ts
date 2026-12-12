import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { Item, ItemType } from './items/entities/item.entity';

const initialItems: Partial<Item>[] = [
  // Книги
  {
    type: ItemType.BOOK,
    title: 'Дюна',
    year: 1965,
    genre: 'Научная фантастика',
    author: 'Фрэнк Герберт',
    pages: 704,
    description: 'Эпическая сага о пустынной планете Арракис, доме Атрейдесов и борьбе за меланж.',
  },
  {
    type: ItemType.BOOK,
    title: 'Мастер и Маргарита',
    year: 1967,
    genre: 'Роман, мистика',
    author: 'Михаил Булгаков',
    pages: 480,
    description: 'Визит Воланда в Москву 1930-х годов и история любви Мастера и Маргариты.',
  },
  {
    type: ItemType.BOOK,
    title: '1984',
    year: 1949,
    genre: 'Антиутопия',
    author: 'Джордж Оруэлл',
    pages: 320,
    description: 'Классический роман о тоталитарном обществе, Большом Брате и Министерстве правды.',
  },
  {
    type: ItemType.BOOK,
    title: 'Властелин колец: Братство Кольца',
    year: 1954,
    genre: 'Фэнтези',
    author: 'Дж. Р. Р. Толкин',
    pages: 576,
    description: 'Начало великого похода хоббита Фродо Бэггинса к Роковой горе для уничтожения Кольца Всевластия.',
  },
  {
    type: ItemType.BOOK,
    title: 'Пикник на обочине',
    year: 1972,
    genre: 'Научная фантастика',
    author: 'Аркадий и Борис Стругацкие',
    pages: 256,
    description: 'История сталкера Рэдрика Шухарта, рискующего жизнью в аномальной Зоне Посещения.',
  },
  {
    type: ItemType.BOOK,
    title: 'Преступление и наказание',
    year: 1866,
    genre: 'Классика, психологический роман',
    author: 'Фёдор Достоевский',
    pages: 672,
    description: 'Психологическая драма Родиона Раскольникова о цене человеческой жизни и раскаянии.',
  },
  {
    type: ItemType.BOOK,
    title: 'Автостопом по галактике',
    year: 1979,
    genre: 'Юмористическая фантастика',
    author: 'Дуглас Адамс',
    pages: 320,
    description: 'Невероятные космические приключения землянина Артура Дента после сноса Земли.',
  },
  {
    type: ItemType.BOOK,
    title: 'Солярис',
    year: 1961,
    genre: 'Научная фантастика',
    author: 'Станислав Лем',
    pages: 288,
    description: 'Попытка человечества установить контакт с разумным океаном далёкой планеты.',
  },
  {
    type: ItemType.BOOK,
    title: 'Три товарища',
    year: 1936,
    genre: 'Классика, драма',
    author: 'Эрих Мария Ремарк',
    pages: 480,
    description: 'История крепкой фронтовой дружбы и любви на фоне послевоенной Германии.',
  },
  {
    type: ItemType.BOOK,
    title: 'Задача трёх тел',
    year: 2008,
    genre: 'Научная фантастика',
    author: 'Лю Цысинь',
    pages: 464,
    description: 'Тайный сигнал в космос приводит к подготовке вторжения инопланетной цивилизации Трисолярис.',
  },

  // Фильмы
  {
    type: ItemType.MOVIE,
    title: 'Начало',
    year: 2010,
    genre: 'Фантастика, триллер',
    director: 'Кристофер Нолан',
    duration_minutes: 148,
    description: 'Команда специалистов по промышленному шпионажу проникает в подсознание через многоуровневые сны.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Интерстеллар',
    year: 2014,
    genre: 'Фантастика, драма',
    director: 'Кристофер Нолан',
    duration_minutes: 169,
    description: 'Экспедиция исследователей отправляется сквозь червоточину в поисках нового дома для человечества.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Побег из Шоушенка',
    year: 1994,
    genre: 'Драма',
    director: 'Фрэнк Дарабонт',
    duration_minutes: 142,
    description: 'История несправедливо осуждённого банкира Энди Дюфрейна, сохранившего надежду за решёткой.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Матрица',
    year: 1999,
    genre: 'Киберпанк, боевик',
    director: 'Лана и Лилли Вачовски',
    duration_minutes: 136,
    description: 'Хакер Нео узнаёт, что привычный мир — лишь компьютерная симуляция, созданная машинами.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Криминальное чтиво',
    year: 1994,
    genre: 'Криминал, драма',
    director: 'Квентин Тарантино',
    duration_minutes: 154,
    description: 'Несколько переплетённых криминальных историй из жизни лос-анджелесских гангстеров.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Брат',
    year: 1997,
    genre: 'Криминал, драма',
    director: 'Алексей Балабанов',
    duration_minutes: 100,
    description: 'Демобилизованный Данила Багров приезжает в Петербург 1990-х годов к старшему брату.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Бегущий по лезвию 2049',
    year: 2017,
    genre: 'Нео-нуар, фантастика',
    director: 'Дени Вильнёв',
    duration_minutes: 164,
    description: 'Офицер полиции Кей раскрывает давнюю тайну, способную погрузить остатки общества в хаос.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Унесённые призраками',
    year: 2001,
    genre: 'Аниме, фэнтези',
    director: 'Хаяо Миядзаки',
    duration_minutes: 125,
    description: 'Девочка Тихиро попадает в таинственный мир духов и должна спасти заколдованных родителей.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Зелёная миля',
    year: 1999,
    genre: 'Драма, фэнтези',
    director: 'Фрэнк Дарабонт',
    duration_minutes: 189,
    description: 'Надзиратель тюрьмы сталкивается с заключённым, обладающим сверхъестественным даром исцеления.',
  },
  {
    type: ItemType.MOVIE,
    title: 'Остров проклятых',
    year: 2009,
    genre: 'Триллер, детектив',
    director: 'Мартин Скорсезе',
    duration_minutes: 138,
    description: 'Два судебных пристава прибывают в психиатрическую клинику на острове для расследования исчезновения пациентки.',
  },
];

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const itemRepo = dataSource.getRepository(Item);

  let added = 0;
  for (const data of initialItems) {
    const exists = await itemRepo.findOne({
      where: { title: data.title, type: data.type },
    });
    if (!exists) {
      await itemRepo.save(itemRepo.create(data));
      added++;
    }
  }

  console.log(`Готово! Добавлено новых записей: ${added} из ${initialItems.length}.`);
  await app.close();
}

bootstrap();
