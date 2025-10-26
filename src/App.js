import React, { useState, useEffect } from "react";
import grapesjs from "grapesjs";
import gjsPresetWebpage from "grapesjs-preset-webpage";
import gjsBlocksBasic from "grapesjs-blocks-basic";
import gjsPluginExport from "grapesjs-plugin-export";
import gjsPluginForms from "grapesjs-plugin-forms";
import gjsPresetNewsletter from "grapesjs-preset-newsletter";
import gjsCustomCode from "grapesjs-custom-code";
import gjsNavbar from "grapesjs-navbar";
import gjsTabs from "grapesjs-tabs";
import "./styles/main.scss";

function App() {
  const [editor, setEditor] = useState(null);

  useEffect(() => {
    const editor = grapesjs.init({
      container: "#editor",
      plugins: [
        gjsPresetWebpage,
        gjsBlocksBasic,
        gjsPluginExport,
        gjsPluginForms,
        gjsPresetNewsletter,
        gjsCustomCode,
        gjsNavbar,
        gjsTabs,
      ],
      pluginsOpts: {
        gjsPresetWebpage: {},
        gjsBlocksBasic: {},
        gjsPluginExport: {
          btnLabel: "Export",
          filenamePfx: "my-website",
          root: { css: { "style.css": "" }, html: { "index.html": "" } },
          exportCss: true,
          exportJs: true,
          exportHtml: true,
        },
        gjsPluginForms: {},
        gjsPresetNewsletter: {},
        gjsCustomCode: {},
        gjsNavbar: {},
        gjsTabs: {},
      },
    });

    // Voice command feature
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.continuous = true;
    recognition.interimResults = false;

    const processCommand = (command) => {
      command = command.trim().toLowerCase();
      console.log("Voice command received:", command);

      if (command.includes("add header")) {
        editor.addComponents('<h1>New Header</h1>');
      } else if (command.includes("add paragraph")) {
        editor.addComponents('<p>New Paragraph</p>');
      } else if (command.includes("add image")) {
        editor.addComponents('<img src="https://via.placeholder.com/150" alt="Placeholder Image" />');
      } else if (command.includes("add navigation bar")) {
        editor.addComponents(`
          <nav style="background-color: black; color: white; padding: 10px; display: flex; justify-content: space-between;">
            <div>Logo</div>
            <ul style="list-style: none; display: flex; gap: 15px; margin: 0; padding: 0;">
              <li><a href="#" style="color: white; text-decoration: none;">Home</a></li>
              <li><a href="#" style="color: white; text-decoration: none;">About</a></li>
              <li><a href="#" style="color: white; text-decoration: none;">Contact</a></li>
            </ul>
          </nav>
        `);
      } else if (command.startsWith("change colour to")) {
        const color = command.replace("change colour to", "").trim(); // Extract color name
        if (color) {
          editor.getWrapper().setStyle({ backgroundColor: color });
          console.log(`Background changed to ${color}`);
        } else {
          alert("Please specify a valid color.");
        }
      } else if (command.includes("add link")) {
        editor.addComponents('<a href="https://example.com">Click Here</a>');
      } else if (command.includes("add button")) {
        editor.addComponents('<button style="padding: 10px 20px;">Click Me</button>');
      } else if (command.startsWith("edit header")) {
        const newText = command.replace("edit header", "").trim();
        const headers = editor.getComponents().filter((comp) => comp.get("tagName") === "h1");
        if (headers.length > 0) {
          headers[0].set("content", newText || "Edited Header");
        } else {
          alert("No header found to edit.");
        }
      } else if (command.startsWith("edit paragraph")) {
        const newText = command.replace("edit paragraph", "").trim();
        const paragraphs = editor.getComponents().filter((comp) => comp.get("tagName") === "p");
        if (paragraphs.length > 0) {
          paragraphs[0].set("content", newText || "Edited Paragraph");
        } else {
          alert("No paragraph found to edit.");
        }
      } else if (command.includes("stop voice")) {
        recognition.stop();
        alert("Voice recognition stopped.");
      } else {
        alert(`Unrecognized command: "${command}"`);
      }
    };

    recognition.onresult = (event) => {
      const results = event.results;
      for (let i = event.resultIndex; i < results.length; i++) {
        if (results[i].isFinal) {
          processCommand(results[i][0].transcript);
        }
      }
    };

    recognition.onerror = (event) => {
      console.error("Voice recognition error:", event.error);
    };

    editor.Commands.add("start-voice", {
      run() {
        recognition.start();
        alert("Voice recognition started. Say commands");
      },
      stop() {
        recognition.stop();
      },
    });

    // Add Voice Command button to the Panel
    editor.Panels.addButton("options", {
      id: "voice-command",
      className: "fa fa-microphone",
      command: "start-voice",
      attributes: { title: "Start Voice Commands" },
    });

    // Add Export button to the Panel
    editor.Panels.addButton("options", {
      id: "export",
      className: "fa fa-download",
      command: "export-project", // Custom command to trigger export
      attributes: { title: "Export Webpage" },
    });

    // Define the export command
    editor.Commands.add("export-project", {
      run() {
        // Run the built-in export command
        const exportData = editor.runCommand("export");
        
        // Make sure exportData is available and handle it
        if (exportData && exportData.html) {
          // Create a Blob for the HTML content and trigger a download
          const htmlBlob = new Blob([exportData.html], { type: "text/html" });
          const cssBlob = new Blob([exportData.css], { type: "text/css" });
          const jsBlob = new Blob([exportData.js], { type: "application/javascript" });

          const htmlLink = document.createElement("a");
          htmlLink.href = URL.createObjectURL(htmlBlob);
          htmlLink.download = "index.html";
          htmlLink.click();

          const cssLink = document.createElement("a");
          cssLink.href = URL.createObjectURL(cssBlob);
          cssLink.download = "style.css";
          cssLink.click();

          const jsLink = document.createElement("a");
          jsLink.href = URL.createObjectURL(jsBlob);
          jsLink.download = "script.js";
          jsLink.click();
        }
      },
    });

    setEditor(editor);
  }, []);

  return (
    <div className="App">
      <div id="editor" style={{ height: "100vh", width: "100%" }}></div>
    </div>
  );
}

export default App;
