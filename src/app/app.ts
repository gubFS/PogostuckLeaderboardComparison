import { Component, computed, effect, inject, Signal, signal, WritableSignal } from '@angular/core';
import { SteamService } from './services/steam-service';
import { Leaderboard } from './domain/leaderboards-domain';
import { ComparisonRow } from './comparison-row/comparison-row';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [ComparisonRow, ReactiveFormsModule, JsonPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  steamService = inject(SteamService);
  fb = inject(FormBuilder);

  form!: FormGroup;
  leaderboardIds = computed(() => Object.values(Leaderboard));

  player1 = signal({});
  player2 = signal({});

  async updatePlayer(player: WritableSignal<any>, steamId: string) {
    const entries = await this.steamService.getLeaderboardEntries(steamId, player);
    player.set(entries);
  }

  constructor() {
    this.form = this.fb.group({
      player1: this.fb.control(null, { updateOn: 'blur' }),
      player2: this.fb.control(null, { updateOn: 'blur' }),
    });

    this.form
      .get('player1')
      ?.valueChanges.subscribe((value) => this.updatePlayer(this.player1, value));
    this.form
      .get('player2')
      ?.valueChanges.subscribe(async (value) => await this.updatePlayer(this.player2, value));
  }
}
