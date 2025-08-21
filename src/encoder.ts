import jwt_decode from "jwt-decode";
import { Range, TextEditor, TextDocument, Selection, TextEditorEdit } from "vscode";

export class Encoder {
    base64Encode(editor: TextEditor, document: TextDocument, selections: Selection[]) {
        editor.edit((editBuilder: TextEditorEdit) => {
            selections.forEach((selection) => {
                const txt = document.getText(new Range(selection.start, selection.end));
                const b = Buffer.from(txt);
                editBuilder.replace(selection, b.toString("base64"));
            });
        });
    }

    base64Decode(editor: TextEditor, document: TextDocument, selections: Selection[]) {
        editor.edit((editBuilder: TextEditorEdit) => {
            selections.forEach((selection) => {
                const txt = document.getText(new Range(selection.start, selection.end));
                const b = Buffer.from(txt, "base64");
                editBuilder.replace(selection, b.toString());
            });
        });
    }

    decodeJwt(editor: TextEditor, document: TextDocument, selections: Selection[]) {
        const token = document.getText();
        const decoded = jwt_decode(token);
        editor.edit((editBuilder: TextEditorEdit) => {
            editBuilder.replace(selections[0], JSON.stringify(decoded));
        });
    }

    convertToJavascript(editor: TextEditor, document: TextDocument, selections: Selection[]) {
        // Import the new TypeScript CSV parser
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const csvToJson = require('./csvToJson').default;
        selections.forEach((selection) => {
            const txt = document.getText(new Range(selection.start, selection.end));
            let json: string;
            try {
                json = JSON.stringify(csvToJson(txt), null, 2);
            } catch (err: any) {
                json = JSON.stringify({ error: 'CSV parsing failed', details: err.message });
            }
            editor.edit((editBuilder: TextEditorEdit) => {
                editBuilder.replace(selection, json);
            });
        });
    }
}
