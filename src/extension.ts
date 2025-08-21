// Helper to escape HTML for Webview
function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
import * as vscode from "vscode";
import { Encoder } from "./encoder";
import csvToJson from "./csvToJson";
import { decodeJWT, DecodedJWT } from "./jwtUtils";

export function activate(context: vscode.ExtensionContext) {
  const encoder = new Encoder();

  context.subscriptions.push(
    vscode.commands.registerCommand("extension.base64Encode", () => {
      const e = vscode.window.activeTextEditor;
      const d = e?.document;
      const sel = e?.selections ? Array.from(e.selections) : undefined;
      if (e && d && sel) encoder.base64Encode(e, d, sel);
    }),

    vscode.commands.registerCommand("extension.base64Decode", () => {
      const e = vscode.window.activeTextEditor;
      const d = e?.document;
      const sel = e?.selections ? Array.from(e.selections) : undefined;
      if (e && d && sel) encoder.base64Decode(e, d, sel);
    }),

    // Advanced JWT decode command (Webview)
    vscode.commands.registerCommand("extension.decodeJwtAdvanced", async () => {
      const token = await vscode.window.showInputBox({
        prompt: "Paste your JWT token to decode",
        placeHolder: "eyJhbGciOi..."
      });
      if (!token) {
        vscode.window.showInformationMessage("No JWT token provided.");
        return;
      }
      const decoded = decodeJWT(token);
      if (!decoded) {
        vscode.window.showErrorMessage("Invalid JWT token.");
        return;
      }
      const panel = vscode.window.createWebviewPanel(
        "jwtDecoder",
        "JWT Decoder",
        vscode.ViewColumn.One,
        { enableScripts: true }
      );
      const color = decoded.expired ? "#ffcccc" : "#e6ffe6";
      const sigColor = decoded.signature.length > 0 ? (decoded.expired ? "#ffcccc" : "#e6ffe6") : "#fff0f0";
      panel.webview.html = `
        <html>
        <head>
          <style>
            body { font-family: monospace; background: #222; color: #eee; padding: 20px; }
            .section { margin-bottom: 20px; }
            .header, .payload, .signature { padding: 10px; border-radius: 6px; }
            .header { background: #2d2d2d; }
            .payload { background: #232d23; }
            .signature { background: ${sigColor}; color: #222; }
            .expired { color: #ff6666; }
            .secure { color: #66ff66; }
            .copy-btn { margin-left: 10px; padding: 2px 8px; border-radius: 4px; background: #444; color: #eee; border: none; cursor: pointer; }
          </style>
        </head>
        <body>
          <h2>JWT Decoder</h2>
          <div class="section header">
            <b>Header</b>
            <button class="copy-btn" onclick="copy('header')">Copy</button>
            <pre id="header">${escapeHtml(JSON.stringify(decoded.header, null, 2))}</pre>
            <div>Algorithm: <span class="${decoded.algorithmSecure ? 'secure' : 'expired'}">${decoded.algorithm} (${decoded.algorithmSecure ? 'secure' : 'not secure'})</span></div>
          </div>
          <div class="section payload">
            <b>Payload</b>
            <button class="copy-btn" onclick="copy('payload')">Copy</button>
            <pre id="payload">${escapeHtml(JSON.stringify(decoded.payload, null, 2))}</pre>
            <div>Expiry: <span class="${decoded.expired ? 'expired' : 'secure'}">${decoded.expiresIn}</span></div>
          </div>
          <div class="section signature">
            <b>Signature</b>
            <button class="copy-btn" onclick="copy('signature')">Copy</button>
            <pre id="signature">${escapeHtml(decoded.signature)}</pre>
            <div>${decoded.signature.length > 0 ? (decoded.expired ? '<span class="expired">Signature not valid (expired)</span>' : '<span class="secure">Signature present</span>') : '<span class="expired">Signature missing or not verifiable</span>'}</div>
          </div>
          <script>
            function copy(id) {
              const el = document.getElementById(id);
              navigator.clipboard.writeText(el.textContent);
            }
          </script>
        </body>
        </html>
      `;
    }),

  // Removed unused convertToMd5 command

    vscode.commands.registerCommand("extension.convertToJavascript", () => {
      const e = vscode.window.activeTextEditor;
      if (!e) return;
      const d = e.document;
      const sel = e.selections ? Array.from(e.selections) : undefined;
      if (d && sel) encoder.convertToJavascript(e, d, sel);
    }),

    vscode.commands.registerCommand("extension.convertCsvToJson", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage("No active editor found.");
        return;
      }
      const document = editor.document;
      let text = editor.selections.some(sel => !sel.isEmpty)
        ? editor.selections.map(sel => document.getText(sel)).join("\n")
        : document.getText();

      if (!text) {
        vscode.window.showErrorMessage("No text found to parse.");
        return;
      }

      // Ask user for parsing mode
      const mode = await vscode.window.showQuickPick([
        { label: "With headers (first row as keys)", value: true },
        { label: "Without headers (array of arrays)", value: false }
      ], {
        placeHolder: "How should the CSV be parsed?"
      });
      if (!mode) {
        vscode.window.showInformationMessage("CSV to JSON conversion cancelled.");
        return;
      }

      try {
        const json = csvToJson(text, mode.value);
        const doc = await vscode.workspace.openTextDocument({
          content: JSON.stringify(json, null, 2),
          language: "json",
        });
        vscode.window.showTextDocument(doc);
      } catch (err: any) {
        vscode.window.showErrorMessage(`CSV parsing failed: ${err.message}`);
      }
    })
  );
}

export function deactivate() {}
