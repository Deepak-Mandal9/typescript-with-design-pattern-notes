class Light {
  private on: boolean = false;
  turnOn()  { this.on = true;  console.log('[Light] ON');  }
  turnOff() { this.on = false; console.log('[Light] OFF'); }
}

class Thermostat {
  private temperature: number = 22;
  setTemperature(temp: number) {
    console.log(`[Thermostat] ${this.temperature}°C → ${temp}°C`);
    this.temperature = temp;
  }
  getTemperature(): number { return this.temperature; }
}

class MusicPlayer {
  private playing: boolean = false;
  play()  { this.playing = true;  console.log('[Music] Playing'); }
  pause() { this.playing = false; console.log('[Music] Paused');  }
}

interface Command {
    execute():void;
    undo():void;
}


class TurnOnLightCommand implements Command {
    constructor(private readonly light: Light) {} // ← fixed: injected
    execute(): void {
        this.light.turnOn();
    }
    undo(): void {
        this.light.turnOff();
    }
}

class SetTemperatureCommand implements Command {
    // private thermostat: Thermostat = new Thermostat();
    private previousTemp: number = 0; //for stoing previous temperature
    constructor(
    private readonly thermostat: Thermostat, // ← fixed: injected
    private readonly temp: number,
  ) {}
    execute(): void {
        this.previousTemp = this.thermostat.getTemperature();
        this.thermostat.setTemperature(this.temp)
    }
    undo(): void {
        this.thermostat.setTemperature(this.previousTemp);
    }
    
}

class PlayMusicCommand implements Command {
    constructor(private readonly player: MusicPlayer) {} // ← fixed: injected + typo
    execute(): void {
        this.player.play();
    }
    undo(): void {
        this.player.pause();
    }
}


class SmartHomeController {
    private readonly history: Command[] = [];

    executeCommand(cmd: Command): void{
        cmd.execute();
        this.history.push(cmd); //remember for undo

    }

    undoLast(): void{
        const cmd = this.history.pop(); //take most recent Command
        if(!cmd) {
            console.log('[History] Nothing to undo');
            return; 
        }
        cmd.undo();
    }

    getHistorySize(): number { return this.history.length; }
    getHistory():void{
        console.log(this.history);
    }

}

// ── Devices — created once, shared across commands ────────
const light      = new Light();
const thermostat = new Thermostat();
const player     = new MusicPlayer();
const controller = new SmartHomeController();

controller.executeCommand(new TurnOnLightCommand(light))
controller.executeCommand(new SetTemperatureCommand(thermostat, 40));
controller.undoLast();
controller.executeCommand(new PlayMusicCommand(player));
controller.undoLast();
controller.getHistory();

// ── Execute all three ─────────────────────────────────────
controller.executeCommand(new TurnOnLightCommand(light));
// [Light] ON
controller.executeCommand(new SetTemperatureCommand(thermostat, 26));
// [Thermostat] 22°C → 26°C
controller.executeCommand(new PlayMusicCommand(player));
// [Music] Playing

console.log('--- undoing all three in reverse ---');

controller.undoLast(); // [Music] Paused
controller.undoLast(); // [Thermostat] 26°C → 22°C
controller.undoLast(); // [Light] OFF
controller.undoLast(); // [History] Nothing to undo

console.log('History size:', controller.getHistorySize()); // 0