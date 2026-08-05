import { Component, computed, DOCUMENT, inject, signal, WritableSignal } from '@angular/core';
import { SteamService } from './services/steam-service';
import { Leaderboard } from './domain/leaderboards-domain';
import { ComparisonRow } from './comparison-row/comparison-row';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [ComparisonRow, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  steamService = inject(SteamService);
  fb = inject(FormBuilder);
  doc = inject(DOCUMENT);

  error = signal('');

  form!: FormGroup;
  leaderboardIds = computed(() => Object.values(Leaderboard));

  player1 = signal({});
  player1Name = signal('Player 1');
  player2 = signal({});
  player2Name = signal('Player 2');

  async updatePlayer(player: WritableSignal<any>, playerName: WritableSignal<string>, str: string) {
    this.error.set('loading...');
    if (str === '') return;

    const steamUser = await this.steamService.getSteamId(str).catch((err) => {
      this.error.set(
        typeof err == 'object'
          ? err.status == 0 || err.status == 429
            ? 'Rate limited, try again in a minute'
            : err.message
          : err,
      );
    });
    if (steamUser == null) {
      this.error.set(`Could not find account with ID '${str}'`);
      return;
    }

    player.set({});
    playerName.set(steamUser['name']);
    await this.steamService
      .getLeaderboardEntries(steamUser['id'], player)
      .then((entries) => {
        player.set(entries);
        this.error.set('');
      })
      .catch((err) => {
        this.error.set(
          typeof err == 'object'
            ? err.status == 0 || err.status == 429
              ? 'Rate limited, try again in a minute'
              : err.message
            : err,
        );
      });
  }

  onEnter() {
    (this.doc.activeElement as HTMLInputElement).blur();
  }

  constructor() {
    this.form = this.fb.group({
      player1: this.fb.control(null, { updateOn: 'blur' }),
      player2: this.fb.control(null, { updateOn: 'blur' }),
    });

    this.form
      .get('player1')
      ?.valueChanges.subscribe((value) => this.updatePlayer(this.player1, this.player1Name, value));
    this.form
      .get('player2')
      ?.valueChanges.subscribe(
        async (value) => await this.updatePlayer(this.player2, this.player2Name, value),
      );
  }
}
