import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { Leaderboard, leaderboardConfig, LeaderboardEntry } from '../domain/leaderboards-domain';

@Component({
  selector: 'app-comparison-row',
  imports: [],
  templateUrl: './comparison-row.html',
  styleUrl: './comparison-row.css',
})
export class ComparisonRow {
  leaderboardId = input.required<Leaderboard>();
  config = computed(() => leaderboardConfig[this.leaderboardId()]);
  even = input(false);

  player1: InputSignal<Record<Leaderboard, LeaderboardEntry> | Record<any, any>> = input({});
  player2: InputSignal<Record<Leaderboard, LeaderboardEntry> | Record<any, any>> = input({});

  value1: Signal<LeaderboardEntry | null> = computed(
    () => this.player1()[this.leaderboardId()] || null,
  );
  value2: Signal<LeaderboardEntry | null> = computed(
    () => this.player2()[this.leaderboardId()] || null,
  );
  diff: Signal<number | null> = computed(() =>
    this.value1() != null && this.value2() != null
      ? this.value1()!.score - this.value2()!.score
      : null,
  );
  isWorse: Signal<boolean> = computed(() =>
    this.diff() != null ? this.diff()! * (this.config().lowerIsBetter ? 1 : -1) > 0 : false,
  );
  isBetter: Signal<boolean> = computed(() =>
    this.diff() != null ? this.diff()! * (this.config().lowerIsBetter ? 1 : -1) < 0 : false,
  );

  classes = computed(() => ({
    worse: this.isWorse(),
    better: this.isBetter(),
    wr: this.value1()?.rank == 1,
  }));
  classesOpponent = computed(() => ({
    worse: this.isBetter() ? !this.isWorse() : false,
    better: this.isWorse() ? !this.isBetter() : false,
    wr: this.value2()?.rank == 1,
  }));

  diffPrefix = computed(() => {
    if (this.diff() == null || this.diff() === 0) return '';
    return this.isBetter() === this.config().lowerIsBetter ? '-' : '+';
  });

  formatScore(time: number | undefined): string | undefined {
    if (time == undefined || Number.isNaN(time)) return undefined;
    time = Math.abs(time);
    if (this.config().isTime) {
      const ms = time % 1000;
      const s = Math.floor(time / 1000) % 60;
      const m = Math.floor(time / 1000 / 60) % 60;
      const h = Math.floor(time / 1000 / 60 / 60) % 60;
      let str = '';
      if (h != 0) str += `${h}:`;
      if (m != 0) str += `${m.toString().padStart(h != 0 ? 2 : 1, '0')}:`;
      str += `${s.toString().padStart(m != 0 ? 2 : 1, '0')}.`;
      str += `${ms.toString().padStart(3, '0')}`;
      return str;
    }
    return `${time.toString().replace(/(?!^)(?=(?:\d{3})+(?:\.|$))/gm, ' ')}`;
  }
}
