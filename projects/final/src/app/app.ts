import { Component } from '@angular/core';
import { MovieSelection } from './movies/movie-selection/movie-selection';

@Component({
  selector: 'app-root',
  imports: [MovieSelection],
  template: ` <app-movie-selection /> `,
})
export class App {
  protected readonly title = 'Filmtickets';
}
