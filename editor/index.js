import * as moonbitMode from "@moonbit/moonpad-monaco";
import * as monaco from "monaco-editor-core";

self.MonacoEnvironment = {
  getWorkerUrl: () => new URL("./editor.worker.js", import.meta.url).toString(),
};

const moon = moonbitMode.init({
  onigWasmUrl: new URL("./onig.wasm", import.meta.url).toString(),
});

// MoonBit の特性が分かるサンプル集（選択するとエディタに読み込まれる）
const SAMPLES = {
  hello: {
    label: "Hello, MoonBit!",
    caption: "ブラウザ内蔵の Moonc（Wasm-GC）がその場でコンパイルして実行します。",
    code: `fn main {
  println("Hello, MoonBit!")
}
`,
  },
  fib: {
    label: "フィボナッチ（再帰・型推論）",
    caption: "型推論と再帰で簡潔に。文字列補間 \\{ } で値を埋め込みます。",
    code: `fn fib(n : Int) -> Int {
  if n < 2 {
    n
  } else {
    fib(n - 1) + fib(n - 2)
  }
}

fn main {
  for i in 0..=10 {
    println("fib(\\{i}) = \\{fib(i)}")
  }
}
`,
  },
  fizzbuzz: {
    label: "FizzBuzz（パターンマッチ）",
    caption: "タプルのパターンマッチで条件分岐を宣言的に書けます。",
    code: `fn fizzbuzz(n : Int) -> String {
  match (n % 3, n % 5) {
    (0, 0) => "FizzBuzz"
    (0, _) => "Fizz"
    (_, 0) => "Buzz"
    _ => n.to_string()
  }
}

fn main {
  for i in 1..=15 {
    println(fizzbuzz(i))
  }
}
`,
  },
  trace: {
    label: "ループと可変変数（トレースデモ）",
    caption: "let mut とループ。「トレース実行」ボタンで変数値をエディタ内にインライン表示します。",
    code: `fn main {
  let mut total = 0
  for i in 1..=5 {
    total += i
    println("total = \\{total}")
  }
}
`,
  },
  option: {
    label: "Option（null なしの安全な取得）",
    caption: "Option / Some / None で「値がないケース」を型で表現します。",
    code: `fn first(xs : Array[Int]) -> Option[Int] {
  if xs.length() == 0 {
    None
  } else {
    Some(xs[0])
  }
}

fn describe(n : Option[Int]) -> String {
  match n {
    Some(x) => "first = \\{x}"
    None => "empty"
  }
}

fn main {
  println(describe(first([10, 20, 30])))
  println(describe(first([])))
}
`,
  },
};

const STORAGE_KEY = "moonbit-editor-code-v1";
const savedCode = localStorage.getItem(STORAGE_KEY);
const initialCode = savedCode ?? SAMPLES.hello.code;

// URI は moonpad:/main.mbt にする（Moonpad の診断・値トレースが拡張子 .mbt を前提とするため）
const model = monaco.editor.createModel(
  initialCode,
  "moonbit",
  monaco.Uri.parse("moonpad:/main.mbt"),
);

const editor = monaco.editor.create(document.getElementById("app"), {
  model,
  theme: "vs-dark",
  automaticLayout: true,
  minimap: { enabled: false },
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace",
  scrollBeyondLastLine: false,
});

const runButton = document.getElementById("run-button");
const output = document.getElementById("output");
const status = document.getElementById("status");

function formatDiagnostics(diagnostics) {
  if (!diagnostics || diagnostics.length === 0) return "";
  return diagnostics
    .map((d) => {
      // raw が JSON 文字列の場合は level + message で表示する
      if (d.raw && !d.raw.trimStart().startsWith("{")) return d.raw;
      return d.message ? `${d.level}: ${d.message}` : JSON.stringify(d);
    })
    .join("\n");
}

async function run() {
  runButton.disabled = true;
  status.textContent = "実行中…";
  output.textContent = "";
  try {
    const result = await moon.runSingleFile({ code: model.getValue() });
    const diagnostics = formatDiagnostics(result.diagnostics);
    if (result.kind === "success") {
      output.textContent =
        (result.output || "") + (diagnostics ? `\n${diagnostics}` : "");
      status.textContent = "実行完了";
    } else {
      output.textContent = [
        `エラー (${result.stage}): ${result.message}`,
        diagnostics,
      ]
        .filter(Boolean)
        .join("\n");
      status.textContent = "エラー";
    }
  } catch (error) {
    output.textContent = `実行に失敗しました: ${error}`;
    status.textContent = "エラー";
  } finally {
    runButton.disabled = false;
  }
}

runButton.addEventListener("click", run);
editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, run);

// コードを localStorage に保存し、再読込後も残します
let saveTimer;
model.onDidChangeContent(() => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(
    () => localStorage.setItem(STORAGE_KEY, model.getValue()),
    300,
  );
});

// サンプル選択: エディタへ読み込み、特性の説明文を更新する
const sampleSelect = document.getElementById("sample-select");
const sampleCaption = document.getElementById("sample-caption");
sampleSelect.addEventListener("change", () => {
  const sample = SAMPLES[sampleSelect.value];
  if (!sample) return;
  model.setValue(sample.code);
  sampleCaption.textContent = sample.caption;
  status.textContent = `サンプル「${sample.label}」を読み込みました`;
});

// 値トレーシング: MoonBit Playground の名物機能。
// 実行しながら変数の値をエディタ内にインライン表示する。
const trace = moonbitMode.traceCommandFactory();
const traceButton = document.getElementById("trace-button");
traceButton.addEventListener("click", async () => {
  traceButton.disabled = true;
  status.textContent = "トレース実行中…";
  try {
    await trace(model.uri.toString());
    status.textContent = "トレース完了（変数値をインライン表示しました）";
  } catch (error) {
    output.textContent = `トレースに失敗しました: ${error}`;
    status.textContent = "エラー";
  } finally {
    traceButton.disabled = false;
  }
});

// Lean 4 チェックパネル: MoonBit のサンプルに対応する Lean 命題テンプレートを書き、
// 外部サービス（Lean Playground）で証明を検証する。Lean 本体は内蔵しない。
monaco.languages.register({ id: "lean4" });
monaco.languages.setMonarchTokensProvider("lean4", {
  tokenizer: {
    root: [
      [/\s+/, "white"],
      [/--.*$/, "comment"],
      [/\/-(?!-)/, "comment", "@comment"],
      [/"([^"\\]|\\.)*"/, "string"],
      [/#(eval|check|print|reduce|reduce_option)\b/, "keyword"],
      [
        /\b(theorem|lemma|def|fn|fun|match|with|import|namespace|section|end|variable|variables|axiom|example|by|do|if|then|else|let|in|return|forall|exists|structure|inductive|class|instance|where|show|have|suffices)\b/,
        "keyword",
      ],
      [/\b(Nat|Int|Bool|String|Char|Prop|Sort|Type|Option|List|Unit)\b/, "type"],
      [/[0-9][0-9_]*/, "number"],
      [/∀|∃|→|←|↔|∧|∨|¬|∈|∉|≤|≥|≠|×|∘|λ/, "operator"],
      [/[A-Za-z_][A-Za-z0-9_']*/, "identifier"],
      [/[()[\]{}⟨⟩]/, "delimiter"],
    ],
    comment: [
      [/[^-]+/, "comment"],
      [/-\//, "comment", "@pop"],
      [/-/, "comment"],
    ],
  },
});

// Lean テンプレート: 各 MoonBit サンプルに対応する Lean 定義と証明例。
// 定義ブロックは lean4-tutorial（MIT）の該当章から出典を明示して取り込み、
// 証明例（example / theorem）はこのリポジトリで追記しました。
// fizzbuzz のみ tutorial に対応ブロックがないため自作テンプレートと明記します。
// いずれも Lean 4 コアのみで検証済みです（Mathlib 不要）。
const LEAN_TEMPLATES = {
  hello: `-- 出典: lean4-tutorial 第02章 (02-setup.qmd) の greet 定義ブロック
-- 対応する証明例はこのテンプレートで追記しました
def greet (name : String) : String :=
  "Hello, " ++ name ++ "!"

#eval greet "Lean"

example : greet "MoonBit" = "Hello, MoonBit!" := rfl
`,
  fib: `-- 出典: lean4-tutorial 第04章 (04-functions.qmd) の fib 定義ブロック
-- 対応する証明例 (fib_add_two) はこのテンプレートで追記しました
def fib : Nat → Nat
  | 0 => 0
  | 1 => 1
  | n + 2 => fib (n + 1) + fib n

#eval fib 10   -- 55

theorem fib_add_two (n : Nat) : fib (n + 2) = fib (n + 1) + fib n := by
  simp [fib]
`,
  fizzbuzz: `-- 自作テンプレート: lean4-tutorial に対応する FizzBuzz ブロックはありません
-- MoonBit の fizzbuzz に対応する Lean の定義です
def fizzbuzz (n : Nat) : String :=
  if n % 15 = 0 then "FizzBuzz"
  else if n % 3 = 0 then "Fizz"
  else if n % 5 = 0 then "Buzz"
  else toString n

example : fizzbuzz 15 = "FizzBuzz" := rfl
example : fizzbuzz 3 = "Fizz" := rfl
example : fizzbuzz 5 = "Buzz" := rfl

#eval fizzbuzz 15
`,
  option: `-- 出典: lean4-tutorial 第06章 (06-dependent-types.qmd) の head? 定義ブロック
-- 対応する証明例はこのテンプレートで追記しました
def head? (xs : List α) : Option α :=
  match xs with
  | [] => none
  | x :: _ => some x

example : head? [10, 20, 30] = some 10 := rfl
example : head? ([] : List Nat) = none := rfl
`,
  trace: `-- 出典: lean4-tutorial 第11章 (11-examples.qmd) 例1 の sum / product ブロック
-- MoonBit のループ累積 (total) に対応する再帰的な合計として使います
-- 対応する証明例はこのテンプレートで追記しました
def sum : List Nat → Nat
  | [] => 0
  | x :: xs => x + sum xs

def product : List Nat → Nat
  | [] => 1
  | x :: xs => x * product xs

#eval sum [1, 2, 3, 4, 5]       -- 15
#eval product [1, 2, 3, 4, 5]   -- 120

example : sum [1, 2, 3, 4, 5] = 15 := rfl
`,
};

const LEAN_STORAGE_KEY = "moonbit-editor-lean-v1";
const leanModel = monaco.editor.createModel(
  localStorage.getItem(LEAN_STORAGE_KEY) ?? LEAN_TEMPLATES.hello,
  "lean4",
  monaco.Uri.parse("lean:/main.lean"),
);

monaco.editor.create(document.getElementById("lean-app"), {
  model: leanModel,
  theme: "vs-dark",
  automaticLayout: true,
  minimap: { enabled: false },
  fontSize: 13,
  fontFamily: "'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace",
  scrollBeyondLastLine: false,
  lineNumbers: "off",
});

// Lean Playground へのリンク: コードを #code= に URL エンコードして渡す
// （Playground は #code / #codez の両形式を受け付ける）
const leanOpenLink = document.getElementById("lean-open-link");
const leanStatus = document.getElementById("lean-status");
function refreshLeanLink() {
  leanOpenLink.href = `https://live.lean-lang.org/#code=${encodeURIComponent(
    leanModel.getValue(),
  )}`;
}
refreshLeanLink();

let leanSaveTimer;
leanModel.onDidChangeContent(() => {
  refreshLeanLink();
  clearTimeout(leanSaveTimer);
  leanSaveTimer = setTimeout(
    () => localStorage.setItem(LEAN_STORAGE_KEY, leanModel.getValue()),
    300,
  );
});

// サンプル対応テンプレートを Lean エディタに入れる
document
  .getElementById("lean-template-button")
  .addEventListener("click", () => {
    const template = LEAN_TEMPLATES[sampleSelect.value] ?? LEAN_TEMPLATES.hello;
    leanModel.setValue(template);
    leanStatus.textContent = "対応する Lean テンプレートを入れました";
  });

// コードをクリップボードへコピーする（Playground への貼り付け用フォールバック）
document.getElementById("lean-copy-button").addEventListener("click", async () => {
  const code = leanModel.getValue();
  try {
    await navigator.clipboard.writeText(code);
    leanStatus.textContent =
      "コピーしました。Lean Playground に貼り付けて検証してください";
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = code;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    leanStatus.textContent =
      "コピーしました。Lean Playground に貼り付けて検証してください";
  }
});

// PWA: Service Worker を登録する（dist 配信時のみ意味を持つ）
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.warn("Service Worker の登録に失敗しました:", error);
    });
  });
}
