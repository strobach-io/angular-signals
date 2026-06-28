# Angular Signals — Teilnehmer-Leitfaden

Dieser Leitfaden begleitet dich durch den gesamten Kurs im Selbststudium. Du arbeitest im Ordner `projects/start/` und baust die App Schritt für Schritt auf. Am Ende sollte dein Ergebnis dem `projects/final/`-Projekt entsprechen — dort kannst du jederzeit nachschauen, wenn du nicht weiterkommst.

## Setup

Starte die App mit:

```bash
ng serve start
```

Öffne dann [http://localhost:4200](http://localhost:4200) im Browser. Du siehst zunächst nur den Titel „Filmtickets".

---

## Abschnitt 1 — Das Was und Warum von Signals

Dieser Abschnitt ist rein konzeptionell — du schreibst noch keinen Code. Lies ihn durch, bevor du weitermachst.

### Was ist ein Signal?

Ein **Signal** ist ein Container, der einen Wert hält. Anders als eine normale Variable benachrichtigt ein Signal automatisch alle Stellen, die seinen Wert lesen, sobald er sich ändert.

Stell dir ein Signal als eine Box vor. Du legst einen Wert hinein. Wenn sich der Wert ändert, leuchtet die Box auf — das ist die Benachrichtigung. In Angular ist das Signal die empfohlene Art, Daten und State zu verwalten.

### Warum Signals?

**Das x + y = z-Problem**

Schau dir diesen Code an:

```typescript
let x = 5;
let y = 3;
let z = x + y; // z = 8

x = 10;
// z ist immer noch 8 — es reagiert nicht auf die Änderung
```

`z` aktualisiert sich nicht automatisch, wenn sich `x` ändert. In einer App bedeutet das: Wenn der Benutzer die Ticketanzahl ändert, muss der Gesamtpreis manuell neu berechnet werden. Mit Signals passiert das automatisch:

```typescript
const x = signal(5);
const y = signal(3);
const z = computed(() => x() + y()); // z() → 8

x.set(10);
// z() → 13, automatisch
```

**Bessere Change Detection**

Bisher nutzt Angular Zone.js, das jeden async-Event im Browser überwacht und nach jeder Änderung den gesamten Komponentenbaum prüft. Mit Signals weiß Angular genau, welches Template welches Signal liest — und rendert nur das neu, was sich tatsächlich geändert hat.

**Einfacherer Code**

Ohne Signals: Benutzer ändert Ticketanzahl → Event-Listener reagiert → Methode berechnet Preis → Template wird aktualisiert.  
Mit Signals: Ticketanzahl ist ein Signal, Gesamtpreis ist ein `computed` Signal → alles passiert automatisch.

### Was sollte ein Signal sein?

Zwei Faustregeln:

> **Regel 1:** Wenn sich ein Wert im UI ändern kann → Signal.

> **Regel 2:** Wenn ein Wert reagieren und neu berechnet werden soll, wenn ein anderes Signal sich ändert → Signal.

Für unsere Filmtickets-App bedeutet das:

| Datenpunkt | Signal? | Begründung |
|---|---|---|
| `pageTitle` | Nein | Ändert sich nie |
| Filmliste | Ja | Wird per HTTP geladen |
| `selectedMovie` | Ja | Benutzer kann Auswahl ändern |
| `tickets` | Ja | Benutzer gibt Anzahl ein |
| `total` | Ja | Reagiert auf `selectedMovie` und `tickets` |
| `color` | Ja | Reagiert auf `total` |
| Vorstellungsliste | Ja | Wird reaktiv per HTTP geladen |

### Die Signal-API im Überblick

| API | Was es ist |
|---|---|
| `signal()` | Ein schreibbares reaktives Primitiv |
| `computed()` | Ein abgeleitetes, schreibgeschütztes Signal |
| `linkedSignal()` | Ein schreibbares abgeleitetes Signal |
| `effect()` | Seiteneffekt bei Signal-Änderungen |
| `httpResource()` | HTTP-Request direkt als Signal |

---

## Abschnitt 2 — Signals erstellen und lesen

### Konzept

Ein Signal erstellst du mit `signal(initialWert)`. Den Wert liest du, indem du es **wie eine Funktion aufrufst**: `meinSignal()`. Denke daran: **„Die Box öffnen"** — die `()` repräsentieren das Öffnen der Box, um den aktuellen Wert zu lesen.

```typescript
const count = signal(0);  // erstellen
count();                  // lesen → 0  (Box öffnen)
count.set(5);             // ersetzen → 5
count.update(n => n + 1); // aus aktuellem Wert ableiten → 6
```

**Wann `set()`, wann `update()`?**
- `set()` → wenn du einen konkreten Wert kennst: `tickets.set(1)`
- `update()` → wenn der neue Wert vom aktuellen abhängt: `tickets.update(t => t + 1)`

**Wichtig:** Ein Signal muss **immer** einen Anfangswert haben. `signal()` ohne Argument ist ein Fehler.

**Signal referenzieren vs. Signal lesen:**
- **Referenzieren** (ohne `()`): Two-Way-Binding, `.set()`, `.update()`, `source` in linkedSignal
- **Lesen** (mit `()`): Template-Interpolation, `computed`, `effect`, Berechnungen

### Schritt 1 — Signal zu MovieState hinzufügen

Öffne [projects/start/src/app/movies/movie.state.ts](projects/start/src/app/movies/movie.state.ts) und ersetze den Inhalt:

```typescript
import { Injectable, signal } from '@angular/core';
import { Movie } from './movie';

@Injectable({ providedIn: 'root' })
export class MovieState {
  selectedMovie = signal<Movie | undefined>(undefined);
}
```

**Was passiert hier?**
- `signal<Movie | undefined>(undefined)` — der generische Typ stellt sicher, dass das Signal nur `Movie`-Objekte oder `undefined` enthält
- `undefined` als Anfangswert, weil beim Start noch kein Film ausgewählt ist
- Hover über `selectedMovie` in VS Code → du siehst `WritableSignal<Movie | undefined>`

### Schritt 2 — MovieState injizieren und Signal verwenden

Öffne [projects/start/src/app/movies/movie-selection/movie-selection.ts](projects/start/src/app/movies/movie-selection/movie-selection.ts) und ersetze den Inhalt:

```typescript
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MovieData } from '../movie-data';
import { MovieState } from '../movie.state';

@Component({
  selector: 'app-movie-selection',
  imports: [FormsModule],
  templateUrl: './movie-selection.html',
  styleUrl: './movie-selection.scss',
})
export class MovieSelection {
  pageTitle = 'Filmtickets';
  private readonly movieState = inject(MovieState);

  selectedMovie = this.movieState.selectedMovie;
  movies = MovieData.movies;
}
```

**Was passiert hier?**
- `inject(MovieState)` — Angular stellt eine Instanz des Services bereit
- `selectedMovie = this.movieState.selectedMovie` — das ist eine **Referenz** auf dasselbe Signal, keine Kopie. Wenn diese Komponente das Signal ändert, reagieren alle anderen Stellen, die es lesen.
- `movies = MovieData.movies` — vorerst hartcodierte Daten; in Abschnitt 4 ersetzen wir das durch HTTP

### Schritt 3 — Template aufbauen

Öffne [projects/start/src/app/movies/movie-selection/movie-selection.html](projects/start/src/app/movies/movie-selection/movie-selection.html) und ersetze den Inhalt:

```html
<div class="card">
  <h1 class="title">{{ pageTitle }}</h1>

  <div class="select-wrapper">
    <label class="field-label" for="movieSelect">Film</label>
    <select id="movieSelect" [(ngModel)]="selectedMovie">
      <option value="undefined" selected>-- Film auswählen --</option>
      @for (movie of movies; track movie.id) {
        <option [ngValue]="movie">{{ movie.movieName }}</option>
      }
    </select>
  </div>

  @if (selectedMovie()) {
    <div class="movie-info">
      <p class="movie-name">{{ selectedMovie()?.movieName }}</p>
      <span class="genre-badge">{{ selectedMovie()?.genre }}</span>
      <p class="description">{{ selectedMovie()?.description }}</p>
    </div>
  }
</div>
```

**Was passiert hier?**
- `[(ngModel)]="selectedMovie"` — Two-Way-Binding mit dem Signal. Angular liest es mit `selectedMovie()` und schreibt mit `selectedMovie.set(value)`, wenn der Benutzer auswählt. Hier referenzieren wir das Signal (keine `()`)
- `@for (movie of movies; track movie.id)` — Angulars neue Control-Flow-Syntax. `movies` ist ein normales Array (kein Signal), deshalb keine `()`
- `selectedMovie()` in der `@if`-Bedingung — hier **öffnen wir die Box** und lesen den Wert. Angular registriert diese Abhängigkeit und rendert den Block neu, wenn sich das Signal ändert
- `?.movieName` — der Safe Navigation Operator. Verhindert einen Fehler, wenn `selectedMovie()` noch `undefined` ist

### ✅ Selbstcheck nach Abschnitt 2

Im Browser:
- Dropdown zeigt alle 5 Filme
- Film auswählen → Info-Panel erscheint sofort darunter
- Anderen Film wählen → Panel aktualisiert sich ohne Seiten-Reload
- DevTools Console: keine Fehler

---

## Abschnitt 3 — computed() und linkedSignal()

### computed()

`computed()` erzeugt ein **schreibgeschütztes** Signal, dessen Wert automatisch neu berechnet wird, wenn sich seine Abhängigkeiten ändern.

```typescript
const price = signal(13.5);
const tickets = signal(2);
const total = computed(() => price() * tickets());
// total() → 27
// tickets auf 3 setzen → total() automatisch → 40.5
```

Eigenschaften:
- **Lazy** — die Berechnung läuft nur, wenn der Wert gelesen wird
- **Memoized** — das Ergebnis wird gecacht; ohne Signal-Änderung wird die Funktion nicht erneut ausgeführt
- **Schreibgeschützt** — `.set()` ist nicht erlaubt (Hover über `total` → Typ ist `Signal<number>`, nicht `WritableSignal`)

### linkedSignal()

`linkedSignal()` ist wie `computed()`, aber **schreibbar**. Es setzt sich zurück, wenn sich ein Quell-Signal ändert — kann aber zwischen den Resets auch unabhängig geschrieben werden.

In unserer App sollen Tickets bei jedem Filmwechsel auf 1 zurückgesetzt werden, aber der Benutzer soll die Anzahl frei ändern können:

```typescript
tickets = linkedSignal({
  source: this.selectedMovie,       // Signal referenzieren (keine ())
  computation: (_selectedMovie) => 1, // immer 1 zurückgeben bei Filmwechsel
});
// Film A → tickets = 1
// + klicken → tickets = 2
// Film B → tickets = 1 (reset)
```

### effect()

`effect()` führt Code aus, wenn sich seine Abhängigkeiten ändern. Ideal zum Debuggen:

```typescript
ticketsEffect = effect(() => console.log('Tickets:', this.tickets()));
```

**Wichtig:** Ein Effect wird **geplant** ausgeführt, nicht sofort. Er wartet, bis der aktuelle JavaScript-Zyklus abgeschlossen ist, und liest dann den aktuellen Signal-Wert.

### computed() vs. linkedSignal() — Wann was?

| | `computed()` | `linkedSignal()` |
|---|---|---|
| Schreibbar? | Nein | Ja |
| Verwendung | Berechnungen, UI-Änderungen | Wenn Wert zurückgesetzt werden soll UND schreibbar bleiben muss |
| Beispiele | `total`, `color`, `errorMessage` | `tickets` (reset bei Filmwechsel, per Klick änderbar) |

### Schritt 4 — tickets, total, color und Methoden hinzufügen

Öffne [projects/start/src/app/movies/movie-selection/movie-selection.ts](projects/start/src/app/movies/movie-selection/movie-selection.ts) und ersetze den Inhalt:

```typescript
import { Component, computed, effect, inject, linkedSignal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieData } from '../movie-data';
import { MovieState } from '../movie.state';

@Component({
  selector: 'app-movie-selection',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './movie-selection.html',
  styleUrl: './movie-selection.scss',
})
export class MovieSelection {
  pageTitle = 'Filmtickets';
  private readonly movieState = inject(MovieState);

  selectedMovie = this.movieState.selectedMovie;
  movies = MovieData.movies;

  tickets = linkedSignal({
    source: this.selectedMovie,
    computation: (_m) => 1,
  });

  total = computed(() => (this.selectedMovie()?.price ?? 0) * this.tickets());
  color = computed(() => (this.total() > 50 ? 'green' : 'blue'));

  onDecrease() {
    this.tickets.update((t) => (t <= 1 ? 1 : t - 1));
  }

  onIncrease() {
    this.tickets.update((t) => t + 1);
  }

  ticketsEffect = effect(() => console.log('Tickets:', this.tickets()));
}
```

**Was passiert hier?**
- `selectedMovie()?.price ?? 0` — Safe Navigation (`?.`) + Nullish Coalescing (`??`): wenn kein Film ausgewählt, wird 0 verwendet
- `t <= 1 ? 1 : t - 1` — Ternary Operator: Minimum ist 1, kein negativer Wert möglich
- `CurrencyPipe` im `imports`-Array — nötig, um `| currency: 'EUR'` im Template nutzen zu können

### Schritt 5 — Template um Buchungs-UI erweitern

Ersetze [projects/start/src/app/movies/movie-selection/movie-selection.html](projects/start/src/app/movies/movie-selection/movie-selection.html) vollständig:

```html
<div class="card">
  <h1 class="title">{{ pageTitle }}</h1>

  <div class="select-wrapper">
    <label class="field-label" for="movieSelect">Film</label>
    <select id="movieSelect" [(ngModel)]="selectedMovie">
      <option value="undefined" selected>-- Film auswählen --</option>
      @for (movie of movies; track movie.id) {
        <option [ngValue]="movie">{{ movie.movieName }}</option>
      }
    </select>
  </div>

  @if (selectedMovie()) {
    <div class="movie-info">
      <p class="movie-name">{{ selectedMovie()?.movieName }}</p>
      <span class="genre-badge">{{ selectedMovie()?.genre }}</span>
      <p class="description">{{ selectedMovie()?.description }}</p>
    </div>

    <div class="booking-row">
      <div class="booking-field">
        <span class="field-label">Ticketpreis</span>
        <span class="field-value">{{ selectedMovie()?.price | currency: 'EUR' }}</span>
      </div>
      <div class="booking-field">
        <label class="field-label" for="tickets">Tickets</label>
        <div class="counter">
          <button class="counter-btn" (click)="onDecrease()">−</button>
          <input class="counter-input" id="tickets" type="number" [(ngModel)]="tickets" />
          <button class="counter-btn" (click)="onIncrease()">+</button>
        </div>
      </div>
    </div>

    <div class="total-row">
      <span class="total-label">Gesamt</span>
      <span class="total-value" [style.color]="color()">{{ total() | currency: 'EUR' }}</span>
    </div>
  }
</div>
```

### ✅ Selbstcheck nach Abschnitt 3

Im Browser:
- Film auswählen → Ticketpreis, Zähler und Gesamtpreis erscheinen
- `+` mehrmals klicken → Gesamtpreis steigt live
- Gesamtpreis über 50 € → Farbe wechselt zu **grün** (Iron Man: €13,50 × 4 = €54)
- Anderen Film auswählen → Tickets **springen zurück auf 1**
- DevTools Console: bei jedem Klick und Filmwechsel wird „Tickets: N" geloggt

Hast du dich gefragt, warum kein Event-Listener nötig war, damit die Farbe wechselt? `color` hängt von `total` ab, `total` hängt von `tickets` und `selectedMovie` ab. Angular baut diesen Abhängigkeitsgraphen automatisch auf.

---

## Abschnitt 4 — Daten in ein Signal laden

### Observable vs. httpResource()

Vor Angular 19 war das Laden von Daten in ein Signal aufwendig:

```typescript
// Alt: manuelles Subscribe
this.http.get<Movie[]>(url).subscribe(movies => {
  this.moviesSignal.set(movies); // manuell ins Signal schreiben
});
// Und nicht vergessen: unsubscribe!
```

Mit `httpResource()` entfällt das komplett:

```typescript
moviesResource = httpResource<Movie[]>(() => this.moviesUrl, { defaultValue: [] });
```

Kein `subscribe`, kein `unsubscribe`, kein manuelles Setzen. Die HTTP-Antwort landet automatisch im Signal.

`httpResource` liefert ein ResourceRef-Objekt mit diesen Signal-Eigenschaften:

| Eigenschaft | Typ | Bedeutung |
|---|---|---|
| `.value` | `Signal<T>` | Die Antwortdaten |
| `.isLoading` | `Signal<boolean>` | `true` während der Request läuft |
| `.error` | `Signal<Error \| undefined>` | Fehlerobjekt bei Fehler |
| `.reload()` | Methode | Request erneut ausführen |

**Wo soll die Resource deklariert werden?**
- **Im Service** → wenn mehrere Komponenten die Daten brauchen oder sie für die gesamte App-Laufzeit erhalten bleiben sollen
- **In der Komponente** → wenn nur diese Komponente die Daten braucht und sie beim Wegnavigieren verworfen werden sollen

Wir nutzen den Service-Ansatz: Die Filmliste bleibt für die gesamte App-Laufzeit erhalten.

Die App ist bereits mit `InMemoryWebApiModule` eingerichtet (in `app.config.ts`). Es fängt HTTP-Requests an `api/movies` und `api/showtimes` ab und gibt die hartcodierten Daten zurück — du brauchst keinen echten Backend-Server.

### Schritt 6 — httpResource zu MovieState hinzufügen

Öffne [projects/start/src/app/movies/movie.state.ts](projects/start/src/app/movies/movie.state.ts) und ersetze den Inhalt:

```typescript
import { httpResource } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Movie } from './movie';

@Injectable({ providedIn: 'root' })
export class MovieState {
  private readonly moviesUrl = 'api/movies';

  selectedMovie = signal<Movie | undefined>(undefined);

  moviesResource = httpResource<Movie[]>(
    () => this.moviesUrl,
    { defaultValue: [] },
  );
}
```

**Was passiert hier?**
- `httpResource` wird aus `@angular/common/http` importiert, nicht aus `@angular/core`
- Ohne `defaultValue: []` wäre der Typ `HttpResourceRef<Movie[] | undefined>` — mit Default wird `undefined` vermieden
- Die URL ist eine **Funktion** `() => this.moviesUrl` — das ist wichtig für Abschnitt 5
- Beim Service-Start wird der Request sofort ausgeführt

### Schritt 7 — Resource in MovieSelection verdrahten

Öffne [projects/start/src/app/movies/movie-selection/movie-selection.ts](projects/start/src/app/movies/movie-selection/movie-selection.ts) und ersetze den Inhalt:

```typescript
import { CurrencyPipe } from '@angular/common';
import { Component, computed, effect, inject, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MovieState } from '../movie.state';

@Component({
  selector: 'app-movie-selection',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './movie-selection.html',
  styleUrl: './movie-selection.scss',
})
export class MovieSelection {
  pageTitle = 'Filmtickets';
  private readonly movieState = inject(MovieState);

  selectedMovie = this.movieState.selectedMovie;
  tickets = linkedSignal({ source: this.selectedMovie, computation: (_m) => 1 });

  movies = this.movieState.moviesResource.value;      // Signal<Movie[]>
  isLoading = this.movieState.moviesResource.isLoading;
  error = this.movieState.moviesResource.error;
  errorMessage = computed(() => (this.error() ? this.error()?.message : ''));

  total = computed(() => (this.selectedMovie()?.price ?? 0) * this.tickets());
  color = computed(() => (this.total() > 50 ? 'green' : 'blue'));

  onDecrease() {
    this.tickets.update((t) => (t <= 1 ? 1 : t - 1));
  }
  onIncrease() {
    this.tickets.update((t) => t + 1);
  }

  ticketsEffect = effect(() => console.log('Tickets:', this.tickets()));
}
```

**Was hat sich geändert?**
- `movies = this.movieState.moviesResource.value` — jetzt ein `Signal<Movie[]>` statt einem Array. Im Template wird `movies()` mit Klammern benötigt.
- `isLoading`, `error`, `errorMessage` — drei neue Properties für die UI-Zustände
- Der Import von `MovieData` fällt weg — die Daten kommen jetzt per HTTP

### Schritt 8 — Template mit Lade- und Fehlerzuständen aktualisieren

Ersetze [projects/start/src/app/movies/movie-selection/movie-selection.html](projects/start/src/app/movies/movie-selection/movie-selection.html):

```html
<div class="card">
  <h1 class="title">{{ pageTitle }}</h1>

  @if (isLoading()) {
    <p class="status-text">Filme werden geladen…</p>
  } @else if (errorMessage()) {
    <p class="error-text">Ein Fehler ist aufgetreten: {{ errorMessage() }}</p>
  } @else {
    <div class="select-wrapper">
      <label class="field-label" for="movieSelect">Film</label>
      <select id="movieSelect" [(ngModel)]="selectedMovie">
        <option value="undefined" selected>-- Film auswählen --</option>
        @for (movie of movies(); track movie.id) {
          <option [ngValue]="movie">{{ movie.movieName }}</option>
        }
      </select>
    </div>

    @if (selectedMovie()) {
      <div class="movie-info">
        <p class="movie-name">{{ selectedMovie()?.movieName }}</p>
        <span class="genre-badge">{{ selectedMovie()?.genre }}</span>
        <p class="description">{{ selectedMovie()?.description }}</p>
      </div>

      <div class="booking-row">
        <div class="booking-field">
          <span class="field-label">Ticketpreis</span>
          <span class="field-value">{{ selectedMovie()?.price | currency: 'EUR' }}</span>
        </div>
        <div class="booking-field">
          <label class="field-label" for="tickets">Tickets</label>
          <div class="counter">
            <button class="counter-btn" (click)="onDecrease()">−</button>
            <input class="counter-input" id="tickets" type="number" [(ngModel)]="tickets" />
            <button class="counter-btn" (click)="onIncrease()">+</button>
          </div>
        </div>
      </div>

      <div class="total-row">
        <span class="total-label">Gesamt</span>
        <span class="total-value" [style.color]="color()">{{ total() | currency: 'EUR' }}</span>
      </div>
    }
  }
</div>
```

**Was hat sich geändert?**
- `movies()` — jetzt mit `()`, weil es ein Signal ist
- Drei Zustände: `isLoading` → `errorMessage` → Inhalt. Alle aus Signals, kein `async`-Pipe nötig.

### ✅ Selbstcheck nach Abschnitt 4

Im Browser:
- Beim Laden kurz „Filme werden geladen…" (kann sehr schnell gehen mit In-Memory-API)
- Filme erscheinen im Dropdown — gleiche Daten wie vorher, aber jetzt per HTTP geladen
- Gesamtes Buchungsverhalten aus Abschnitt 3 funktioniert weiterhin

**Fehlerfall testen:** Ändere in `movie.state.ts` die URL vorübergehend zu `'api/filmex'`. Du siehst die Fehlermeldung. Danach zurück auf `'api/movies'`.

---

## Abschnitt 5 — Daten reaktiv laden

### Das Konzept

In Abschnitt 4 gibt die URL-Funktion immer denselben String zurück. Aber die URL-Funktion läuft **reaktiv** — wenn sie ein Signal liest, führt Angular sie bei jeder Signal-Änderung erneut aus und stellt den HTTP-Request automatisch neu aus.

```typescript
showtimesResource = httpResource<Showtime[]>(
  () => {
    const m = this.movieState.selectedMovie(); // ← Abhängigkeit!
    if (m) {
      return `api/showtimes?movieId=^${m.id}$`;
    } else {
      return undefined; // ← kein Request, wenn kein Film ausgewählt
    }
  },
  { defaultValue: [] }
);
```

**Ablauf:**
1. Kein Film → URL-Funktion gibt `undefined` → kein Request
2. Iron Man ausgewählt → `selectedMovie()` ändert sich → URL-Funktion läuft erneut → Request feuert → Vorstellungsliste aktualisiert sich
3. Endgame ausgewählt → gleicher Ablauf mit neuer URL

Kein `switchMap`. Kein `BehaviorSubject`. Kein `takeUntil`. Die Signal-Reaktivität koordiniert alles.

> Das `^` und `$` in der URL sind reguläre Ausdrucks-Syntax für die In-Memory-API, damit Film-ID `1` nicht auch `10` oder `21` trifft.

### Schritt 9 — ShowtimeState implementieren

Öffne [projects/start/src/app/showtimes/showtime.state.ts](projects/start/src/app/showtimes/showtime.state.ts) und ersetze den Inhalt:

```typescript
import { httpResource } from '@angular/common/http';
import { effect, inject, Injectable } from '@angular/core';
import { MovieState } from '../movies/movie.state';
import { Showtime } from './showtime';

@Injectable({ providedIn: 'root' })
export class ShowtimeState {
  private readonly showtimesUrl = 'api/showtimes';
  private readonly movieState = inject(MovieState);

  showtimesResource = httpResource<Showtime[]>(
    () => {
      const m = this.movieState.selectedMovie();
      if (m) {
        return `${this.showtimesUrl}?movieId=^${m.id}$`;
      } else {
        return undefined;
      }
    },
    { defaultValue: [] },
  );

  eff = effect(() =>
    console.log('Showtimes werden geladen:', this.showtimesResource.isLoading()),
  );
}
```

**Was passiert hier?**
- Die URL-Funktion liest `this.movieState.selectedMovie()` — damit entsteht die reaktive Verknüpfung
- `return undefined` → `httpResource` überspringt den Request. Öffne die Console nach dem Speichern: ohne Filmauswahl kein „loading: true"
- `effect()` zum Loggen — so kannst du sehen, wann Requests ausgeführt werden

### Schritt 10 — ShowtimeList implementieren

Öffne [projects/start/src/app/showtimes/showtime-list/showtime-list.ts](projects/start/src/app/showtimes/showtime-list/showtime-list.ts) und ersetze den Inhalt:

```typescript
import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ShowtimeState } from '../showtime.state';

@Component({
  selector: 'app-showtime-list',
  imports: [DatePipe],
  templateUrl: './showtime-list.html',
  styleUrl: './showtime-list.scss',
})
export class ShowtimeList {
  private readonly showtimeState = inject(ShowtimeState);

  showtimes = this.showtimeState.showtimesResource.value;
  isLoading = this.showtimeState.showtimesResource.isLoading;
}
```

### Schritt 11 — ShowtimeList-Template implementieren

Öffne [projects/start/src/app/showtimes/showtime-list/showtime-list.html](projects/start/src/app/showtimes/showtime-list/showtime-list.html) und ersetze den Inhalt:

```html
<div class="container">
  @if (showtimes().length) {
    <p class="section-label">Verfügbare Vorstellungen</p>
    <table>
      <thead>
        <tr>
          <th>Kino</th>
          <th>Datum</th>
          <th>Uhrzeit</th>
        </tr>
      </thead>
      <tbody>
        @for (showtime of showtimes(); track showtime.id) {
          <tr>
            <td>{{ showtime.theater }}</td>
            <td>{{ showtime.date | date: 'mediumDate' }}</td>
            <td><span class="time-chip">{{ showtime.time }}</span></td>
          </tr>
        }
      </tbody>
    </table>
  } @else if (!isLoading()) {
    <p class="empty-text">Keine Vorstellungen für den ausgewählten Film gefunden</p>
  }
</div>
```

### Schritt 12 — ShowtimeList in MovieSelection einbinden

Öffne [projects/start/src/app/movies/movie-selection/movie-selection.ts](projects/start/src/app/movies/movie-selection/movie-selection.ts) und ergänze `ShowtimeList` im Import:

```typescript
import { ShowtimeList } from '../../showtimes/showtime-list/showtime-list';

@Component({
  selector: 'app-movie-selection',
  imports: [FormsModule, CurrencyPipe, ShowtimeList], // ← ShowtimeList ergänzen
  ...
})
```

Öffne dann [projects/start/src/app/movies/movie-selection/movie-selection.html](projects/start/src/app/movies/movie-selection/movie-selection.html) und füge `<app-showtime-list />` nach dem `total-row`-Div ein (noch innerhalb des `@if (selectedMovie())`-Blocks):

```html
      <div class="total-row">
        <span class="total-label">Gesamt</span>
        <span class="total-value" [style.color]="color()">{{ total() | currency: 'EUR' }}</span>
      </div>

      <app-showtime-list />
```

### ✅ Selbstcheck nach Abschnitt 5

Im Browser:
1. App öffnen → Console: **kein** „loading: true" — ohne Filmauswahl kein Request
2. **Iron Man** auswählen → Console: „loading: true" dann „loading: false" → Vorstellungstabelle erscheint
3. **Avengers: Endgame** auswählen → Tabelle aktualisiert sich automatisch mit anderen Vorstellungen
4. Tickets ändern → Tabelle bleibt, Gesamtpreis ändert sich
5. Anderen Film wählen → Tickets reset auf 1

Wie viele Zeilen RxJS hast du geschrieben? Null. Kein `switchMap`, kein `BehaviorSubject`, kein `async`-Pipe.

---

## Bonus-Abschnitt 6 — Input und Output Signals

> Dieser Abschnitt ist optionaler Zusatz-Content. Die Kernkonzepte des Kurses sind in den Abschnitten 1–5 vollständig. Mach weiter, wenn du noch Zeit und Motivation hast.

### Warum Input und Output Signals?

Bisher injiziert `ShowtimeList` den `ShowtimeState` selbst — sie ist eine „smart" Component. In der Praxis will man oft **präsentative Components**, die nichts von Services wissen und stattdessen:
- Daten per `input()` vom Parent empfangen
- Ereignisse per `output()` nach oben melden

Das macht Components wiederverwendbar und leichter testbar.

### input()

`input()` deklariert einen Signal-Input. Er ist **read-only** — nur der Parent kann ihn schreiben.

```typescript
import { Component, input } from '@angular/core';

export class ShowtimeList {
  showtimes = input<Showtime[]>([]);    // mit Default-Wert
  isLoading = input<boolean>(false);
  // oder: input.required<Showtime[]>() — kein Default, Parent muss immer liefern
}
```

`input()` ist ein Signal — `showtimes()` liest den Wert, Angular trackt die Abhängigkeit.

Der Parent muss die Daten hereinreichen:

```typescript
// In MovieSelection — ShowtimeState selbst injizieren
private readonly showtimeState = inject(ShowtimeState);
showtimes = this.showtimeState.showtimesResource.value;
showtimesLoading = this.showtimeState.showtimesResource.isLoading;
```

```html
<!-- In movie-selection.html -->
<app-showtime-list
  [showtimes]="showtimes()"
  [isLoading]="showtimesLoading()"
/>
```

> Im Template-Binding lesen wir das Signal mit `()` — der Input empfängt den Wert, nicht das Signal selbst. Innerhalb von `ShowtimeList` ist `showtimes` trotzdem ein Signal.

### output()

`output()` deklariert ein typisiertes Ereignis — ersetzt `@Output()` + `EventEmitter`:

```typescript
import { Component, input, output } from '@angular/core';

export class ShowtimeList {
  showtimes = input<Showtime[]>([]);
  isLoading = input<boolean>(false);

  showtimeSelected = output<Showtime>();

  onSelect(showtime: Showtime) {
    this.showtimeSelected.emit(showtime);
  }
}
```

Click-Handler in der ShowtimeList-Template:

```html
@for (showtime of showtimes(); track showtime.id) {
  <tr (click)="onSelect(showtime)" style="cursor: pointer">
    <td>{{ showtime.theater }}</td>
    <td>{{ showtime.date | date: 'mediumDate' }}</td>
    <td><span class="time-chip">{{ showtime.time }}</span></td>
  </tr>
}
```

Im Parent — Event abfangen und in ein Signal schreiben:

```typescript
selectedShowtime = signal<Showtime | undefined>(undefined);

onShowtimeSelected(showtime: Showtime) {
  this.selectedShowtime.set(showtime);
}
```

```html
<app-showtime-list
  [showtimes]="showtimes()"
  [isLoading]="showtimesLoading()"
  (showtimeSelected)="onShowtimeSelected($event)"
/>

@if (selectedShowtime()) {
  <div class="confirmation">
    <p class="confirmation-label">Gewählte Vorstellung</p>
    <div class="confirmation-row">
      <div class="booking-field">
        <span class="field-label">Kino</span>
        <span class="field-value">{{ selectedShowtime()?.theater }}</span>
      </div>
      <div class="booking-field">
        <span class="field-label">Datum</span>
        <span class="field-value">{{ selectedShowtime()?.date | date: 'mediumDate' }}</span>
      </div>
      <div class="booking-field">
        <span class="field-label">Uhrzeit</span>
        <span class="field-value">{{ selectedShowtime()?.time }}</span>
      </div>
    </div>
  </div>
}
```

### model() — Two-Way-Binding in einer Kind-Component

`model()` kombiniert `input()` und `output()` für Two-Way-Binding. Lagere den Ticket-Zähler in eine eigene `TicketCounter`-Component aus:

```typescript
import { Component, model } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ticket-counter',
  imports: [FormsModule],
  template: `
    <div class="counter">
      <button class="counter-btn" (click)="onDecrease()">−</button>
      <input class="counter-input" type="number" [(ngModel)]="tickets" />
      <button class="counter-btn" (click)="onIncrease()">+</button>
    </div>
  `,
})
export class TicketCounter {
  tickets = model<number>(1);

  onDecrease() { this.tickets.update(t => t <= 1 ? 1 : t - 1); }
  onIncrease() { this.tickets.update(t => t + 1); }
}
```

Im Parent per `[()]`-Syntax binden:

```html
<app-ticket-counter [(tickets)]="tickets" />
```

`model()` erzeugt intern ein `input()` und ein `output()` namens `ticketsChange`. Jedes `.update()` in `TicketCounter` emittiert automatisch das Change-Event an den Parent — kein manuelles `emit()` nötig.

**Die drei auf einen Blick:**

| API | Richtung | Wann verwenden |
|---|---|---|
| `input()` | Parent → Kind | Kind zeigt Daten an, ändert sie nicht |
| `output()` | Kind → Parent | Kind meldet Ereignisse, Parent reagiert |
| `model()` | Beide Richtungen | Kind liest und schreibt denselben Wert |

---

## Bonus-Abschnitt 7 — Signal Forms

> Dieser Abschnitt ist optionaler Zusatz-Content. Verfügbar ab Angular 21.

### Was sind Signal Forms?

Signal Forms kombinieren typsicheres Modell, deklarative Validierung und Signal-Reaktivität — ohne `FormGroup`, ohne `FormControl`, ohne `.valueChanges.subscribe()`.

Das Modell ist ein **normales `signal()`**. Das Form-Objekt wird per `form()` daraus abgeleitet. Alle Zustandseigenschaften (`touched`, `invalid`, `errors`) sind Signals.

```
signal(Modell)  ──▶  form()  ──▶  [formField]-Direktive im Template
       ▲                                    │
       └────────────── Two-Way synchron ────┘
```

> Signal Forms befinden sich in `@angular/forms/signals` — einem Unter-Paket von `@angular/forms`. Ab Angular 21+ verfügbar.

### Das Kern-API

| API | Was es tut |
|---|---|
| `form(model, schema?)` | Erzeugt das Form-Objekt aus einem Signal |
| `[formField]="form.feld"` | Bindet ein HTML-Input an ein Feld |
| `required(path, opts)` | Pflichtfeld-Validator |
| `email(path, opts)` | E-Mail-Format-Validator |
| `minLength / maxLength` | Längen-Validatoren |
| `validate(path, fn)` | Eigener synchroner Validator |
| `submit(form, { action })` | Formular absenden |
| `field().touched()` | Signal: Feld wurde fokussiert und verlassen |
| `field().invalid()` | Signal: Feld hat Fehler |
| `field().errors()` | Signal: Array der Fehlermeldungen |
| `form().invalid()` | Signal: gesamtes Formular ungültig |

### Beispiel: Buchungsbestätigung

Eine einfache Buchungsbestätigung, bei der der Benutzer Name und E-Mail eingibt.

**Komponente:**

```typescript
import { Component, signal } from '@angular/core';
import { email, form, FormField, required, submit } from '@angular/forms/signals';

interface BookingData {
  name: string;
  email: string;
}

@Component({
  selector: 'app-booking-form',
  imports: [FormField],
  templateUrl: './booking-form.html',
})
export class BookingForm {
  bookingModel = signal<BookingData>({ name: '', email: '' });

  bookingForm = form(this.bookingModel, (path) => {
    required(path.name,  { message: 'Name ist erforderlich' });
    required(path.email, { message: 'E-Mail ist erforderlich' });
    email(path.email,    { message: 'Bitte eine gültige E-Mail eingeben' });
  });

  onSubmit(event: Event) {
    event.preventDefault();
    submit(this.bookingForm, {
      action: async () => {
        const data = this.bookingModel();
        console.log('Buchung:', data.name, data.email);
      },
    });
  }
}
```

**Template:**

```html
<form (submit)="onSubmit($event)">

  <div>
    <label>Name
      <input type="text" [formField]="bookingForm.name" />
    </label>
    @if (bookingForm.name().touched() && bookingForm.name().invalid()) {
      @for (error of bookingForm.name().errors(); track error) {
        <p class="error-text">{{ error.message }}</p>
      }
    }
  </div>

  <div>
    <label>E-Mail
      <input type="email" [formField]="bookingForm.email" />
    </label>
    @if (bookingForm.email().touched() && bookingForm.email().invalid()) {
      @for (error of bookingForm.email().errors(); track error) {
        <p class="error-text">{{ error.message }}</p>
      }
    }
  </div>

  <button type="submit" [disabled]="bookingForm().invalid()">
    Buchung bestätigen
  </button>

</form>
```

**Wichtige Punkte:**
- `[formField]="bookingForm.name"` übernimmt Two-Way-Binding, Touch-Tracking und Fehler-Aggregation automatisch — kein `ngModel`, kein `formControlName`
- Fehler werden nur angezeigt, wenn `touched()` true ist — kein Fehler beim initialen Laden
- Reset ist so einfach wie `this.bookingModel.set({ name: '', email: '' })`

**Eigener Validator:**

```typescript
bookingForm = form(this.bookingModel, (path) => {
  required(path.name,  { message: 'Name ist erforderlich' });
  required(path.email, { message: 'E-Mail ist erforderlich' });
  email(path.email,    { message: 'Bitte eine gültige E-Mail eingeben' });

  validate(path.email, ({ value }) => {
    if (value().toLowerCase().startsWith('test')) {
      return { kind: 'noTest', message: 'Keine Test-E-Mails erlaubt' };
    }
    return null; // null = kein Fehler
  });
});
```

### ✅ Selbstcheck Bonus-Abschnitt 7

1. Formular öffnen → Button ist **deaktiviert**
2. Name-Feld anklicken und sofort verlassen → Fehlermeldung erscheint
3. Gültigen Namen eingeben → Fehler verschwindet
4. Ungültige E-Mail eingeben → Fehlermeldung
5. Alle Felder korrekt ausfüllen → Button wird **aktiv**
6. Abschicken → Console zeigt die Buchungsdaten

---

## Zusammenfassung

Du hast die vollständige Filmtickets-App mit Angular Signals gebaut. Hier die Kernaussagen:

**Was sollte ein Signal sein?**
- Jeder Wert im UI, der sich ändern kann
- Jeder Wert, der auf andere Signals reagieren soll
- **Nicht:** Konstanten, lokale Flags, Events, async-Operationen an sich

**Die Signal-Familie:**

| API | Wann verwenden |
|---|---|
| `signal()` | Schreibbarer State — lesen mit `()`, schreiben mit `.set()` / `.update()` |
| `computed()` | Read-only abgeleiteter Wert — Berechnungen, UI-Änderungen |
| `linkedSignal()` | Schreibbar und reaktiv — wenn ein Wert zurückgesetzt werden, aber auch direkt beschreibbar sein soll |
| `httpResource()` | HTTP GET als Signal — URL-Funktion läuft reaktiv, `undefined` verhindert den Request |
| `effect()` | Seiteneffekte bei Signal-Änderungen — sparsam einsetzen, bevorzugt `computed` oder Template-Bindings |
| `input()` / `output()` / `model()` | Component-Kommunikation — ersetzt `@Input()` / `@Output()` |

**Die eine Regel:** Ein Signal in einem reaktiven Kontext lesen (`template`, `computed`, `effect`, `httpResource` URL-Funktion) erzeugt eine getrackte Abhängigkeit. Das ist das gesamte Modell.
