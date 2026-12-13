import { Component } from '@angular/core';
import { input, output, computed } from '@angular/core';
import {
  Festival,
  formatFestivalDate
} from '../../models/festival.model';

@Component({
  imports: [],
  selector: 'app-festival-card',
  styleUrl: './festival-card.css',
  templateUrl: './festival-card.html',
})
export class FestivalCardComponent {

  readonly festival = input.required<Festival>();

  readonly availableTables = input<number | null>(null);

  readonly formattedDateRange = computed(() => {
    const festival = this.festival();

    return `Du ${formatFestivalDate(festival.date_debut)} au ${formatFestivalDate(festival.date_fin)}`;
  });


  // Permet au parent de décider si la card
  // est utilisée dans un contexte de gestion.
  readonly selectable = input(false);

  readonly editable = input(false);


  readonly selected = input(false);


  readonly selectionChange = output<Festival>();

  readonly edit = output<Festival>();

  readonly remove = output<Festival>();


  readonly statusLabel = computed(() => {

    const festival = this.festival();

    if (festival.est_courant) {
      return 'Festival courant';
    }

    if (festival.est_publie) {
      return 'Publié';
    }

    return 'Non publié';
  });


  toggleSelection(): void {
    this.selectionChange.emit(
      this.festival()
    );
  }


  editFestival(): void {
    this.edit.emit(
      this.festival()
    );
  }


  removeFestival(): void {
    this.remove.emit(
      this.festival()
    );
  }
}