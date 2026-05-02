/**
 * Command in one line:
 * wrap a request as an object so you can queue it, log it, undo it,
 * or retry it -- without the caller knowing how it's executed.
 * 
 * Real-world analogy: A resturant order slip. The water doesn't cook --
 * they write the order on a slip and hand it to the kitchen. The slip is the command.
 * It can be queued, cancelled, or re-ordered without the waiter knowing how the
 * kitchen works.
 */


/**
 * The four moving parts of command pattern
 * 
// ─────────────────────────────────────────────────────────
//  Part          │ Role
// ─────────────────────────────────────────────────────────
//  Command       │ interface — execute() + undo()
//  ConcreteCmd   │ knows HOW to do one operation + how to reverse it
//  Receiver      │ the object being operated on (TextDocument)
//  Invoker       │ stores history, calls execute/undo (EditorHistory)
// ─────────────────────────────────────────────────────────
//
//  Caller → Invoker.executeCommand(cmd)
//               ↓
//           cmd.execute()    ← ConcreteCommand does the work
//           history.push(cmd)← Invoker remembers it
//
//  Caller → Invoker.undoLast()
//               ↓
//           cmd = history.pop()
//           cmd.undo()       ← ConcreteCommand reverses the work
//
// Key insight: the ConcreteCommand stores everything needed
// to BOTH execute AND reverse the operation.
// For InsertText: stores the text inserted + position.
// For undo: removes exactly what was inserted, from exactly where.
    
 */


// --- 1. Command interface - the contract ----

interface Command {
    execute(): void;
    undo(): void;
}

// --- 2. Receiver - the object being operated on -----
class TextDocument {
    private content: string = "";
    getContent(): string {
        return this.content;
    }
    setContent(text: string): void {
        this.content = text;
    }
}


// --- 3. Concrete commands - each knows execute + undo ----

class InsertTextCommand implements Command {
    constructor(
        private readonly doc: TextDocument,
        private readonly text: string,
        private readonly position: number,
    ){}

    execute(): void {
        const current = this.doc.getContent();
        const updated = current.slice(0, this.position) + this.text + current.slice(this.position);
        this.doc.setContent(updated);
        console.log(`[Insert] "${this.text}" at pos ${this.position} -> "${updated}`);
    }

    undo(): void {
        const current = this.doc.getContent();
        //Remove exactly what was inserted
        const restored = 
            current.slice(0,this.position) + current.slice(this.position + this.text.length);
        console.log(`[Undo Insert] removed "${this.text}" -> "${restored}"`);
    }

}


class DeleteTextCommand implements Command {
  private deletedText: string = ''; // stored for undo

  constructor(
    private readonly doc:      TextDocument,
    private readonly position: number,
    private readonly length:   number,
  ) {}

  execute(): void {
    const current = this.doc.getContent();
    this.deletedText = current.slice(this.position, this.position + this.length);
    const updated = current.slice(0, this.position) + current.slice(this.position + this.length);
    this.doc.setContent(updated);
    console.log(`[Delete] removed "${this.deletedText}" → "${updated}"`);
  }

  undo(): void {
    // Re-insert the deleted text at the same position
    const current = this.doc.getContent();
    const restored =
      current.slice(0, this.position) +
      this.deletedText +
      current.slice(this.position);
    this.doc.setContent(restored);
    console.log(`[Undo Delete] restored "${this.deletedText}" → "${restored}"`);
  }
}

class BoldTextCommand implements Command {
  constructor(
    private readonly doc:  TextDocument,
    private readonly word: string,
  ) {}

  execute(): void {
    const updated = this.doc.getContent().replace(this.word, `**${this.word}**`);
    this.doc.setContent(updated);
    console.log(`[Bold] "${this.word}" → "${updated}"`);
  }

  undo(): void {
    const restored = this.doc.getContent().replace(`**${this.word}**`, this.word);
    this.doc.setContent(restored);
    console.log(`[Undo Bold] "${this.word}" → "${restored}"`);
  }
}

// --- 4. Invoker - holds history, execute + undoes -----

class EditorHistory {
    private readonly history: Command[] = []; //stack

    executeCommand(cmd: Command): void {
        cmd.execute();
        this.history.push(cmd); //remembers for undo
    }

    undoLast(): void {
        const cmd = this.history.pop(); //take most recent
        if(!cmd) {
            console.log(`[History] nothing to undo`);
            return;
        }
        cmd.undo();
    }

    getHistorySize(): number { return this.history.length;}
    getHistory():void{
        console.log(this.history);
    }
}


//------------Usage + step by step output ---------------

const doc = new TextDocument();
const history = new EditorHistory();

// Step 1: insert "Hello"
history.executeCommand( new InsertTextCommand(doc, 'Hello', 0));
// [Insert] "Hello" at pos 0 → "Hello"
// doc: "Hello"   history: [Insert("Hello")]

// Step 2: insert " World" at end
history.executeCommand(new InsertTextCommand(doc, ' World', 5));
// [Insert] " World" at pos 5 → "Hello World"
// doc: "Hello World"   history: [Insert("Hello"), Insert(" World")]


// Step 3: bold "Hello"
history.executeCommand(new BoldTextCommand(doc, 'Hello'));
// [Bold] "Hello" → "**Hello** World"
// history: [..., Bold("Hello")]

// Step 4: undo bold
history.undoLast();
//// [Undo Bold] "Hello" → "Hello World"
// history: [Insert("Hello"), Insert(" World")]

// Step 5: undo " World" insert
history.undoLast();
// [Undo Insert] removed " World" → "Hello"
// history: [Insert("Hello")]

// Step 6: undo "Hello" insert
history.undoLast();
// [Undo Insert] removed "Hello" → ""
// history: []

// Step 7: undo with empty history
history.undoLast();
// [History] Nothing to undo

console.log(doc.getContent()); // "" — fully reversed ✅