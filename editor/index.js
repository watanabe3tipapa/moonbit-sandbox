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
    caption: "ブラウザ内蔵の Moonc (Wasm-GC) がその場でコンパイルして実行します。",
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
    caption: "let mut とループ。「トレース実行」ボタンで変数値がエディタ内にインライン表示されます。",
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

// コードは localStorage に保存され、再読込後も残る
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
    status.textContent = "トレース完了（変数値がインライン表示されます）";
  } catch (error) {
    output.textContent = `トレースに失敗しました: ${error}`;
    status.textContent = "エラー";
  } finally {
    traceButton.disabled = false;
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
