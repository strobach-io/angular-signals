import { httpResource } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Movie } from './movie';

@Injectable({ providedIn: 'root' })
export class MovieState {
  private readonly moviesUrl = 'api/movies';

  // Signals to support the template
  selectedMovie = signal<Movie | undefined>(undefined);

  // Retrieve data into a signal
  moviesResource = httpResource<Movie[]>(() => this.moviesUrl, { defaultValue: [] });
}
