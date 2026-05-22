import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-no-data-state',
  imports: [],
  templateUrl: './no-data-state.html',
  styleUrl: './no-data-state.scss',
})
export class NoDataState {

  @Input() title: string = 'No data available';
  @Input() description: string = 'There is no data to display at the moment. Please check back later or adjust your filters.';

}