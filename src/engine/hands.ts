/**
 * Stan dłoni gracza: kontrolery Quest albo śledzone dłonie.
 * Udostępnia tylko to, czego potrzebuje logika scen: położenie, chwyt i przycisk przerwania.
 */
import { InputComponent, Vector3, type World } from '@iwsdk/core';

export type HandSide = 'left' | 'right';

/** Niestandardowe, ale obecne w przeglądarce Quest wyzwalanie wibracji kontrolera. */
interface PulseActuator {
  pulse?: (strength: number, milliseconds: number) => Promise<unknown>;
}

export class Hand {
  /** Punkt chwytu w układzie świata. */
  readonly position = new Vector3();
  connected = false;
  /** Dłoń zaciśnięta: przycisk chwytu, spust albo zetknięcie palców przy śledzeniu dłoni. */
  holding = false;
  /** Zaciśnięcie zaczęło się w tej klatce. */
  holdStarted = false;
  /** Dłoń trzyma dźwignię albo przedmiot; ustawia to obiekt, który został chwycony. */
  busy = false;
  /** Przycisk B (prawy kontroler) albo Y (lewy) jest wciśnięty. */
  abortPressed = false;
  /** Profil kontrolera zgłoszony przez gogle; pusty dla śledzonej dłoni. */
  profile = '';

  private gamepad: Gamepad | null = null;

  constructor(readonly side: HandSide) {}

  /** Krótka wibracja kontrolera. Bez kontrolera nic nie robi. */
  pulse(strength: number, milliseconds: number): void {
    const actuator = this.gamepad?.hapticActuators?.[0] as PulseActuator | undefined;
    void actuator?.pulse?.(strength, milliseconds)?.catch(() => undefined);
  }

  /** @internal Aktualizacja raz na klatkę. */
  sync(world: World): void {
    const wasHolding = this.holding;
    const controller = world.input.gamepads[this.side];

    if (controller) {
      this.connected = true;
      this.gamepad = controller.gamepad;
      this.profile = controller.inputSource.profiles[0] ?? '';
      world.player.gripSpaces[this.side].getWorldPosition(this.position);
      this.holding =
        controller.getButtonPressed(InputComponent.Squeeze) ||
        controller.getButtonPressed(InputComponent.Trigger);
      this.abortPressed = controller.getButtonPressed(
        this.side === 'right' ? InputComponent.B_Button : InputComponent.Y_Button,
      );
    } else if (world.input.isPrimary('hand', this.side)) {
      this.connected = true;
      this.gamepad = null;
      this.profile = '';
      world.player.indexTipSpaces[this.side].getWorldPosition(this.position);
      this.holding = world.input.xr.getSelectState(this.side).active;
      this.abortPressed = false;
    } else {
      this.connected = false;
      this.gamepad = null;
      this.holding = false;
      this.abortPressed = false;
    }

    this.holdStarted = this.holding && !wasHolding;
    if (!this.holding) {
      this.busy = false;
    }
  }
}

export class Hands {
  readonly left = new Hand('left');
  readonly right = new Hand('right');
  readonly both: readonly Hand[] = [this.left, this.right];

  constructor(private readonly world: World) {}

  update(): void {
    this.left.sync(this.world);
    this.right.sync(this.world);
  }

  /** Wibracja w dłoni, która właśnie naciska (potwierdzenie wyboru promieniem). */
  pulseActive(strength: number, milliseconds: number): void {
    for (const hand of this.both) {
      if (hand.holding) {
        hand.pulse(strength, milliseconds);
      }
    }
  }
}
