import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Showtime } from '../showtime';

@Component({
  selector: 'app-showtime-list',
  imports: [DatePipe],
  templateUrl: './showtime-list.html',
  styleUrl: './showtime-list.scss',
})
export class ShowtimeList {
  showtimes = input<Showtime[]>([]);
  isLoading = input(false);

  showtimeSelected = output<Showtime>();

  onSelect(showtime: Showtime) {
    this.showtimeSelected.emit(showtime);
  }
}
