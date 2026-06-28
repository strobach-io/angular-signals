import { InMemoryDbService } from 'angular-in-memory-web-api';

import { MovieData } from './movies/movie-data';
import { ShowtimeData } from './showtimes/showtime-data';

// Required class for the In Memory Web API
export class AppData implements InMemoryDbService {
  // Creates the 'in memory' database
  // Can then issue http requests to retrieve this data,
  // just as if the data were located on a backend server
  createDb() {
    const movies = MovieData.movies;
    const showtimes = ShowtimeData.showtimes;
    return { movies, showtimes };
  }
}
