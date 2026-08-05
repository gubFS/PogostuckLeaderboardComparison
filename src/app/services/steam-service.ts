import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable, Signal, WritableSignal } from '@angular/core';
import { lastValueFrom, map } from 'rxjs';
import { Leaderboard, LeaderboardEntry } from '../domain/leaderboards-domain';

// const retry = (fn: Function, retries: number, waitAmount: number) =>
//   fn().catch(async (err: Error) => {
//     if (retries <= 0) return Promise.reject(err);
//     console.log('retrying start');
//     await new Promise((resolve) => setTimeout(resolve, waitAmount));
//     console.log('retrying end');
//     return retry(fn, retries - 1, waitAmount);
//   });

@Injectable({
  providedIn: 'root',
})
export class SteamService {
  private http = inject(HttpClient);
  LEADERBOARDS_URL = 'https://steamcommunity.com/stats/688130/leaderboards';

  async getLeaderboardEntry(
    leaderboardId: Leaderboard,
    steamId: string,
  ): Promise<LeaderboardEntry> {
    const request$ = this.http
      .get(
        `https://proxy.corsfix.com/?${this.LEADERBOARDS_URL}/${leaderboardId}?xml=1&steamid=${steamId}`,
        { responseType: 'text' },
      )
      .pipe(map((d) => new DOMParser().parseFromString(d, 'application/xhtml+xml')));
    const response = await lastValueFrom(request$);
    const error = response.getElementsByTagName('error').item(0);
    if (error) throw new Error(error.textContent);

    const entries = response.getElementsByTagName('entries').item(0);
    if (entries == null) throw new Error('Could not get any entries');

    const rank = Number.parseInt(
      entries.getElementsByTagName('rank').item(0)!.firstChild!.textContent!,
    );
    const score = Number.parseInt(
      entries.getElementsByTagName('score').item(0)!.firstChild!.textContent!,
    );
    return {
      rank,
      score: leaderboardId === Leaderboard.LEGEND_NUMBER ? rank : score,
    };
  }

  async getLeaderboardEntries(
    steamId: string,
    entries?: WritableSignal<Record<any, any>>,
  ): Promise<Record<string, LeaderboardEntry>> {
    return this.getLeaderboardEntriesSlow(steamId, entries);
  }

  async getLeaderboardEntriesSlow(
    steamId: string,
    existingEntries?: WritableSignal<Record<any, any>>,
  ): Promise<Record<string, LeaderboardEntry>> {
    const entries: Record<string, LeaderboardEntry> = {};
    for (const leaderboardId of Object.values(Leaderboard)) {
      const entry = await this.getLeaderboardEntry(leaderboardId, steamId);
      entries[leaderboardId] = entry;
      existingEntries?.set({ ...entries });
    }
    return entries;
  }

  async getLeaderboardEntriesFast(steamId: string): Promise<Record<string, LeaderboardEntry>> {
    return Promise.all(
      Object.values(Leaderboard).map((leaderboardId) =>
        this.getLeaderboardEntry(leaderboardId, steamId).then((entry) => ({
          [leaderboardId]: entry,
        })),
      ),
    ).then((entires) => entires.reduce((acc, curr) => ({ ...acc, ...curr }), {}));
  }
}
