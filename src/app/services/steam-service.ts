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
//
const asyncTimeout = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Injectable({
  providedIn: 'root',
})
export class SteamService {
  private http = inject(HttpClient);
  LEADERBOARDS_URL = 'https://steamcommunity.com/stats/688130/leaderboards';
  ID_URL = 'https://steamcommunity.com/id';
  PROFILE_URL = 'https://steamcommunity.com/profiles';

  parseProfileLink(str: string, something: string): string | null {
    const re = new RegExp(`steamcommunity\.com\/${something}\/([^\/]*)`);
    const match = re.exec(str);
    if (match != null && match.length > 1) return match[1];
    return null;
  }

  async getSteamId(str: string): Promise<Record<string, string> | null> {
    let urls = [this.ID_URL, this.PROFILE_URL];

    const id = this.parseProfileLink(str, 'id');
    const profile = this.parseProfileLink(str, 'profiles');
    if (id != null) {
      urls = [this.ID_URL];
      str = id;
    } else if (profile != null) {
      urls = [this.PROFILE_URL];
      str = profile;
    }

    let actualId = null;
    for (const url of urls) {
      const request$ = this.http
        .get(`https://proxy.corsfix.com/?${url}/${str}?xml=1`, { responseType: 'text' })
        .pipe(map((d) => new DOMParser().parseFromString(d, 'application/xhtml+xml')));
      const response = await lastValueFrom(request$);
      const error = response.getElementsByTagName('error').item(0);
      if (error == null) {
        actualId = {
          id: response.getElementsByTagName('steamID64').item(0)!.textContent,
          name: response.getElementsByTagName('steamID').item(0)!.textContent,
        };
        break;
      }
    }

    return actualId;
  }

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
    const response = await lastValueFrom(request$).catch();
    const error = response.getElementsByTagName('error').item(0);
    if (error) throw new Error(error.textContent);

    const entries = response.getElementsByTagName('entries').item(0);
    if (entries == null || entries.firstChild == null) return {} as LeaderboardEntry;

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
    return this.getLeaderboardEntriesMedium(steamId, entries);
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

  async getLeaderboardEntriesMedium(
    steamId: string,
    existingEntries?: WritableSignal<Record<any, any>>,
  ): Promise<Record<string, LeaderboardEntry>> {
    const entryPromises: Promise<Record<string, LeaderboardEntry>>[] = [];
    for (const leaderboardId of Object.values(Leaderboard)) {
      const entryPromise = this.getLeaderboardEntry(leaderboardId, steamId).then((entry) => {
        existingEntries?.set({ ...existingEntries(), [leaderboardId]: entry });
        return { [leaderboardId]: entry };
      });
      entryPromises.push(entryPromise);
      await asyncTimeout(100);
    }

    return Promise.all(entryPromises).then((entries) =>
      entries.reduce((acc, curr) => ({ ...acc, ...curr }), {}),
    );
  }

  async getLeaderboardEntriesFast(
    steamId: string,
    existingEntries?: WritableSignal<Record<any, any>>,
  ): Promise<Record<string, LeaderboardEntry>> {
    return Promise.all(
      Object.values(Leaderboard)
        // .slice(0, 11)
        .map((leaderboardId) =>
          this.getLeaderboardEntry(leaderboardId, steamId).then((entry) => {
            existingEntries?.set({ ...existingEntries(), [leaderboardId]: entry });
            return { [leaderboardId]: entry };
          }),
        ),
    ).then((entires) => entires.reduce((acc, curr) => ({ ...acc, ...curr }), {}));
  }
}
