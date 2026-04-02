import { useState } from 'react';
import ApiKeyInput from './components/ApiKeyInput';
import ImageUpload from './components/ImageUpload';
import ChoicePage from './components/ChoicePage';
import InstantResults from './components/InstantResults';
import ChatDesigner from './components/ChatDesigner';

type AppStep = 'api-key' | 'upload' | 'choice' | 'instant' | 'chat';

interface AppState {
  apiKey: string;
  imageBase64: string;
  imageMimeType: string;
  imagePreview: string;
  spaceType: string;
}

export default function App() {
  const [step, setStep] = useState<AppStep>('api-key');
  const [state, setState] = useState<AppState>({
    apiKey: '',
    imageBase64: '',
    imageMimeType: '',
    imagePreview: '',
    spaceType: '',
  });

  const handleApiKey = (key: string) => {
    setState((prev) => ({ ...prev, apiKey: key }));
    setStep('upload');
  };

  const handleImageUploaded = (
    imageBase64: string,
    imageMimeType: string,
    spaceType: string,
    previewUrl: string
  ) => {
    setState((prev) => ({
      ...prev,
      imageBase64,
      imageMimeType,
      spaceType,
      imagePreview: previewUrl,
    }));
    setStep('choice');
  };

  return (
    <div className="font-sans">
      {step === 'api-key' && <ApiKeyInput onSubmit={handleApiKey} />}

      {step === 'upload' && (
        <ImageUpload
          onImageUploaded={handleImageUploaded}
          onBack={() => setStep('api-key')}
        />
      )}

      {step === 'choice' && (
        <ChoicePage
          imagePreview={state.imagePreview}
          spaceType={state.spaceType}
          onChooseInstant={() => setStep('instant')}
          onChooseChat={() => setStep('chat')}
          onBack={() => setStep('upload')}
        />
      )}

      {step === 'instant' && (
        <InstantResults
          apiKey={state.apiKey}
          imageBase64={state.imageBase64}
          imageMimeType={state.imageMimeType}
          imagePreview={state.imagePreview}
          spaceType={state.spaceType}
          onBack={() => setStep('choice')}
          onSwitchToChat={() => setStep('chat')}
        />
      )}

      {step === 'chat' && (
        <ChatDesigner
          apiKey={state.apiKey}
          imageBase64={state.imageBase64}
          imageMimeType={state.imageMimeType}
          imagePreview={state.imagePreview}
          spaceType={state.spaceType}
          onBack={() => setStep('choice')}
        />
      )}
    </div>
  );
}
