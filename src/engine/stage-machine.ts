/**
 * Automat stanów sceny: etapy, przejścia, limity czasu i pomoc czytane z content/scena*.json.
 *
 * Automat nie wie nic o grafice ani o dźwięku. Scena zgłasza mu zdarzenia (`emit`) i postęp
 * gracza (`progress`), a on mówi scenie, kiedy wejść w etap, kiedy pokazać podpowiedź,
 * kiedy powtórzyć polecenie i kiedy dokończyć krok za gracza (03_SCENY.md: gracz nie może
 * utknąć). Ten sam opis przenosi się do innego silnika bez zmian.
 */
import type { SceneData, StageData, StageTransition } from '../types/content';

/** Poziom pomocy: 0 = brak, 1 = podpowiedź wizualna, 2 = lektor powtarza polecenie. */
export type HelpLevel = 0 | 1 | 2;

export interface StageHooks {
  /**
   * Wejście w etap. Scena przestawia to, co trzeba, i wywołuje `ready`, gdy etap może ruszyć
   * (na przykład po rozjaśnieniu obrazu). Do tej chwili zegar etapu stoi.
   */
  enter(stage: StageData, previous: StageData | null, ready: () => void): void;
  /** Zmiana poziomu pomocy w bieżącym etapie. */
  help(level: HelpLevel, stage: StageData): void;
  /** Limit czasu minął, a dane każą scenie pomóc: scena kończy krok i wywołuje `done`. */
  assist(stage: StageData, done: () => void): void;
  /** Cel specjalny, na przykład „@nastepna_scena”. */
  special(target: string): void;
  /** Czy etap może się teraz skończyć, na przykład czy lektor skończył kwestie etapu. */
  canLeave(stage: StageData): boolean;
}

export class StageMachine {
  private readonly stages = new Map<string, StageData>();
  private stage: StageData;
  /** Etap czeka na `ready` od sceny. */
  private entering = false;
  private assisting = false;
  private finished = false;
  /** Przejście, które czeka, aż scena pozwoli wyjść z etapu. */
  private pending: StageTransition | null = null;
  private seconds = 0;
  private idleSeconds = 0;
  private helpLevel: HelpLevel = 0;

  constructor(
    private readonly data: SceneData,
    private readonly hooks: StageHooks,
  ) {
    for (const stage of data.etapy) {
      this.stages.set(stage.id, stage);
    }
    for (const stage of data.etapy) {
      for (const transition of stage.przejscia) {
        if (!transition.do.startsWith('@') && !this.stages.has(transition.do)) {
          throw new Error(`Etap ${stage.id}: przejście do nieznanego etapu „${transition.do}”.`);
        }
      }
    }
    const first = this.stages.get(data.etap_poczatkowy) ?? data.etapy[0];
    if (!first) {
      throw new Error(`Scena ${data.id} nie ma etapów.`);
    }
    this.stage = first;
  }

  /** Bieżący etap. */
  get current(): StageData {
    return this.stage;
  }

  /** Nazwa bieżącego etapu do trybu diagnostycznego. */
  get name(): string {
    return `${this.stage.id} · ${this.stage.nazwa}`;
  }

  /** Sekundy od chwili, w której bieżący etap ruszył. */
  get stageSeconds(): number {
    return this.seconds;
  }

  /** Czy podany etap istnieje w danych sceny. */
  has(id: string): boolean {
    return this.stages.has(id);
  }

  /** Zaczyna scenę od etapu początkowego albo od wskazanego (parametr ?skip=). */
  start(stageId?: string | null): void {
    const stage = (stageId && this.stages.get(stageId)) || this.stage;
    this.finished = false;
    this.enter(stage, null);
  }

  /** Zdarzenie ze sceny. Jeśli bieżący etap ma dla niego przejście, etap się kończy. */
  emit(event: string): void {
    if (this.finished || this.entering || this.pending) {
      return;
    }
    const transition = this.stage.przejscia.find((item) => item.zdarzenie === event);
    if (transition) {
      this.pending = transition;
    }
  }

  /** Gracz zrobił postęp: licznik bezczynności wraca do zera, a podpowiedź znika. */
  progress(): void {
    this.idleSeconds = 0;
    if (this.helpLevel !== 0) {
      this.helpLevel = 0;
      this.hooks.help(0, this.stage);
    }
  }

  update(deltaSeconds: number): void {
    if (this.finished || this.entering || this.assisting) {
      return;
    }
    this.seconds += deltaSeconds;
    this.idleSeconds += deltaSeconds;

    if (!this.pending) {
      const limit = this.stage.przejscia.find(
        (item) => item.po_s !== undefined && this.seconds >= item.po_s,
      );
      if (limit?.pomoc_sceny) {
        this.assisting = true;
        this.hooks.assist(this.stage, () => {
          this.assisting = false;
          this.pending = limit;
        });
        return;
      }
      if (limit) {
        this.pending = limit;
      }
    }

    if (this.pending) {
      if (this.hooks.canLeave(this.stage)) {
        this.follow(this.pending);
      }
      return;
    }

    const { podpowiedz_po_s: hintAfter, powtorka_lektora_po_s: repeatAfter } = this.data.pomoc;
    if (this.helpLevel === 0 && this.idleSeconds >= hintAfter) {
      this.helpLevel = 1;
      this.hooks.help(1, this.stage);
    } else if (this.helpLevel === 1 && this.idleSeconds >= hintAfter + repeatAfter) {
      this.helpLevel = 2;
      this.hooks.help(2, this.stage);
    }
  }

  private follow(transition: StageTransition): void {
    this.pending = null;
    if (transition.do.startsWith('@')) {
      this.finished = true;
      this.hooks.special(transition.do);
      return;
    }
    const next = this.stages.get(transition.do);
    if (next) {
      this.enter(next, this.stage);
    }
  }

  private enter(stage: StageData, previous: StageData | null): void {
    this.stage = stage;
    this.entering = true;
    this.pending = null;
    this.seconds = 0;
    this.idleSeconds = 0;
    this.helpLevel = 0;
    this.hooks.enter(stage, previous, () => {
      if (this.stage === stage) {
        this.entering = false;
      }
    });
  }
}
