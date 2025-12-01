import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { parseContent } from '../Logic/ContentParser';

const FileDropzone = ({ setSourceText }) => {
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      try {
        const rawText = await parseContent(file);
        setSourceText(rawText);
      } catch (error) {
        console.error("Error parsing file:", error);
        setSourceText(`Error parsing file: ${error.message}`);
      }
    }
  }, [setSourceText]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt'],
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
    }
  });

  return (
    <div
      {...getRootProps()}
      className={`relative overflow-hidden rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all shadow-inner ${
        isDragActive ? 'border-blue-400/70 bg-blue-950/40' : 'border-white/15 bg-white/5'
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.15),transparent_35%),radial-gradient(circle_at_70%_80%,rgba(16,185,129,0.14),transparent_32%)]" />
      <div className="relative p-6 space-y-2 text-sm text-slate-200">
        <input {...getInputProps()} />
        <p className="text-base font-semibold">{isDragActive ? 'Drop your file to load it' : 'Drag a .txt, .pdf, or .pptx file here'}</p>
        <p className="text-xs text-slate-400">or click to choose a file to turn into slides.</p>
        <div className="flex justify-center gap-2 text-[11px] text-slate-300">
          <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">Text</span>
          <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">PDF</span>
          <span className="px-2 py-1 rounded-full bg-white/5 border border-white/10">PPTX</span>
        </div>
      </div>
    </div>
  );
};

export default FileDropzone;
