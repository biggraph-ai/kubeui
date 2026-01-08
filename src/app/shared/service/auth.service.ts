import { BehaviorSubject, Observable } from 'rxjs';
import { delay } from 'rxjs/operators';

export abstract class AuthService {
protected isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
protected usernameSubject = new BehaviorSubject<string>('');

public isAuthenticated$: Observable<boolean> = this.isAuthenticatedSubject.asObservable().pipe(delay(0));
public username$: Observable<string> = this.usernameSubject.asObservable().pipe(delay(0));

// Abstract methods to be implemented by derived classes
  abstract login(id?: string): Promise<void>;
  abstract logout(): Promise<void>;
  abstract isAuthenticated(): Observable<boolean>;
  abstract postLogout(): void;
  abstract getUserName(): Observable<string>;
  abstract getEmail(): Observable<string>;
  abstract getRoles(): Promise<string[]>;
  abstract AccessToken: string;
  abstract handleSessionIdleTimeout(): void;

  // Synchronous access to isAuthenticated
  getIsAuthenticatedSync(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  // Synchronous access to username
  getUsernameSync(): string | undefined {
    return this.usernameSubject.value;
  }

  // Methods to update state
  public setIsAuthenticated(value: boolean): void {
    this.isAuthenticatedSubject.next(value);
  }

  public updateUsername(username: string): void {
    this.usernameSubject.next(username);
  }
}
