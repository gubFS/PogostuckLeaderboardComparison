import { Component, computed, DOCUMENT, inject, signal, WritableSignal } from '@angular/core';
import { Leaderboard, UserRankings } from './domain/leaderboards-domain';
import { ComparisonRow } from './comparison-row/comparison-row';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LeaderboardService } from './services/leaderboard-service';
import { skip } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [ComparisonRow, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly leaderboardService = inject(LeaderboardService);
  private readonly fb = inject(FormBuilder);
  private readonly doc = inject(DOCUMENT);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);

  error = signal('');

  form!: FormGroup;
  leaderboardIds = computed(() => Object.values(Leaderboard));

  player1 = signal({});
  player1Name = signal('Player 1');
  player2 = signal({});
  player2Name = signal('Player 2');

  queryParams = {};
  loadQueryParams = true;

  public updatePlayer(
    player: WritableSignal<any>,
    playerName: WritableSignal<string>,
    str: string,
    playerNum: number,
  ) {
    if (str === '') return;
    this.error.set('loading...');

    this.leaderboardService
      .getUserRankings(str)
      .then((userRankings: UserRankings) => {
        playerName.set(userRankings.name);
        player.set(userRankings.leaderboards);
        this.error.set('');

        this.router.navigateByUrl(`/?steamId${playerNum}=${userRankings.id}`);
        this.router.navigate([], {
          relativeTo: this.activatedRoute,
          queryParams: { ...this.queryParams, [`steamId${playerNum}`]: userRankings.id },
        });
      })
      .catch(() => {
        this.error.set(`Could not find account with ID '${str}'`);
        return;
      });
  }

  public onEnter() {
    (this.doc.activeElement as HTMLInputElement).blur();
  }

  public constructor() {
    this.form = this.fb.group({
      player1: this.fb.control(null, { updateOn: 'blur' }),
      player2: this.fb.control(null, { updateOn: 'blur' }),
    });

    this.activatedRoute.queryParams.pipe(skip(1)).subscribe((queries) => {
      this.queryParams = queries;
      if (queries['steamId1'])
        this.form
          .get('player1')
          ?.setValue(queries['steamId1'], { emitEvent: this.loadQueryParams });
      if (queries['steamId2'])
        this.form
          .get('player2')
          ?.setValue(queries['steamId2'], { emitEvent: this.loadQueryParams });
      this.loadQueryParams = false;
    });

    this.form
      .get('player1')
      ?.valueChanges.subscribe((value) =>
        this.updatePlayer(this.player1, this.player1Name, value, 1),
      );
    this.form
      .get('player2')
      ?.valueChanges.subscribe((value) =>
        this.updatePlayer(this.player2, this.player2Name, value, 2),
      );
  }
}
