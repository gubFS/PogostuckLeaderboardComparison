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

  error = signal('');

  form!: FormGroup;
  leaderboardIds = computed(() => Object.values(Leaderboard));

  player1 = signal({});
  player2 = signal({});

  async updatePlayer(player: WritableSignal<any>, str: string) {
    this.error.set('');
    if (str === '') return;

    const steamId = await this.steamService.getSteamId(str);
    if (steamId == null) {
      this.error.set(`Could not find account with ID '${str}'`);
      return;
    }

    player.set({});
    await this.steamService
      .getLeaderboardEntries(steamId, player)
      .then((entries) => {
        player.set(entries);
      })
      .catch((err) => {
        console.log(err);
        this.error.set(
          typeof err == 'object'
            ? err.status == 0
              ? 'Rate limited, try again in a minute'
              : err.message
            : err,
        );
      });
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
