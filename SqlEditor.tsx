
import React, { useEffect, useState } from 'react';

// Ace Editor is loaded from CDN and attached to the window object.
// We use a dynamic check to ensure it's loaded before rendering.
const AceEditorComponent = (window as any).reactace?.default;

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export const SqlEditor: React.FC<SqlEditorProps> = ({ value, onChange }) => {
  const [editorLoaded, setEditorLoaded] = useState(false);

  useEffect(() => {
    // Check if the Ace editor scripts have loaded.
    if (AceEditorComponent) {
      setEditorLoaded(true);
    }
  }, []);

  if (!editorLoaded) {
    return (
      <div className="w-full h-48 bg-gray-900 rounded-md flex items-center justify-center text-gray-500">
        Loading SQL Editor...
      </div>
    );
  }

  return (
    <div className="border border-gray-600 rounded-lg overflow-hidden shadow-md">
       <AceEditorComponent
            mode="sql"
            theme="monokai"
            name="sql-editor"
            value={value}
            onChange={onChange}
            width="100%"
            height="200px"
            fontSize={14}
            showPrintMargin={false}
            showGutter={true}
            highlightActiveLine={true}
            setOptions={{
                enableBasicAutocompletion: true,
                enableLiveAutocompletion: true,
                enableSnippets: true,
                showLineNumbers: true,
                tabSize: 2,
            }}
        />
    </div>
  );
};
