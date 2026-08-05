import { Component, effect, inject } from '@angular/core';
import { SteamService } from './services/steam-service';
import { Leaderboard } from './domain/leaderboards-domain';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  steamService = inject(SteamService);

  constructor() {
    effect(async () => {
      console.log(await this.steamService.getLeaderboardEntries('76561198113119323'));
    });
  }
}
