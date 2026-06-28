import { Movie } from './movie';

export class MovieData {
  static readonly movies: Movie[] = [
    {
      id: 1,
      movieName: 'Iron Man',
      genre: 'Superheld',
      description:
        'Tony Stark, ein genialer Waffenhersteller, baut in der Gefangenschaft einen Hochleistungs-Rüstungsanzug und wird zum Superhelden Iron Man.',
      price: 13.5,
    },
    {
      id: 2,
      movieName: 'Avengers: Infinity War',
      genre: 'Superheld',
      description:
        'Die Avengers und ihre Verbündeten müssen alles opfern, um den mächtigen Thanos aufzuhalten, bevor sein Angriff verheerende Folgen für das gesamte Universum hat.',
      price: 15.5,
    },
    {
      id: 3,
      movieName: 'Avengers: Endgame',
      genre: 'Superheld',
      description:
        "Nach Thanos' vernichtender Niederlage schmieden die Avengers einen gewagten Plan, um die Hälfte aller Lebewesen im Universum zurückzubringen.",
      price: 16,
    },
    {
      id: 4,
      movieName: 'Spider-Man: No Way Home',
      genre: 'Superheld',
      description:
        'Peter Parker bittet Doctor Strange um Hilfe, doch ein Zauber geht schief und öffnet das Multiversum, aus dem gefährliche Schurken in seine Welt eindringen.',
      price: 14.5,
    },
    {
      id: 5,
      movieName: 'Black Panther',
      genre: 'Superheld',
      description:
        "T'Challa kehrt nach dem Tod seines Vaters nach Wakanda zurück und kämpft als Black Panther um den Thron und das Schicksal seines Volkes.",
      price: 13,
    },
  ];
}
