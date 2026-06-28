import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Showtime } from '../../showtimes/showtime';
import { ShowtimeList } from '../../showtimes/showtime-list/showtime-list';
import { ShowtimeState } from '../../showtimes/showtime.state';
import { MovieState } from '../movie.state';

@Component({
  selector: 'app-movie-selection',
  imports: [FormsModule, CurrencyPipe, DatePipe, ShowtimeList],
  templateUrl: './movie-selection.html',
  styleUrl: './movie-selection.scss',
})
export class MovieSelection {
  pageTitle = 'Filmtickets';
  private readonly movieState = inject(MovieState);
  private readonly showtimteState = inject(ShowtimeState);

  // Signals used by the template
  selectedMovie = this.movieState.selectedMovie;
  tickets = linkedSignal({
    source: this.selectedMovie,
    computation: (_m) => 1,
  });

  // Reference the resource properties to simplify the code
  movies = this.movieState.moviesResource.value;
  isLoading = this.movieState.moviesResource.isLoading;
  error = this.movieState.moviesResource.error;
  errorMessage = computed(() => (this.error() ? this.error()?.message : ''));

  // React to changes and recompute
  total = computed(() => (this.selectedMovie()?.price ?? 0) * this.tickets());
  color = computed(() => (this.total() <= 50 ? 'green' : 'red'));

  showtimes = this.showtimteState.showtimesResource.value;
  showtimesLoading = this.showtimteState.showtimesResource.isLoading;
  selectedShowtime = signal<Showtime | undefined>(undefined);

  onShowtimeSelected(showtime: Showtime) {
    this.selectedShowtime.set(showtime);
  }

  onDecrease() {
    this.tickets.update((t) => (t <= 1 ? 1 : t - 1));
  }
  onIncrease() {
    this.tickets.update((t) => t + 1);
  }

  ticketsEffect = effect(() => console.log('tickets', this.tickets()));
  selEffect = effect(() => console.log('selected movie:', this.selectedMovie()?.movieName));
  movEff = effect(() => {
    if (this.error()) {
      console.error('Failed to load movies', this.error());
    } else {
      console.log('Movies', JSON.stringify(this.movies()));
    }
  });
  statusEff = effect(() => console.log('request status:', this.movieState.moviesResource.status()));
}
