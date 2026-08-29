import { inject, Injectable } from '@angular/core';
import { UserRankings } from '../domain/leaderboards-domain';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LeaderboardService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = 'https://pogo-lb-compare-api.vercel.app/api/v1';

  private parseProfileLink(str: string): string | null {
    const re = /steamcommunity\.com\/.*?\/([^\/]*)/;
    const match = re.exec(str);
    if (match != null && match.length > 1) return match[1];
    return str;
  }

  public async getUserRankings(proposedId: string): Promise<UserRankings> {
    const request$ = this.http.get(`${this.API_URL}/times/${this.parseProfileLink(proposedId)}`);
    return lastValueFrom(request$) as Promise<UserRankings>;
  }
}
