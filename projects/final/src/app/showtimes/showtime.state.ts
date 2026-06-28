import { httpResource } from '@angular/common/http';
import { effect, inject, Injectable } from '@angular/core';
import { MovieState } from '../movies/movie.state';
import { Showtime } from './showtime';

@Injectable({
  providedIn: 'root',
})
export class ShowtimeState {
  private readonly showtimesUrl = 'api/showtimes';
  private readonly movieState = inject(MovieState);

  // Prevent retrieval if there is no selected movie.
  showtimesResource = httpResource<Showtime[]>(
    () => {
      const m = this.movieState.selectedMovie();
      if (m) {
        return `${this.showtimesUrl}?movieId=^${m.id}$`;
      } else {
        return undefined;
      }
    },
    { defaultValue: [] },
  );

  // Log out when showtimes are loading
  eff = effect(() => console.log('loading showtimes', this.showtimesResource.isLoading()));
}
