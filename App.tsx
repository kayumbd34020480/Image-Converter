
import React, { useState, useCallback, ChangeEvent } from 'react';
import { ImageMimeType, supportedFormats, FormatInfo } from './types';

// --- Helper Icon Components ---

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const ResetIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
);

const Spinner: React.FC = () => (
  <div className="flex items-center justify-center h-full">
    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-400"></div>
  </div>
);

// --- UI Components (defined outside App to prevent re-renders) ---

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  onError: (message: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect, onError }) => {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        onError('Please upload a valid image file.');
        return;
      }
      onFileSelect(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <label
        htmlFor="file-upload"
        className="relative flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-xl cursor-pointer bg-slate-800/50 border-slate-600 hover:bg-slate-800 hover:border-indigo-500 transition-all duration-300"
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <UploadIcon className="w-12 h-12 mb-4 text-slate-400" />
          <p className="mb-2 text-lg font-semibold text-slate-300">Click to upload or drag and drop</p>
          <p className="text-sm text-slate-500">PNG, JPG, GIF, WEBP, etc.</p>
        </div>
        <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
      </label>
    </div>
  );
};

interface ImagePreviewProps {
  title: string;
  imageUrl: string | null;
  isLoading?: boolean;
  children?: React.ReactNode;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ title, imageUrl, isLoading, children }) => (
  <div className="flex flex-col w-full">
    <h3 className="text-lg font-semibold text-slate-300 mb-3 text-center">{title}</h3>
    <div className="relative w-full bg-slate-900/50 rounded-lg aspect-square flex items-center justify-center overflow-hidden border border-slate-700">
      {isLoading ? (
        <Spinner />
      ) : imageUrl ? (
        <img src={imageUrl} alt={title} className="object-contain w-full h-full" />
      ) : (
        <div className="text-slate-500">{children}</div>
      )}
    </div>
  </div>
);


// --- Main App Component ---

const App: React.FC = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreviewUrl, setOriginalPreviewUrl] = useState<string | null>(null);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [targetFormat, setTargetFormat] = useState<ImageMimeType>(ImageMimeType.JPEG);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback((file: File) => {
    setError(null);
    setConvertedUrl(null);
    setOriginalFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleReset = useCallback(() => {
    setOriginalFile(null);
    setOriginalPreviewUrl(null);
    setConvertedUrl(null);
    setError(null);
    setIsLoading(false);
  }, []);

  const handleConvert = useCallback(() => {
    if (!originalPreviewUrl) return;

    setIsLoading(true);
    setError(null);
    setConvertedUrl(null);

    const img = new Image();
    img.src = originalPreviewUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setError('Could not get canvas context.');
        setIsLoading(false);
        return;
      }
      ctx.drawImage(img, 0, 0);
      const dataUrl = canvas.toDataURL(targetFormat, 0.95);
      setConvertedUrl(dataUrl);
      setIsLoading(false);
    };
    img.onerror = () => {
      setError('Failed to load image for conversion.');
      setIsLoading(false);
    };
  }, [originalPreviewUrl, targetFormat]);
  
  const getNewFileName = () => {
    if (!originalFile) return 'download';
    const name = originalFile.name.substring(0, originalFile.name.lastIndexOf('.'));
    const newExtension = supportedFormats.find(f => f.mimeType === targetFormat)?.extension;
    return `${name}.${newExtension}`;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 sm:p-6 lg:p-8 flex flex-col items-center">
      <header className="w-full max-w-5xl mx-auto text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
          Image Format Converter
        </h1>
        <p className="mt-2 text-lg text-slate-400">Instantly convert your images to JPEG, PNG, or WEBP.</p>
      </header>

      <main className="w-full max-w-5xl mx-auto flex-grow flex items-center justify-center">
        <div className="w-full p-6 sm:p-8 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 backdrop-blur-lg">
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg relative mb-6" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          {!originalFile ? (
            <ImageUploader onFileSelect={handleFileSelect} onError={setError} />
          ) : (
            <div className="flex flex-col gap-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ImagePreview title="Original Image" imageUrl={originalPreviewUrl} />
                <ImagePreview title="Converted Image" imageUrl={convertedUrl} isLoading={isLoading}>
                  Your converted image will appear here
                </ImagePreview>
              </div>

              <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <label htmlFor="format-select" className="font-medium text-slate-300">Convert to:</label>
                  <select
                    id="format-select"
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value as ImageMimeType)}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block w-full p-2.5 transition"
                  >
                    {supportedFormats.map((format: FormatInfo) => (
                      <option key={format.mimeType} value={format.mimeType}>{format.label}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                        onClick={handleReset}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors duration-200"
                    >
                        <ResetIcon className="w-4 h-4" />
                        Start Over
                    </button>
                    <button
                        onClick={handleConvert}
                        disabled={isLoading}
                        className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-4 focus:outline-none focus:ring-indigo-800 disabled:bg-indigo-900 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                        {isLoading ? 'Converting...' : 'Convert'}
                    </button>
                </div>

              </div>
               {convertedUrl && (
                  <a
                    href={convertedUrl}
                    download={getNewFileName()}
                    className="flex items-center justify-center w-full gap-2 px-6 py-3 text-base font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-4 focus:outline-none focus:ring-green-800 transition-colors duration-300 animate-pulse hover:animate-none"
                  >
                    <DownloadIcon className="w-6 h-6" />
                    Download Converted Image
                  </a>
                )}
            </div>
          )}
        </div>
      </main>
      <footer className="w-full max-w-5xl mx-auto text-center mt-8 py-4">
        <p className="text-slate-500 text-sm">Built with React, TypeScript, and Tailwind CSS.</p>
      </footer>
    </div>
  );
};

export default App;
